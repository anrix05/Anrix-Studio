import {
  CURSOR_WAYPOINTS,
  DESKTOP_SCATTER,
  MOBILE_SCATTER,
} from "./constants";

export interface ViewportMetrics {
  W: number;
  H: number;
  isMobile: boolean;
  gx: number;
  n: number;
  hfs: number;
  ic: number;
  pfs: number;
  sfs: number;
  mfs: number;
  devw: number;
  cw: number;
  ch: number;
}

export interface CardPose {
  x: number;
  y: number;
  rot: number;
  opacity: number;
}

export function clamp(val: number, min: number, max: number): number {
  return Math.min(Math.max(val, min), max);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function progressRange(val: number, start: number, end: number): number {
  if (end === start) return val >= end ? 1 : 0;
  return clamp((val - start) / (end - start), 0, 1);
}

export function easeOutCubic(t: number): number {
  const x = clamp(t, 0, 1);
  return 1 - (1 - x) ** 3;
}

export function easeInOutCubic(t: number): number {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
}

export function easeOutBack(t: number, overshoot = 1.15): number {
  const x = clamp(t, 0, 1);
  const c1 = overshoot;
  const c3 = c1 + 1;
  return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2;
}

// Approximate cubic-bezier(0.25, 0.75, 0.2, 1) via Newton-Raphson on x(u)
export function glideBezier(t: number): number {
  const x = clamp(t, 0, 1);
  if (x === 0 || x === 1) return x;
  const p1x = 0.25;
  const p1y = 0.75;
  const p2x = 0.2;
  const p2y = 1.0;

  let u = x;
  for (let i = 0; i < 6; i++) {
    const cx = 3 * p1x * u * (1 - u) ** 2 + 3 * p2x * u ** 2 * (1 - u) + u ** 3;
    const dx =
      3 * p1x * (1 - u) ** 2 +
      6 * (p2x - p1x) * u * (1 - u) +
      3 * (1 - p2x) * u ** 2;
    if (Math.abs(dx) < 1e-5) break;
    u = clamp(u - (cx - x) / dx, 0, 1);
  }
  return 3 * p1y * u * (1 - u) ** 2 + 3 * p2y * u ** 2 * (1 - u) + u ** 3;
}

export function computeViewportMetrics(W: number, H: number): ViewportMetrics {
  const isMobile = W < 820 && W < H * 1.1;
  const gx = isMobile ? 20 : Math.max((W - 1120) / 2, 24);
  const n = isMobile ? Math.min(1, W / 560) : clamp(W / 1440, 0.62, 1.25);
  const hfs = isMobile
    ? Math.min(W * 0.105, H * 0.08)
    : Math.min(W * 0.066, H * 0.115);
  const ic = hfs * 0.62;
  const pfs = isMobile
    ? Math.min(W * 0.085, 40)
    : Math.min(W * 0.0335, H * 0.062);
  const sfs = isMobile
    ? Math.min(W * 0.09, 44)
    : Math.min(W * 0.042, H * 0.078);
  const mfs = isMobile
    ? Math.min(W * 0.11, H * 0.075)
    : Math.min(W * 0.05, H * 0.1);
  const devw = isMobile
    ? Math.min(W * 0.74, H * 0.38)
    : Math.min(W * 0.36, H * 0.52);
  const cw = isMobile
    ? Math.min(W * 0.34, H * 0.22)
    : Math.min(W / 1440, H / 780) * 218;
  const ch = cw * 1.32;

  return { W, H, isMobile, gx, n, hfs, ic, pfs, sfs, mfs, devw, cw, ch };
}

export function applyCssMetrics(m: ViewportMetrics): void {
  const root = document.documentElement;
  root.style.setProperty("--n", String(m.n));
  root.style.setProperty("--gx", `${m.gx}px`);
  root.style.setProperty("--hfs", `${m.hfs}px`);
  root.style.setProperty("--ic", `${m.ic}px`);
  root.style.setProperty("--pfs", `${m.pfs}px`);
  root.style.setProperty("--sfs", `${m.sfs}px`);
  root.style.setProperty("--mfs", `${m.mfs}px`);
  root.style.setProperty("--devw", `${m.devw}px`);
  root.style.setProperty("--cw", `${m.cw}px`);
}

function catmull1D(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    0.5 *
    (2 * p1 +
      (-p0 + p2) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
  );
}

export function evaluateCursorFlight(
  t: number,
  slotX: number,
  slotY: number,
  m: ViewportMetrics
): { x: number; y: number; angleDeg: number } {
  const startX = -0.03 * m.W;
  const startY = 0.72 * m.H;
  const pts = CURSOR_WAYPOINTS.map(([wt, frac, lift]) => ({
    t: wt,
    x: lerp(startX, slotX, frac),
    y: lerp(startY, slotY, frac) - lift * m.hfs,
  }));

  let seg = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    if (t >= pts[i].t) seg = i;
  }
  const p0 = pts[Math.max(0, seg - 1)];
  const p1 = pts[seg];
  const p2 = pts[Math.min(pts.length - 1, seg + 1)];
  const p3 = pts[Math.min(pts.length - 1, seg + 2)];
  const localT = progressRange(t, p1.t, p2.t);

  const x = catmull1D(p0.x, p1.x, p2.x, p3.x, localT);
  const y = catmull1D(p0.y, p1.y, p2.y, p3.y, localT);

  const dt = 0.02;
  const nextT = Math.min(1, localT + dt);
  const nx = catmull1D(p0.x, p1.x, p2.x, p3.x, nextT);
  const ny = catmull1D(p0.y, p1.y, p2.y, p3.y, nextT);
  const angleDeg = (Math.atan2(ny - y, nx - x) * 180) / Math.PI;

  return { x, y, angleDeg };
}

export function angularStep(cw: number, R: number): number {
  return 2 * Math.asin(clamp((1.05 * cw) / (2 * R), -0.99, 0.99));
}

export function getFanPose(
  i: number,
  m: ViewportMetrics,
  extraY = 0
): CardPose {
  if (i >= 4) {
    return { x: m.W * 0.5, y: m.H * 1.4, rot: 0, opacity: 0 };
  }
  const R = m.isMobile ? m.W * 1.35 : (1250 * m.W) / 1440;
  const step = angularStep(m.cw, R);
  const theta = (i - 1.5) * step;
  const cx = m.isMobile ? m.W * 0.5 : m.W * 0.64;
  const cy = (m.isMobile ? m.H * 0.94 : m.H * 0.96) + R + extraY;
  const x = cx + R * Math.sin(theta);
  const y = cy - R * Math.cos(theta) + (m.isMobile ? m.cw * 0.2 : 0);
  const rot = (theta * 180) / Math.PI;
  return { x, y, rot, opacity: 1 };
}

export function getScatterPose(i: number, m: ViewportMetrics): CardPose {
  if (i >= 4) {
    return { x: m.W * 0.5, y: m.H * 1.4, rot: 0, opacity: 0 };
  }
  const table = m.isMobile ? MOBILE_SCATTER : DESKTOP_SCATTER;
  const [fx, fyRaw, rot] = table[i];
  const fy = m.H < 500 && fyRaw < 0.1 ? fyRaw + 0.08 : fyRaw;
  return { x: fx * m.W, y: fy * m.H, rot, opacity: 1 };
}

export function getPilePose(i: number, m: ViewportMetrics): CardPose {
  const x = m.W * 0.5 + ((i % 3) - 1) * m.cw * 0.08;
  const y = m.H * 0.66 + (((i * 7) % 5) - 2) * m.cw * 0.04;
  const sign = i % 2 === 0 ? 1 : -1;
  const rot = sign * (4 + i * 1.3);
  return { x, y, rot, opacity: 1 };
}

export function getWheelPose(
  i: number,
  N: number,
  rotSlots: number,
  m: ViewportMetrics
): CardPose {
  const R = m.isMobile ? m.W * 1.2 : (900 * m.W) / 1440;
  const step = angularStep(m.cw, R);
  const rawMod = (((i + rotSlots) % N) + N) % N;
  const slot = rawMod - (N - 1) / 2;
  const angleRad = slot * step;
  const angleDeg = (angleRad * 180) / Math.PI;
  const cx = m.W * 0.5;
  const baseCy = m.isMobile
    ? Math.min(m.H * 0.76, m.H - m.ch * 0.56)
    : Math.min(m.H * 0.82, m.H - m.ch * 0.56);
  const cy = baseCy + R;
  const x = cx + R * Math.sin(angleRad);
  const y = cy - R * Math.cos(angleRad);
  const opacity = Math.abs(angleDeg) < 62 ? 1 : 0;
  return { x, y, rot: angleDeg, opacity };
}

