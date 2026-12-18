import type { ReactNode } from "react";
import {
  Arm,
  Chip,
  Cup,
  Drone,
  EMBER,
  GROUND,
  Ground,
  MONO,
  NOW,
  NextDevice,
  Note,
  Phone,
  Rover,
  SANS,
  Sand,
  SandGrid,
  Wafer,
  dieCentre,
  dotPath,
  rng,
  roverLens,
} from "./art";

/**
 * The hero animation as a pure function of time t (seconds, 0 <= t < LOOP).
 *  0.0 –  4.5  sand -> wafer -> 4 chips
 *  4.5 –  9.5  rover drives, then predicts its next moves
 *  9.5 – 10.5  rover returns to sand, sand builds the arm
 * 10.5 – 14.0  arm motion study, predicted grasp
 * 14.0 – 14.8  arm returns to sand, sand builds the drone
 * 14.8 – 18.0  drone flies, predicts a path over the pole
 * 18.0 – 18.6  drone returns to sand
 * 18.6 – 22.0  phone writes; past words fade, next words are predicted
 * 22.0 – 25.0  pull back: the whole history on one line, then fade to the loop start
 */
export const LOOP = 25;
/** The full image: the whole history on one line. Shown at rest, and at the right edge of a scrub. */
export const STILL_T = 23.6;

/* ---------- Time helpers ---------- */

const c01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const seg = (t: number, a: number, b: number) => c01((t - a) / (b - a));
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
/** 1 inside [a, b], with fades of length fi and fo at the edges. */
const win = (t: number, a: number, b: number, fi = 0.3, fo = 0.3) =>
  Math.min(seg(t, a, a + fi), 1 - seg(t, b - fo, b));

type P = [number, number];
const quad = (a: P, b: P, c: P, u: number): P => {
  const m = 1 - u;
  return [
    m * m * a[0] + 2 * m * u * b[0] + u * u * c[0],
    m * m * a[1] + 2 * m * u * b[1] + u * u * c[1],
  ];
};
const cubic = (a: P, b: P, c: P, d: P, u: number): P => {
  const m = 1 - u;
  return [
    m ** 3 * a[0] + 3 * m * m * u * b[0] + 3 * m * u * u * c[0] + u ** 3 * d[0],
    m ** 3 * a[1] + 3 * m * m * u * b[1] + 3 * m * u * u * c[1] + u ** 3 * d[1],
  ];
};

/* ---------- Particles: a device returns to sand, the sand builds the next device ---------- */

function Transfer({
  u,
  from,
  fromR,
  to,
  toR,
  lift = 90,
  n = 220,
  seed,
}: { u: number; from: P; fromR: P; to: P; toR: P; lift?: number; n?: number; seed: number }) {
  if (u <= 0 || u >= 1) return null;
  const rand = rng(seed);
  const pts: [number, number, number][] = [];
  const appear = seg(u, 0, 0.15);
  for (let i = 0; i < n; i++) {
    const a1 = rand() * Math.PI * 2;
    const d1 = Math.sqrt(rand());
    const a2 = rand() * Math.PI * 2;
    const d2 = Math.sqrt(rand());
    const delay = rand() * 0.45;
    const r = 0.5 + rand() * 0.8;
    const p = ease(c01((u - delay) / 0.55));
    if (p >= 0.999) continue;
    const s: P = [from[0] + Math.cos(a1) * fromR[0] * d1, from[1] + Math.sin(a1) * fromR[1] * d1];
    const e: P = [to[0] + Math.cos(a2) * toR[0] * d2, to[1] + Math.sin(a2) * toR[1] * d2];
    const mid: P = [(s[0] + e[0]) / 2, Math.min(s[1], e[1]) - lift];
    if (p <= 0 && rand() > appear) continue;
    pts.push([...quad(s, mid, e, p), r]);
  }
  return <path d={dotPath(pts)} fill="currentColor" opacity={0.6} />;
}

/** Sand that falls from above onto the pile. */
function FallingSand({ u, op }: { u: number; op: number }) {
  if (op <= 0.001) return null;
  const rand = rng(3);
  const pts: [number, number, number][] = [];
  for (let i = 0; i < 80; i++) {
    const x = NOW + (rand() - 0.5) * 100 + (rand() - 0.5) * 20 * u;
    const y = 40 + rand() * 210 + u * 160;
    const r = 0.6 + rand() * 0.8;
    if (y < GROUND - 8) pts.push([x, y, r]);
  }
  return <path d={dotPath(pts)} fill="currentColor" opacity={op} />;
}

/** Small marks under the ground line that scroll as the camera moves. */
function GroundTicks({ offset, op }: { offset: number; op: number }) {
  if (op <= 0.001) return null;
  let d = "";
  for (let i = 0; i < 16; i++) {
    const x = 40 + ((((i * 40 - offset) % 560) + 560) % 560);
    d += `M${x.toFixed(1)} ${GROUND + 4}h6`;
  }
  return <path d={d} stroke="currentColor" strokeWidth={1} opacity={0.18 * op} />;
}

/* ---------- Chapter 1: matter ---------- */

const WX = 210;
const WY = 190;
const DIES: [number, number][] = [
  [1, -3],
  [2, -1],
  [1, 1],
  [2, 2],
];
const CHIP_Y = [112, 158, 204, 250];
const CHIP_FOR = ["rover", "arm", "drone", "phone"];
const RS = 0.78;

function matter(t: number): ReactNode {
  if (t > 10.6) return null;
  const out: ReactNode[] = [];

  // The first pile of sand: grows at "now", then drifts into the past.
  const m1 = ease(seg(t, 1.5, 3));
  const m2 = ease(seg(t, 3, 4.5));
  const m3 = ease(seg(t, 4.5, 5.1));
  const pileX = lerp(lerp(lerp(NOW, 190, m1), 78, m2), 50, m3);
  const pileRx = lerp(lerp(lerp(110, 60, m1), 30, m2), 16, m3);
  const pileRy = lerp(lerp(lerp(22, 12, m1), 8, m2), 6, m3);
  const pileOp = lerp(lerp(lerp(0.85, 0.28, m1), 0.14, m2), 0.18, m3) * (1 - seg(t, 9.5, 10.2));
  out.push(
    <Sand
      key="pile"
      cx={pileX}
      rx={pileRx}
      ry={pileRy}
      n={520}
      seed={1}
      count={Math.round(520 * ease(seg(t, 0.05, 1.4)))}
      op={pileOp}
    />
  );
  out.push(
    <FallingSand
      key="fall"
      u={seg(t, 0, 1.5)}
      op={0.45 * seg(t, 0, 0.25) * (1 - seg(t, 1.1, 1.5))}
    />
  );

  // The grains rise into a grid.
  const gridOp = seg(t, 1.5, 1.7) * (1 - seg(t, 3.0, 3.4));
  if (gridOp > 0) {
    out.push(
      <g key="grid" opacity={gridOp}>
        <SandGrid cx={NOW} cy={WY} r={62} settled={ease(seg(t, 1.5, 2.9))} seed={2} />
      </g>
    );
  }

  // The wafer forms at "now", moves into the past, and becomes small.
  const wIn = seg(t, 3.0, 3.4);
  if (wIn > 0) {
    const mv = ease(seg(t, 3.2, 4.2));
    const sh = ease(seg(t, 4.5, 5.1));
    const wx = lerp(lerp(NOW, WX, mv), 94, sh);
    const wy = lerp(WY, 238, sh);
    const ws = lerp(1, 0.36, sh);
    const wop = wIn * lerp(lerp(1, 0.6, mv), 0.16, sh) * (1 - seg(t, 9.5, 10.2));
    const lifted = t > 3.5 && t < 4.8 ? DIES : [];
    out.push(<Wafer key="wafer" x={wx} y={wy} s={ws} look="ghost" op={wop} lifted={lifted} />);

    // 4 dies leave the wafer and become chips.
    DIES.forEach((die, k) => {
      const p = ease(seg(t, 3.5 + k * 0.15, 4.1 + k * 0.15));
      if (p <= 0) return;
      const [dx, dy] = dieCentre(wx, wy, ws, die);
      const tx = NOW;
      const ty = CHIP_Y[k];
      const toRover = k === 0 ? ease(seg(t, 4.5, 5.0)) : 0;
      const leave = k === 0 ? 0 : seg(t, 4.5, 4.9);
      const x = lerp(lerp(dx, tx, p), NOW - 4 * RS, toRover);
      const y = lerp(lerp(dy, ty, p) - Math.sin(p * Math.PI) * 18, GROUND - 27 * RS, toRover);
      const s = lerp(lerp(0.3, 0.62, p), 0.24, toRover);
      const op = (1 - leave) * (k === 0 ? 1 - seg(t, 4.9, 5.1) : 1);
      if (op <= 0.001) return;
      out.push(
        <g key={`chip${k}`} opacity={op}>
          {p < 1 && (
            <path
              d={`M ${dx} ${dy} C ${dx + 60} ${dy}, ${NOW - 70} ${ty}, ${NOW - 30} ${ty}`}
              fill="none"
              stroke={EMBER}
              strokeWidth={1}
              strokeDasharray="1.5 3"
              opacity={0.7 * (1 - p)}
            />
          )}
          <Chip x={x} y={y} s={s} glow={k === 0 && t > 4.15} op={k === 0 ? 1 : 0.75} />
          <Note
            x={NOW + 30}
            y={ty + 3}
            anchor="start"
            op={
              seg(t, 3.9 + k * 0.15, 4.2 + k * 0.15) * (1 - seg(t, 4.5, 4.8)) * (k === 0 ? 1 : 0.6)
            }
          >
            {`→ ${CHIP_FOR[k]}`}
          </Note>
        </g>
      );
    });
  }

  // The empty chip stays as a faint trace of the past.
  const traceOp = 0.22 * seg(t, 4.7, 5.1) * (1 - seg(t, 9.5, 10.2));
  if (traceOp > 0)
    out.push(<Chip key="trace" x={138} y={248} s={0.48} look="ghost" op={traceOp} />);
  return out;
}

/* ---------- Chapter 2: rover ---------- */

/** Camera travel in scene units. The rover moves 60 units per time step. */
function roverTravel(tR: number) {
  if (tR < 1.1) return 0;
  if (tR < 3.0) return 180 * ease(seg(tR, 1.1, 3.0));
  if (tR < 3.8) return 180;
  if (tR < 5.0) return lerp(180, 300, ease(seg(tR, 3.8, 5.0)));
  return lerp(300, 420, ease(seg(tR, 5.0, 6.0)));
}

function rover(t: number): ReactNode {
  if (t < 4.6 || t > 10.6) return null;
  const tR = t - 4.5;
  const d = roverTravel(tR);
  const pos = Math.min(d, 300);
  const rx = NOW + pos - d;
  const out: ReactNode[] = [];
  const gone = 1 - seg(t, 9.6, 10.4);

  out.push(<GroundTicks key="ticks" offset={d} op={win(t, 4.6, 10.2, 0.4, 0.5)} />);

  // Past: a faint copy at each 60-unit step. Older copies are fainter.
  for (let k = 1; 60 * k <= pos; k++) {
    const age = pos - 60 * k;
    const op = (0.58 - (age / 60) * 0.15) * c01((age - 6) / 34) * gone;
    if (op <= 0.01) continue;
    out.push(
      <Rover
        key={`g${k}`}
        x={NOW + 60 * k - d}
        s={RS}
        look="ghost"
        op={op}
        spin={((60 * k) / (8 * RS)) * 57.3}
      />
    );
  }

  // Next: predicted positions, up to 3 steps ahead.
  const predOn = 1 - seg(t, 9.5, 9.8);
  const sight = seg(tR, 2.9, 3.3) * predOn;
  if (sight > 0) {
    const lens = roverLens(rx, RS);
    out.push(
      <g key="cone" opacity={sight}>
        <polygon
          points={`${lens.join(",")} ${rx + 100},${GROUND} ${rx + 205},${GROUND}`}
          fill={EMBER}
          opacity={0.08}
        />
        <path
          d={`M ${lens.join(" ")} L ${rx + 100} ${GROUND} M ${lens.join(" ")} L ${rx + 205} ${GROUND}`}
          stroke={EMBER}
          strokeWidth={0.8}
          strokeDasharray="2 3"
          opacity={0.6}
        />
      </g>
    );
    for (let k = 5; k >= 1; k--) {
      const ahead = 180 + 60 * k - pos;
      if (ahead <= 0 || ahead > 200) continue;
      const appear = k <= 3 ? seg(tR, 3.0 + 0.2 * (k - 1), 3.35 + 0.2 * (k - 1)) : 1;
      const base = lerp(0.95, 0.5, c01((ahead - 60) / 120));
      const op = base * appear * c01(ahead / 25) * c01((200 - ahead) / 20) * predOn;
      if (op <= 0.01) continue;
      out.push(<Rover key={`p${k}`} x={NOW + 180 + 60 * k - d} s={RS} look="pred" op={op} />);
    }
    out.push(
      <Note key="note" x={NOW + 120} y={170} ember op={sight}>
        predicted on the device
      </Note>
    );
  }

  // Now: the rover itself.
  const roverOp = seg(t, 4.75, 5.1) * (1 - seg(t, 9.6, 10.2));
  if (roverOp > 0)
    out.push(<Rover key="now" x={rx} s={RS} op={roverOp} spin={(pos / (8 * RS)) * 57.3} />);

  // Back to sand: the rover's grains flow to the arm.
  out.push(
    <Transfer
      key="toArm"
      u={seg(t, 9.6, 10.6)}
      from={[rx, GROUND - 26]}
      fromR={[34, 22]}
      to={[NOW + 10, 165]}
      toR={[30, 70]}
      seed={21}
    />
  );
  return out;
}

/* ---------- Chapter 3: arm ---------- */

const ARM_KEYS: { a1: number; a2: number; grip?: number }[] = [
  { a1: -35, a2: 40 },
  { a1: -15, a2: 55 },
  { a1: 5, a2: 65 },
  { a1: 25, a2: 70 },
  { a1: 45, a2: 65, grip: 150 },
  { a1: 60, a2: 50, grip: 180 },
];
const CUP_X = NOW + 117;

function armPose(m: number) {
  const i = Math.min(ARM_KEYS.length - 2, Math.floor(m));
  const u = m - i;
  const a = ARM_KEYS[i];
  const b = ARM_KEYS[i + 1];
  const ga = a.grip ?? a.a1 + a.a2;
  const gb = b.grip ?? b.a1 + b.a2;
  return { a1: lerp(a.a1, b.a1, u), a2: lerp(a.a2, b.a2, u), grip: lerp(ga, gb, u) };
}

function arm(t: number): ReactNode {
  if (t < 9.9 || t > 14.9) return null;
  const ta = t - 10.5;
  const out: ReactNode[] = [];
  const life = seg(t, 10.0, 10.6) * (1 - seg(t, 14.0, 14.5));
  const m = 5 * ease(seg(ta, 0.4, 3.0));

  out.push(
    <Sand
      key="rest"
      cx={150}
      rx={36}
      ry={9}
      n={90}
      seed={12}
      op={0.14 * win(t, 10.2, 14.4, 0.6, 0.4)}
    />
  );

  // Past poses stay as faint copies.
  for (let i = 0; i <= Math.floor(m); i++) {
    const age = m - i;
    const op = (0.4 - age * 0.09) * c01((age - 0.1) / 0.4) * life;
    if (op <= 0.01) continue;
    const k = ARM_KEYS[i];
    out.push(<Arm key={`g${i}`} x={NOW} a1={k.a1} a2={k.a2} grip={k.grip} look="ghost" op={op} />);
  }

  out.push(<Cup key="cup" x={CUP_X} op={seg(t, 10.3, 10.8) * (1 - seg(t, 14.0, 14.5))} />);

  // The next 2 poses, predicted.
  const predOn = seg(ta, 0.6, 1.0) * life;
  for (let j = Math.floor(m) + 1; j <= Math.min(5, Math.floor(m) + 2); j++) {
    const ahead = j - m;
    const op = (ahead <= 1 ? 0.95 : 0.7) * c01(ahead / 0.3) * predOn;
    if (op <= 0.01) continue;
    const k = ARM_KEYS[j];
    out.push(<Arm key={`p${j}`} x={NOW} a1={k.a1} a2={k.a2} grip={k.grip} look="pred" op={op} />);
  }

  const pose = armPose(m);
  const nowOp =
    (ta < 0 ? 0.45 * seg(t, 10.0, 10.5) : lerp(0.45, 1, seg(ta, 0, 0.3))) *
    (1 - seg(t, 14.0, 14.5));
  if (nowOp > 0) out.push(<Arm key="now" x={NOW} {...pose} op={nowOp} />);

  out.push(
    <Note
      key="note"
      x={CUP_X + 22}
      y={GROUND - 12}
      anchor="start"
      ember
      op={seg(ta, 0.8, 1.2) * (1 - seg(ta, 2.8, 3.1))}
    >
      predicted grasp
    </Note>
  );

  out.push(
    <Transfer
      key="toDrone"
      u={seg(t, 14.0, 14.9)}
      from={[NOW + 50, 190]}
      fromR={[60, 60]}
      to={[112, GROUND - 18]}
      toR={[30, 8]}
      lift={70}
      seed={31}
    />
  );
  return out;
}

/* ---------- Chapter 4: drone ---------- */

const PAST_A: P = [112, GROUND - 16];
const PAST_B: P = [200, 150];
const NOW_D: P = [NOW, 140];
const NEXT_B: P = [440, 110];
const NEXT_C: P = [540, 66];
const NEXT_D: P = [584, GROUND - 16];
const POLE_X = 478;

/** The whole flight: s in [0, 0.5] is the climb to "now", s in [0.5, 1] the predicted path. */
const flight = (s: number): P =>
  s <= 0.5
    ? quad(PAST_A, PAST_B, NOW_D, s * 2)
    : cubic(NOW_D, NEXT_B, NEXT_C, NEXT_D, (s - 0.5) * 2);

function flightProgress(td: number) {
  if (td < 1.4) return 0.5 * (1 - (1 - seg(td, 0.3, 1.4)) ** 2);
  if (td < 1.9) return 0.5;
  return lerp(0.5, 1, ease(seg(td, 1.9, 3.0)));
}

function tilt(s: number) {
  const a = flight(Math.max(0, s - 0.01));
  const b = flight(Math.min(1, s + 0.01));
  const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
  return Math.max(-14, Math.min(16, ang * 0.45));
}

function polyline(a: number, b: number, steps = 40) {
  let d = "";
  for (let i = 0; i <= steps; i++) {
    const [x, y] = flight(lerp(a, b, i / steps));
    d += `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d;
}

function drone(t: number): ReactNode {
  if (t < 14.5 || t > 18.9) return null;
  const td = t - 14.8;
  const s = flightProgress(td);
  const out: ReactNode[] = [];
  const life = seg(t, 14.6, 15.0) * (1 - seg(t, 18.0, 18.5));
  const scene = win(t, 14.5, 18.9, 0.5, 0.5);

  out.push(
    <g key="set" opacity={scene}>
      <ellipse
        cx={PAST_A[0]}
        cy={GROUND - 1}
        rx={24}
        ry={3}
        fill="none"
        stroke="currentColor"
        opacity={0.3}
      />
      <path
        d={`M ${POLE_X} ${GROUND} V 172 M ${POLE_X - 12} 176 H ${POLE_X + 12}`}
        stroke="currentColor"
        strokeWidth={1.4}
        fill="none"
        strokeLinecap="round"
      />
      <circle cx={POLE_X} cy={168} r={3} fill="currentColor" />
      <ellipse
        cx={NEXT_D[0]}
        cy={GROUND - 1}
        rx={24}
        ry={3}
        fill="none"
        stroke={s > 0.98 ? "currentColor" : EMBER}
        strokeDasharray={s > 0.98 ? undefined : "2 2"}
      />
    </g>
  );

  // Past flight: a dotted line and faint copies.
  if (s > 0.01) {
    out.push(
      <path
        key="trail"
        d={polyline(0, s)}
        fill="none"
        stroke="currentColor"
        strokeWidth={1}
        strokeDasharray="1.5 3.5"
        opacity={0.35 * life}
      />
    );
  }
  for (let k = 1; 0.1 * k <= s; k++) {
    const age = s - 0.1 * k;
    const op = (0.4 - age * 1.1) * c01((age - 0.01) / 0.05) * life;
    if (op <= 0.01) continue;
    const [x, y] = flight(0.1 * k);
    out.push(<Drone key={`g${k}`} x={x} y={y} r={tilt(0.1 * k)} look="ghost" op={op} />);
  }

  // Next: the predicted path over the pole, and 3 predicted copies.
  const plan = seg(td, 1.35, 1.8) * life;
  if (plan > 0 && s < 0.999) {
    out.push(
      <path
        key="plan"
        d={polyline(s, s + (1 - s) * plan)}
        fill="none"
        stroke={EMBER}
        strokeWidth={1}
        strokeDasharray="3 3"
        opacity={0.8}
      />
    );
    [0.125, 0.25, 0.375].forEach((ds, k) => {
      const sp = s + ds;
      if (sp > 1) return;
      const op =
        [0.95, 0.72, 0.5][k] *
        seg(td, 1.5 + 0.1 * k, 1.85 + 0.1 * k) *
        life *
        c01((1 - sp) / 0.05 + 0.3);
      if (op <= 0.01) return;
      const [x, y] = flight(sp);
      out.push(<Drone key={`p${k}`} x={x} y={y} r={tilt(sp)} look="pred" op={op} />);
    });
    out.push(
      <Note key="note" x={490} y={78} ember op={seg(td, 1.5, 1.9) * (1 - seg(td, 2.6, 3.0))}>
        predicted path
      </Note>
    );
  }

  const [x, y] = flight(s);
  if (life > 0) out.push(<Drone key="now" x={x} y={y} r={s > 0.98 ? 0 : tilt(s)} op={life} />);

  out.push(
    <Transfer
      key="toPhone"
      u={seg(t, 18.0, 18.9)}
      from={[NEXT_D[0], NEXT_D[1] - 4]}
      fromR={[36, 14]}
      to={[NOW, 158]}
      toR={[50, 95]}
      lift={60}
      seed={41}
    />
  );
  return out;
}

/* ---------- Chapter 5: phone ---------- */

const PHONE_Y = 158;
const LINES = ["The design review", "has moved to", "Thursday", "at 10:00,", "in room B."];
const PAST_OP = [0.55, 0.28, 0.2, 0.15];

function phoneLine(tp: number) {
  return Math.max(0, Math.min(LINES.length - 1, Math.floor((tp - 1.4) / 0.38)));
}

function PhoneText({ tp, op }: { tp: number; op: number }) {
  const cur = phoneLine(tp);
  const started = seg(tp, 1.3, 1.5);
  return (
    <g stroke="none" fontFamily={SANS} opacity={op} strokeDasharray="none">
      <g opacity={seg(tp, 0.8, 1.1)}>
        <text x={-42} y={-70} fontSize={10} fontWeight={600} fill="currentColor">
          Notes
        </text>
        <text x={-42} y={-60} fontSize={6.5} fontFamily={MONO} fill="currentColor" opacity={0.55}>
          on this device
        </text>
        <text
          x={0}
          y={86}
          fontSize={6}
          textAnchor="middle"
          fontFamily={MONO}
          fill="currentColor"
          opacity={0.45}
        >
          generated on the device
        </text>
      </g>
      <g opacity={seg(tp, 1.0, 1.3)}>
        <rect x={-34} y={-50} width={78} height={16} rx={8} fill="currentColor" opacity={0.08} />
        <text x={38} y={-39} fontSize={7} textAnchor="end" fill="currentColor" opacity={0.85}>
          When is the review?
        </text>
      </g>
      {LINES.map((line, i) => {
        const y = -14 + 14 * i;
        if (i < cur) {
          return (
            <text
              key={line}
              x={-42}
              y={y}
              fontSize={8.5}
              fill="currentColor"
              opacity={PAST_OP[cur - i - 1] * started}
            >
              {line}
            </text>
          );
        }
        if (i === cur) {
          return (
            <text
              key={line}
              x={-42}
              y={y}
              fontSize={8.5}
              fontWeight={600}
              fill="currentColor"
              opacity={started}
            >
              {line}
              <tspan fill={EMBER} fontWeight={300} dx={1}>
                |
              </tspan>
            </text>
          );
        }
        const ahead = i - cur;
        if (ahead > 2) return null;
        const o = (ahead === 1 ? 0.95 : 0.6) * started;
        return (
          <g key={line} opacity={o}>
            <text x={-42} y={y} fontSize={8.5} fill={EMBER}>
              {line}
            </text>
            <line
              x1={-42}
              y1={y + 3}
              x2={-42 + line.length * 4.3}
              y2={y + 3}
              stroke={EMBER}
              strokeWidth={0.8}
              strokeDasharray="2 2"
            />
          </g>
        );
      })}
    </g>
  );
}

function Callout({
  y,
  label,
  ember = false,
  op = 1,
}: { y: number; label: string; ember?: boolean; op?: number }) {
  if (op <= 0.01) return null;
  return (
    <g opacity={op}>
      <line
        x1={NOW + 62}
        y1={y}
        x2={NOW + 92}
        y2={y}
        stroke={ember ? EMBER : "currentColor"}
        strokeWidth={1}
        strokeDasharray={ember ? "2 2" : undefined}
      />
      <Note x={NOW + 98} y={y + 3} anchor="start" ember={ember}>
        {label}
      </Note>
    </g>
  );
}

function phone(t: number): ReactNode {
  if (t < 18.4) return null;
  const tp = t - 18.6;
  const out: ReactNode[] = [];
  const slide = ease(seg(tp, 0, 0.9));
  const pull = ease(seg(t, 22.0, 22.9));
  const x = lerp(NOW - 150, NOW, slide);
  const fadeEnd = 1 - seg(t, 24.3, 24.9);

  // Copies of the phone stay behind as it slides in.
  [
    { at: NOW - 96, r: -8, op: 0.1 },
    { at: NOW - 48, r: -4, op: 0.2 },
  ].forEach((g, k) => {
    const op = g.op * c01((x - g.at) / 20) * (1 - seg(t, 22.0, 22.5));
    if (op > 0.005)
      out.push(<Phone key={`g${k}`} x={g.at} y={PHONE_Y} r={g.r} look="ghost" op={op} />);
  });

  const y = lerp(PHONE_Y, GROUND - 36, pull);
  const s = lerp(1, 0.33, pull);
  const op = seg(tp, 0, 0.3) * fadeEnd;
  out.push(
    <Phone key="now" x={x} y={y} s={s} r={lerp(-12, 0, slide)} op={op}>
      <PhoneText tp={tp} op={1 - seg(t, 22.0, 22.3)} />
    </Phone>
  );

  if (t < 22.3) {
    const cur = phoneLine(tp);
    const on = seg(tp, 1.4, 1.7) * (1 - seg(t, 22.0, 22.3));
    const ly = (i: number) => PHONE_Y - 17 + 14 * i;
    if (cur > 0) out.push(<Callout key="c-past" y={ly(cur - 1)} label="past" op={0.5 * on} />);
    out.push(<Callout key="c-now" y={ly(cur)} label="now" op={on} />);
    if (cur < LINES.length - 1)
      out.push(<Callout key="c-next" y={ly(cur + 1)} label="next · predicted" ember op={on} />);
  }
  return out;
}

/* ---------- Chapter 6: pull back ---------- */

function finale(t: number): ReactNode {
  if (t < 22.0) return null;
  const tf = t - 22;
  const end = 1 - seg(t, 24.3, 24.9);
  const at = (i: number) => seg(tf, 0.3 + 0.08 * i, 0.7 + 0.08 * i) * end;
  const next = (k: number) => seg(tf, 0.9 + 0.15 * k, 1.3 + 0.15 * k) * end;
  const arc = seg(tf, 1.3, 1.8) * end;
  return (
    <>
      <path
        d="M 566 226 C 540 20, 80 20, 54 236"
        fill="none"
        stroke="currentColor"
        strokeWidth={1}
        strokeDasharray="1.5 4"
        opacity={0.35 * arc}
        markerEnd="url(#sb-arrow)"
      />
      <Note x={310} y={58} op={0.5 * arc}>
        returns to sand
      </Note>
      <Sand cx={54} rx={22} ry={8} n={70} seed={13} op={0.35 * at(0)} />
      <Wafer x={104} y={238} s={0.34} look="ghost" op={0.4 * at(1)} />
      <Chip x={150} y={246} s={0.5} look="ghost" op={0.45 * at(2)} />
      <Rover x={200} s={0.55} look="ghost" op={0.5 * at(3)} />
      <Arm x={252} s={0.42} a1={-5} a2={35} look="ghost" op={0.6 * at(4)} />
      <Drone x={306} y={196} s={0.6} look="ghost" op={0.7 * at(5)} />
      <NextDevice x={430} y={GROUND - 14} look="pred" op={next(0)} />
      <NextDevice x={492} y={GROUND - 14} s={0.8} look="pred" op={0.45 * next(1)} />
      <NextDevice x={548} y={GROUND - 14} s={0.65} look="pred" op={0.2 * next(2)} />
      <Note x={430} y={214} ember op={next(0)}>
        the next device
      </Note>
    </>
  );
}

/* ---------- The scene ---------- */

export function HeroScene({ t }: { t: number }) {
  return (
    <>
      <Ground />
      {matter(t)}
      {rover(t)}
      {arm(t)}
      {drone(t)}
      {phone(t)}
      {finale(t)}
    </>
  );
}
