import { WebGoogleOAuthConfig, WebAuthResult } from './types';
import { generatePKCEParams, generateRandomString } from './utils';
import { storage } from './storage';

export class GoogleWebAppOAuth {
  private config: WebGoogleOAuthConfig;
  private readonly GOOGLE_AUTH_ENDPOINT = 'https://accounts.google.com/o/oauth2/v2/auth';

  constructor(config: WebGoogleOAuthConfig) {
    this.config = config;
  }

  public async signIn(): Promise<void> {
    const state = generateRandomString(32);
    const pkceParams = await generatePKCEParams();

    // Store the verifier and state so we can check it after the redirect
    storage.set({ codeVerifier: pkceParams.codeVerifier, state });

    const params = new URLSearchParams({
      client_id: this.config.clientId,
      redirect_uri: this.config.redirectUri,
      response_type: 'code',
      scope: this.config.scopes.join(' '),
      state: state,
      code_challenge: pkceParams.codeChallenge,
      code_challenge_method: 'S256',
      access_type: 'offline',
    });

    // Redirect the user to the Google login page
    window.location.href = `${this.GOOGLE_AUTH_ENDPOINT}?${params.toString()}`;
  }

  public handleRedirect(): WebAuthResult {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    const state = params.get('state');
    const error = params.get('error');

    const storedData = storage.get();
    storage.clear(); // Clear the data immediately for security

    if (error) {
      throw new Error(`OAuth Error: ${error}`);
    }

    if (!code) {
      throw new Error('Authorization code not found in URL.');
    }

    if (!storedData || storedData.state !== state) {
      throw new Error('State mismatch. Possible CSRF attack.');
    }

    // Return the necessary data for the server-side exchange
    return {
      code,
      codeVerifier: storedData.codeVerifier,
    };
  }
}
