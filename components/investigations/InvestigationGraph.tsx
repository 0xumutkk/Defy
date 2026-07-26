"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Background,
  Controls,
  EdgeTypes,
  MiniMap,
  NodeTypes,
  ReactFlow,
  ReactFlowProvider,
  useEdgesState,
  useNodesState,
  Node,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import WalletNode from "./WalletNode";
import TransferEdge from "./TransferEdge";
import { buildInvestigationGraph } from "@/lib/investigations/adapter";
import { InvestigationPayload, WalletNodeData } from "@/lib/investigations/types";
import { useAppSelector } from "@/store/hooks";
import { useAuth } from "@/hooks/useAuth";
import { saveGraphLayout } from "@/lib/api/investigations";
import { TokenPicker } from "./TokenPicker";
import { WalletTxDrawer } from "./WalletTxDrawer";
import { WalletSearch } from "./WalletSearch";

function normalizeNetworkCode(net?: string): string | undefined {
  if (!net) return undefined;
  const n = net.toLowerCase().trim();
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

const nodeTypes: NodeTypes = { wallet: WalletNode };
const edgeTypes: EdgeTypes = { floating: TransferEdge };

function InvestigationGraphInner({
  payload,
  onSelectNode,
  onNodesChangeRef,
}: {
  payload: InvestigationPayload;
  onSelectNode: (nodeData: WalletNodeData) => void;
  onNodesChangeRef: React.MutableRefObject<(() => Node<WalletNodeData>[]) | null>;
}) {
  const { nodes: initialNodes, edges: initialEdges } = useMemo(
    () => buildInvestigationGraph(payload),
    [payload]
  );

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  // Expose current nodes to parent ref for Save feature
  useEffect(() => {
    onNodesChangeRef.current = () => nodes;
  }, [nodes, onNodesChangeRef]);

  // Kullanıcının drag ettiği pozisyonları kalıcı olarak sakla.
  // Token değişimlerinde bu ref'ten pozisyonları geri yükleriz.
  const savedPositions = useRef<Map<string, { x: number; y: number }>>(new Map());

  // Aktif node'ların her render'daki pozisyonunu kaydet.
  // Bu sayede token değişmeden önce son pozisyonlar elimizde olur.
  useEffect(() => {
    nodes.forEach((n) => {
      savedPositions.current.set(n.id, n.position);
    });
  });

  // İlk render'ı atla (useNodesState zaten initialNodes ile başlar)
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    // Token değişti: edge'leri güncelle.
    setEdges(initialEdges);
    // Node data'sını güncelle ama pozisyonları savedPositions ref'inden al.
    setNodes((prev) => {
      const newNodeMap = new Map(initialNodes.map((n) => [n.id, n]));
      const updated = prev
        .filter((n) => newNodeMap.has(n.id))
        .map((n) => {
          const savedPos = savedPositions.current.get(n.id);
          return {
            ...n,
            // Pozisyonu önce savedPositions'dan al, yoksa prev'deki pozisyonu koru
            position: savedPos ?? n.position,
            data: newNodeMap.get(n.id)!.data,
          };
        });
      const existingIds = new Set(prev.map((n) => n.id));
      // Yeni eklenen node'lar için de savedPositions'a bak.
      // Bu node'lar başka bir token'da yoktu ama önceden hareket ettirilmiş olabilir.
      const added = initialNodes
        .filter((n) => !existingIds.has(n.id))
        .map((n) => {
          const savedPos = savedPositions.current.get(n.id);
          return savedPos ? { ...n, position: savedPos } : n;
        });
      return [...updated, ...added];
    });
  // Yalnızca initialNodes/initialEdges referansı değiştiğinde çalış
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialNodes, initialEdges]);

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      onNodeClick={(_, node) => {
        if (node.data) {
          onSelectNode(node.data as WalletNodeData);
        }
      }}
      nodeTypes={nodeTypes}
      edgeTypes={edgeTypes}
      nodesDraggable
      nodesConnectable={false}
      fitView
      fitViewOptions={{ padding: 0.3 }}
      proOptions={{ hideAttribution: true }}
    >
      <Background />
      <Controls />
      <MiniMap pannable zoomable className="!bg-white" />
    </ReactFlow>
  );
}

export function InvestigationGraph() {
  const { token } = useAuth();
  const { graphPayload, detailLoading, detailError, selectedId, selectedToken, selectedNetwork } =
    useAppSelector((s) => s.investigation);

  const [selectedNode, setSelectedNode] = useState<WalletNodeData | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const getNodesRef = useRef<(() => Node<WalletNodeData>[]) | null>(null);

  const handleSave = async () => {
    if (!token || !selectedId || !getNodesRef.current || !graphPayload) return;
    const currentNodes = getNodesRef.current();
    if (!currentNodes || currentNodes.length === 0) return;

    setSaving(true);
    setSaveError(null);
    setSaveSuccess(false);

    try {
      const graphData = [];
      const updatedAddresses = new Set<string>();

      // Update positions for all existing graph_data entries based on the unified nodes
      for (const g of graphPayload.graph_data) {
        const address = g.address.toLowerCase();
        const activeNode = currentNodes.find((n) => n.id === address);
        if (activeNode) {
          const fallbackNetStr = activeNode.data.network || "";
          const fallbackPrimary = fallbackNetStr.includes(",") ? fallbackNetStr.split(",")[0].trim() : fallbackNetStr;
          
          graphData.push({
            ...g,
            network: normalizeNetworkCode(g.network) || normalizeNetworkCode(fallbackPrimary) || undefined,
            position: { x: Math.round(activeNode.position.x), y: Math.round(activeNode.position.y) },
            visible: true,
          });
          updatedAddresses.add(address);
        } else {
          // Node is not currently on screen (might be filtered out) - preserve exactly as is
          graphData.push({
            ...g,
            network: normalizeNetworkCode(g.network) || undefined
          });
        }
      }

      // Add any nodes that are actively on screen but didn't exist in graphPayload.graph_data at all
      for (const n of currentNodes) {
        const address = n.id;
        if (!updatedAddresses.has(address)) {
          const netStr = n.data.network || "";
          const primaryNetwork = netStr.includes(",") ? netStr.split(",")[0].trim() : netStr;
          graphData.push({
            name: n.data.label,
            address: n.data.address,
            network: normalizeNetworkCode(primaryNetwork) || undefined,
            position: { x: Math.round(n.position.x), y: Math.round(n.position.y) },
            visible: true,
            color: n.data.color || "",
            shape: n.data.shape || "circle",
          });
        }
      }

      await saveGraphLayout(token, parseInt(selectedId, 10), graphData);
      setSaving(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2500);
    } catch (err: unknown) {
      setSaving(false);
      setSaveError((err as Error)?.message || "Failed to save graph layout");
    }
  };

  const numericId = selectedId ? parseInt(selectedId, 10) : 0;
  const contractAddress = selectedToken?.contract_address || "all";

  return (
    <div className="relative h-full w-full overflow-hidden rounded-2xl border border-slate-200 bg-[#f7f9fb]">
      {/* Empty state — nothing selected yet */}
      {!selectedId && !detailLoading && (
        <div className="flex h-full flex-col items-center justify-center gap-3 text-center px-6">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-2xl">
            🔗
          </div>
          <p className="font-manrope text-base font-semibold text-slate-800">
            No investigation selected
          </p>
          <p className="max-w-xs text-[13px] leading-relaxed text-slate-500">
            Choose an investigation from the list on the left to visualize its wallet graph.
          </p>
        </div>
      )}

      {/* Error state */}
      {detailError && !detailLoading && (
        <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center">
          <div className="text-3xl">⚠️</div>
          <p className="font-manrope text-base font-semibold text-slate-800">
            Failed to load graph
          </p>
          <p className="max-w-xs text-[12px] text-red-500">{detailError}</p>
        </div>
      )}

      {/* Graph — token değişince unmount olmaz, overlay ile loading gösterilir */}
      {graphPayload && !detailError && (
        <ReactFlowProvider>
          <InvestigationGraphInner
            payload={graphPayload}
            onSelectNode={(nodeData) => setSelectedNode(nodeData)}
            onNodesChangeRef={getNodesRef}
          />
          {/* Top Control Bar — Save, Network & Token Pickers */}
          <div className="absolute right-3 top-3 z-10 flex items-center gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[12px] font-medium text-slate-700 shadow-sm transition hover:border-brand hover:text-brand disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span>{saving ? "⏳" : saveSuccess ? "✓" : "💾"}</span>
              <span>{saving ? "Saving…" : saveSuccess ? "Saved" : "Save Layout"}</span>
            </button>
            <TokenPicker />
          </div>

          {/* Top Left — Wallet Search */}
          <div className="absolute left-3 top-3 z-10 flex items-start">
            <WalletSearch investigationId={selectedId!} />
          </div>

          {/* Save Error Banner */}
          {saveError && (
            <div className="absolute left-3 top-24 z-20 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs text-red-700 shadow">
              {saveError}
              <button
                type="button"
                onClick={() => setSaveError(null)}
                className="ml-2 font-bold hover:underline"
              >
                ✕
              </button>
            </div>
          )}

          {/* Node Transaction Drawer */}
          <WalletTxDrawer
            investigationId={numericId}
            nodeData={selectedNode}
            contractAddress={contractAddress}
            network={selectedNetwork || "all"}
            onClose={() => setSelectedNode(null)}
          />
        </ReactFlowProvider>
      )}

      {/* Loading overlay — tam ekran spinner yerine hafif overlay (graph görünür kalır) */}
      {detailLoading && !graphPayload && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-brand border-t-transparent" />
          <p className="text-[13px] text-slate-500">Loading graph…</p>
        </div>
      )}
      {detailLoading && graphPayload && (
        <div className="absolute inset-x-0 top-0 h-0.5 overflow-hidden rounded-t-2xl">
          <div className="h-full animate-[progress_1.5s_ease-in-out_infinite] bg-brand" />
        </div>
      )}
    </div>
  );
}
