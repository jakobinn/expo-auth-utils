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

export interface WebAuthResult {
  code: string;
  codeVerifier: string;
}

export interface MobileGoogleOAuthConfig {
  baseApiUrl: string;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  picture?: string;
}

export interface AuthResult {
  token: string;
  user: User;
}
