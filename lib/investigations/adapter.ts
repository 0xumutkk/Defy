import { Edge, Node, MarkerType } from "@xyflow/react";
import {
  InvestigationPayload,
  RawContact,
  RawGraphNode,
  TransferEdgeData,
  WalletNodeData,
  WalletRiskStatus,
  WalletShape,
} from "./types";

function normalizeNetworkCode(net?: string): string {
  if (!net) return "";
  const primary = net.includes(",") ? net.split(",")[0] : net;
  const n = primary.toLowerCase().trim();
  if (n === "ethereum" || n === "eth") return "eth";
  if (n === "binance smart chain" || n === "bsc") return "bsc";
  if (n === "avalanche" || n === "avax") return "avalanche";
  if (n === "polygon" || n === "matic" || n === "pol") return "polygon";
  if (n === "bitcoin" || n === "btc") return "bitcoin";
  if (n === "tron" || n === "trx") return "trx";
  if (n === "solana" || n === "sol") return "solana";
  if (n === "ripple" || n === "xrp") return "xrp";
  if (n === "arbitrum" || n === "arb") return "arbitrum";
  if (n === "optimism" || n === "op") return "optimism";
  return n;
}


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
  // Use lowercase address as the universal Node ID to prevent duplicate nodes across networks
  const graphDataByAddress = new Map<string, RawGraphNode>();
  const networksByAddress = new Map<string, Set<string>>();
  const hiddenAddresses = new Set<string>();

  for (const g of payload.graph_data) {
    const a = g.address.toLowerCase();
    
    // Store the first graph_data entry for position/style fallback
    if (!graphDataByAddress.has(a)) {
      graphDataByAddress.set(a, g);
    }
    // Collect all networks this address is associated with in graph_data
    if (!networksByAddress.has(a)) networksByAddress.set(a, new Set());
    if (g.network) {
      const norm = normalizeNetworkCode(g.network);
      if (norm) networksByAddress.get(a)!.add(norm);
    }
  }

  // Contacts are keyed by address
  const contactsByAddress = toLowerKeyMap(payload.contacts, (c) => c.address);

  // ALWAYS add nodes from graph_data (e.g. manually added wallets)
  const addressesToRender = new Set<string>();
  for (const a of graphDataByAddress.keys()) {
    addressesToRender.add(a);
  }

  // Add nodes from transactions
  for (const tx of payload.txs) {
    const fromA = tx.from.toLowerCase();
    const toA = tx.to.toLowerCase();
    
    addressesToRender.add(fromA);
    addressesToRender.add(toA);
    
    if (tx.network) {
      const norm = normalizeNetworkCode(tx.network);
      if (norm) {
        if (!networksByAddress.has(fromA)) networksByAddress.set(fromA, new Set());
        networksByAddress.get(fromA)!.add(norm);
        
        if (!networksByAddress.has(toA)) networksByAddress.set(toA, new Set());
        networksByAddress.get(toA)!.add(norm);
      }
    }
  }

  const unpositioned = Array.from(addressesToRender).filter((a) => !graphDataByAddress.has(a));

  const nodes: Node<WalletNodeData>[] = Array.from(addressesToRender).map((address) => {
    const graphEntry = graphDataByAddress.get(address);
    const contact = contactsByAddress.get(address);
    const fallbackIndex = unpositioned.indexOf(address);
    
    // Original raw address from graphEntry or fallback to the key
    const rawAddress = graphEntry?.address || address;
    
    // Determine networks to display (comma separated if multiple)
    const netSet = networksByAddress.get(address);
    const networkLabel = netSet && netSet.size > 0 
      ? Array.from(netSet).join(", ") 
      : normalizeNetworkCode(graphEntry?.network);

    return {
      id: address,
      type: "wallet",
      position: graphEntry?.position ?? fallbackPosition(fallbackIndex, unpositioned.length),
      data: {
        address: rawAddress,
        network: networkLabel,
        label: graphEntry?.name || contact?.name || shortenAddress(rawAddress),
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
    const fromId = tx.from.toLowerCase();
    const toId = tx.to.toLowerCase();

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
