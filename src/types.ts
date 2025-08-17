export interface WebGoogleOAuthConfig {
  clientId: string;
  redirectUri: string; // e.g., 'https://yourapp.com/auth/callback'
  scopes: string[];
}

export interface PKCEParams {
  codeVerifier: string;
  codeChallenge: string;
  codeChallengeMethod: 'S256';
}

export interface AuthResult {
  code: string;
  codeVerifier: string;
}
