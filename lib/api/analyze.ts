export interface AnalyzeAmlResponse {
  code: number;
  message: string;
  data: {
    score: number;
    risky_tags: Record<string, boolean>;
    nonrisky_tags: Record<string, boolean>;
    risky_addresses: Array<{
      address: string;
      name: string;
      source: string | null;
      tag: string;
      is_whitelisted?: boolean;
      volume: number;
    }>;
    nonrisky_addresses: Array<{
      address: string;
      name: string;
      source: string | null;
      tag: string;
      volume: number;
    }>;
    threshold: {
      low: number;
      modarate: number;
      high: number;
    };
    address_name: string;
    all_names: string[];
    funded_by: string | null;
    support: number;
    is_whitelisted: boolean;
  };
}

export interface AnalyzeNetworksResponse {
  code: number;
  message: string;
  data: Array<{
    name: string;
    symbol: string;
    coin: string;
    code: string;
    has_token: boolean;
    scan_site_url: string;
  }>;
}

export async function getAnalyzeNetworks(token: string | null, address: string): Promise<AnalyzeNetworksResponse> {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };
  
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`/api/analyze/dashboard/networks?address=${address}`, {
    method: "GET",
    headers,
  });

  if (!response.ok) {
    throw new Error("Failed to fetch analyze networks data");
  }

  return response.json();
}

export async function getAnalyzeAml(token: string | null, address: string, network: string = "eth"): Promise<AnalyzeAmlResponse> {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };
  
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`/api/analyze/dashboard/aml?address=${address}&network=${network}`, {
    method: "GET",
    headers,
  });

  if (!response.ok) {
    throw new Error("Failed to fetch analyze aml data");
  }

  return response.json();
}

export async function getAnalyzeAmlFast(token: string | null, address: string, network: string = "eth"): Promise<AnalyzeAmlResponse> {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };
  
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`/api/analyze/dashboard/aml_fast?address=${address}&network=${network}`, {
    method: "GET",
    headers,
  });

  if (!response.ok) {
    throw new Error("Failed to fetch analyze aml fast data");
  }

  return response.json();
}

export interface AnalyzeWalletDetailResponse {
  code: number;
  message: string;
  data: {
    first_tx_date: number;
    last_tx_date: number;
    tx_count: number;
    token_transfers: any;
    nft_transfers: any;
    total_volume: string;
    incoming_volume: string;
    outgoing_volume: string;
    avg_tx_value: string;
    avg_incoming_value: string;
    avg_outgoing_value: string;
    median_value: string;
    total_volume_usd: string;
    incoming_volume_usd: string;
    outgoing_volume_usd: string;
    avg_tx_value_usd: string;
    avg_incoming_value_usd: string;
    avg_outgoing_value_usd: string;
    median_value_usd: string;
    incoming_analyze: Array<{
      tag: string;
      ratio: number;
      volume: string;
    }>;
    outgoing_analyze: Array<{
      tag: string;
      ratio: number;
      volume: string;
    }>;
  }
}

export async function getAnalyzeWalletDetail(token: string | null, address: string, network: string = "eth"): Promise<AnalyzeWalletDetailResponse> {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };
  
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`/api/analyze/dashboard/wallet_detail?address=${address}&network=${network}`, {
    method: "GET",
    headers,
  });

  if (!response.ok) {
    throw new Error("Failed to fetch analyze wallet detail data");
  }

  return response.json();
}

export interface AnalyzeTokenListResponse {
  code: number;
  message: string;
  data: Array<{
    network: string;
    chain_id: number;
    name: string;
    symbol: string;
    contract_address: string;
    value: number;
    price: number | null;
    amount_usd: number;
  }>;
}

export async function getAnalyzeTokenList(token: string | null, address: string, network: string = "eth"): Promise<AnalyzeTokenListResponse> {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };
  
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`/api/analyze/dashboard/token_list?address=${address}&network=${network}`, {
    method: "GET",
    headers,
  });

  if (!response.ok) {
    throw new Error("Failed to fetch analyze token list data");
  }

  return response.json();
}

export interface AnalyzeTagsResponse {
  code: number;
  message: string;
  data: Array<{
    id: string;
    name: string;
    tag: string;
  }>;
}

export async function getAnalyzeTags(token: string | null): Promise<AnalyzeTagsResponse> {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };
  
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const response = await fetch(`/api/analyze/dashboard/tags`, {
    method: "GET",
    headers,
  });

  if (!response.ok) {
    throw new Error("Failed to fetch tags");
  }

  return response.json();
}
