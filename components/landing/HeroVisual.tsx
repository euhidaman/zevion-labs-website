"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

/** Space + time: the light film plays in light mode, the space film in dark mode. */
export function HeroVisual() {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const scene = resolvedTheme === "dark" ? "dark" : "light";

  return (
    <div className="border-border relative aspect-video w-full overflow-hidden rounded-2xl border bg-black/5 shadow-2xl dark:bg-white/5">
      {mounted && (
        <video
          key={scene}
          className="animate-in fade-in h-full w-full object-cover duration-700"
          poster={`/videos/hero-${scene}.jpg`}
          autoPlay
          loop
          muted
          playsInline
          aria-label={
            scene === "dark"
              ? "A Mars rover and a spacecraft approaching the space station, with their paths through time"
              : "A home robot cleaning around a person, with its path through time and its predicted next move"
          }
        >
          <source src={`/videos/hero-${scene}.webm`} type="video/webm" />
          <source src={`/videos/hero-${scene}.mp4`} type="video/mp4" />
        </video>
      )}
    </div>
  );
}
