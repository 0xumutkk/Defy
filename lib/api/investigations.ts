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

export interface SaveGraphNodePayload {
  address: string;
  network?: string;
  position: { x: number; y: number };
  [key: string]: unknown;
}

export interface SaveGraphResponse {
  code: number;
  message: string;
  data: { id: number } | null;
}

export interface AddressTransactionsResponse {
  code: number;
  message: string;
  data: {
    txs: Array<{
      to: string;
      from: string;
      hash: string;
      value: number;
      symbol: string;
      timestamp: number;
      value_usd: number;
      contract_address: string;
      [key: string]: unknown;
    }>;
    contacts: unknown[];
    clusters: unknown[];
    funded_by: {
      funded_by?: string;
      funding_tx?: string;
      [key: string]: unknown;
    } | null;
  };
}

export interface NetworkInfo {
  name: string;
  code: string;
  symbol: string;
}

export interface SearchAddressResponse {
  code: number;
  message: string;
  data: {
    networks: NetworkInfo[];
  };
}

export interface AddWalletResponse {
  code: number;
  message: string;
  data: null;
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

export async function saveGraphLayout(
  token: string,
  investigationId: number,
  graphData: SaveGraphNodePayload[],
  type = "default"
): Promise<SaveGraphResponse> {
  const res = await fetch(`${BASE_URL}/save`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify({
      id: investigationId,
      graph_data: graphData,
      type,
    }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as { message?: string }).message || "Failed to save graph layout");
  }
  return res.json() as Promise<SaveGraphResponse>;
}

export async function fetchAddressTransactions(
  token: string,
  investigationId: number,
  address: string,
  contractAddress: string = "all",
  network: string = "all"
): Promise<AddressTransactionsResponse> {
  const params = new URLSearchParams({
    id: String(investigationId),
    address,
    contract_address: contractAddress,
    network,
  });
  const res = await fetch(
    `${BASE_URL}/transactions/?${params.toString()}`,
    { headers: authHeaders(token) }
  );
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as { message?: string }).message || "Failed to fetch address transactions");
  }
  return res.json() as Promise<AddressTransactionsResponse>;
}

export async function searchAddress(
  token: string,
  search: string
): Promise<SearchAddressResponse> {
  const params = new URLSearchParams({ search });
  const res = await fetch(`${BASE_URL}/search_address/?${params.toString()}`, {
    headers: authHeaders(token),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as { message?: string }).message || "Failed to search address");
  }
  return res.json() as Promise<SearchAddressResponse>;
}

export async function addWallet(
  token: string,
  investigationId: number,
  address: string,
  network: string
): Promise<AddWalletResponse> {
  const res = await fetch(`${BASE_URL}/add_wallet`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify({
      id: investigationId,
      address,
      network,
    }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as { message?: string }).message || "Failed to add wallet");
  }
  return res.json() as Promise<AddWalletResponse>;
}
