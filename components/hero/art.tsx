import type { ReactNode } from "react";

/**
 * Line-art primitives for the hero animation ("sand to thought").
 * Scene coordinates: 640 x 360, shown cropped to x 20–620, y 32–272. Time runs left (past) to right (next).
 * The "now" mark stays fixed at x = NOW; the camera follows the present.
 */

export const NOW = 360;
export const GROUND = 262;
export const EMBER = "var(--ember)";
const BG = "var(--frame-bg)";
export const MONO = "var(--font-geist-mono), ui-monospace, monospace";
export const SANS = "var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif";

/** solid = the present, ghost = a past copy, pred = a predicted future copy. */
export type Look = "solid" | "ghost" | "pred";

export interface ObjProps {
  x: number;
  y?: number;
  s?: number;
  r?: number;
  look?: Look;
  op?: number;
}

const f = (n: number) => Math.round(n * 100) / 100;
const rad = (d: number) => (d * Math.PI) / 180;

export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Many dots as one path: much faster to redraw than one element per dot. */
export function dotPath(pts: [number, number, number][]) {
  let d = "";
  for (const [x, y, r] of pts) {
    const rr = f(r);
    d += `M${f(x - r)} ${f(y)}a${rr} ${rr} 0 1 0 ${f(2 * r)} 0a${rr} ${rr} 0 1 0 ${f(-2 * r)} 0`;
  }
  return d;
}

function Obj({
  x,
  y = GROUND,
  s = 1,
  r = 0,
  look = "solid",
  op = 1,
  children,
}: ObjProps & { children: ReactNode }) {
  const sw = 1.4 / s;
  return (
    <g
      transform={`translate(${f(x)} ${f(y)}) rotate(${r}) scale(${s})`}
      opacity={op}
      stroke={look === "pred" ? EMBER : "currentColor"}
      fill={look === "solid" ? BG : "none"}
      strokeWidth={sw}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray={look === "pred" ? `${f(3.2 / s)} ${f(2.6 / s)}` : undefined}
    >
      {children}
    </g>
  );
}

/* ---------- Matter ---------- */

/** A pile of sand on the ground, or a loose cloud of grains (mound = false). count = grains shown. */
export function Sand({
  cx,
  cy = GROUND,
  rx,
  ry,
  n,
  seed,
  op = 1,
  mound = true,
  count = n,
}: {
  cx: number;
  cy?: number;
  rx: number;
  ry: number;
  n: number;
  seed: number;
  op?: number;
  mound?: boolean;
  count?: number;
}) {
  if (op <= 0.001 || count < 1) return null;
  const rand = rng(seed);
  const pts: [number, number, number][] = [];
  for (let i = 0; i < n; i++) {
    let x: number;
    let y: number;
    if (mound) {
      const u = rand() * 2 - 1;
      x = cx + u * rx;
      y = cy - 1.5 - ry * (1 - u * u) * rand() ** 0.7;
    } else {
      const a = rand() * Math.PI * 2;
      const d = Math.sqrt(rand());
      x = cx + Math.cos(a) * rx * d;
      y = cy + Math.sin(a) * ry * d;
    }
    const r = 0.55 + rand() * 0.9;
    if (i < count) pts.push([x, y, r]);
  }
  return <path d={dotPath(pts)} fill="currentColor" opacity={op} />;
}

/** Grains that leave one place and flow along a curve to another. */
export function SandStream({
  from,
  via,
  to,
  n,
  seed,
  op = 1,
}: {
  from: [number, number];
  via: [number, number];
  to: [number, number];
  n: number;
  seed: number;
  op?: number;
}) {
  const rand = rng(seed);
  const bands: [number, number, number][][] = [[], [], [], []];
  for (let i = 0; i < n; i++) {
    const t = rand();
    const mt = 1 - t;
    const x = mt * mt * from[0] + 2 * mt * t * via[0] + t * t * to[0];
    const y = mt * mt * from[1] + 2 * mt * t * via[1] + t * t * to[1];
    const j = 10 * Math.sin(t * Math.PI);
    bands[Math.min(3, Math.floor(t * 4))].push([
      x + (rand() - 0.5) * j,
      y + (rand() - 0.5) * j,
      0.5 + rand() * 0.8,
    ]);
  }
  return (
    <g fill="currentColor" opacity={op}>
      {bands.map((b, k) => (
        <path key={k} d={dotPath(b)} opacity={0.35 + 0.2 * k} />
      ))}
    </g>
  );
}

/** Grains that rise from a pile and settle into the grid of a wafer (settled: 0..1). */
export function SandGrid({
  cx,
  cy,
  r,
  settled,
  seed,
}: { cx: number; cy: number; r: number; settled: number; seed: number }) {
  const rand = rng(seed);
  const pts: [number, number, number][] = [];
  const step = 7;
  for (let gx = -r; gx <= r; gx += step) {
    for (let gy = -r; gy <= r; gy += step) {
      if (gx * gx + gy * gy > (r - 3) * (r - 3)) continue;
      const sx = cx + (rand() - 0.5) * r * 2.6;
      const sy = GROUND - 2 - rand() * 14;
      const k = Math.min(1, Math.max(0, settled * 1.25 - rand() * 0.25));
      const e = 1 - (1 - k) ** 3;
      pts.push([sx + (cx + gx - sx) * e, sy + (cy + gy - sy) * e, 0.95]);
    }
  }
  return (
    <g>
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.2}
        strokeDasharray="2 3"
        opacity={0.45 * settled}
      />
      <path d={dotPath(pts)} fill="currentColor" />
    </g>
  );
}

const DIE = 13;

/** A silicon wafer (r = 60) with a grid of dies. Lifted dies glow in ember. */
export function Wafer({ lifted = [], ...p }: ObjProps & { lifted?: [number, number][] }) {
  const R = 60;
  const dies: ReactNode[] = [];
  for (let i = -5; i < 5; i++) {
    for (let j = -5; j < 5; j++) {
      const xs = [i * DIE, (i + 1) * DIE];
      const ys = [j * DIE, (j + 1) * DIE];
      const far =
        Math.max(...xs.map((x) => Math.abs(x))) ** 2 + Math.max(...ys.map((y) => Math.abs(y))) ** 2;
      if (far > (R - 4) ** 2) continue;
      const hot = lifted.some(([a, b]) => a === i && b === j);
      dies.push(
        <rect
          key={`${i},${j}`}
          x={i * DIE + 1}
          y={j * DIE + 1}
          width={DIE - 2}
          height={DIE - 2}
          rx={1}
          strokeWidth={hot ? 1.6 / (p.s ?? 1) : 0.7 / (p.s ?? 1)}
          {...(hot ? { stroke: EMBER, fill: EMBER, fillOpacity: 0.28 } : {})}
        />
      );
    }
  }
  return (
    <Obj {...p} y={p.y ?? 190}>
      <path d={`M -5 ${R - 0.2} A ${R} ${R} 0 1 1 5 ${R - 0.2} L 0 ${R - 5} Z`} />
      {dies}
    </Obj>
  );
}

/** Centre of a die of a wafer placed at (x, y) with scale s. */
export function dieCentre(
  x: number,
  y: number,
  s: number,
  [i, j]: [number, number]
): [number, number] {
  return [x + (i + 0.5) * DIE * s, y + (j + 0.5) * DIE * s];
}

/** A chip (40 x 40). glow = the model runs on it. */
export function Chip({ glow = false, ...p }: ObjProps & { glow?: boolean }) {
  const pins = [-14, -7, 0, 7, 14];
  return (
    <Obj {...p} y={p.y ?? 190}>
      {glow && <circle r={30} fill={EMBER} stroke="none" opacity={0.35} filter="url(#sb-glow)" />}
      {pins.map((k) => (
        <path
          key={k}
          d={`M ${k} -20 V -26 M ${k} 20 V 26 M -20 ${k} H -26 M 20 ${k} H 26`}
          fill="none"
        />
      ))}
      <rect x={-20} y={-20} width={40} height={40} rx={3} />
      <rect x={-11} y={-11} width={22} height={22} rx={1.5} />
      {(glow || p.look === "pred") && (
        <path
          d="M -11 -4 H -16 V -14 M 11 4 H 16 V 14 M -4 11 V 16 H -14 M 4 -11 V -16 H 14 M -6 -6 H 6 V 6 H -6 Z M 0 -6 V 6 M -6 0 H 6"
          stroke={EMBER}
          fill="none"
          strokeDasharray={p.look === "pred" ? undefined : "none"}
        />
      )}
    </Obj>
  );
}

/* ---------- Devices ---------- */

const MARK = (look: Look) => look !== "ghost";

export function Rover({ spin, ...p }: ObjProps & { spin?: number }) {
  const look = p.look ?? "solid";
  const sp = spin === undefined ? null : rad(spin);
  return (
    <Obj {...p}>
      <path
        d="M -20 -18 L -22 -8 M 0 -18 L 0 -8 M 20 -18 L 22 -8 M -22 -36 L -27 -52 M 18 -36 L 18 -58"
        fill="none"
      />
      <circle cx={-27} cy={-53.5} r={1.6} />
      <rect x={-30} y={-36} width={60} height={18} rx={3} />
      <rect x={9} y={-67} width={20} height={9} rx={2} />
      <circle cx={25.5} cy={-62.5} r={2} />
      {[-22, 0, 22].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy={-8} r={8} />
          <circle cx={cx} cy={-8} r={2} />
          {sp !== null && (
            <path
              d={`M ${f(cx + 2 * Math.cos(sp))} ${f(-8 + 2 * Math.sin(sp))} L ${f(cx + 7 * Math.cos(sp))} ${f(-8 + 7 * Math.sin(sp))} M ${f(cx - 2 * Math.cos(sp))} ${f(-8 - 2 * Math.sin(sp))} L ${f(cx - 7 * Math.cos(sp))} ${f(-8 - 7 * Math.sin(sp))}`}
              fill="none"
            />
          )}
        </g>
      ))}
      {MARK(look) && (
        <rect x={-10} y={-31} width={12} height={8} rx={1} fill={EMBER} stroke="none" />
      )}
    </Obj>
  );
}

/** The lens of a rover at (x, GROUND), for its view cone. */
export const roverLens = (x: number, s = 1): [number, number] => [x + 25.5 * s, GROUND - 62.5 * s];

const L1 = 72;
const L2 = 58;
const SH = 24;

function capsule(ax: number, ay: number, bx: number, by: number, w: number) {
  const dx = bx - ax;
  const dy = by - ay;
  const L = Math.hypot(dx, dy) || 1;
  const nx = (-dy / L) * w;
  const ny = (dx / L) * w;
  return `M ${f(ax + nx)} ${f(ay + ny)} L ${f(bx + nx)} ${f(by + ny)} A ${w} ${w} 0 0 0 ${f(bx - nx)} ${f(by - ny)} L ${f(ax - nx)} ${f(ay - ny)} A ${w} ${w} 0 0 0 ${f(ax + nx)} ${f(ay + ny)} Z`;
}

/**
 * A robot arm. a1 = shoulder angle, a2 = elbow angle (degrees, clockwise, 0 = straight up).
 * grip = gripper direction (absolute degrees); defaults to the forearm direction.
 */
export function Arm({ a1, a2, grip, ...p }: ObjProps & { a1: number; a2: number; grip?: number }) {
  const look = p.look ?? "solid";
  const sx = 0;
  const sy = -SH;
  const p1x = sx + L1 * Math.sin(rad(a1));
  const p1y = sy - L1 * Math.cos(rad(a1));
  const b = a1 + a2;
  const p2x = p1x + L2 * Math.sin(rad(b));
  const p2y = p1y - L2 * Math.cos(rad(b));
  const g = grip ?? b;
  const gx = Math.sin(rad(g));
  const gy = -Math.cos(rad(g));
  const px = p2x + gx * 5;
  const py = p2y + gy * 5;
  const hw = 11;
  const ax = px - gy * hw;
  const ay = py + gx * hw;
  const bx = px + gy * hw;
  const by = py - gx * hw;
  const fl = 15;
  return (
    <Obj {...p}>
      <rect x={-24} y={-10} width={48} height={10} rx={2} />
      <path d="M -12 -10 L -9 -24 L 9 -24 L 12 -10 Z" />
      {MARK(look) && (
        <rect x={-5} y={-20} width={10} height={6} rx={1} fill={EMBER} stroke="none" />
      )}
      <path
        d={`M ${f(p2x)} ${f(p2y)} L ${f(px)} ${f(py)} M ${f(ax)} ${f(ay)} L ${f(bx)} ${f(by)} M ${f(ax)} ${f(ay)} l ${f(gx * fl)} ${f(gy * fl)} M ${f(bx)} ${f(by)} l ${f(gx * fl)} ${f(gy * fl)}`}
        fill="none"
      />
      <path d={capsule(p1x, p1y, p2x, p2y, 5)} />
      <path d={capsule(sx, sy, p1x, p1y, 6.5)} />
      <circle cx={sx} cy={sy} r={4} />
      <circle cx={f(p1x)} cy={f(p1y)} r={3.5} />
      <circle cx={f(p2x)} cy={f(p2y)} r={2.8} />
    </Obj>
  );
}

/** A cup for the arm to grasp, centred at (x, GROUND). */
export function Cup({ x, op = 1 }: { x: number; op?: number }) {
  return (
    <path
      d={`M ${x - 8} ${GROUND} L ${x - 10} ${GROUND - 22} L ${x + 10} ${GROUND - 22} L ${x + 8} ${GROUND} Z M ${x + 10} ${GROUND - 17} q 7 2 0 10`}
      fill={BG}
      stroke="currentColor"
      strokeWidth={1.4}
      strokeLinejoin="round"
      opacity={op}
    />
  );
}

export function Drone(p: ObjProps) {
  const look = p.look ?? "solid";
  return (
    <Obj {...p}>
      <path
        d="M -16 0 L -34 -4 M 16 0 L 34 -4 M -34 -4 V -10 M 34 -4 V -10 M -10 6 L -14 15 M 10 6 L 14 15 M -18 15 H -10 M 10 15 H 18"
        fill="none"
      />
      <ellipse cx={-34} cy={-11} rx={14} ry={2.2} />
      <ellipse cx={34} cy={-11} rx={14} ry={2.2} />
      <rect x={-16} y={-6} width={32} height={12} rx={4} />
      <circle cx={0} cy={9} r={3} />
      {MARK(look) && <rect x={-5} y={-3} width={10} height={5} rx={1} fill={EMBER} stroke="none" />}
    </Obj>
  );
}

/** A phone (112 x 210), centred on (x, y). Screen content is drawn by the caller. */
export function Phone({ children, ...p }: ObjProps & { children?: ReactNode }) {
  const look = p.look ?? "solid";
  return (
    <Obj {...p}>
      <rect x={-56} y={-105} width={112} height={210} rx={16} />
      <rect x={-50} y={-97} width={100} height={194} rx={11} fill="none" />
      {look === "solid" && (
        <rect x={-12} y={-93} width={24} height={5} rx={2.5} fill="currentColor" stroke="none" />
      )}
      {MARK(look) && look !== "solid" && (
        <rect x={-6} y={-92} width={12} height={3} rx={1} fill={EMBER} stroke="none" />
      )}
      {children}
    </Obj>
  );
}

/** A small wearable sensor: the "next device" in the finale. */
export function NextDevice(p: ObjProps) {
  return (
    <Obj {...p}>
      <path
        d="M -26 -6 C -34 -6 -34 6 -26 6 M 26 -6 C 34 -6 34 6 26 6 M -12 -14 L -15 -24"
        fill="none"
      />
      <rect x={-22} y={-14} width={44} height={26} rx={8} />
      <circle cx={8} cy={-1} r={5.5} />
      <circle cx={-9} cy={-1} r={1.8} />
    </Obj>
  );
}

/* ---------- Scene furniture ---------- */

export function Ground({ op = 0.14 }: { op?: number }) {
  return (
    <line
      x1={40}
      y1={GROUND}
      x2={600}
      y2={GROUND}
      stroke="url(#sb-ground)"
      strokeWidth={1}
      opacity={op}
    />
  );
}

export function Note({
  x,
  y,
  children,
  ember = false,
  anchor = "middle",
  op = 1,
}: {
  x: number;
  y: number;
  children: ReactNode;
  ember?: boolean;
  anchor?: "start" | "middle" | "end";
  op?: number;
}) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fontFamily={MONO}
      fontSize={9.5}
      letterSpacing={0.4}
      fill={ember ? EMBER : "currentColor"}
      opacity={op}
    >
      {children}
    </text>
  );
}

/** Shared SVG definitions. Render once per page. */
export function SvgDefs() {
  return (
    <svg width={0} height={0} aria-hidden="true" style={{ position: "absolute" }}>
      <defs>
        <linearGradient
          id="sb-ground"
          gradientUnits="userSpaceOnUse"
          x1={40}
          y1={0}
          x2={600}
          y2={0}
        >
          <stop offset={0} stopColor="currentColor" stopOpacity={0} />
          <stop offset={0.18} stopColor="currentColor" />
          <stop offset={0.82} stopColor="currentColor" />
          <stop offset={1} stopColor="currentColor" stopOpacity={0} />
        </linearGradient>
        <filter id="sb-glow" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation={7} />
        </filter>
        <marker
          id="sb-arrow"
          viewBox="0 0 8 8"
          refX={4}
          refY={4}
          markerWidth={7}
          markerHeight={7}
          orient="auto"
        >
          <path d="M 0 0 L 8 4 L 0 8 Z" fill="currentColor" />
        </marker>
      </defs>
    </svg>
  );
}

/** The scene, cropped to the drawings. No background: it sits on the page. */
export function Scene({ label, children }: { label: string; children: ReactNode }) {
  return (
    <svg
      viewBox="20 32 600 240"
      role="img"
      aria-label={label}
      className="text-heading block h-auto w-full"
    >
      {children}
    </svg>
  );
}
