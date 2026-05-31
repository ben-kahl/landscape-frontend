export type StoredAuthState = {
  accessToken: string | null;
};

const API_ORIGIN_KEY = "landscape.apiOrigin";
const AUTH_KEY = "landscape.auth";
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
