const BASE_URL = "https://test.getdefy.co/v2/auth";

interface LoginResponse {
  code: number;
  message: string;
  data: string;
}

interface ApiErrorResponse {
  message: string;
}

export async function loginRequest(email: string, password: string): Promise<string> {
  const res = await fetch(`${BASE_URL}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const body = (await res.json()) as LoginResponse | ApiErrorResponse;

  if (!res.ok) {
    throw new Error((body as ApiErrorResponse).message || "Login failed");
  }

  return (body as LoginResponse).data;
}

export async function forgotPasswordRequest(email: string): Promise<void> {
  const res = await fetch(`${BASE_URL}/forgot`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });

  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as Partial<ApiErrorResponse>;
    throw new Error(body.message || "Request failed");
  }
}

export async function resetPasswordRequest(token: string, password: string): Promise<void> {
  const res = await fetch(`${BASE_URL}/password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token, password }),
  });

  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as Partial<ApiErrorResponse>;
    throw new Error(body.message || "Reset failed");
  }
}
