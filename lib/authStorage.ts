const STORAGE_KEY = "defy.auth.session";

export function saveSession(token: string) {
  localStorage.setItem(STORAGE_KEY, token);
}

export function clearSession() {
  localStorage.removeItem(STORAGE_KEY);
}

export function readSession(): string | null {
  return localStorage.getItem(STORAGE_KEY);
}
