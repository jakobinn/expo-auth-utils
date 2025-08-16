import { SecureMobileOAuthClient } from 'expo-server-auth';

// Example configuration for a React Native app
const oauthClient = new SecureMobileOAuthClient({
  // Your app's deep link scheme from app.json
  scheme: 'com.yourcompany.yourapp',
  
  // Your authentication server URL
  serverUrl: 'https://your-auth-server.com',
  
  // Optional: Add default parameters for every sign-in request
  defaultInitiateParams: { 
    appId: 'yourapp',
    version: '1.0.0'
  },
  
  // Optional: Custom callback path (defaults to 'auth')
  callbackPath: 'oauth-callback',
  
  // Optional: Custom timeout (defaults to 90 seconds)
  timeoutMs: 120000,
});

// Example usage in a React component
export const useGoogleSignIn = () => {
  const signIn = async () => {
    try {
      const { token, user, expiresIn } = await oauthClient.signIn({
        // Optional: Add specific parameters for this sign-in request
        params: { 
          loginHint: 'user@example.com',
          prompt: 'select_account'
        },
        
        // Optional: Success callback
        onSuccess: (data) => {
          console.log('✅ Sign-in successful!', data);
          // Store token in secure storage
          // Update app state
          // Navigate to authenticated screen
        },
        
        // Optional: Error callback
        onError: (error) => {
          console.warn('❌ Sign-in failed:', error.message);
          // Show error message to user
          // Reset loading state
        }
      });
      
      // Handle successful authentication
      console.log('User authenticated:', user);
      console.log('Session token:', token);
      console.log('Expires in:', expiresIn, 'seconds');
      
      return { token, user, expiresIn };
      
    } catch (error) {
      if (error instanceof Error) {
        console.error('Sign-in error:', error.message);
        
        // Handle specific error types
        if (error.message.includes('CANCELLED')) {
          console.log('User cancelled the sign-in process');
        } else if (error.message.includes('TIMEOUT')) {
          console.log('Sign-in process timed out');
        }
      }
      
      throw error;
    }
  };

  return { signIn };
};

// Example: Using the client directly
export const handleDirectSignIn = async () => {
  try {
    // Get the URL that will be opened in the browser
    const authUrl = oauthClient.getInitiateUrl({ 
      customParam: 'value' 
    });
    console.log('Auth URL:', authUrl);
    
    // Get the return URL that your server will redirect to
    const returnUrl = oauthClient.getReturnUrl();
    console.log('Return URL:', returnUrl);
    
    // Start the sign-in process
    const result = await oauthClient.signIn();
    return result;
    
  } catch (error) {
    console.error('Direct sign-in failed:', error);
    throw error;
  }
};
