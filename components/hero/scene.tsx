import type { ReactNode } from "react";
import { Arm, Ball, Cup, EMBER, FLOOR, Ground, HOLD, Table, WifiOff, armIK, dir, f } from "./art";

/**
 * The hero animation, "the catch", as a pure function of time t (seconds, 0 <= t <= END). It does not loop.
 *  0.0 – 1.5   a ball rolls along the table into the cup
 *  1.5 – 2.3   the cup slides to the edge and tips over
 *  2.2 – 2.6   the chip in the arm glows; a dashed arc shows where the cup will fall
 *  2.35 – 3.2  the arm moves to a point on the arc, before the cup gets there
 *  2.3 – 3.4   the cup falls and leaves faint copies of its past positions
 *  3.4         the arm catches the cup at the predicted point
 *  3.6 – 5.4   the arm turns the cup upright and puts it back on the table
 *  5.4 – 6.7   the arm lets go and returns to rest
 */
export const END = 7;
/** The key moment: the cup in the air, its past copies, the predicted arc, the arm on its way. */
export const KEY_T = 3.05;
/** The part of the scene that is shown. */
export const VIEWBOX = "96 84 496 232";

/* ---------- Time helpers ---------- */

const c01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const seg = (t: number, a: number, b: number) => c01((t - a) / (b - a));
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
const easeOut = (x: number) => 1 - (1 - x) ** 3;
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
/** 1 inside [a, b], with fades of length fi and fo at the edges. */
const win = (t: number, a: number, b: number, fi = 0.3, fo = 0.3) =>
  Math.min(seg(t, a, a + fi), 1 - seg(t, b - fo, b));

type P = [number, number];
const lerpP = (a: P, b: P, u: number): P => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const quad = (a: P, b: P, c: P, u: number): P => lerpP(lerpP(a, b, u), lerpP(b, c, u), u);

/* ---------- The set ---------- */

const TABLE = { x0: 112, x1: 330, top: 200 };
const CUP_HALF = 12;
const BALL_R = 7;
const BALL_Y = TABLE.top - BALL_R;

const ARM_X = 470;
const ARM_S = 1.3;

/* ---------- The ball ---------- */

function ballX(t: number) {
  if (t < 1.5) return lerp(140, 290, t / 1.5);
  return lerp(290, 276, easeOut(seg(t, 1.5, 2.0)));
}

/* ---------- The cup ---------- */

const CUP_REST: P = [306, TABLE.top - CUP_HALF];
const TIP_END: P = [332, TABLE.top - 8];
const T_FALL = 2.3;
const T_CATCH = 3.4;
const VX = 55;
const VY = -10;
const G = 114;
/** Where the falling cup is, tau seconds after it leaves the table. */
const fall = (tau: number): P => [
  TIP_END[0] + VX * tau,
  TIP_END[1] + VY * tau + 0.5 * G * tau * tau,
];
/** Time from leaving the table to the floor, if nothing catches the cup. */
const TAU_FLOOR = (() => {
  const c = TIP_END[1] - (FLOOR - CUP_HALF);
  return (-VY + Math.sqrt(VY * VY - 2 * G * c)) / G;
})();
const CATCH: P = fall(T_CATCH - T_FALL);
const ROT_TIP = 40;
const ROT_CATCH = 120;

interface CupState {
  p: P;
  r: number;
}

/** The free cup, before the catch. */
function freeCup(t: number): CupState {
  if (t < 1.5) return { p: CUP_REST, r: 0 };
  if (t < T_FALL) {
    const slide = easeOut(seg(t, 1.5, 2.0));
    const tip = seg(t, 1.85, T_FALL) ** 2;
    const x = lerp(lerp(CUP_REST[0], 326, slide), TIP_END[0], tip);
    const y = lerp(CUP_REST[1], TIP_END[1], tip);
    return { p: [x, y], r: ROT_TIP * tip };
  }
  const tau = Math.min(t, T_CATCH) - T_FALL;
  return { p: fall(tau), r: lerp(ROT_TIP, ROT_CATCH, tau / (T_CATCH - T_FALL)) };
}

/* ---------- The arm ---------- */

const GRIP_CATCH = -90;
const toWrist = (cup: P, grip: number): P => {
  const [gx, gy] = dir(grip);
  return [cup[0] - gx * HOLD * ARM_S, cup[1] - gy * HOLD * ARM_S];
};

const REST_W: P = [432, 150];
const REST_G = -150;
const CATCH_W = toWrist(CATCH, GRIP_CATCH);
const PLACE: P = [316, TABLE.top - CUP_HALF];
const CARRY_VIA: P = [370, 130];
const RETRACT_VIA: P = [400, 118];
const OPEN = 15;
const CLOSED = 11.5;

interface ArmState {
  w: P;
  grip: number;
  open: number;
  /** The cup, while the arm holds it. */
  cup?: CupState;
}

function arm(t: number): ArmState {
  if (t < 2.35) return { w: REST_W, grip: REST_G, open: OPEN };
  if (t < T_CATCH) {
    const u = ease(seg(t, 2.35, 3.2));
    return { w: lerpP(REST_W, CATCH_W, u), grip: lerp(REST_G, GRIP_CATCH, u), open: OPEN };
  }
  if (t < 5.4) {
    const u = ease(seg(t, 3.6, 5.4));
    const cup = quad(CATCH, CARRY_VIA, PLACE, u);
    return {
      w: toWrist(cup, GRIP_CATCH),
      grip: GRIP_CATCH,
      open: lerp(OPEN, CLOSED, easeOut(seg(t, T_CATCH, 3.5))),
      cup: { p: cup, r: lerp(ROT_CATCH, 0, u) },
    };
  }
  const placeW = toWrist(PLACE, GRIP_CATCH);
  const u = ease(seg(t, 5.7, 6.7));
  return {
    w: quad(placeW, RETRACT_VIA, REST_W, u),
    grip: lerp(GRIP_CATCH, REST_G, u),
    open: lerp(CLOSED, OPEN, easeOut(seg(t, 5.4, 5.7))),
  };
}

/* ---------- The scene ---------- */

function arcPath(from: number, to: number, steps = 32) {
  let d = "";
  for (let i = 0; i <= steps; i++) {
    const [x, y] = fall(lerp(from, to, i / steps));
    d += `${i ? "L" : "M"}${f(x)} ${f(y)}`;
  }
  return d;
}

export function HeroScene({ t }: { t: number }) {
  const out: ReactNode[] = [];
  const a = arm(t);
  const cup = a.cup ?? (t < T_CATCH ? freeCup(t) : { p: PLACE, r: 0 });

  // Past: faint copies of the cup, every 0.2 s of its motion. They fade after the catch.
  const fade = 1 - seg(t, 3.5, 4.1);
  for (let k = 0; 1.5 + 0.2 * k <= Math.min(t, T_CATCH); k++) {
    const tk = 1.5 + 0.2 * k;
    const age = Math.min(t, T_CATCH) - tk;
    const op = (0.42 - age * 0.24) * c01((age - 0.03) / 0.08) * fade;
    if (op <= 0.01) continue;
    const c = freeCup(tk);
    out.push(<Cup key={`g${k}`} x={c.p[0]} y={c.p[1]} r={c.r} look="ghost" op={op} />);
  }

  // Next: the predicted path of the cup, and the cup at the predicted catch point.
  const reveal = ease(seg(t, 2.2, 2.55));
  const plan = reveal * (1 - seg(t, T_CATCH, 3.75));
  if (plan > 0) {
    const from = Math.max(0, t - T_FALL);
    out.push(
      <path
        key="arc"
        d={arcPath(from, from + (TAU_FLOOR - from) * reveal)}
        fill="none"
        stroke={EMBER}
        strokeWidth={1.2}
        strokeDasharray="3 3"
        opacity={0.85 * plan}
      />
    );
    out.push(
      <Cup
        key="target"
        x={CATCH[0]}
        y={CATCH[1]}
        r={ROT_CATCH}
        look="pred"
        op={0.9 * win(t, 2.35, T_CATCH, 0.25, 0.08)}
      />
    );
  }

  // The thought: a brief line from the chip to the predicted catch point.
  const chip: P = [ARM_X, FLOOR - 17 * ARM_S];
  const thought = 0.7 * win(t, 2.2, 2.8, 0.1, 0.35);
  if (thought > 0.01) {
    out.push(
      <path
        key="thought"
        d={`M ${chip[0]} ${chip[1]} L ${f(CATCH[0])} ${f(CATCH[1])}`}
        stroke={EMBER}
        strokeWidth={1}
        strokeDasharray="1.5 3"
        opacity={thought}
      />
    );
  }

  const ik = armIK(ARM_X, ARM_S, a.w);
  const glow = win(t, 2.15, 3.55, 0.12, 0.3);
  const bx = ballX(t);

  return (
    <>
      <Ground />
      <Table {...TABLE} />
      <WifiOff x={566} y={114} />
      <Ball x={bx} y={BALL_Y} spin={((bx - 140) / BALL_R) * (180 / Math.PI)} />
      {out}
      <Cup x={cup.p[0]} y={cup.p[1]} r={cup.r} />
      <Arm x={ARM_X} s={ARM_S} a1={ik.a1} a2={ik.a2} grip={a.grip} open={a.open} glow={glow} />
    </>
  );
}
