export interface CubicCoefficients {
  c3: number
  c2: number
  c1: number
  c0: number
}

export function solveCubicUnitRoots({
  c3,
  c2,
  c1,
  c0,
}: CubicCoefficients): number[] {
  const scale = Math.max(
    1,
    Math.abs(c3),
    Math.abs(c2),
    Math.abs(c1),
    Math.abs(c0),
  )
  const rawRoots: number[] = []

  if (Math.abs(c3) <= 1e-12 * scale) {
    if (Math.abs(c2) <= 1e-12 * scale) {
      if (Math.abs(c1) > 1e-12 * scale) {
        rawRoots.push(-c0 / c1)
      }
    } else {
      const disc = c1 * c1 - 4 * c2 * c0
      const discTol = 1e-12 * scale * scale
      if (disc > discTol) {
        const sqrtDisc = Math.sqrt(disc)
        rawRoots.push((-c1 - sqrtDisc) / (2 * c2), (-c1 + sqrtDisc) / (2 * c2))
      } else if (disc >= -discTol) {
        rawRoots.push(-c1 / (2 * c2))
      }
    }
  } else {
    const a = c2 / c3
    const b = c1 / c3
    const c = c0 / c3
    const shift = a / 3
    const p = b - (a * a) / 3
    const q = (2 * a * a * a) / 27 - (a * b) / 3 + c
    const disc = (q * q) / 4 + (p * p * p) / 27
    const eps = 1e-12 * Math.max(1, Math.abs(p), Math.abs(q))

    if (disc > eps) {
      const sqrtDisc = Math.sqrt(disc)
      const y = Math.cbrt(-q / 2 + sqrtDisc) + Math.cbrt(-q / 2 - sqrtDisc)
      rawRoots.push(y - shift)
    } else if (disc >= -eps) {
      if (Math.abs(q) <= 1e-14) {
        rawRoots.push(-shift)
      } else {
        const u = Math.cbrt(-q / 2)
        rawRoots.push(2 * u - shift, -u - shift)
      }
    } else {
      const radius = 2 * Math.sqrt(-p / 3)
      const denom = 2 * Math.sqrt(-(p * p * p) / 27)
      const clampedCos = Math.max(-1, Math.min(1, -q / denom))
      const baseAngle = Math.acos(clampedCos) / 3
      const step = (2 * Math.PI) / 3
      rawRoots.push(
        radius * Math.cos(baseAngle) - shift,
        radius * Math.cos(baseAngle + step) - shift,
        radius * Math.cos(baseAngle + 2 * step) - shift,
      )
    }
  }

  const polished: number[] = []
  for (const candidate of rawRoots) {
    let t = candidate
    for (let iter = 0; iter < 3; iter++) {
      const ft = ((c3 * t + c2) * t + c1) * t + c0
      const dft = (3 * c3 * t + 2 * c2) * t + c1
      if (Math.abs(dft) <= 1e-12 * scale) break
      t -= ft / dft
    }
    if (t >= -1e-7 && t <= 1 + 1e-7) {
      polished.push(Math.max(0, Math.min(1, t)))
    }
  }

  polished.sort((x, y) => x - y)
  const uniqueRoots: number[] = []
  for (const root of polished) {
    const prev = uniqueRoots[uniqueRoots.length - 1]
    if (prev === undefined || root - prev > 1e-6) {
      uniqueRoots.push(root)
    }
  }
  return uniqueRoots
}
