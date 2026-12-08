export function clamp(v: number, a = 0, b = 1): number {
  return v < a ? a : v > b ? b : v;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function smoothstep(t: number): number {
  const c = clamp(t);
  return c * c * (3 - 2 * c);
}

export function easeOutCubic(t: number): number {
  const c = clamp(t);
  return 1 - Math.pow(1 - c, 3);
}

export function easeOutBack(t: number, s = 1.6): number {
  const c = clamp(t) - 1;
  return 1 + c * c * ((s + 1) * c + s);
}

export function approach(cur: number, target: number, rate: number, dt: number): number {
  return target + (cur - target) * Math.exp(-rate * dt);
}

/**
 * Cylindrical shading across u in [-1, 1] with warm light from the upper-left.
 */
export function shadeCyl(u: number, lightU = -0.35): number {
  const diff = Math.abs(u - lightU);
  const direct = Math.max(0, 1 - diff * 0.58);
  const ambient = 0.52;
  const rightDarken = u > 0 ? u * 0.14 : 0;
  return clamp(ambient + direct * 0.54 - rightDarken, 0.34, 1.08);
}

export function rgb(r: number, g: number, b: number, a = 1): string {
  const rr = Math.round(clamp(r, 0, 255));
  const gg = Math.round(clamp(g, 0, 255));
  const bb = Math.round(clamp(b, 0, 255));
  return a >= 1 ? `rgb(${rr},${gg},${bb})` : `rgba(${rr},${gg},${bb},${clamp(a, 0, 1).toFixed(3)})`;
}

export function scaleRgb(c: readonly [number, number, number], k: number, a = 1): string {
  return rgb(c[0] * k, c[1] * k, c[2] * k, a);
}
