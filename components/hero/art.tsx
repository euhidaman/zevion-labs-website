import type { ReactNode } from "react";

/**
 * Line-art primitives for the hero animation ("the catch").
 * Scene coordinates: 640 x 360, with the floor at y = FLOOR.
 */

export const FLOOR = 300;
/** The floor line runs between these x values, and fades out at both ends. */
export const FLOOR_X0 = 100;
export const FLOOR_X1 = 560;
export const EMBER = "var(--ember)";
const BG = "var(--frame-bg)";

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

export const f = (n: number) => Math.round(n * 100) / 100;
export const rad = (d: number) => (d * Math.PI) / 180;

function Obj({
  x,
  y = FLOOR,
  s = 1,
  r = 0,
  look = "solid",
  op = 1,
  children,
}: ObjProps & { children: ReactNode }) {
  if (op <= 0.005) return null;
  return (
    <g
      transform={`translate(${f(x)} ${f(y)}) rotate(${f(r)}) scale(${s})`}
      opacity={op}
      stroke={look === "pred" ? EMBER : "currentColor"}
      fill={look === "solid" ? BG : "none"}
      strokeWidth={1.4 / s}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray={look === "pred" ? `${f(3.2 / s)} ${f(2.6 / s)}` : undefined}
    >
      {children}
    </g>
  );
}

/* ---------- Robot arm ---------- */

const L1 = 72;
const L2 = 58;
const SH = 24;
/** Distance from the wrist to the centre of a held object, along the gripper (unscaled). */
export const HOLD = 14;

/** Unit vector of an angle (degrees, clockwise, 0 = straight up), in screen coordinates. */
export const dir = (deg: number): [number, number] => [Math.sin(rad(deg)), -Math.cos(rad(deg))];
const angleOf = (dx: number, dy: number) => (Math.atan2(dx, -dy) * 180) / Math.PI;

/** Inverse kinematics: the joint angles that put the wrist of an arm (base at bx, scale s) on a screen point. */
export function armIK(bx: number, s: number, wrist: [number, number]) {
  const tx = (wrist[0] - bx) / s;
  const ty = (wrist[1] - FLOOR) / s + SH;
  const d = Math.min(L1 + L2 - 0.01, Math.max(Math.abs(L1 - L2) + 0.01, Math.hypot(tx, ty)));
  const phi = Math.atan2(ty, tx);
  const alpha = Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d));
  const e1: [number, number] = [L1 * Math.cos(phi + alpha), L1 * Math.sin(phi + alpha)];
  const e2: [number, number] = [L1 * Math.cos(phi - alpha), L1 * Math.sin(phi - alpha)];
  const e = e1[1] < e2[1] ? e1 : e2;
  const a1 = angleOf(e[0], e[1]);
  const b = angleOf(tx - e[0], ty - e[1]);
  return { a1, a2: b - a1 };
}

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
 * grip = gripper direction (absolute degrees). open = half the gap between the fingers.
 * glow = how strongly the chip in the base shines (0..1).
 */
export function Arm({
  a1,
  a2,
  grip,
  open = 11,
  glow = 0,
  ...p
}: ObjProps & { a1: number; a2: number; grip: number; open?: number; glow?: number }) {
  const look = p.look ?? "solid";
  const sx = 0;
  const sy = -SH;
  const [u1x, u1y] = dir(a1);
  const p1x = sx + L1 * u1x;
  const p1y = sy + L1 * u1y;
  const [u2x, u2y] = dir(a1 + a2);
  const p2x = p1x + L2 * u2x;
  const p2y = p1y + L2 * u2y;
  const [gx, gy] = dir(grip);
  const px = p2x + gx * 5;
  const py = p2y + gy * 5;
  const ax = px - gy * open;
  const ay = py + gx * open;
  const bx = px + gy * open;
  const by = py - gx * open;
  const fl = 15;
  return (
    <Obj {...p}>
      {glow > 0 && (
        <circle
          cx={0}
          cy={-17}
          r={16}
          fill={EMBER}
          stroke="none"
          opacity={0.55 * glow}
          filter="url(#sb-glow)"
        />
      )}
      <rect x={-24} y={-10} width={48} height={10} rx={2} />
      <path d="M -12 -10 L -9 -24 L 9 -24 L 12 -10 Z" />
      {look !== "ghost" && (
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

/* ---------- Props ---------- */

/** A cup (20 x 24), centred on (x, y) and turned by r degrees. */
export function Cup(p: ObjProps) {
  return (
    <Obj {...p}>
      <path d="M -8 12 L -10 -12 L 10 -12 L 8 12 Z" />
      <path d="M 10 -7 q 7 2 0 10" fill="none" />
    </Obj>
  );
}

/** A ball of radius 7, centred on (x, y). spin = how far it has turned (degrees). */
export function Ball({
  x,
  y,
  spin = 0,
  op = 1,
}: { x: number; y: number; spin?: number; op?: number }) {
  const [dx, dy] = dir(spin);
  return (
    <g opacity={op} stroke="currentColor" strokeWidth={1.4} strokeLinecap="round">
      <circle cx={f(x)} cy={f(y)} r={7} fill={BG} />
      <path
        d={`M ${f(x - dx * 7)} ${f(y - dy * 7)} L ${f(x + dx * 7)} ${f(y + dy * 7)}`}
        fill="none"
        opacity={0.6}
      />
    </g>
  );
}

/** A table: top from x0 to x1 at height top, with 2 legs to the floor. */
export function Table({ x0, x1, top }: { x0: number; x1: number; top: number }) {
  return (
    <g stroke="currentColor" strokeWidth={1.4} strokeLinejoin="round" strokeLinecap="round">
      <rect x={x0} y={top} width={x1 - x0} height={6} rx={1.5} fill={BG} />
      <path
        d={`M ${x0 + 16} ${top + 6} V ${FLOOR} M ${x1 - 16} ${top + 6} V ${FLOOR}`}
        fill="none"
      />
    </g>
  );
}

/** A Wi-Fi symbol with a line through it: no network. */
export function WifiOff({ x, y, op = 0.6 }: { x: number; y: number; op?: number }) {
  const arc = (r: number) => {
    const a = rad(45);
    return `M ${f(x - r * Math.sin(a))} ${f(y - r * Math.cos(a))} A ${r} ${r} 0 0 1 ${f(x + r * Math.sin(a))} ${f(y - r * Math.cos(a))}`;
  };
  return (
    <g opacity={op} stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" fill="none">
      <path d={`${arc(5)} ${arc(10)} ${arc(15)}`} />
      <circle cx={x} cy={y} r={1.8} fill="currentColor" stroke="none" />
      <path d={`M ${x - 13} ${y - 16} L ${x + 11} ${y + 4}`} />
    </g>
  );
}

/* ---------- Scene furniture ---------- */

export function Ground({ op = 0.2 }: { op?: number }) {
  return (
    <line
      x1={FLOOR_X0}
      y1={FLOOR}
      x2={FLOOR_X1}
      y2={FLOOR}
      stroke="url(#sb-ground)"
      strokeWidth={1}
      opacity={op}
    />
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
          x1={FLOOR_X0}
          y1={0}
          x2={FLOOR_X1}
          y2={0}
        >
          <stop offset={0} stopColor="currentColor" stopOpacity={0} />
          <stop offset={0.15} stopColor="currentColor" />
          <stop offset={0.85} stopColor="currentColor" />
          <stop offset={1} stopColor="currentColor" stopOpacity={0} />
        </linearGradient>
        <filter id="sb-glow" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation={6} />
        </filter>
      </defs>
    </svg>
  );
}

/** The scene, cropped to the drawings. No background: it sits on the page. */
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
