import { Edge, MarkerType, Node } from "@xyflow/react";
import {
  InvestigationPayload,
  RawContact,
  RawGraphNode,
  TransferEdgeData,
  WalletNodeData,
  WalletRiskStatus,
  WalletShape,
} from "./types";

// Tag vocabulary used to classify a wallet's risk status. A wallet carrying
// any risky tag is "risky" even if it also carries safe tags; "safe" needs
// at least one recognized safe tag and zero risky ones; anything else
// (no tags, or only unrecognized ones) is "neutral".
export const RISKY_TAGS = new Set([
  "mixer",
  "fake_kyc",
  "cybercrime",
  "new_wallet",
  "sanctioned",
  "financial_crime",
  "stealing_attack",
  "money_laundering",
  "gambling_accounts",
  "phishing_activities",
  "blackmail_activities",
  "darkweb_transactions",
  "blacklist_tokens",
  "blacklist_accounts",
  "gambling",
  "ofac",
  "terrorist_financing",
  "ransomware",
  "drug_vendor",
  "scam",
]);

export const SAFE_TAGS = new Set([
  "exchange",
  "defi",
  "ecommerce",
  "dex",
  "dapp",
  "wallet",
  "dao",
  "social",
  "airdrop",
  "nft",
  "fund",
  "token",
]);

// Some contact tags carry a "direct_" qualifier (e.g. "direct_money_laundering"
// alongside plain "exchange") — normalize it away so both forms match the
// same vocabulary entry.
function normalizeTag(tag: string): string {
  return tag.toLowerCase().replace(/^direct_/, "");
}

function classifyWalletRisk(tags: string[] | undefined): WalletRiskStatus {
  if (!tags || tags.length === 0) return "neutral";
  const normalized = tags.map(normalizeTag);
  if (normalized.some((tag) => RISKY_TAGS.has(tag))) return "risky";
  if (normalized.some((tag) => SAFE_TAGS.has(tag))) return "safe";
  return "neutral";
}

// Risky wins if either endpoint is risky. Blue covers both-safe AND
// safe-with-untagged (no risky endpoint, at least one recognized-safe one).
// Gray is left only for two untagged/unrecognized endpoints with no safe or
// risky tag at all.
function edgeColorForRisk(a: WalletRiskStatus, b: WalletRiskStatus): string {
  if (a === "risky" || b === "risky") return "#ef4444"; // red-500
  if (a === "safe" || b === "safe") return "#3b82f6"; // blue-500
  return "#94a3b8"; // slate-400
}

function shortenAddress(address: string): string {
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}

function toLowerKeyMap<T>(items: T[], getKey: (item: T) => string): Map<string, T> {
  const map = new Map<string, T>();
  for (const item of items) map.set(getKey(item).toLowerCase(), item);
  return map;
}

// Wallets with no graph_data entry get spread evenly on a ring around the
// origin instead of literally stacking on (0, 0).
function fallbackPosition(index: number, total: number) {
  const angle = (index / Math.max(total, 1)) * 2 * Math.PI;
  const radius = 260;
  return { x: Math.round(Math.cos(angle) * radius), y: Math.round(Math.sin(angle) * radius) };
}

export function buildInvestigationGraph(payload: InvestigationPayload): {
  nodes: Node<WalletNodeData>[];
  edges: Edge<TransferEdgeData>[];
} {
  // Build lookup maps keyed by lowercase address.
  // In multichain scenarios the same address may appear on multiple networks
  // as separate graph_data entries; the last one wins for position/style —
  // this is acceptable because per-network filtering on /get means only one
  // network's nodes are present in a filtered payload.
  const graphDataByAddress = toLowerKeyMap(payload.graph_data, (g) => g.address);
  const contactsByAddress = toLowerKeyMap(payload.contacts, (c) => c.address);

  // Build a richer map that also preserves the network for node ID generation.
  // Key: lowercase address  →  Value: graph node (with optional network field)
  const graphNodeByAddress = new Map<string, RawGraphNode>();
  for (const g of payload.graph_data) {
    graphNodeByAddress.set(g.address.toLowerCase(), g);
  }

  const hiddenAddresses = new Set(
    payload.graph_data.filter((g) => g.visible === false).map((g) => g.address.toLowerCase())
  );

  // Helper: produce a stable node ID.
  // If the graph node carries a network code, use "address-network" so that
  // the same address on ETH and BSC become distinct nodes when both are present.
  function nodeId(address: string): string {
    const net = graphNodeByAddress.get(address)?.network;
    return net ? `${address}-${net}` : address;
  }

  const addresses = new Set<string>();
  for (const tx of payload.txs) {
    const from = tx.from.toLowerCase();
    const to = tx.to.toLowerCase();
    if (!hiddenAddresses.has(from)) addresses.add(from);
    if (!hiddenAddresses.has(to)) addresses.add(to);
  }

  const unpositioned = Array.from(addresses).filter((a) => !graphDataByAddress.has(a));

  const nodes: Node<WalletNodeData>[] = Array.from(addresses).map((address) => {
    const graphEntry: RawGraphNode | undefined = graphDataByAddress.get(address);
    const contact: RawContact | undefined = contactsByAddress.get(address);
    const fallbackIndex = unpositioned.indexOf(address);
    const network = graphEntry?.network ?? "";

    return {
      id: nodeId(address),
      type: "wallet",
      position: graphEntry?.position ?? fallbackPosition(fallbackIndex, unpositioned.length),
      data: {
        address,
        network,
        label: graphEntry?.name || contact?.name || shortenAddress(address),
        color: graphEntry?.color || "",
        shape: (graphEntry?.shape === "star" ? "star" : "circle") as WalletShape,
        tags: contact?.tags,
        riskStatus: classifyWalletRisk(contact?.tags),
      },
    };
  });

  // Grouped per unordered wallet pair so an A->B / B->A round trip becomes
  // one edge with an arrowhead on each end, instead of two overlapping edges.
  interface PairAccumulator {
    a: string;
    b: string;
    symbol: string;
    forwardAmount: number;
    forwardCount: number;
    backwardAmount: number;
    backwardCount: number;
  }

  const pairs = new Map<string, PairAccumulator>();
  for (const tx of payload.txs) {
    const from = tx.from.toLowerCase();
    const to = tx.to.toLowerCase();
    if (hiddenAddresses.has(from) || hiddenAddresses.has(to)) continue;

    // Use the multichain-aware node IDs so edges connect the correct nodes.
    const fromId = nodeId(from);
    const toId = nodeId(to);
    const [a, b] = [fromId, toId].sort();
    const key = `${a}|${b}`;
    let pair = pairs.get(key);
    if (!pair) {
      pair = { a, b, symbol: tx.symbol, forwardAmount: 0, forwardCount: 0, backwardAmount: 0, backwardCount: 0 };
      pairs.set(key, pair);
    }
    if (fromId === a) {
      pair.forwardAmount += tx.value;
      pair.forwardCount += 1;
    } else {
      pair.backwardAmount += tx.value;
      pair.backwardCount += 1;
    }
  }

  const round = (value: number) => Math.round(value * 10000) / 10000;
  const riskByAddress = new Map(nodes.map((node) => [node.id, node.data.riskStatus]));

  const edges: Edge<TransferEdgeData>[] = Array.from(pairs.entries()).map(([key, pair]) => {
    const isBidirectional = pair.forwardCount > 0 && pair.backwardCount > 0;
    // a -> b (forward) is the primary direction unless only b -> a happened.
    const forwardIsPrimary = pair.forwardCount > 0;
    const source = forwardIsPrimary ? pair.a : pair.b;
    const target = forwardIsPrimary ? pair.b : pair.a;

    const color = edgeColorForRisk(
      riskByAddress.get(source) ?? "neutral",
      riskByAddress.get(target) ?? "neutral"
    );

    return {
      id: `edge-${key}`,
      source,
      target,
      type: "floating",
      data: {
        amount: round(forwardIsPrimary ? pair.forwardAmount : pair.backwardAmount),
        symbol: pair.symbol,
        txCount: forwardIsPrimary ? pair.forwardCount : pair.backwardCount,
        reverseAmount: isBidirectional ? round(pair.backwardAmount) : undefined,
        reverseTxCount: isBidirectional ? pair.backwardCount : undefined,
        color,
      },
      markerEnd: { type: MarkerType.ArrowClosed, color },
      markerStart: isBidirectional ? { type: MarkerType.ArrowClosed, color } : undefined,
    };
  });

  return { nodes, edges };
}
