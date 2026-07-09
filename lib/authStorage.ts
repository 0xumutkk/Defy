const STORAGE_KEY = "defy.auth.session";

interface StoredSession {
  email: string;
}

export function saveSession(email: string) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ email } satisfies StoredSession));
}

export function clearSession() {
  localStorage.removeItem(STORAGE_KEY);
}

export function readSession(): StoredSession | null {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as StoredSession;
  } catch {
    return null;
  }
}
