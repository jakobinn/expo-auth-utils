import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import { MobileGoogleOAuthConfig, AuthResult } from './types';

export class GoogleMobileAppOAuth {
  private config: MobileGoogleOAuthConfig;

  constructor(config: MobileGoogleOAuthConfig) {
    this.config = config;
  }

  // This is the universal method that your app will call
  public async signIn(): Promise<AuthResult> {
    // This is the logic from your original mobile app's authService
    const returnUrl = Linking.createURL('auth');
    const authUrl = `${this.config.baseApiUrl}/api/auth/google/mobile?returnUrl=${encodeURIComponent(returnUrl)}`;
    
    console.log('[AuthPackage] Opening auth session with URL:', authUrl);
    console.log('[AuthPackage] Expecting redirect to:', returnUrl);

    const result = await WebBrowser.openAuthSessionAsync(authUrl, returnUrl);

    if (result.type !== 'success') {
      if (result.type === 'cancel' || result.type === 'dismiss') {
        throw new Error('User cancelled the authentication flow.');
      }
      throw new Error('Authentication failed for an unknown reason.');
    }

    const { queryParams } = Linking.parse(result.url);

    if (queryParams?.error) {
      throw new Error(`Google Sign-In Error: ${queryParams.error}`);
    }

    const code = queryParams?.code as string;
    const state = queryParams?.state as string;

    if (!code || !state) {
      throw new Error('Missing code or state from auth response.');
    }

    console.log('[AuthPackage] Received one-time code, exchanging for token...');
    
    const response = await fetch(`${this.config.baseApiUrl}/api/auth/mobile/exchange`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ code, state }),
    });

    if (!response.ok) {
        const errorBody = await response.text();
        throw new Error(`Failed to exchange code for token. Server responded with ${response.status}: ${errorBody}`);
    }

    const { token, user } = await response.json();

    if (!token || !user) {
      throw new Error('Failed to get token or user from server.');
    }

    return { token, user };
  }
}