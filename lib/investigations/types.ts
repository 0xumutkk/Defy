export type WalletShape = "circle" | "star";

export interface WalletNodeData extends Record<string, unknown> {
  address: string;
  label: string;
  /** Hex color from source data, or "" to fall back to the default style. */
  color: string;
  shape: WalletShape;
  tags?: string[];
}

export interface TransferEdgeData extends Record<string, unknown> {
  /** Flow rendered at the arrow (target) end, i.e. edge.source -> edge.target. */
  amount: number;
  symbol: string;
  txCount: number;
  /** Present only when txs also flow edge.target -> edge.source, rendered at the start-arrow end. */
  reverseAmount?: number;
  reverseTxCount?: number;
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
}

export interface RawGraphNode {
  name: string;
  color: string;
  shape: string;
  address: string;
  visible: boolean;
  position: { x: number; y: number };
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
