interface VideoFrameProps {
  src: string;
  label: string;
  /** Tailwind aspect-ratio class matching the recording */
  aspect?: string;
}

export function VideoFrame({ src, label, aspect = "aspect-video" }: VideoFrameProps) {
  return (
    <div className="border-border overflow-hidden rounded-2xl border bg-black shadow-2xl">
      <video className={`${aspect} pointer-events-none w-full object-cover`} src={src} aria-label={label} autoPlay loop muted playsInline preload="metadata" />
    </div>
  );
}
