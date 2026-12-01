import { zoomIdentity, type ZoomTransform } from "d3-zoom";

export interface Point2D {
  x: number;
  y: number;
  r?: number;
}

export interface OrganicHullGeometry {
  isCircle: boolean;
  cx: number;
  cy: number;
  auraRadius: number;
  minY: number;
  expanded: Point2D[];
  midpoints: Point2D[];
}

export interface BoundingBox {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

export interface FitTransformOptions {
  bounds: BoundingBox;
  width: number;
  height: number;
  leftInset?: number;
  rightInset?: number;
  verticalPadding?: number;
  minGraphWidth?: number;
  minGraphHeight?: number;
  minScale?: number;
  maxScale?: number;
}

export function crossProduct(o: Point2D, a: Point2D, b: Point2D): number {
  return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
}

/**
 * 2D Monotone Chain Convex Hull shared by Verkenner NetworkView and Bijeenkomsten InviteeNetworkGraph.
 */
export function getConvexHull(points: Point2D[]): Point2D[] {
  if (points.length <= 2) return points.slice();

  const sorted = points
    .slice()
    .sort((a, b) => (a.x === b.x ? a.y - b.y : a.x - b.x));

  const lower: Point2D[] = [];
  for (let i = 0; i < sorted.length; i++) {
    const p = sorted[i];
    while (
      lower.length >= 2 &&
      crossProduct(lower[lower.length - 2], lower[lower.length - 1], p) <= 0
    ) {
      lower.pop();
    }
    lower.push(p);
  }

  const upper: Point2D[] = [];
  for (let i = sorted.length - 1; i >= 0; i--) {
    const p = sorted[i];
    while (
      upper.length >= 2 &&
      crossProduct(upper[upper.length - 2], upper[upper.length - 1], p) <= 0
    ) {
      upper.pop();
    }
    upper.push(p);
  }

  lower.pop();
  upper.pop();
  return lower.concat(upper);
}

/**
 * Computes an outward-padded organic spline hull (or smooth circular fallback)
 * around a cluster of positioned nodes.
 */
export function computeOrganicHull(
  points: Point2D[],
  pad: number,
  defaultNodeRadius = 18
): OrganicHullGeometry | null {
  if (points.length === 0) return null;

  let sumX = 0;
  let sumY = 0;
  for (let i = 0; i < points.length; i++) {
    sumX += points[i].x;
    sumY += points[i].y;
  }
  const cx = sumX / points.length;
  const cy = sumY / points.length;
  const hull = getConvexHull(points);

  if (hull.length >= 3) {
    const expanded: Point2D[] = [];
    let minY = Infinity;

    for (const pt of hull) {
      const dx = pt.x - cx;
      const dy = pt.y - cy;
      const dist = Math.hypot(dx, dy);
      const expansion = pad + (pt.r ?? defaultNodeRadius);
      if (dist > 0.001) {
        const ex = pt.x + (dx / dist) * expansion;
        const ey = pt.y + (dy / dist) * expansion;
        expanded.push({ x: ex, y: ey });
        if (ey < minY) minY = ey;
      } else {
        expanded.push({ x: pt.x + expansion, y: pt.y });
        if (pt.y < minY) minY = pt.y;
      }
    }

    const m = expanded.length;
    const midpoints: Point2D[] = [];
    for (let i = 0; i < m; i++) {
      const next = (i + 1) % m;
      midpoints.push({
        x: (expanded[i].x + expanded[next].x) / 2,
        y: (expanded[i].y + expanded[next].y) / 2,
      });
    }

    return {
      isCircle: false,
      cx,
      cy,
      auraRadius: 0,
      minY,
      expanded,
      midpoints,
    };
  }

  let maxDist = 25;
  for (const pt of points) {
    const d = Math.hypot(pt.x - cx, pt.y - cy) + (pt.r ?? defaultNodeRadius);
    if (d > maxDist) maxDist = d;
  }
  const auraRadius = maxDist + pad;

  return {
    isCircle: true,
    cx,
    cy,
    auraRadius,
    minY: cy - auraRadius,
    expanded: [],
    midpoints: [],
  };
}

/**
 * Traces an OrganicHullGeometry path onto a Canvas 2D context (call fill/stroke after).
 */
export function drawCanvasOrganicHull(
  ctx: CanvasRenderingContext2D,
  hull: OrganicHullGeometry
): void {
  if (!hull.isCircle && hull.expanded.length >= 3) {
    const { expanded, midpoints } = hull;
    const m = expanded.length;
    ctx.beginPath();
    ctx.moveTo(midpoints[0].x, midpoints[0].y);
    for (let i = 0; i < m; i++) {
      const nextIdx = (i + 1) % m;
      ctx.quadraticCurveTo(
        expanded[nextIdx].x,
        expanded[nextIdx].y,
        midpoints[nextIdx].x,
        midpoints[nextIdx].y
      );
    }
    ctx.closePath();
    return;
  }

  ctx.beginPath();
  ctx.arc(hull.cx, hull.cy, hull.auraRadius, 0, 2 * Math.PI);
}

/**
 * Serializes an OrganicHullGeometry into an SVG <path d="..."> string.
 */
export function organicHullToSvgPath(hull: OrganicHullGeometry): string {
  if (!hull.isCircle && hull.expanded.length >= 3) {
    const { expanded, midpoints } = hull;
    const m = expanded.length;
    const parts: string[] = [
      `M ${midpoints[0].x.toFixed(1)} ${midpoints[0].y.toFixed(1)}`,
    ];
    for (let i = 0; i < m; i++) {
      const nextIdx = (i + 1) % m;
      parts.push(
        `Q ${expanded[nextIdx].x.toFixed(1)} ${expanded[nextIdx].y.toFixed(1)} ${midpoints[nextIdx].x.toFixed(1)} ${midpoints[nextIdx].y.toFixed(1)}`
      );
    }
    parts.push("Z");
    return parts.join(" ");
  }

  const r = hull.auraRadius;
  const rFixed = r.toFixed(1);
  return [
    `M ${(hull.cx - r).toFixed(1)} ${hull.cy.toFixed(1)}`,
    `a ${rFixed} ${rFixed} 0 1 0 ${(r * 2).toFixed(1)} 0`,
    `a ${rFixed} ${rFixed} 0 1 0 ${(-r * 2).toFixed(1)} 0`,
    "Z",
  ].join(" ");
}

/**
 * Deterministic link curvature direction so edges never flip frame-to-frame.
 */
export function computeDeterministicCurveSign(
  sourceId: string,
  targetId: string,
  index: number
): 1 | -1 {
  const combined = sourceId + targetId;
  let hash = 0;
  for (let i = 0; i < combined.length; i++) {
    hash += combined.charCodeAt(i);
  }
  return (hash + index) % 2 === 0 ? 1 : -1;
}

/**
 * Shared viewport fit camera transform calculator used by both network views.
 */
export function computeFitTransform({
  bounds,
  width,
  height,
  leftInset = 70,
  rightInset = 70,
  verticalPadding = 70,
  minGraphWidth = 100,
  minGraphHeight = 100,
  minScale = 0.1,
  maxScale = 1.2,
}: FitTransformOptions): ZoomTransform | null {
  const { minX, maxX, minY, maxY } = bounds;
  if (
    width <= 0 ||
    height <= 0 ||
    !Number.isFinite(minX) ||
    !Number.isFinite(maxX) ||
    !Number.isFinite(minY) ||
    !Number.isFinite(maxY)
  ) {
    return null;
  }

  const graphWidth = Math.max(minGraphWidth, maxX - minX);
  const graphHeight = Math.max(minGraphHeight, maxY - minY);
  const centerX = (minX + maxX) / 2;
  const centerY = (minY + maxY) / 2;

  const availWidth = Math.max(100, width - leftInset - rightInset);
  const availHeight = Math.max(100, height - verticalPadding * 2);

  const fitScale = Math.min(availWidth / graphWidth, availHeight / graphHeight);
  const finalScale = Math.max(minScale, Math.min(fitScale, maxScale));

  const viewportCenterX = leftInset + availWidth / 2;
  const targetX = viewportCenterX - centerX * finalScale;
  const targetY = height / 2 - centerY * finalScale;

  return zoomIdentity.translate(targetX, targetY).scale(finalScale);
}

/**
 * Synchronizes the dotted world-space blueprint grid directly via DOM style mutations
 * inside d3-zoom handlers (120Hz, zero React re-renders).
 * Keeps dots pinned to exact world-space multiples (0, ±step, ...) with octave stepping.
 */
export function applyWorldGridTransform(
  el: HTMLDivElement | null,
  transform: { x: number; y: number; k: number },
  baseStep = 28
): void {
  if (!el) return;
  let step = baseStep * Math.max(0.05, transform.k);
  while (step < 14) {
    step *= 2;
  }
  while (step > 84) {
    step /= 2;
  }
  const halfStep = step / 2;
  const posX = transform.x - halfStep;
  const posY = transform.y - halfStep;
  el.style.backgroundSize = `${step.toFixed(2)}px ${step.toFixed(2)}px`;
  el.style.backgroundPosition = `${posX.toFixed(2)}px ${posY.toFixed(2)}px`;
}
