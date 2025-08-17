# Development Guide

This guide covers the development workflow for the `@jakobinn/expo-auth-utils` package.

## Package Overview

`@jakobinn/expo-auth-utils` is a secure, reusable NPM package for handling Google OAuth in web applications using the PKCE (Proof Key for Code Exchange) flow. It provides a simple interface for implementing secure Google authentication in any web application.

## Project Structure

```
jakobinn-expo-auth-utils/
├── src/
│   ├── GoogleWebAppOAuth.ts   # Main OAuth class
│   ├── storage.ts             # Session storage helper
│   ├── types.ts               # TypeScript interfaces
│   ├── utils.ts               # PKCE utility functions
│   └── index.ts               # Main exports
├── examples/
│   ├── basic-usage.ts         # Basic usage examples
│   └── server-side-token-exchange.ts  # Server implementation examples
├── package.json               # Package configuration
├── tsconfig.json              # TypeScript configuration
└── README.md                  # Documentation
```

## Development Setup

### Prerequisites

- Node.js 16+ 
- npm or yarn
- TypeScript knowledge

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd jakobinn-expo-auth-utils

# Install dependencies
npm install
```

### Development Commands

```bash
# Build the package
npm run build

# Development mode with watch
npm run dev

# Type checking
npm run type-check

# Clean build artifacts
npm run clean
```

## Architecture

### Core Components

1. **GoogleWebAppOAuth**: Main class that handles the OAuth flow
2. **PKCE Utils**: Functions for generating secure code verifiers and challenges
3. **Storage Helper**: Manages OAuth state during redirects using sessionStorage
4. **Type Definitions**: TypeScript interfaces for configuration and results

### OAuth Flow

1. **Initiation**: User clicks sign-in → `signIn()` method generates PKCE params and redirects to Google
2. **Authorization**: Google authenticates user and redirects back with authorization code
3. **Callback Processing**: `handleRedirect()` method validates state and returns code + verifier
4. **Token Exchange**: Client sends code + verifier to server for final token exchange

### Security Features

- **PKCE Flow**: Prevents authorization code interception
- **State Parameter**: CSRF protection with cryptographically secure random state
- **Session Storage**: Temporary storage that's automatically cleared
- **No Client Secrets**: Package never handles sensitive OAuth credentials

## Testing

### Manual Testing

1. **Build the package**: `npm run build`
2. **Test in a web app**: Import and use in a test web application
3. **Verify OAuth flow**: Test the complete sign-in → callback → token exchange cycle

### Testing Considerations

- Test in different browsers (Chrome, Firefox, Safari, Edge)
- Verify PKCE parameters are correctly generated and validated
- Test error handling (invalid state, missing parameters, etc.)
- Verify session storage is properly managed

## Building and Publishing

### Build Process

The package uses `tsup` for building:

```bash
npm run build
```

This generates:
- `dist/index.js` (ESM)
- `dist/index.cjs` (CommonJS) 
- `dist/index.d.ts` (TypeScript declarations)

### Publishing

```bash
# Build and publish
npm run prepublishOnly
npm publish

# Or use the publish script
npm run publish
```

## Browser Compatibility

The package requires modern browsers with support for:
- Web Crypto API (`crypto.subtle`)
- `sessionStorage`
- `URLSearchParams`
- `TextEncoder`

**Supported browsers**: Chrome 60+, Firefox 55+, Safari 11+, Edge 79+

## Contributing

### Code Style

- Use TypeScript for all new code
- Follow existing naming conventions
- Add JSDoc comments for public methods
- Ensure all exports are properly typed

### Adding Features

1. **Update types**: Add new interfaces to `types.ts`
2. **Implement logic**: Add methods to `GoogleWebAppOAuth` class
3. **Update exports**: Export new types/functions in `index.ts`
4. **Add examples**: Update example files to demonstrate new features
5. **Update docs**: Modify README.md and other documentation

### Breaking Changes

When making breaking changes:
1. Update version number in `package.json`
2. Document changes in `CHANGELOG.md`
3. Update README.md with migration guide
4. Test thoroughly in consuming applications

## Troubleshooting

### Common Issues

1. **Build errors**: Ensure TypeScript configuration includes DOM types
2. **Runtime errors**: Verify browser compatibility requirements
3. **OAuth failures**: Check Google OAuth configuration (client ID, redirect URI)
4. **Type errors**: Ensure all imports/exports are properly typed

### Debug Mode

For debugging, you can:
- Use browser dev tools to inspect sessionStorage
- Add console.log statements in the OAuth flow
- Check network tab for OAuth redirects
- Verify PKCE parameters in the authorization URL

## Resources

- [OAuth 2.0 PKCE RFC](https://tools.ietf.org/html/rfc7636)
- [Google OAuth 2.0 Documentation](https://developers.google.com/identity/protocols/oauth2)
- [Web Crypto API Documentation](https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API)
