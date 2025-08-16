# Expo Server Auth

A secure, server-brokered OAuth client for **Expo/React Native** apps. It uses the recommended native pattern:
-   System browser (`ASWebAuthenticationSession` / Chrome Custom Tabs) via `expo-web-browser`.
-   A server-side PKCE flow.
-   A **one-time code** exchange to securely retrieve tokens.

This package **never** interacts with Google directly and does not handle client secrets, ensuring your app remains secure and compliant with modern OAuth standards.

## Installation

```bash
npm install expo-server-auth

# This package relies on peer dependencies you likely already have:
# expo, expo-linking, expo-web-browser, react-native
```

### Configuration

Ensure your `app.json` (or `app.config.js`) has a deep-link scheme configured:

```json
{
  "expo": {
    "scheme": "com.yourcompany.yourapp"
  }
}
```

## Server Requirements

This client is designed to work with a backend that provides two specific endpoints:

1.  **Initiate Endpoint**: `GET /api/auth/google/mobile`
    -   Receives a `?returnUrl=` query parameter from this client.
    -   Must perform the PKCE challenge generation.
    -   Redirects the user to Google's OAuth consent screen.
    -   After user consent, Google redirects back to your server's callback URL.
    -   Your server then redirects the user back to the provided `returnUrl` with `?code=<one_time_code>&state=<state_value>`.

2.  **Exchange Endpoint**: `POST /api/auth/mobile/exchange`
    -   Receives a JSON body: `{ "code": "...", "state": "..." }`.
    -   Validates the one-time code and state.
    -   Returns a JSON payload with the final session token and user data: `{ "token": "...", "user": { ... } }`.

These are the same endpoints implemented in your backend server.

## Usage

Instantiate the client once and reuse it throughout your app.

```typescript
import { SecureMobileOAuthClient } from 'expo-server-auth';

// --- Configuration (do this once) ---
const oauthClient = new SecureMobileOAuthClient({
  // Your app's deep link scheme
  scheme: 'com.yourcompany.yourapp',

  // The base URL of YOUR authentication server
  serverUrl: 'https://your-auth-server.com',

  // (Optional) Add parameters to every sign-in request.
  // Useful for multi-tenant servers.
  defaultInitiateParams: { appId: 'yourapp' },
});


// --- Triggering Sign-In (e.g., in a component) ---
const handleSignIn = async () => {
  try {
    const { token, user } = await oauthClient.signIn({
      // You can also add params for a specific sign-in call
      // params: { anotherParam: 'value' },
      onSuccess: (data) => console.log('Successfully signed in!', data.user),
      onError: (error) => console.warn('Authentication failed:', error.message),
    });

    // Now you have the token and user object
    // Store them in your app's state management (Zustand, Redux, etc.)

  } catch (error) {
    // This will catch errors if the user cancels or if something else goes wrong.
    // The onError callback is also called.
    console.log('Sign-in process was cancelled or failed.');
  }
};
```

## API

### `new SecureMobileOAuthClient(config)`

Creates a new client instance.

**Config Options:**

| Option                  | Type                      | Required | Description                                                                 |
| ----------------------- | ------------------------- | :------: | --------------------------------------------------------------------------- |
| `scheme`                | `string`                  |   Yes    | Your app's deep link scheme.                                                |
| `serverUrl`             | `string`                  |   Yes    | The base URL of your backend server.                                        |
| `callbackPath`          | `string`                  |    No    | The path for the deep link callback. **Default:** `'auth'`.                 |
| `returnUrlStrategy`     | `'native' \| 'linking'`   |    No    | Strategy for generating the return URL. **Default:** `'native'`.            |
| `endpoints`             | `Partial<OAuthEndpoints>` |    No    | Override default server endpoint paths.                                     |
| `defaultInitiateParams` | `Record<string, any>`     |    No    | Default query params for the `/initiate` endpoint (e.g., `appId`).          |
| `timeoutMs`             | `number`                  |    No    | Timeout in milliseconds for the entire flow. **Default:** `90000`.          |

### `await client.signIn(options)`

Starts the authentication flow.

**Sign-In Options:**

| Option      | Type                         | Description                               |
| ----------- | ---------------------------- | ----------------------------------------- |
| `params`    | `Record<string, any>`        | Extra query params for this specific call.|
| `onSuccess` | `(payload) => void`          | Callback on successful authentication.    |
| `onError`   | `(error) => void`            | Callback on any error or cancellation.    |

**Returns:**
A `Promise<ExchangeResponse>` that resolves with `{ token, user, ... }` or rejects with an `OAuthError`.

**Error Codes:**
- `CANCELLED`: The user closed the browser session.
- `OAUTH_SERVER_ERROR`: Your server or Google returned an error in the URL.
- `MISSING_PARAMS`: The callback URL from your server was missing `code` or `state`.
- `EXCHANGE_FAILED`: The POST request to your `/exchange` endpoint failed.

## Security Features

- **No Client Secrets**: Your app never handles OAuth client secrets
- **PKCE Flow**: Uses Proof Key for Code Exchange for enhanced security
- **One-Time Codes**: Short-lived codes that are exchanged server-side
- **State Validation**: CSRF protection through state parameter validation
- **Ephemeral Sessions**: Uses `preferEphemeralSession` for enhanced privacy
- **Timeout Protection**: Configurable timeout to prevent hanging auth flows

## Development

```bash
# Install dependencies
npm install

# Build the package
npm run build

# Watch mode for development
npm run dev
```

## License

MIT
