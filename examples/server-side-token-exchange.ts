// This file demonstrates how your server should implement the token exchange
// that works with the SecureMobileOAuthClient

import { OAuthError } from 'expo-server-auth';

// Example server-side implementation (Node.js/Express)
export class ServerSideOAuthHandler {
  private readonly googleClientId: string;
  private readonly googleClientSecret: string;
  private readonly googleRedirectUri: string;

  constructor() {
    this.googleClientId = process.env.GOOGLE_CLIENT_ID!;
    this.googleClientSecret = process.env.GOOGLE_CLIENT_SECRET!;
    this.googleRedirectUri = process.env.GOOGLE_REDIRECT_URI!;
  }

  /**
   * Endpoint: GET /api/auth/google/mobile
   * This is what the SecureMobileOAuthClient calls to initiate the flow
   */
  async handleMobileInitiate(req: any, res: any) {
    try {
      const { returnUrl, appId, ...otherParams } = req.query;
      
      if (!returnUrl) {
        return res.status(400).json({ error: 'Missing returnUrl parameter' });
      }

      // Generate PKCE parameters
      const codeVerifier = this.generateRandomString(128);
      const codeChallenge = await this.generateCodeChallenge(codeVerifier);
      
      // Generate state for CSRF protection
      const state = this.generateRandomString(32);
      
      // Store PKCE and state in session/database for later validation
      await this.storeAuthSession({
        codeVerifier,
        state,
        returnUrl,
        appId,
        createdAt: new Date(),
        expiresAt: new Date(Date.now() + 10 * 60 * 1000) // 10 minutes
      });

      // Build Google OAuth URL
      const googleAuthUrl = this.buildGoogleAuthUrl({
        codeChallenge,
        state,
        appId,
        ...otherParams
      });

      // Redirect user to Google
      res.redirect(googleAuthUrl);
      
    } catch (error) {
      console.error('Mobile initiate error:', error);
      res.status(500).json({ error: 'Failed to initiate OAuth flow' });
    }
  }

  /**
   * Endpoint: POST /api/auth/mobile/exchange
   * This is what the SecureMobileOAuthClient calls to exchange the code for tokens
   */
  async handleMobileExchange(req: any, res: any) {
    try {
      const { code, state } = req.body;
      
      if (!code || !state) {
        return res.status(400).json({ error: 'Missing code or state' });
      }

      // Retrieve and validate the stored session
      const session = await this.getAuthSession(state);
      if (!session) {
        return res.status(400).json({ error: 'Invalid or expired state' });
      }

      if (session.expiresAt < new Date()) {
        await this.deleteAuthSession(state);
        return res.status(400).json({ error: 'Session expired' });
      }

      // Exchange the authorization code for Google tokens
      const googleTokens = await this.exchangeCodeForGoogleTokens(code, session.codeVerifier);
      
      // Get user info from Google
      const userInfo = await this.getGoogleUserInfo(googleTokens.access_token);
      
      // Create your app's session/JWT
      const appToken = await this.createAppSession({
        googleId: userInfo.id,
        email: userInfo.email,
        name: userInfo.name,
        picture: userInfo.picture,
        appId: session.appId
      });

      // Clean up the temporary session
      await this.deleteAuthSession(state);

      // Return the final result to the client
      res.json({
        token: appToken,
        user: {
          id: userInfo.id,
          email: userInfo.email,
          name: userInfo.name,
          picture: userInfo.picture
        },
        expiresIn: 3600 // 1 hour
      });

    } catch (error) {
      console.error('Mobile exchange error:', error);
      res.status(500).json({ error: 'Failed to exchange code for tokens' });
    }
  }

  /**
   * Google OAuth callback handler (your server's callback URL)
   * This receives the redirect from Google after user consent
   */
  async handleGoogleCallback(req: any, res: any) {
    try {
      const { code, state, error } = req.query;
      
      if (error) {
        // Redirect back to app with error
        const returnUrl = await this.getReturnUrlForState(state);
        const errorUrl = `${returnUrl}?error=${encodeURIComponent(error)}`;
        return res.redirect(errorUrl);
      }

      if (!code || !state) {
        const returnUrl = await this.getReturnUrlForState(state);
        const errorUrl = `${returnUrl}?error=missing_params`;
        return res.redirect(errorUrl);
      }

      // Validate state and get return URL
      const session = await this.getAuthSession(state);
      if (!session) {
        return res.status(400).json({ error: 'Invalid state parameter' });
      }

      // Redirect back to the mobile app with the code
      const successUrl = `${session.returnUrl}?code=${encodeURIComponent(code)}&state=${encodeURIComponent(state)}`;
      res.redirect(successUrl);

    } catch (error) {
      console.error('Google callback error:', error);
      res.status(500).json({ error: 'OAuth callback failed' });
    }
  }

  // Helper methods (implement these based on your database/storage solution)
  private async storeAuthSession(session: any) {
    // Store in Redis, database, or memory store
    // This is just a placeholder
    console.log('Storing session:', session);
  }

  private async getAuthSession(state: string) {
    // Retrieve session from storage
    // This is just a placeholder
    return { codeVerifier: 'stored_verifier', returnUrl: 'app://auth', appId: 'yourapp', expiresAt: new Date() };
  }

  private async deleteAuthSession(state: string) {
    // Remove session from storage
    console.log('Deleting session for state:', state);
  }

  private async getReturnUrlForState(state: string) {
    const session = await this.getAuthSession(state);
    return session?.returnUrl || 'app://auth';
  }

  private generateRandomString(length: number): string {
    const charset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    return result;
  }

  private async generateCodeChallenge(codeVerifier: string): Promise<string> {
    const crypto = require('crypto');
    const hash = crypto.createHash('sha256').update(codeVerifier).digest();
    return hash.toString('base64url');
  }

  private async exchangeCodeForGoogleTokens(code: string, codeVerifier: string) {
    const response = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        code,
        client_id: this.googleClientId,
        client_secret: this.googleClientSecret,
        redirect_uri: this.googleRedirectUri,
        grant_type: 'authorization_code',
        code_verifier: codeVerifier,
      }),
    });

    if (!response.ok) {
      throw new Error(`Google token exchange failed: ${response.statusText}`);
    }

    return response.json();
  }

  private async getGoogleUserInfo(accessToken: string) {
    const response = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to get user info: ${response.statusText}`);
    }

    return response.json();
  }

  private async createAppSession(userData: any) {
    // Create your app's JWT or session token
    // This is just a placeholder
    return 'your_app_jwt_token_here';
  }

  private buildGoogleAuthUrl(params: any): string {
    const searchParams = new URLSearchParams({
      client_id: this.googleClientId,
      redirect_uri: this.googleRedirectUri,
      response_type: 'code',
      scope: 'openid profile email',
      state: params.state,
      code_challenge: params.codeChallenge,
      code_challenge_method: 'S256',
      access_type: 'offline',
      prompt: 'consent'
    });

    // Add any additional parameters
    if (params.appId) {
      searchParams.append('login_hint', `app_${params.appId}`);
    }

    return `https://accounts.google.com/o/oauth2/v2/auth?${searchParams.toString()}`;
  }
}

// Express.js route setup example
export function setupOAuthRoutes(app: any) {
  const oauthHandler = new ServerSideOAuthHandler();

  app.get('/api/auth/google/mobile', (req: any, res: any) => {
    oauthHandler.handleMobileInitiate(req, res);
  });

  app.post('/api/auth/mobile/exchange', (req: any, res: any) => {
    oauthHandler.handleMobileExchange(req, res);
  });

  app.get('/api/auth/google/callback', (req: any, res: any) => {
    oauthHandler.handleGoogleCallback(req, res);
  });
}
