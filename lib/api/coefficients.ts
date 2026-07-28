export interface CoefficientsResponse {
  code: number;
  message: string;
  data: {
    coefficients: Record<string, number>;
    important_coefficients: string[];
    aml_threshold: number;
    default_coefficients: Record<string, number>;
  };
}

export async function getCoefficients(token: string | null): Promise<CoefficientsResponse> {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };
  
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch("/api/coefficients", {
    method: "GET",
    headers,
  });

  if (!response.ok) {
    throw new Error("Failed to fetch coefficients");
  }

  return response.json();
}
