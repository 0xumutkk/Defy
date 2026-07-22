import { InternalNode, XYPosition } from "@xyflow/react";

// Returns the point where the line between the centers of the two nodes
// crosses the intersectionNode's (circular) boundary.
function getNodeIntersection(intersectionNode: InternalNode, targetNode: InternalNode): XYPosition | null {
  const { internals: intersectionInternals } = intersectionNode;
  const { width: intersectionNodeWidth, height: intersectionNodeHeight } = intersectionNode.measured ?? {
    width: 0,
    height: 0,
  };
  const targetPosition = targetNode.internals.positionAbsolute;

  const w = (intersectionNodeWidth ?? 0) / 2;
  const h = (intersectionNodeHeight ?? 0) / 2;

  // Node not yet measured — coordinates would be NaN/Infinity
  if (w === 0 || h === 0) return null;

  const x2 = intersectionInternals.positionAbsolute.x + w;
  const y2 = intersectionInternals.positionAbsolute.y + h;
  const x1 = targetPosition.x + w;
  const y1 = targetPosition.y + h;

  const xx1 = (x1 - x2) / (2 * w) - (y1 - y2) / (2 * h);
  const yy1 = (x1 - x2) / (2 * w) + (y1 - y2) / (2 * h);
  const denom = Math.abs(xx1) + Math.abs(yy1);
  // Guard: if nodes are at the same position, denominator is 0 → NaN/Infinity
  if (denom === 0) return null;
  const a = 1 / denom;
  const xx3 = a * xx1;
  const yy3 = a * yy1;
  const x = w * (xx3 + yy3) + x2;
  const y = h * (-xx3 + yy3) + y2;

  return { x, y };
}

// The two boundary points a floating edge should connect. No discrete
// Top/Right/Bottom/Left side is derived here on purpose: bucketing the
// direction into 4 sides made the curve snap between an "S" and a "moon"
// shape whenever the angle between two round/star nodes hovered near a
// 45° boundary (see TransferEdge, which builds a continuous quadratic
// curve straight from these two points instead of a Position-based bezier).
export function getEdgeParams(source: InternalNode, target: InternalNode) {
  const sourceIntersectionPoint = getNodeIntersection(source, target);
  const targetIntersectionPoint = getNodeIntersection(target, source);

  if (!sourceIntersectionPoint || !targetIntersectionPoint) return null;

  return {
    sx: sourceIntersectionPoint.x,
    sy: sourceIntersectionPoint.y,
    tx: targetIntersectionPoint.x,
    ty: targetIntersectionPoint.y,
  };
}
