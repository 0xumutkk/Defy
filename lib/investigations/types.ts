export type WalletShape = "circle" | "star";

/**
 * "risky" wins even if the wallet also carries safe tags; "safe" means at
 * least one recognized safe tag and no risky ones; "neutral" means no tags
 * (or only unrecognized ones) — see RISKY_TAGS/SAFE_TAGS in adapter.ts.
 */
export type WalletRiskStatus = "risky" | "safe" | "neutral";

export interface WalletNodeData extends Record<string, unknown> {
  address: string;
  /** Network code this node belongs to (e.g. "eth", "bsc"). Empty string on legacy/unknown nodes. */
  network: string;
  label: string;
  /** Hex color from source data, or "" to fall back to the default style. */
  color: string;
  shape: WalletShape;
  tags?: string[];
  riskStatus: WalletRiskStatus;
}

export interface TransferEdgeData extends Record<string, unknown> {
  /** Flow rendered at the arrow (target) end, i.e. edge.source -> edge.target. */
  amount: number;
  symbol: string;
  txCount: number;
  /** Present only when txs also flow edge.target -> edge.source, rendered at the start-arrow end. */
  reverseAmount?: number;
  reverseTxCount?: number;
  /** Hex stroke color derived from both endpoints' risk status (see adapter.ts). */
  color: string;
}

export interface RawTx {
  to: string;
  from: string;
  hash: string;
  value: number;
  symbol: string;
  timestamp: number;
  value_usd: number;
  contract_address: string;
  network?: string;
}

export interface RawGraphNode {
  name: string;
  color: string;
  shape: string;
  address: string;
  /** Network code associated with this node (e.g. "eth", "bsc"). May be absent on legacy nodes. */
  network?: string;
  visible: boolean;
  position: { x: number; y: number };
  [key: string]: unknown;
}

export interface RawContact {
  address: string;
  tags: string[];
  name: string;
}

export interface InvestigationPayload {
  txs: RawTx[];
  graph_data: RawGraphNode[];
  contacts: RawContact[];
  clusters: unknown[];
}

export interface InvestigationResponse {
  code: number;
  message: string;
  data: InvestigationPayload;
}
