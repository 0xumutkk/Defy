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

export interface AmlSearchResponse {
  code: number;
  message: string;
  data: AmlListItem[];
}

export async function searchLiveAml(
  token: string,
  searchQuery: string
): Promise<AmlSearchResponse> {
  const url = `${BASE_URL}/search/?search=${encodeURIComponent(searchQuery)}`;
  const res = await fetch(url, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch live AML search: ${res.statusText}`);
  }

  return res.json();
}

export async function deleteLiveAmlWallet(
  token: string,
  address: string
): Promise<{ code: number; message: string; data: any }> {
  const url = `${BASE_URL}/delete/?address=${encodeURIComponent(address)}`;
  const res = await fetch(url, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (!res.ok) {
    throw new Error(`Failed to delete live AML wallet: ${res.statusText}`);
  }

  return res.json();
}
