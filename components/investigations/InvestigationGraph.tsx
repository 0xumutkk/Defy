"use client";

import { useMemo } from "react";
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
import demoInvestigation from "@/lib/investigations/data/demo-investigation.json";
import { InvestigationResponse } from "@/lib/investigations/types";

const nodeTypes: NodeTypes = { wallet: WalletNode };
const edgeTypes: EdgeTypes = { floating: TransferEdge };

function InvestigationGraphInner() {
  const { nodes: initialNodes, edges: initialEdges } = useMemo(
    () => buildInvestigationGraph((demoInvestigation as InvestigationResponse).data),
    []
  );
  const [nodes, , onNodesChange] = useNodesState(initialNodes);
  const [edges, , onEdgesChange] = useEdgesState(initialEdges);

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
  return (
    <div className="h-full w-full overflow-hidden rounded-2xl border border-slate-200 bg-[#f7f9fb]">
      <ReactFlowProvider>
        <InvestigationGraphInner />
      </ReactFlowProvider>
    </div>
  );
}
