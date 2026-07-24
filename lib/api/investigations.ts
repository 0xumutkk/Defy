// Requests go through local Next.js API routes (/app/api/investigate/*) which
// proxy to the upstream server server-side — this avoids CORS issues in the browser.
const BASE_URL = "/api/investigate";

export interface InvestigationListItem {
  id: string; // API returns id as string
  name: string;
  created_at: string;
  updated_at: string;
  [key: string]: unknown;
}

export interface InvestigationListResponse {
  code: number;
  message: string;
  data: InvestigationListItem[];
  /** Total number of pages returned by the API. */
  page_count: number;
}

export interface TokenListItem {
  symbol: string;
  contract_address: string;
  /** Network code (e.g. "eth", "bsc", "all"). */
  network: string;
  /** Total USD volume of transactions for this token in the investigation graph. */
  value_usd: number;
}

export interface TokenListResponse {
  code: number;
  message: string;
  data: TokenListItem[];
  /** The contract_address the backend last used for this investigation (e.g. "all"). */
  last_selected_contract: string;
  /** The network the backend last used for this investigation (e.g. "eth", "all"). */
  last_selected_network: string;
}

export interface InvestigationDetailResponse {
  code: number;
  message: string;
  data: {
    txs: unknown[];
    graph_data: unknown[];
    contacts: unknown[];
    clusters: unknown[];
  };
}

function authHeaders(token: string): Record<string, string> {
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
}

export async function fetchInvestigationList(
  token: string,
  page = 1,
  limit = 20
): Promise<InvestigationListResponse> {
  const res = await fetch(
    `${BASE_URL}/list/?page=${page}&limit=${limit}`,
    { headers: authHeaders(token) }
  );
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as { message?: string }).message || "Failed to fetch investigations");
  }
  return res.json() as Promise<InvestigationListResponse>;
}

export async function fetchTokenList(
  token: string,
  investigationId: number
): Promise<TokenListResponse> {
  const res = await fetch(
    `${BASE_URL}/token_list/?id=${investigationId}`,
    { headers: authHeaders(token) }
  );
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as { message?: string }).message || "Failed to fetch token list");
  }
  return res.json() as Promise<TokenListResponse>;
}

export async function fetchInvestigationDetail(
  token: string,
  investigationId: number,
  contractAddress: string = "all",
  network: string = "all"
): Promise<InvestigationDetailResponse> {
  const params = new URLSearchParams({
    id: String(investigationId),
    contract_address: contractAddress,
    network,
  });
  const res = await fetch(
    `${BASE_URL}/get/?${params.toString()}`,
    { headers: authHeaders(token) }
  );
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as { message?: string }).message || "Failed to fetch investigation detail");
  }
  return res.json() as Promise<InvestigationDetailResponse>;
}
