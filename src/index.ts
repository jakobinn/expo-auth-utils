// Import everything
import { GoogleWebAppOAuth } from './GoogleWebAppOAuth';
import { GoogleMobileAppOAuth } from './GoogleMobileAppOAuth';
import { WebGoogleOAuthConfig, MobileGoogleOAuthConfig } from './types';

// Re-export all the types so the consumer can use them
export * from './types';

// Define a type for the universal class
export type UniversalGoogleOAuth = GoogleWebAppOAuth | GoogleMobileAppOAuth;

// Define a type for the universal config
export type UniversalGoogleOAuthConfig = WebGoogleOAuthConfig | MobileGoogleOAuthConfig;

// Platform detection function that works without direct React Native imports
function getPlatform(): 'web' | 'native' {
  // Check if we're in a web environment
  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    return 'web';
  }
  
  // Check if we're in a React Native environment
  if (typeof global !== 'undefined' && global.navigator?.product === 'ReactNative') {
    return 'native';
  }
  
  // Default to web for Node.js environments
  return 'web';
}

// Create and export a factory function. This is the recommended way to use the package.
export function createGoogleOAuth(config: UniversalGoogleOAuthConfig): UniversalGoogleOAuth {
  const platform = getPlatform();
  
  if (platform === 'web') {
    // On web, we need the web-specific config
    return new GoogleWebAppOAuth(config as WebGoogleOAuthConfig);
  } else {
    // On native, we need the mobile-specific config
    return new GoogleMobileAppOAuth(config as MobileGoogleOAuthConfig);
  }
}