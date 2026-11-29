import { solveCubicUnitRoots } from "./solve-cubic-unit-roots"

export interface Point2d {
  x: number
  y: number
}

export interface BezierLineIntersectionInput {
  p0: Point2d
  p1: Point2d
  p2: Point2d
  p3: Point2d
  l1: Point2d
  l2: Point2d
}

export function getBezierLineIntersection(
  ...args:
    | [input: BezierLineIntersectionInput]
    | [
        p0: Point2d,
        p1: Point2d,
        p2: Point2d,
        p3: Point2d,
        l1: Point2d,
        l2: Point2d,
      ]
): Point2d[] | null {
  const input: BezierLineIntersectionInput =
    args.length === 1
      ? args[0]
      : {
          p0: args[0],
          p1: args[1],
          p2: args[2],
          p3: args[3],
          l1: args[4],
          l2: args[5],
        }
  const { p0, p1, p2, p3, l1, l2 } = input
  const dx = l2.x - l1.x
  const dy = l2.y - l1.y
  const segLenSq = dx * dx + dy * dy
  if (!(segLenSq > 0) || !Number.isFinite(segLenSq)) {
    return null
  }

  const segLen = Math.sqrt(segLenSq)
  const a = dy / segLen
  const b = -dx / segLen
  const c = (l2.x * l1.y - l1.x * l2.y) / segLen

  const d0 = a * p0.x + b * p0.y + c
  const d1 = a * p1.x + b * p1.y + c
  const d2 = a * p2.x + b * p2.y + c
  const d3 = a * p3.x + b * p3.y + c

  const roots = solveCubicUnitRoots({
    c3: d3 - 3 * d2 + 3 * d1 - d0,
    c2: 3 * (d2 - 2 * d1 + d0),
    c1: 3 * (d1 - d0),
    c0: d0,
  })

  const intersections: Point2d[] = []
  const distTol = 1e-6 * Math.max(1, segLen)
  for (const t of roots) {
    const mt = 1 - t
    const mt2 = mt * mt
    const t2 = t * t
    const point: Point2d = {
      x:
        mt2 * mt * p0.x +
        3 * mt2 * t * p1.x +
        3 * mt * t2 * p2.x +
        t2 * t * p3.x,
      y:
        mt2 * mt * p0.y +
        3 * mt2 * t * p1.y +
        3 * mt * t2 * p2.y +
        t2 * t * p3.y,
    }
    if (Math.abs(a * point.x + b * point.y + c) > distTol) continue
    const paramU = ((point.x - l1.x) * dx + (point.y - l1.y) * dy) / segLenSq
    if (paramU < -1e-7 || paramU > 1 + 1e-7) continue
    const prev = intersections[intersections.length - 1]
    if (
      prev &&
      Math.hypot(point.x - prev.x, point.y - prev.y) <=
        1e-6 * Math.max(1, segLen)
    ) {
      continue
    }
    intersections.push(point)
  }

  return intersections.length > 0 ? intersections : null
}
