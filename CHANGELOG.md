# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Initial package structure
- Server-brokered OAuth client implementation
- PKCE flow support
- TypeScript definitions
- Comprehensive documentation and examples

## [0.1.0] - 2024-12-19

### Added
- `SecureMobileOAuthClient` class for secure mobile OAuth
- Server-brokered authentication flow
- PKCE (Proof Key for Code Exchange) support
- Deep link handling with configurable schemes
- Timeout protection for auth flows
- Comprehensive error handling with `OAuthError` class
- Support for custom server endpoints
- Configurable return URL strategies
- TypeScript support with full type definitions
- ESM and CommonJS module support
- Example implementations for both client and server sides

### Features
- **Secure by Design**: Never handles OAuth client secrets
- **Mobile Optimized**: Uses `expo-web-browser` for optimal mobile experience
- **Flexible Configuration**: Supports custom server URLs, endpoints, and parameters
- **Error Handling**: Comprehensive error codes and user-friendly error messages
- **Cross-Platform**: Works with Expo and React Native applications

### Technical Details
- Built with `tsup` for optimal bundle sizes
- Dual module format support (ESM + CommonJS)
- TypeScript declaration files included
- Peer dependencies for Expo/React Native packages
- No runtime dependencies (only peer dependencies)

## Installation

```bash
npm install expo-server-auth
```

## Usage

```typescript
import { SecureMobileOAuthClient } from 'expo-server-auth';

const oauthClient = new SecureMobileOAuthClient({
  scheme: 'com.yourapp.scheme',
  serverUrl: 'https://your-server.com'
});

const { token, user } = await oauthClient.signIn();
```

## Documentation

See [README.md](./README.md) for comprehensive documentation and examples.
