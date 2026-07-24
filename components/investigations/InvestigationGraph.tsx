"use client";

import { useEffect, useMemo, useRef } from "react";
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
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import WalletNode from "./WalletNode";
import TransferEdge from "./TransferEdge";
import { buildInvestigationGraph } from "@/lib/investigations/adapter";
import { InvestigationPayload } from "@/lib/investigations/types";
import { useAppSelector } from "@/store/hooks";
import { TokenPicker } from "./TokenPicker";
import { NetworkPicker } from "./NetworkPicker";

const nodeTypes: NodeTypes = { wallet: WalletNode };
const edgeTypes: EdgeTypes = { floating: TransferEdge };

function InvestigationGraphInner({ payload }: { payload: InvestigationPayload }) {
  const { nodes: initialNodes, edges: initialEdges } = useMemo(
    () => buildInvestigationGraph(payload),
    [payload]
  );

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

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
  const { graphPayload, detailLoading, detailError, selectedId } = useAppSelector(
    (s) => s.investigation
  );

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
          <InvestigationGraphInner payload={graphPayload} />
          {/* Pickers — sağ üst köşe, yan yana */}
          <div className="absolute right-3 top-3 z-10 flex items-center gap-2">
            <NetworkPicker />
            <TokenPicker />
          </div>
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
