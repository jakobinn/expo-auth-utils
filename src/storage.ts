const STORAGE_KEY = 'jakobinn_oauth_pkce';

interface StoredState {
  codeVerifier: string;
  state: string;
}

export const storage = {
  set: (data: StoredState): void => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  },
  get: (): StoredState | null => {
    const data = sessionStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : null;
  },
  clear: (): void => {
    sessionStorage.removeItem(STORAGE_KEY);
  },
};
