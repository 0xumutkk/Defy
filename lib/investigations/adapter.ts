import { Edge, MarkerType, Node } from "@xyflow/react";
import {
  InvestigationPayload,
  RawContact,
  RawGraphNode,
  TransferEdgeData,
  WalletNodeData,
  WalletShape,
} from "./types";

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
  const graphDataByAddress = toLowerKeyMap(payload.graph_data, (g) => g.address);
  const contactsByAddress = toLowerKeyMap(payload.contacts, (c) => c.address);

  const hiddenAddresses = new Set(
    payload.graph_data.filter((g) => g.visible === false).map((g) => g.address.toLowerCase())
  );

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

    return {
      id: address,
      type: "wallet",
      position: graphEntry?.position ?? fallbackPosition(fallbackIndex, unpositioned.length),
      data: {
        address,
        label: graphEntry?.name || contact?.name || shortenAddress(address),
        color: graphEntry?.color || "",
        shape: (graphEntry?.shape === "star" ? "star" : "circle") as WalletShape,
        tags: contact?.tags,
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

    const [a, b] = [from, to].sort();
    const key = `${a}|${b}`;
    let pair = pairs.get(key);
    if (!pair) {
      pair = { a, b, symbol: tx.symbol, forwardAmount: 0, forwardCount: 0, backwardAmount: 0, backwardCount: 0 };
      pairs.set(key, pair);
    }
    if (from === a) {
      pair.forwardAmount += tx.value;
      pair.forwardCount += 1;
    } else {
      pair.backwardAmount += tx.value;
      pair.backwardCount += 1;
    }
  }

  const round = (value: number) => Math.round(value * 10000) / 10000;

  const edges: Edge<TransferEdgeData>[] = Array.from(pairs.entries()).map(([key, pair]) => {
    const isBidirectional = pair.forwardCount > 0 && pair.backwardCount > 0;
    // a -> b (forward) is the primary direction unless only b -> a happened.
    const forwardIsPrimary = pair.forwardCount > 0;
    const source = forwardIsPrimary ? pair.a : pair.b;
    const target = forwardIsPrimary ? pair.b : pair.a;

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
      },
      markerEnd: { type: MarkerType.ArrowClosed },
      markerStart: isBidirectional ? { type: MarkerType.ArrowClosed } : undefined,
    };
  });

  return { nodes, edges };
}
