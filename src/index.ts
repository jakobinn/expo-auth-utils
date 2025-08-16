import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';

// --- Type Definitions ---

export type OAuthEndpoints = {
  /** The server path that initiates the Google PKCE flow. It receives a `?returnUrl=` query param. */
  initiate: string; // e.g., '/api/auth/google/mobile'
  /** The server path that exchanges the one-time code for a final JWT. */
  exchange: string; // e.g., '/api/auth/mobile/exchange'
};

export type SecureMobileOAuthConfig = {
  /** Your app's unique deep-link scheme (from app.json), e.g., 'com.yourcompany.yourapp' */
  scheme: string;
  /** The base URL of your authentication server, e.g., 'https://your-auth-server.com' */
  serverUrl: string;
  /** The path in your deep-link that receives the callback (default: 'auth') */
  callbackPath?: string;
  /**
   * How to generate the returnUrl.
   * 'native': Builds a stable URL like 'scheme://path'. Recommended to avoid Expo Go's `exp://` URLs.
   * 'linking': Uses `Linking.createURL()`. Can be useful but may vary in development.
   * @default 'native'
   */
  returnUrlStrategy?: 'native' | 'linking';
  /** Override the default endpoint paths if your server uses different ones. */
  endpoints?: Partial<OAuthEndpoints>;
  /** Default query parameters to include in every initiate request (e.g., { appId: 'barhopp' }). */
  defaultInitiateParams?: Record<string, string | number | boolean>;
  /** Optional fetch implementation for testing purposes. */
  fetchImpl?: typeof fetch;
  /** Additional headers for the token exchange POST request. */
  exchangeHeaders?: Record<string, string>;
  /** Timeout for the entire sign-in flow in milliseconds. (Default: 90 seconds) */
  timeoutMs?: number;
};

export type SignInOptions = {
  /** Additional query parameters for this specific sign-in request. */
  params?: Record<string, string | number | boolean>;
  /** Optional callback for a successful sign-in. */
  onSuccess?: (payload: ExchangeResponse) => void;
  /** Optional callback for a failed sign-in. */
  onError?: (error: Error) => void;
};

export type ExchangeResponse = {
  token: string;
  user: unknown;
  expiresIn?: number;
  /** Allow any other properties your server might return. */
  [key: string]: unknown;
};

export class OAuthError extends Error {
  constructor(public code: string, message: string) {
    super(message);
    this.name = 'OAuthError';
  }
}

// --- Helper Functions ---

const DEFAULT_ENDPOINTS: OAuthEndpoints = {
  initiate: '/api/auth/google/mobile',
  exchange: '/api/auth/mobile/exchange',
};

function buildQueryString(params: Record<string, string | number | boolean | undefined>) {
  const usp = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) {
      usp.set(key, String(value));
    }
  }
  return usp.toString();
}

// --- Main Class ---

export class SecureMobileOAuthClient {
  private readonly config: Required<SecureMobileOAuthConfig>;
  private readonly fetcher: typeof fetch;

  constructor(options: SecureMobileOAuthConfig) {
    if (!options.scheme) throw new Error('OAuth config requires a `scheme`.');
    if (!options.serverUrl) throw new Error('OAuth config requires a `serverUrl`.');

    this.config = {
      ...options,
      callbackPath: (options.callbackPath ?? 'auth').replace(/^\/+/, ''),
      returnUrlStrategy: options.returnUrlStrategy ?? 'native',
      endpoints: { ...DEFAULT_ENDPOINTS, ...options.endpoints },
      defaultInitiateParams: options.defaultInitiateParams ?? {},
      fetchImpl: options.fetchImpl ?? fetch,
      exchangeHeaders: { 'Content-Type': 'application/json', ...options.exchangeHeaders },
      timeoutMs: options.timeoutMs ?? 90_000,
    };
    this.fetcher = this.config.fetchImpl;
  }

  /**
   * Builds the deep-link URL where the app will receive the callback.
   */
  public getReturnUrl(): string {
    if (this.config.returnUrlStrategy === 'linking') {
      return Linking.createURL(this.config.callbackPath);
    }
    // The 'native' strategy provides a stable URL, avoiding `exp://` issues in dev.
    return `${this.config.scheme}://${this.config.callbackPath}`;
  }

  /**
   * Builds the full URL to initiate the auth flow on your server.
   */
  public getInitiateUrl(extraParams?: Record<string, string | number | boolean>): string {
    const returnUrl = this.getReturnUrl();
    const queryString = buildQueryString({
      returnUrl,
      ...this.config.defaultInitiateParams,
      ...extraParams,
    });
    const serverUrl = this.config.serverUrl.replace(/\/+$/, '');
    return `${serverUrl}${this.config.endpoints.initiate}?${queryString}`;
  }

  /**
   * Securely exchanges the one-time code for a session token from your server.
   */
  private async exchangeCode(code: string, state: string, signal?: AbortSignal): Promise<ExchangeResponse> {
    const serverUrl = this.config.serverUrl.replace(/\/+$/, '');
    const url = `${serverUrl}${this.config.endpoints.exchange}`;

    const response = await this.fetcher(url, {
      method: 'POST',
      headers: this.config.exchangeHeaders,
      body: JSON.stringify({ code, state }),
      signal,
    });

    if (!response.ok) {
      const body = await response.text().catch(() => '');
      throw new OAuthError(
        'EXCHANGE_FAILED',
        `Token exchange failed with status ${response.status}: ${body || response.statusText}`
      );
    }
    return response.json();
  }

  /**
   * Starts the sign-in process. This opens the system browser and handles the redirect.
   * @returns A promise that resolves with the token and user data from your server.
   */
  public async signIn(options?: SignInOptions): Promise<ExchangeResponse> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.config.timeoutMs);

    try {
      const authUrl = this.getInitiateUrl(options?.params);
      const returnUrl = this.getReturnUrl();

      // Ensure any previous auth sessions are dismissed, especially on iOS.
      WebBrowser.maybeCompleteAuthSession();

      const result = await WebBrowser.openAuthSessionAsync(authUrl, returnUrl, {
        preferEphemeralSession: true,
      });

      if (result.type !== 'success') {
        throw new OAuthError('CANCELLED', `Authentication session was cancelled by the user (type: ${result.type}).`);
      }

      const { queryParams } = Linking.parse(result.url);
      const code = queryParams?.code as string | undefined;
      const state = queryParams?.state as string | undefined;
      const error = queryParams?.error as string | undefined;

      if (error) {
        throw new OAuthError('OAUTH_SERVER_ERROR', `OAuth provider returned an error: ${error}`);
      }
      if (!code || !state) {
        throw new OAuthError('MISSING_PARAMS', 'Callback URL is missing the required `code` and `state` parameters.');
      }

      const payload = await this.exchangeCode(code, state, controller.signal);
      options?.onSuccess?.(payload);
      return payload;
    } catch (err: any) {
      const error = err instanceof Error ? err : new Error(String(err));
      options?.onError?.(error);
      throw error; // Re-throw to allow for promise-based error handling.
    } finally {
      clearTimeout(timeoutId);
    }
  }
}
