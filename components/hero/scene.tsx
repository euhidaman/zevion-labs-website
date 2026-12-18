import type { ReactNode } from "react";
import {
  Debris,
  EMBER,
  Earth,
  Moon,
  OfflineBadge,
  type P,
  STROKE,
  Satellite,
  SatelliteGhost,
  SatelliteTrace,
  SvgDefs,
  dotPath,
  f,
  rng,
} from "./art";

/**
 * The hero animation, "the satellite", as a pure function of time t (seconds, 0 <= t <= END). It does not loop.
 *  0.0 – 2.8   a satellite orbits the Moon; signal pulses from Earth reach it
 *  ~2.8        the Moon comes between Earth and the satellite: the link is lost
 *  3.0         a piece of debris tumbles in from the right
 *  3.45        the satellite sees it: brackets lock onto the debris
 *  3.6 – 3.9   the debris path is predicted: it will hit the satellite (radar rings at the point)
 *  3.9 – 4.25  the escape path to a higher orbit is planned
 *  4.3 – 5.3   the thruster fires; the satellite climbs (and, higher up, moves more slowly)
 *  6.8         the debris passes through the place where the satellite would have been
 *  ~9.4        the debris hits the Moon: a flash, a dust burst, a new crater
 */
export const END = 9.9;
/** The key moment: the thruster fires, the debris is tracked, both predictions are visible. */
export const KEY_T = 4.75;
export const VIEWBOX = "0 0 640 360";

/* ---------- Time helpers ---------- */

const c01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const seg = (t: number, a: number, b: number) => c01((t - a) / (b - a));
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
const easeOut = (x: number) => 1 - (1 - x) ** 3;
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
/** 1 inside [a, b], with fades of length fi and fo at the edges. */
const win = (t: number, a: number, b: number, fi = 0.3, fo = 0.3) =>
  Math.min(seg(t, a, a + fi), 1 - seg(t, b - fo, b));
const deg = (r: number) => (r * 180) / Math.PI;
const frac = (x: number) => x - Math.floor(x);

/* ---------- The set ---------- */

const MOON: P = [190, 470];
const MOON_R = 250;
const CRATERS: [number, number, number, number][] = [
  [115, 300, 16, 5],
  [225, 262, 20, 6],
  [310, 318, 13, 4],
  [170, 335, 24, 7],
  [60, 350, 12, 4],
  [275, 345, 9, 3],
  [372, 352, 7, 2.5],
];
const EARTH: P = [67, 245];
const EARTH_R = 13;

/** Light comes from the upper right, a little toward the viewer. */
const LIGHT = (() => {
  const v = [0.55, -0.65, 0.52];
  const n = Math.hypot(...v);
  return v.map((x) => x / n);
})();

/** Dot shading for a sphere: more dots where the surface turns away from the light, like sand. */
function stipple(
  c: P,
  r: number,
  n: number,
  seed: number,
  box: [number, number, number, number],
  dot: number
) {
  const rand = rng(seed);
  const [x0, y0, x1, y1] = box;
  const pts: [number, number, number][] = [];
  for (let i = 0; i < n; i++) {
    const x = x0 + rand() * (x1 - x0);
    const y = y0 + rand() * (y1 - y0);
    const nx = (x - c[0]) / r;
    const ny = (y - c[1]) / r;
    const q = nx * nx + ny * ny;
    const keep = rand();
    const size = rand();
    if (q >= 0.985) continue;
    const lit = Math.max(0, nx * LIGHT[0] + ny * LIGHT[1] + Math.sqrt(1 - q) * LIGHT[2]);
    if (keep < (1 - lit) ** 2.2 * 0.9) pts.push([x, y, dot * (0.6 + size * 0.6)]);
  }
  return dotPath(pts);
}

/** Small specks of dust that drift slowly in front of everything. */
const DUST = (() => {
  const rand = rng(53);
  return Array.from(
    { length: 22 },
    () => [rand() * 640, rand() * 360, 0.5 + rand() * 0.6, 4 + rand() * 6] as const
  );
})();
function Dust({ t }: { t: number }) {
  const pts: [number, number, number][] = DUST.map(([x, y, r, v]) => [
    ((((x - t * v) % 660) + 660) % 660) - 10,
    ((((y + t * v * 0.25) % 370) + 370) % 370) - 5,
    r,
  ]);
  return <path d={dotPath(pts)} fill="currentColor" opacity={0.22} />;
}

const MOON_DOTS = stipple(MOON, MOON_R, 9000, 5, [-20, 215, 445, 365], 0.85);
const EARTH_DOTS = stipple(
  EARTH,
  EARTH_R,
  420,
  9,
  [EARTH[0] - 14, EARTH[1] - 14, EARTH[0] + 14, EARTH[1] + 14],
  0.5
);

/* ---------- The satellite ---------- */

const R1 = 330;
const R2 = 450;
/** Angular speed on the first orbit; a higher orbit is slower (Kepler: proportional to r^-1.5). */
const W1 = 0.14;
const W2 = W1 * (R1 / R2) ** 1.5;
const T_HIT = 6.8;
const PHI_HIT = 1.0;
const PHI0 = PHI_HIT - W1 * T_HIT;
const BURN_A = 4.3;
const BURN_B = 5.3;
const SAT_S = 1.25;

const climb = (t: number) => ease(seg(t, BURN_A, BURN_B));
/** The satellite's angle on its orbit, integrated from its changing speed. */
const PHI_TABLE = (() => {
  const dt = 0.005;
  const out = [PHI0];
  for (let t = 0; t < END + 1; t += dt)
    out.push(out[out.length - 1] + lerp(W1, W2, climb(t + dt / 2)) * dt);
  return out;
})();
const phiAt = (t: number) => {
  const i = Math.max(0, Math.min(PHI_TABLE.length - 2, t / 0.005));
  const k = Math.floor(i);
  return lerp(PHI_TABLE[k], PHI_TABLE[k + 1], i - k);
};

const onOrbit = (phi: number, r: number): P => [
  MOON[0] + r * Math.sin(phi),
  MOON[1] - r * Math.cos(phi),
];

function sat(t: number): { p: P; r: number } {
  const phi = phiAt(t);
  return { p: onOrbit(phi, lerp(R1, R2, climb(t))), r: deg(phi) };
}

/** Where the debris would hit: where the satellite would be at T_HIT if it stayed on its first orbit. */
const HIT: P = onOrbit(PHI_HIT, R1);

/* ---------- The debris ---------- */

const T_DEBRIS = 3.0;
const ENTRY: P = [650, 328];
const V: P = [(HIT[0] - ENTRY[0]) / (T_HIT - T_DEBRIS), (HIT[1] - ENTRY[1]) / (T_HIT - T_DEBRIS)];
const DEB_S = 1.35;
const debris = (t: number): P => [HIT[0] + V[0] * (t - T_HIT), HIT[1] + V[1] * (t - T_HIT)];
const T_IMPACT = (() => {
  for (let t = T_HIT; t < 30; t += 0.005) {
    const [x, y] = debris(t);
    if (Math.hypot(x - MOON[0], y - MOON[1]) <= MOON_R + 2) return t;
  }
  return 30;
})();
const IMPACT = debris(T_IMPACT);

/* ---------- The link to Earth ---------- */

/** If the Moon is in the way from Earth to s, how far along the line it starts (0..1); otherwise null. */
function blocked(s: P): number | null {
  const dx = s[0] - EARTH[0];
  const dy = s[1] - EARTH[1];
  const fx = EARTH[0] - MOON[0];
  const fy = EARTH[1] - MOON[1];
  const a = dx * dx + dy * dy;
  const b = 2 * (fx * dx + fy * dy);
  const c = fx * fx + fy * fy - MOON_R * MOON_R;
  const d = b * b - 4 * a * c;
  if (d < 0) return null;
  const u = (-b - Math.sqrt(d)) / (2 * a);
  return u > 0.02 && u < 1 ? u : null;
}
const T_LOST = (() => {
  for (let t = 0; t < END; t += 0.01) if (blocked(sat(t).p) !== null) return t;
  return END;
})();

/* ---------- Stars, in 2 layers that drift at different speeds ---------- */

const LAYERS = [0, 1].map((layer) => {
  const rand = rng(31 + layer);
  const pts: [number, number, number][] = [];
  for (let i = 0; pts.length < [60, 26][layer] && i < 600; i++) {
    const x = -10 + rand() * 690;
    const y = rand() * 340;
    if (Math.hypot(x - MOON[0], y - MOON[1]) < MOON_R + 26) continue;
    if (Math.hypot(x - EARTH[0], y - EARTH[1]) < 26) continue;
    if (x > 575 && y < 70) continue;
    pts.push([x, y, [0.55, 0.85][layer] + rand() * 0.35]);
  }
  return pts;
});
const SPARKLES: P[] = [
  [522, 64],
  [372, 40],
  [612, 214],
  [128, 76],
];

function Sky({ t }: { t: number }) {
  return (
    <g fill="currentColor">
      {LAYERS.map((pts, layer) => (
        <path
          key={layer}
          d={dotPath(pts)}
          transform={`translate(${f(-t * (0.9 + layer * 1.8))} 0)`}
          opacity={0.3 + 0.12 * layer}
        />
      ))}
      <path
        d={SPARKLES.map(([x, y]) => `M${x - 3} ${y}H${x + 3}M${x} ${y - 3}V${y + 3}`).join("")}
        stroke="currentColor"
        strokeWidth={0.9}
        strokeLinecap="round"
        opacity={0.35 + 0.15 * Math.sin(t * 1.5)}
      />
    </g>
  );
}

/* ---------- Pieces of the scene ---------- */

function line(points: P[]) {
  return points.map(([x, y], i) => `${i ? "L" : "M"}${f(x)} ${f(y)}`).join("");
}
function satPath(from: number, to: number, steps = 40) {
  return line(Array.from({ length: steps + 1 }, (_, i) => sat(lerp(from, to, i / steps)).p));
}

function Signal({ t, s }: { t: number; s: P }) {
  const u = blocked(s);
  const len = Math.hypot(s[0] - EARTH[0], s[1] - EARTH[1]);
  const startU = (EARTH_R + 6) / len;
  const endU = u ?? 1 - 28 / len;
  const pt = (k: number): P => [lerp(EARTH[0], s[0], k), lerp(EARTH[1], s[1], k)];
  const [x0, y0] = pt(startU);
  const [x1, y1] = pt(endU);
  const pulses: [number, number, number][] = [];
  for (let k = 0; k < 3; k++) {
    const p = lerp(startU, 1, frac(t * 0.5 + k / 3));
    if (p < endU) pulses.push([...pt(p), 1.7]);
  }
  const cut = u === null ? 0 : seg(t, T_LOST, T_LOST + 0.25);
  return (
    <g stroke="currentColor" strokeLinecap="round">
      <path
        d={`M${f(x0)} ${f(y0)}L${f(x1)} ${f(y1)}`}
        strokeWidth={1}
        strokeDasharray="1 4"
        opacity={u === null ? 0.55 : 0.3}
      />
      <path d={dotPath(pulses)} fill="currentColor" stroke="none" opacity={0.7} />
      {cut > 0 && (
        <path
          d={`M${f(x1 - 5)} ${f(y1 - 5)}L${f(x1 + 5)} ${f(y1 + 5)}M${f(x1 + 5)} ${f(y1 - 5)}L${f(x1 - 5)} ${f(y1 + 5)}`}
          stroke={EMBER}
          strokeWidth={1.8}
          opacity={cut}
        />
      )}
    </g>
  );
}

function Impact({ t }: { t: number }) {
  if (t < T_IMPACT) return null;
  const nx = (IMPACT[0] - MOON[0]) / MOON_R;
  const ny = (IMPACT[1] - MOON[1]) / MOON_R;
  const base = Math.atan2(ny, nx);
  const u = seg(t, T_IMPACT, T_IMPACT + 1.2);
  const rand = rng(11);
  const pts: [number, number, number][] = [];
  for (let i = 0; i < 40; i++) {
    const a = base + (rand() - 0.5) * 2.6;
    const d = 3 + 30 * easeOut(u) * (0.3 + rand() * 0.7);
    pts.push([
      IMPACT[0] + Math.cos(a) * d,
      IMPACT[1] + Math.sin(a) * d + 5 * u * u,
      0.5 + rand() * 0.7,
    ]);
  }
  const ring = seg(t, T_IMPACT, T_IMPACT + 0.5);
  const cx = IMPACT[0] - nx * 5;
  const cy = IMPACT[1] - ny * 5;
  return (
    <g>
      <ellipse
        cx={f(cx)}
        cy={f(cy)}
        rx={8}
        ry={2.6}
        transform={`rotate(${f(deg(base) + 90)} ${f(cx)} ${f(cy)})`}
        fill="none"
        stroke="currentColor"
        strokeWidth={1}
        opacity={0.45 * seg(t, T_IMPACT, T_IMPACT + 0.3)}
      />
      <path d={dotPath(pts)} fill="currentColor" opacity={0.7 * (1 - u)} />
      {ring < 1 && (
        <circle
          cx={IMPACT[0]}
          cy={IMPACT[1]}
          r={f(4 + 18 * easeOut(ring))}
          fill="none"
          stroke={EMBER}
          strokeWidth={1.2}
          opacity={1 - ring}
        />
      )}
    </g>
  );
}

/** Corner brackets that lock onto a target. */
function Lock({ c, size, op }: { c: P; size: number; op: number }) {
  if (op <= 0.01) return null;
  const h = f(size / 2);
  const k = f(size * 0.28);
  const x = f(c[0]);
  const y = f(c[1]);
  const d = `M${x - h} ${y - h + k}V${y - h}H${x - h + k}M${x + h - k} ${y - h}H${x + h}V${y - h + k}M${x + h} ${y + h - k}V${y + h}H${x + h - k}M${x - h + k} ${y + h}H${x - h}V${y + h - k}`;
  return (
    <g opacity={op} stroke={EMBER} fill="none" strokeLinecap="round">
      <path d={d} strokeWidth={1.4} />
      <circle cx={x} cy={y} r={1.2} fill={EMBER} stroke="none" />
    </g>
  );
}

/** Ember grains from the thruster: each leaves the nozzle and drifts back toward the Moon. */
function Exhaust({ t }: { t: number }) {
  if (t < BURN_A) return null;
  const rand = rng(71);
  const pts: [number, number, number][] = [];
  const life = 0.9;
  for (let tau = BURN_A; tau <= Math.min(t, BURN_B); tau += 0.025) {
    const a = rand();
    const b = rand();
    const c = rand();
    const age = t - tau;
    if (age > life) continue;
    const { p, r } = sat(tau);
    const th = (r * Math.PI) / 180;
    const dir: P = [-Math.sin(th), Math.cos(th)];
    const side: P = [Math.cos(th), Math.sin(th)];
    const dist = 16 * SAT_S + age * (34 + 22 * a);
    const spread = (b - 0.5) * age * 26;
    pts.push([
      p[0] + dir[0] * dist + side[0] * spread,
      p[1] + dir[1] * dist + side[1] * spread,
      0.6 + c * 0.7,
    ]);
  }
  const fadeOut = 1 - seg(t, BURN_B, BURN_B + life);
  return <path d={dotPath(pts)} fill={EMBER} opacity={0.75 * (t <= BURN_B ? 1 : fadeOut)} />;
}

/** Grains that the debris sheds as it tumbles. */
function DebrisDust({ t }: { t: number }) {
  if (t < T_DEBRIS || t > T_IMPACT + 0.6) return null;
  const rand = rng(83);
  const pts: [number, number, number][] = [];
  for (let tau = T_DEBRIS; tau <= Math.min(t, T_IMPACT); tau += 0.09) {
    const a = rand();
    const b = rand();
    const age = t - tau;
    if (age > 1.1) continue;
    const [x, y] = debris(tau);
    pts.push([x + (a - 0.5) * 10 + age * 6, y + (b - 0.5) * 10 - age * 2, 0.5 + a * 0.5]);
  }
  return <path d={dotPath(pts)} fill="currentColor" opacity={0.35} />;
}

/** The network badge in the top-right corner: it pops and sends out ember rings when the link is lost. */
function Badge({ t }: { t: number }) {
  const off = ease(seg(t, T_LOST, T_LOST + 0.4));
  const pop = Math.sin(Math.PI * seg(t, T_LOST, T_LOST + 0.5));
  const rings: [number, number][] = [];
  const first = seg(t, T_LOST, T_LOST + 0.9);
  if (first > 0 && first < 1) rings.push([20 + 28 * easeOut(first), 0.85 * (1 - first)]);
  if (t > T_LOST + 0.9) {
    const p = frac((t - T_LOST - 0.9) / 2);
    rings.push([20 + 16 * easeOut(p), 0.45 * (1 - p)]);
  }
  return <OfflineBadge x={584} y={50} off={off} pop={pop} rings={rings} />;
}

/* ---------- The scene ---------- */

export function HeroDefs() {
  return <SvgDefs earth={EARTH} earthR={EARTH_R} />;
}

export function HeroScene({ t }: { t: number }) {
  const now = sat(t);
  const out: ReactNode[] = [];
  const live = t >= T_DEBRIS && t < T_IMPACT;
  const d = debris(t);

  // Orbits: the first one, and the safe one once the climb starts.
  out.push(
    <g
      key="orbits"
      fill="none"
      stroke="currentColor"
      strokeWidth={0.9}
      strokeDasharray="1 5"
      strokeLinecap="round"
    >
      <circle cx={MOON[0]} cy={MOON[1]} r={R1} opacity={0.3} />
      <circle cx={MOON[0]} cy={MOON[1]} r={R2} opacity={0.3 * seg(t, 4.5, 5.4)} />
    </g>
  );

  // Past: the path the satellite has flown.
  if (t > 0.05) {
    out.push(
      <path
        key="trail"
        d={satPath(Math.max(0, t - 3), t)}
        fill="none"
        stroke="currentColor"
        strokeWidth={STROKE}
        strokeLinecap="round"
        opacity={0.2}
      />
    );
  }
  [1.6, 3.2].forEach((dt, k) => {
    if (t - dt < 0) return;
    const g = sat(t - dt);
    out.push(
      <SatelliteTrace key={`s${k}`} x={g.p[0]} y={g.p[1]} r={g.r} s={SAT_S} op={[0.2, 0.08][k]} />
    );
  });

  // Next: where the debris would hit, with radar rings.
  const hitOn = win(t, 3.7, T_HIT + 0.4, 0.25, 0.35);
  if (hitOn > 0.01) {
    out.push(
      <g key="radar" fill="none" stroke={EMBER} strokeWidth={1}>
        {[0, 0.5].map((k) => {
          const p = frac((t - 3.7) / 0.9 + k);
          return (
            <circle
              key={k}
              cx={f(HIT[0])}
              cy={f(HIT[1])}
              r={f(8 + 30 * p)}
              opacity={f(0.6 * (1 - p) * hitOn)}
            />
          );
        })}
      </g>
    );
    out.push(
      <SatelliteGhost
        key="ghost"
        x={HIT[0]}
        y={HIT[1]}
        r={deg(PHI_HIT)}
        s={SAT_S}
        op={0.9 * hitOn}
      />
    );
  }

  // Next: the debris path to the hit point.
  const sight = ease(seg(t, 3.6, 3.9));
  if (sight > 0 && t < T_HIT + 0.3) {
    const p1 = debris(lerp(t, T_HIT + 0.3, sight));
    out.push(
      <path
        key="dpath"
        d={`M${f(d[0])} ${f(d[1])}L${f(p1[0])} ${f(p1[1])}`}
        stroke={EMBER}
        strokeWidth={STROKE}
        strokeDasharray="4 4"
        strokeDashoffset={f(-t * 24)}
        opacity={0.9 * win(t, 3.6, T_HIT + 0.3, 0.15, 0.3)}
      />
    );
  }

  // Next: the escape path to the safe orbit.
  const plan = ease(seg(t, 3.9, 4.25)) * win(t, 3.9, 6.2, 0.01, 0.5);
  if (plan > 0.01) {
    const a = Math.max(t, 4.1);
    out.push(
      <path
        key="plan"
        d={satPath(a, lerp(a, 7.8, ease(seg(t, 3.9, 4.25))), 36)}
        fill="none"
        stroke={EMBER}
        strokeWidth={STROKE}
        strokeLinecap="round"
        strokeDasharray="5 4"
        strokeDashoffset={f(-t * 30)}
        opacity={plan}
      />
    );
  }

  // The debris: 3 faint past copies, the piece itself and 2 small bits.
  if (live) {
    const op = seg(t, T_DEBRIS, T_DEBRIS + 0.35);
    const spin = (t - T_DEBRIS) * 150;
    [0.3, 0.6, 0.9].forEach((dt, k) => {
      if (t - dt < T_DEBRIS) return;
      const [gx, gy] = debris(t - dt);
      out.push(
        <Debris
          key={`g${k}`}
          x={gx}
          y={gy}
          r={spin - dt * 150}
          s={DEB_S}
          op={[0.3, 0.17, 0.08][k] * op}
        />
      );
    });
    out.push(<Debris key="debris" x={d[0]} y={d[1]} r={spin} s={DEB_S} op={op} />);
    out.push(<Debris key="bit1" x={d[0] + 22} y={d[1] - 12} r={-spin * 1.5} s={0.42} op={op} />);
    out.push(<Debris key="bit2" x={d[0] + 34} y={d[1] + 7} r={spin * 2.1} s={0.3} op={op} />);
  }

  // It sees the debris: a faint line from the satellite, and brackets that lock on.
  const track = live ? win(t, 3.45, Math.min(T_IMPACT, T_HIT + 0.5), 0.1, 0.3) : 0;
  if (track > 0.01) {
    out.push(
      <path
        key="sightline"
        d={`M${f(now.p[0])} ${f(now.p[1])}L${f(d[0])} ${f(d[1])}`}
        stroke={EMBER}
        strokeWidth={0.8}
        strokeDasharray="1 3"
        opacity={0.55 * track}
      />
    );
    out.push(<Lock key="lock" c={d} size={lerp(68, 40, easeOut(seg(t, 3.45, 3.75)))} op={track} />);
  }

  return (
    <>
      <rect
        width={640}
        height={360}
        fill="url(#sx-grid)"
        mask="url(#sx-grid-mask)"
        opacity={0.28}
      />
      <Sky t={t} />
      <Earth c={EARTH} r={EARTH_R} stipple={EARTH_DOTS} />
      <Moon c={MOON} r={MOON_R} craters={CRATERS} stipple={MOON_DOTS} />
      <Signal t={t} s={now.p} />
      <Impact t={t} />
      <DebrisDust t={t} />
      {out}
      <Exhaust t={t} />
      <Satellite
        x={now.p[0]}
        y={now.p[1]}
        r={now.r}
        s={SAT_S}
        glow={win(t, 3.45, T_HIT + 0.4, 0.15, 0.4)}
        burn={win(t, BURN_A, BURN_B, 0.12, 0.25)}
        flicker={0.5 + 0.5 * Math.sin(t * 37)}
        blink={frac(t * 0.8) < 0.15 ? 1 : 0}
      />
      <Dust t={t} />
      <Badge t={t} />
    </>
  );
}
