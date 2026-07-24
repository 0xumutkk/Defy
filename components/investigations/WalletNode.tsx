import { memo } from "react";
import { Handle, Node, NodeProps, Position } from "@xyflow/react";
import { WalletNodeData } from "@/lib/investigations/types";

const DEFAULT_FILL = "#ffffff";
const DEFAULT_RING = "#cbd5e1";
const COLORED_RING = "rgba(15, 23, 42, 0.25)";
const SELECTED_RING = "#00aced";

// Short display label per canonical network code.
const NETWORK_LABELS: Record<string, string> = {
  eth: "ETH",
  bsc: "BSC",
  polygon: "POL",
  avalanche: "AVAX",
  bitcoin: "BTC",
  trx: "TRX",
  solana: "SOL",
  xrp: "XRP",
  arbitrum: "ARB",
  optimism: "OP",
};

// Subtle badge color per network.
const NETWORK_COLORS: Record<string, string> = {
  eth: "#627eea",
  bsc: "#f3ba2f",
  polygon: "#8247e5",
  avalanche: "#e84142",
  bitcoin: "#f7931a",
  trx: "#ef0027",
  solana: "#9945ff",
  xrp: "#346aa9",
  arbitrum: "#28a0f0",
  optimism: "#ff0420",
};

function WalletNode({ data, selected }: NodeProps<Node<WalletNodeData>>) {
  const fill = data.color || DEFAULT_FILL;
  const isDefaultColor = !data.color;
  const ringColor = selected ? SELECTED_RING : isDefaultColor ? DEFAULT_RING : COLORED_RING;

  const netKey = data.network?.toLowerCase() ?? "";
  const netLabel = NETWORK_LABELS[netKey];
  const netColor = NETWORK_COLORS[netKey] ?? "#94a3b8";

  return (
    <div className="relative flex items-center justify-center">
      {/* Invisible handles: edges use floating positions (see floatingEdgeUtils),
          these only exist so React Flow accepts a source/target for the edge. */}
      <Handle type="source" position={Position.Top} isConnectable={false} className="!opacity-0" />
      <Handle type="target" position={Position.Bottom} isConnectable={false} className="!opacity-0" />

      {data.shape === "star" ? (
        // Selection state is drawn as a polygon stroke (not a CSS outline) so
        // the highlight hugs the star's silhouette instead of its square bbox.
        <svg viewBox="0 0 24 24" className="h-16 w-16 drop-shadow-sm">
          <polygon
            points="12,1 15.09,8.26 23,9.27 17,14.97 18.18,22.82 12,19.02 5.82,22.82 7,14.97 1,9.27 8.91,8.26"
            fill={fill}
            stroke={ringColor}
            strokeWidth={selected ? 1.5 : 1}
          />
        </svg>
      ) : (
        // The ring is a real border (not a box-shadow) so its box exactly
        // matches what React Flow measures for floating-edge intersection —
        // otherwise arrowheads land under the ring and get clipped.
        <div
          style={{ borderColor: ringColor, backgroundColor: "#f7f9fb" }}
          className="h-16 w-16 rounded-full border-[3px] p-[2px]"
        >
          <div style={{ backgroundColor: fill }} className="h-full w-full rounded-full" />
        </div>
      )}

      {/* Network badge — shown only when a known network code is present */}
      {netLabel && (
        <span
          title={data.network}
          style={{ backgroundColor: netColor }}
          className="absolute -right-1 -top-1 rounded px-[4px] py-[1px] text-[8px] font-bold uppercase leading-none tracking-wide text-white shadow"
        >
          {netLabel}
        </span>
      )}

      <span className="absolute top-full mt-1.5 w-max max-w-[140px] text-center text-[11px] font-medium leading-tight text-slate-700">
        {data.label}
      </span>
    </div>
  );
}

export default memo(WalletNode);


