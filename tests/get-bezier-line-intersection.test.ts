import { expect, test } from "bun:test"
import { getBezierLineIntersection } from "../src/util/get-bezier-line-intersection"

test("finds intersections with horizontal and vertical line segments", () => {
  const horizontalHit = getBezierLineIntersection(
    { x: 0, y: 0 },
    { x: 0.3, y: 0.4 },
    { x: 0.7, y: 0.6 },
    { x: 1, y: 1 },
    { x: 0, y: 0.5 },
    { x: 1, y: 0.5 },
  )
  expect(horizontalHit).toHaveLength(1)
  expect(horizontalHit?.[0]?.x).toBeCloseTo(0.5, 6)
  expect(horizontalHit?.[0]?.y).toBeCloseTo(0.5, 6)

  const verticalHit = getBezierLineIntersection(
    { x: 0, y: 0 },
    { x: 0.3, y: 0.2 },
    { x: 0.7, y: 0.8 },
    { x: 1, y: 1 },
    { x: 0.5, y: 0 },
    { x: 0.5, y: 1 },
  )
  expect(verticalHit).toHaveLength(1)
  expect(verticalHit?.[0]?.x).toBeCloseTo(0.5, 6)
  expect(verticalHit?.[0]?.y).toBeCloseTo(0.5, 6)
})

test("handles tangent contacts, multi-crossing curves, and degenerate segments", () => {
  const tangentHit = getBezierLineIntersection(
    { x: 0, y: 0 },
    { x: 0.25, y: 1 },
    { x: 0.75, y: 1 },
    { x: 1, y: 0 },
    { x: 0, y: 0.75 },
    { x: 1, y: 0.75 },
  )
  expect(tangentHit).toHaveLength(1)
  expect(tangentHit?.[0]?.x).toBeCloseTo(0.5, 5)
  expect(tangentHit?.[0]?.y).toBeCloseTo(0.75, 5)

  const tripleHit = getBezierLineIntersection(
    { x: 0, y: -1 },
    { x: 0.33, y: 3 },
    { x: 0.66, y: -3 },
    { x: 1, y: 1 },
    { x: 0, y: 0 },
    { x: 1, y: 0 },
  )
  expect(tripleHit).toHaveLength(3)

  const zeroLength = getBezierLineIntersection(
    { x: 0, y: 0 },
    { x: 0.3, y: 0.4 },
    { x: 0.7, y: 0.6 },
    { x: 1, y: 1 },
    { x: 0.5, y: 0.5 },
    { x: 0.5, y: 0.5 },
  )
  expect(zeroLength).toBeNull()
})
