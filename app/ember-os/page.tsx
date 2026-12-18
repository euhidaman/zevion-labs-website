import { VideoFrame } from "@/components/landing/VideoFrame";
import { generatePageMetadata } from "@/lib/metadata";
import { AppWindow, FileText, Folder, Globe, Sparkles } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = generatePageMetadata("emberos");

const apps = [
  { icon: Globe, label: "Browser" },
  { icon: FileText, label: "Documents" },
  { icon: Folder, label: "Files" },
  { icon: AppWindow, label: "Apps" },
];

const platforms = ["Windows", "macOS", "Linux"];

export default function EmberOSPage() {
  return (
    <main id="main-content" className="mx-auto max-w-6xl px-5 md:px-8">
      <section className="animate-in fade-in slide-in-from-bottom-4 grid items-center gap-12 pt-36 pb-20 duration-700 md:pt-44 lg:grid-cols-[2fr_3fr]">
        <div>
          <h1 className="text-heading text-5xl leading-[1.05] font-semibold tracking-tight sm:text-6xl">
            Ember OS
          </h1>
          <p className="text-label mt-6 max-w-md text-lg leading-relaxed md:text-xl">
            An agentic AI layer for your operating system. Ask in plain words, and it gets things
            done on your machine, even offline.
          </p>
        </div>
        <VideoFrame
          src="/videos/EmberOS-Demo.mp4"
          label="Ember OS demo"
          aspect="aspect-[1916/1198]"
        />
      </section>

      <section
        className="border-border grid items-center gap-12 border-t py-20 md:py-28 lg:grid-cols-[2fr_3fr]"
        aria-labelledby="layer-heading"
      >
        <div>
          <h2 id="layer-heading" className="text-heading text-3xl font-semibold md:text-4xl">
            One layer, every OS
          </h2>
          <p className="text-label mt-4 max-w-md text-lg leading-relaxed">
            Ember OS sits between you and the system you already use.
          </p>
        </div>

        <div className="space-y-3">
          <div className="border-panel-border bg-panel grid grid-cols-4 gap-3 rounded-2xl border p-4">
            {apps.map(({ icon: Icon, label }) => (
              <div key={label} className="flex flex-col items-center gap-2 py-2">
                <Icon className="text-label h-5 w-5" aria-hidden="true" />
                <span className="text-label text-xs">{label}</span>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-center gap-3 rounded-2xl bg-primary text-primary-foreground p-6 shadow-lg">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
            <span className="text-lg font-semibold">Ember OS</span>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {platforms.map((platform) => (
              <div
                key={platform}
                className="border-panel-border bg-panel text-heading rounded-2xl border p-4 text-center font-medium"
              >
                {platform}
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
