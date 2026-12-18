"use client";

import { Scene } from "@/components/hero/art";
import { END, HeroDefs, HeroScene, KEY_T, VIEWBOX } from "@/components/hero/scene";
import { useEffect, useRef, useState } from "react";

/** How quickly the shown time catches up with the pointer (higher = tighter). */
const FOLLOW = 10;
/** A jump larger than this (seconds of film) uses a short fade, not a fast replay. */
const JUMP = 2;
const FADE_MS = 160;
/** The edges of the scene fade out, so the scrub ignores this part of each side. */
const EDGE = 0.04;

/**
 * The satellite: behind the Moon, a satellite loses its link to Earth. Debris comes toward it.
 * The chip on board predicts the hit and plans an escape, and the satellite climbs to a safe orbit.
 * At rest, the image shows the key moment. Over the image, the pointer position selects the time:
 * left edge = start, right edge = end. On touch screens, a horizontal drag does the same.
 */
export function HeroVisual() {
  const [t, setT] = useState(KEY_T);
  const [veil, setVeil] = useState(false);
  const [used, setUsed] = useState(false);
  const [touch, setTouch] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    setTouch(!window.matchMedia("(hover: hover) and (pointer: fine)").matches);

    let target = KEY_T;
    let shown = KEY_T;
    let raf = 0;
    let last = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let jumping = false;

    const tick = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      const gap = target - shown;
      shown = Math.abs(gap) < 0.0005 ? target : shown + gap * (1 - Math.exp(-dt * FOLLOW));
      setT(shown);
      if (!jumping && shown !== target) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = 0;
        last = 0;
      }
    };

    const aim = (to: number) => {
      target = to;
      if (jumping) return;
      if (Math.abs(target - shown) > JUMP) {
        jumping = true;
        cancelAnimationFrame(raf);
        raf = 0;
        last = 0;
        setVeil(true);
        timer = setTimeout(() => {
          shown = target;
          setT(shown);
          jumping = false;
          setVeil(false);
        }, FADE_MS);
      } else if (!raf) {
        raf = requestAnimationFrame(tick);
      }
    };

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = Math.min(1, Math.max(0, ((e.clientX - r.left) / r.width - EDGE) / (1 - 2 * EDGE)));
      setUsed(true);
      aim(x * END);
    };
    const onRest = () => aim(KEY_T);
    const onUp = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") onRest();
    };

    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerleave", onRest);
    el.addEventListener("pointercancel", onRest);
    el.addEventListener("pointerup", onUp);

    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onRest);
      el.removeEventListener("pointercancel", onRest);
      el.removeEventListener("pointerup", onUp);
      cancelAnimationFrame(raf);
      clearTimeout(timer);
    };
  }, []);

  return (
    <div className="text-heading relative w-full">
      <HeroDefs />
      <div
        ref={box}
        className={`touch-pan-y transition-opacity duration-150 [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)] ${veil ? "opacity-0" : "opacity-100"}`}
      >
        <Scene
          viewBox={VIEWBOX}
          label="A satellite orbits the Moon and loses its link to Earth. Debris comes toward it. The chip on board predicts the hit, and the satellite fires its thruster and climbs to a safe orbit before the debris arrives."
        >
          <HeroScene t={t} />
        </Scene>
      </div>
      <p
        aria-hidden="true"
        className={`text-label pointer-events-none mt-2 text-center font-mono text-xs tracking-wider transition-opacity duration-700 ${used ? "opacity-0" : "opacity-70"}`}
      >
        {touch
          ? "← drag across the image to travel through time →"
          : "← hover over the image to travel through time →"}
      </p>
    </div>
  );
}
