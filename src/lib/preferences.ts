export type StoredAuthState = {
  accessToken: string | null;
  refreshToken?: string | null;
  expiresAt?: number | null;
  scope?: string | null;
  apiOrigin?: string;
};

const API_ORIGIN_KEY = "landscape.apiOrigin";
export const AUTH_KEY = "landscape.auth";
const DEFAULT_API_ORIGIN = "http://localhost:8000";

export function readApiOrigin(): string {
  return window.localStorage.getItem(API_ORIGIN_KEY) ?? DEFAULT_API_ORIGIN;
}

export function writeApiOrigin(origin: string): void {
  window.localStorage.setItem(API_ORIGIN_KEY, origin);
}

export function readAuthState(): StoredAuthState {
  const raw = window.localStorage.getItem(AUTH_KEY);
  if (!raw) {
    return { accessToken: null };
  }

  try {
    const parsed = JSON.parse(raw) as Partial<StoredAuthState>;
    return { accessToken: parsed.accessToken ?? null };
  } catch {
    return { accessToken: null };
  }
}

export function writeAuthState(authState: StoredAuthState): void {
  window.localStorage.setItem(AUTH_KEY, JSON.stringify(authState));
}

export function clearAuthState(): void {
  window.localStorage.removeItem(AUTH_KEY);
}
