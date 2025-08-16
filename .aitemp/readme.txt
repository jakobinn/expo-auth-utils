# @torio/secure-google-oauth

A secure mobile Google OAuth helper for Expo/React Native applications that implements PKCE (Proof Key for Code Exchange) and one-time-code exchange via your server.

## Features

- 🔐 **PKCE Flow**: Implements OAuth 2.0 PKCE for enhanced security
- 🚀 **Expo/React Native Ready**: Built specifically for mobile applications
- 🔒 **Server-Side Exchange**: Secure code exchange through your backend
- 📱 **Mobile Optimized**: Uses `expo-web-browser` for optimal mobile experience
- 🎯 **TypeScript**: Full TypeScript support with type definitions

## Installation

```bash
npm install @torio/secure-google-oauth
```

## Peer Dependencies

This package requires the following peer dependencies:
- `expo-linking`
- `expo-web-browser`
- `react-native`
- `expo`

## Usage

```typescript
import { GoogleOAuth } from '@torio/secure-google-oauth';

const oauth = new GoogleOAuth({
  clientId: 'your-google-client-id',
  redirectUri: 'your-app-scheme://oauth/callback',
  scopes: ['openid', 'profile', 'email']
});

// Start OAuth flow
const authResult = await oauth.authenticate();

// Exchange code for tokens on your server
const tokens = await exchangeCodeOnServer(authResult.code);
```

## Security Features

- **PKCE**: Prevents authorization code interception attacks
- **One-time Codes**: Codes can only be used once and expire quickly
- **Server Exchange**: Sensitive token exchange happens on your secure backend

## License

MIT
