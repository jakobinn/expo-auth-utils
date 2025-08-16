# Development Guide

This document provides information for developers who want to contribute to or maintain the `expo-server-auth` package.

## Prerequisites

- Node.js 18+ 
- npm 8+
- Git

## Setup

1. Clone the repository:
```bash
git clone https://github.com/torio/expo-server-auth.git
cd expo-server-auth
```

2. Install dependencies:
```bash
npm install
```

## Development Commands

### Build
```bash
npm run build
```
Builds the package for production with TypeScript declarations.

### Development Mode
```bash
npm run dev
```
Builds the package in watch mode for development.

### Type Checking
```bash
npm run type-check
```
Runs TypeScript compiler to check for type errors without emitting files.

### Clean
```bash
npm run clean
```
Removes the `dist` directory.

## Project Structure

```
├── src/
│   └── index.ts          # Main package entry point
├── examples/
│   ├── basic-usage.ts    # Basic usage examples
│   └── server-side-token-exchange.ts  # Server implementation examples
├── dist/                 # Built package files (generated)
├── scripts/
│   └── publish.sh        # Publishing helper script
├── package.json          # Package configuration
├── tsconfig.json         # TypeScript configuration
├── README.md             # Package documentation
├── CHANGELOG.md          # Version history
└── DEVELOPMENT.md        # This file
```

## Architecture

The package implements a server-brokered OAuth flow:

1. **Client Initialization**: Creates a client with server URL and app scheme
2. **Auth Initiation**: Opens system browser to server's OAuth endpoint
3. **User Consent**: User authenticates with Google via your server
4. **Code Exchange**: Server exchanges Google code for your app's session token
5. **Result**: Client receives the final token and user data

## Key Components

### `SecureMobileOAuthClient`
Main class that handles the OAuth flow. It never directly communicates with Google - only with your server.

### `OAuthError`
Custom error class with error codes for different failure scenarios.

### Configuration
Flexible configuration system supporting custom endpoints, parameters, and strategies.

## Testing

Currently, the package doesn't have automated tests. To test manually:

1. Build the package: `npm run build`
2. Use in a test React Native/Expo project
3. Verify the OAuth flow works end-to-end

## Publishing

### Prerequisites
- Must be on `main` branch
- Working directory must be clean
- Must be logged into npm (`npm login`)

### Using the Publish Script
```bash
./scripts/publish.sh
```

The script will:
- Check prerequisites
- Build the package
- Run type checking
- Show what will be published
- Publish to npm
- Optionally create a git tag

### Manual Publishing
```bash
npm run build
npm publish
```

## Version Management

Follow [Semantic Versioning](https://semver.org/):

- **Patch** (0.1.x): Bug fixes and minor improvements
- **Minor** (0.x.0): New features, backward compatible
- **Major** (x.0.0): Breaking changes

Update `CHANGELOG.md` for each release.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Ensure the build passes: `npm run build`
5. Submit a pull request

## Code Style

- Use TypeScript for all source code
- Follow the existing code style
- Add JSDoc comments for public APIs
- Keep functions focused and single-purpose

## Dependencies

### Peer Dependencies
- `expo-linking`: For deep link handling
- `expo-web-browser`: For system browser authentication
- `react-native`: Core React Native functionality
- `expo`: Expo framework

### Dev Dependencies
- `tsup`: Build tool for TypeScript libraries
- `typescript`: TypeScript compiler

## Security Considerations

- Never expose OAuth client secrets in client code
- Always use HTTPS for server communication
- Implement proper state validation on the server
- Use PKCE for enhanced security
- Set appropriate timeouts for auth flows

## Support

For issues and questions:
- Check the [README.md](./README.md) for usage examples
- Review the [examples](./examples/) directory
- Open an issue on GitHub
- Check the [CHANGELOG.md](./CHANGELOG.md) for recent changes
