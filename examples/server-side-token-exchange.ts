// This example shows how to handle the server-side token exchange
// after receiving the authorization code and code verifier from the web client

import type { AuthResult } from '@jakobinn/expo-auth-utils';

// Example server endpoint handler (Express.js, Next.js API route, etc.)
export async function handleGoogleTokenExchange(req: Request): Promise<Response> {
  try {
    const { code, codeVerifier } = await req.json() as AuthResult;
    
    if (!code || !codeVerifier) {
      return new Response(
        JSON.stringify({ error: 'Missing code or codeVerifier' }), 
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Exchange the authorization code for tokens with Google
    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        client_id: process.env.GOOGLE_CLIENT_ID!,
        client_secret: process.env.GOOGLE_CLIENT_SECRET!,
        code,
        code_verifier: codeVerifier,
        grant_type: 'authorization_code',
        redirect_uri: process.env.GOOGLE_REDIRECT_URI!,
      }),
    });

    if (!tokenResponse.ok) {
      const errorText = await tokenResponse.text();
      console.error('Google token exchange failed:', errorText);
      return new Response(
        JSON.stringify({ error: 'Failed to exchange code for token' }), 
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const tokens = await tokenResponse.json();
    
    // Get user information using the access token
    const userResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: {
        Authorization: `Bearer ${tokens.access_token}`,
      },
    });

    if (!userResponse.ok) {
      return new Response(
        JSON.stringify({ error: 'Failed to fetch user info' }), 
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const userInfo = await userResponse.json();

    // Create a JWT or session token for your app
    const sessionToken = await createSessionToken(userInfo);
    
    // Return the session token and user info to the client
    return new Response(
      JSON.stringify({
        token: sessionToken,
        user: userInfo,
        expiresIn: tokens.expires_in,
      }), 
      { 
        status: 200, 
        headers: { 'Content-Type': 'application/json' } 
      }
    );

  } catch (error) {
    console.error('Token exchange error:', error);
    return new Response(
      JSON.stringify({ error: 'Internal server error' }), 
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}

// Example function to create a session token (implement based on your auth system)
async function createSessionToken(userInfo: any): Promise<string> {
  // This is where you'd implement your JWT signing logic
  // or create a session in your database
  // For now, we'll return a placeholder
  
  const payload = {
    sub: userInfo.id,
    email: userInfo.email,
    name: userInfo.name,
    picture: userInfo.picture,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + (60 * 60 * 24), // 24 hours
  };
  
  // In a real implementation, you'd sign this with your JWT secret
  // return jwt.sign(payload, process.env.JWT_SECRET!);
  
  // For demonstration purposes, return a base64 encoded version
  return btoa(JSON.stringify(payload));
}

// Example Next.js API route usage:
/*
// pages/api/auth/google/exchange.ts
import { handleGoogleTokenExchange } from './server-side-token-exchange';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  
  const response = await handleGoogleTokenExchange(req as any);
  const data = await response.json();
  
  res.status(response.status).json(data);
}
*/
