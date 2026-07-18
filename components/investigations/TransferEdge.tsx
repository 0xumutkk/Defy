import { CSSProperties } from "react";
import { BaseEdge, EdgeLabelRenderer, EdgeProps, useInternalNode } from "@xyflow/react";
import { getEdgeParams } from "./floatingEdgeUtils";
import { TransferEdgeData } from "@/lib/investigations/types";

// A quadratic curve whose control point is offset perpendicular to the
// straight line between the two boundary points, proportional to the line's
// own length. Unlike a Position-bucketed bezier, this varies continuously
// with the angle between nodes — no 45° snap between an "S" and a "moon".
const CURVATURE = 0.2;

function getFloatingBezierPath(sx: number, sy: number, tx: number, ty: number) {
  const dx = tx - sx;
  const dy = ty - sy;
  const midX = (sx + tx) / 2;
  const midY = (sy + ty) / 2;
  const controlX = midX - dy * CURVATURE;
  const controlY = midY + dx * CURVATURE;

  const path = `M ${sx},${sy} Q ${controlX},${controlY} ${tx},${ty}`;
  // Point at t=0.5 on the quadratic curve, for the amount label.
  const labelX = 0.25 * sx + 0.5 * controlX + 0.25 * tx;
  const labelY = 0.25 * sy + 0.5 * controlY + 0.25 * ty;

  return [path, labelX, labelY] as const;
}

function TransferEdge({ id, source, target, data, style, markerStart, markerEnd, selected }: EdgeProps) {
  const sourceNode = useInternalNode(source);
  const targetNode = useInternalNode(target);

  if (!sourceNode || !targetNode) return null;

  const { sx, sy, tx, ty } = getEdgeParams(sourceNode, targetNode);
  const [path, labelX, labelY] = getFloatingBezierPath(sx, sy, tx, ty);

  const transfer = data as TransferEdgeData | undefined;
  const isBidirectional = transfer?.reverseAmount != null;
  // Log scale so a handful of high-volume edges don't dwarf everything else.
  const strokeWidth = transfer ? Math.min(1.5 + Math.log10(transfer.amount + 1) * 1.5, 6) : 1.5;

  return (
    <>
      <BaseEdge
        id={id}
        path={path}
        markerStart={markerStart}
        markerEnd={markerEnd}
        style={{
          // Risk color is precomputed in the adapter (single source of truth,
          // shared with the marker's own color so line and arrowhead match).
          stroke: selected ? "#00aced" : transfer?.color ?? "#94a3b8",
          strokeWidth: selected ? strokeWidth + 0.5 : strokeWidth,
          ...(style as CSSProperties),
        }}
      />
      {transfer && (
        <EdgeLabelRenderer>
          <div
            style={{ transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)` }}
            title={
              isBidirectional
                ? `${transfer.txCount} tx forward, ${transfer.reverseTxCount} tx back`
                : `${transfer.txCount} transaction${transfer.txCount > 1 ? "s" : ""}`
            }
            className="nodrag nopan absolute flex flex-col items-center rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-600 shadow-sm"
          >
            <span>
              {transfer.amount} {transfer.symbol}
              {transfer.txCount > 1 && <span className="text-slate-400"> ×{transfer.txCount}</span>}
            </span>
            {isBidirectional && (
              <span className="text-slate-400">
                ↩ {transfer.reverseAmount} {transfer.symbol}
                {transfer.reverseTxCount! > 1 && <span> ×{transfer.reverseTxCount}</span>}
              </span>
            )}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}

export default TransferEdge;
