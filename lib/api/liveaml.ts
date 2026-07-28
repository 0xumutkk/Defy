const BASE_URL = "/api/liveaml";

export interface AmlListItem {
  address: string;
  aml_webhook: string | null;
  created_at: string;
  has_stream: boolean;
}

export interface AmlListResponse {
  code: number;
  message: string;
  data: AmlListItem[];
  page_count: number;
}

export async function getLiveAmlList(
  token: string,
  page: number,
  limit: number = 5
): Promise<AmlListResponse> {
  const url = `${BASE_URL}/list/?page=${page}&limit=${limit}`;
  const res = await fetch(url, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch live AML list: ${res.statusText}`);
  }

  return res.json();
}
