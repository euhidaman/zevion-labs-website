import type { ReactNode } from "react";

/**
 * Minimal line drawings for the hero animation ("the satellite").
 * Scene coordinates: 640 x 360, y down. Angles are in degrees, clockwise.
 * Lines use currentColor; ember marks only what the AI does.
 */

export const EMBER = "var(--ember)";
export const BG = "var(--frame-bg)";
export const STROKE = 1.25;
export type P = [number, number];

export const f = (n: number) => Math.round(n * 100) / 100;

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

const at = (x: number, y: number, r = 0, s = 1) =>
  `translate(${f(x)} ${f(y)}) rotate(${f(r)}) scale(${s})`;

interface Placed {
  x: number;
  y: number;
  r?: number;
  s?: number;
  op?: number;
}

/* ---------- The satellite ---------- */

/** The satellite's shape. Local +x points along its orbit, local -y away from the Moon. */
function SatelliteShape({ detail }: { detail: boolean }) {
  return (
    <>
      <path d="M -16 0 H -11 M 11 0 H 16 M 0 -11 V -18" fill="none" />
      <rect x={-50} y={-7} width={34} height={14} rx={1} />
      <rect x={16} y={-7} width={34} height={14} rx={1} />
      {detail && (
        <path
          d="M -41.5 -7 V 7 M -33 -7 V 7 M -24.5 -7 V 7 M -50 0 H -16 M 24.5 -7 V 7 M 33 -7 V 7 M 41.5 -7 V 7 M 16 0 H 50"
          fill="none"
          strokeWidth={0.7}
          opacity={0.5}
        />
      )}
      <path d="M -10 -20 Q 0 -11 10 -20 Z" />
      <path d="M -4 10 L -5.5 14.5 H 5.5 L 4 10" />
      <rect x={-11} y={-11} width={22} height={21} rx={2} />
      {detail && (
        <rect
          x={-7.5}
          y={-7.5}
          width={15}
          height={14}
          rx={1}
          fill="none"
          strokeWidth={0.7}
          opacity={0.5}
        />
      )}
    </>
  );
}

/**
 * The satellite. glow = the AI chip shines (0..1). burn = the thruster fires (0..1).
 * blink = the navigation light (0..1).
 */
export function Satellite({
  x,
  y,
  r = 0,
  s = 1,
  op = 1,
  glow = 0,
  burn = 0,
  flicker = 0,
  blink = 0,
}: Placed & { glow?: number; burn?: number; flicker?: number; blink?: number }) {
  if (op <= 0.005) return null;
  const sw = STROKE / s;
  const len = 12 + 20 * burn + 4 * flicker;
  return (
    <g transform={at(x, y, r, s)} opacity={op} strokeLinecap="round" strokeLinejoin="round">
      {glow > 0.01 && <circle r={16} fill={EMBER} opacity={0.32 * glow} filter="url(#sx-soft)" />}
      {burn > 0.01 && (
        <g stroke={EMBER} strokeWidth={sw} fill="none" opacity={burn}>
          <ellipse
            cx={0}
            cy={16 + len * 0.4}
            rx={4}
            ry={len * 0.45}
            fill={EMBER}
            stroke="none"
            opacity={0.22}
            filter="url(#sx-soft)"
          />
          <path
            d={`M -2.6 16 L ${f(-4 - flicker)} ${f(16 + len * 0.65)} M 0 16 L 0 ${f(16 + len)} M 2.6 16 L ${f(4 + flicker)} ${f(16 + len * 0.65)}`}
          />
        </g>
      )}
      <g stroke="currentColor" strokeWidth={sw} fill={BG}>
        <SatelliteShape detail />
      </g>
      <rect x={-3.5} y={-3.5} width={7} height={7} rx={1} fill={EMBER} />
      <circle cx={-50} cy={-9.5} r={1.2} fill="currentColor" opacity={0.25 + 0.75 * blink} />
    </g>
  );
}

/** A faint past copy of the satellite: lines only. */
export function SatelliteTrace({ x, y, r = 0, s = 1, op = 1 }: Placed) {
  if (op <= 0.005) return null;
  return (
    <g
      transform={at(x, y, r, s)}
      opacity={op}
      stroke="currentColor"
      strokeWidth={STROKE / s}
      fill="none"
      strokeLinejoin="round"
    >
      <SatelliteShape detail={false} />
    </g>
  );
}

/** The satellite as a dashed ember outline: where it would be. */
export function SatelliteGhost({ x, y, r = 0, s = 1, op = 1 }: Placed) {
  if (op <= 0.005) return null;
  return (
    <g
      transform={at(x, y, r, s)}
      opacity={op}
      stroke={EMBER}
      strokeWidth={STROKE / s}
      strokeDasharray={`${f(3 / s)} ${f(2.5 / s)}`}
      fill="none"
      strokeLinejoin="round"
    >
      <SatelliteShape detail={false} />
    </g>
  );
}

/* ---------- The debris ---------- */

/** A tumbling piece of debris. */
export function Debris({ x, y, r = 0, s = 1, op = 1 }: Placed) {
  if (op <= 0.005) return null;
  return (
    <g
      transform={at(x, y, r, s)}
      opacity={op}
      stroke="currentColor"
      strokeWidth={STROKE / s}
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d="M 10 0 L 15 -4 L 19 0" fill="none" />
      <path d="M -9 -2 L -4 -9 L 4 -7 L 10 0 L 6 4 L 7 9 L -2 7 L -8 5 Z" fill={BG} />
      <path
        d="M -4 -9 L -1 -2 L 6 4 M -1 -2 L -8 5"
        fill="none"
        strokeWidth={0.7 / s}
        opacity={0.55}
      />
    </g>
  );
}

/* ---------- Bodies ---------- */

/** The Moon: its edge, a faint inner ring and a few craters. It hides what lies behind it. */
export function Moon({
  c,
  r,
  craters,
  stipple,
}: { c: P; r: number; craters: [number, number, number, number][]; stipple: string }) {
  const [cx, cy] = c;
  return (
    <g stroke="currentColor" strokeWidth={STROKE}>
      <circle cx={cx} cy={cy} r={r} fill={BG} />
      <path d={stipple} fill="currentColor" stroke="none" opacity={0.42} />
      <circle cx={cx} cy={cy} r={r - 9} fill="none" strokeWidth={0.8} opacity={0.14} />
      <g fill="none" strokeWidth={1}>
        {craters.map(([x, y, rx, ry]) => (
          <g key={`${x},${y}`}>
            <ellipse cx={x} cy={y} rx={rx} ry={ry} opacity={0.4} />
            <path
              d={`M ${f(x - rx * 0.7)} ${f(y - ry * 0.3)} A ${rx * 0.8} ${ry * 0.7} 0 0 1 ${f(x + rx * 0.7)} ${f(y - ry * 0.3)}`}
              opacity={0.25}
            />
          </g>
        ))}
      </g>
    </g>
  );
}

/** Earth: a small globe with an equator, a meridian and a thin atmosphere. */
export function Earth({ c, r = 13, stipple }: { c: P; r?: number; stipple: string }) {
  const [x, y] = c;
  return (
    <g stroke="currentColor" strokeWidth={STROKE} fill="none">
      <circle cx={x} cy={y} r={r + 3.5} strokeWidth={0.8} strokeDasharray="1 2.5" opacity={0.45} />
      <circle cx={x} cy={y} r={r} fill={BG} />
      <path d={stipple} fill="currentColor" stroke="none" opacity={0.5} />
      <g clipPath="url(#sx-earth-clip)" strokeWidth={0.9} opacity={0.6}>
        <ellipse cx={x} cy={y} rx={r * 0.42} ry={r} transform={`rotate(-18 ${x} ${y})`} />
        <path d={`M ${x - r} ${y + 1} Q ${x} ${y + 5} ${x + r} ${y + 1}`} />
        <path d={`M ${x - r} ${y - 6} Q ${x} ${y - 3} ${x + r} ${y - 6}`} opacity={0.6} />
      </g>
    </g>
  );
}

/**
 * The network status, as a badge. off = the link is lost (0..1): the border turns ember and a slash crosses the symbol.
 * pop = a short swell when the link drops (0..1). rings = ember rings that spread from the badge: [radius, opacity].
 */
export function OfflineBadge({
  x,
  y,
  off,
  pop,
  rings,
}: { x: number; y: number; off: number; pop: number; rings: [number, number][] }) {
  const s = 1 + 0.28 * pop;
  return (
    <g>
      {rings.map(([r, o]) =>
        o > 0.01 ? (
          <circle
            key={f(r)}
            cx={x}
            cy={y}
            r={f(r)}
            fill="none"
            stroke={EMBER}
            strokeWidth={1.2}
            opacity={f(o)}
          />
        ) : null
      )}
      <g transform={`translate(${x} ${y}) scale(${f(s)})`}>
        <circle r={20} fill={BG} />
        {off > 0 && <circle r={20} fill={EMBER} opacity={0.1 * off} />}
        <circle
          r={20}
          fill="none"
          stroke={off > 0.5 ? EMBER : "currentColor"}
          strokeOpacity={off > 0.5 ? 0.95 : 0.35}
          strokeWidth={1.4}
        />
        <g stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" fill="none">
          <path
            d="M -3.54 2.46 A 5 5 0 0 1 3.54 2.46 M -7.07 -1.07 A 10 10 0 0 1 7.07 -1.07 M -10.61 -4.61 A 15 15 0 0 1 10.61 -4.61"
            opacity={1 - 0.55 * off}
          />
          <circle cx={0} cy={6} r={1.9} fill="currentColor" stroke="none" opacity={1 - 0.4 * off} />
          {off > 0 && (
            <path
              d={`M -11 -10 L ${f(-11 + 22 * off)} ${f(-10 + 20 * off)}`}
              stroke={EMBER}
              strokeWidth={2.2}
            />
          )}
        </g>
      </g>
    </g>
  );
}

/* ---------- Page plumbing ---------- */

/** Filters and clips for the scene. Render once per page. */
export function SvgDefs({ earth, earthR = 13 }: { earth: P; earthR?: number }) {
  return (
    <svg width={0} height={0} aria-hidden="true" style={{ position: "absolute" }}>
      <defs>
        <clipPath id="sx-earth-clip">
          <circle cx={earth[0]} cy={earth[1]} r={earthR} />
        </clipPath>
        <pattern id="sx-grid" width={20} height={20} patternUnits="userSpaceOnUse">
          <circle cx={10} cy={10} r={0.7} fill="currentColor" />
        </pattern>
        <radialGradient id="sx-grid-fade" cx="0.62" cy="0.42" r="0.62">
          <stop offset={0} stopColor="#fff" stopOpacity={1} />
          <stop offset={1} stopColor="#fff" stopOpacity={0} />
        </radialGradient>
        <mask id="sx-grid-mask" maskUnits="userSpaceOnUse" x={0} y={0} width={640} height={360}>
          <rect width={640} height={360} fill="url(#sx-grid-fade)" />
        </mask>
        <filter id="sx-soft" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation={5} />
        </filter>
      </defs>
    </svg>
  );
}

/** The scene. No background: it sits on the page. */
export function Scene({
  label,
  viewBox,
  children,
}: { label: string; viewBox: string; children: ReactNode }) {
  return (
    <svg
      viewBox={viewBox}
      role="img"
      aria-label={label}
      className="text-heading block h-auto w-full"
    >
      {children}
    </svg>
  );
}
