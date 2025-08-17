import { GoogleWebAppOAuth } from '@jakobinn/expo-auth-utils';

// Initialize the OAuth client
const oauth = new GoogleWebAppOAuth({
  clientId: 'your-google-client-id.apps.googleusercontent.com',
  redirectUri: 'https://yourapp.com/auth/callback',
  scopes: ['openid', 'profile', 'email'],
});

// Example: Start the sign-in process
async function handleSignIn() {
  try {
    // This will redirect the user to Google's login page
    await oauth.signIn();
  } catch (error) {
    console.error('Failed to initiate OAuth flow:', error);
  }
}

// Example: Handle the callback (this would be on your callback page)
function handleCallback() {
  try {
    const { code, codeVerifier } = oauth.handleRedirect();
    
    // Now you can send these to your server for token exchange
    console.log('Authorization code:', code);
    console.log('Code verifier:', codeVerifier);
    
    // Example server call:
    // exchangeCodeWithServer(code, codeVerifier);
  } catch (error) {
    console.error('OAuth callback error:', error);
  }
}

// Example: Server-side token exchange function
async function exchangeCodeWithServer(code: string, codeVerifier: string) {
  const response = await fetch('/api/auth/google/exchange', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code, codeVerifier }),
  });
  
  if (!response.ok) {
    throw new Error('Failed to exchange code for token');
  }
  
  const { token, user } = await response.json();
  console.log('Authentication successful!', { token, user });
  return { token, user };
}
