import { ContactSection } from "@/components/landing/ContactSection";
import { HeroVisual } from "@/components/landing/HeroVisual";
import { TeamSection } from "@/components/landing/TeamSection";
import { generatePageMetadata } from "@/lib/metadata";
import type { Metadata } from "next";

export const metadata: Metadata = generatePageMetadata("home");

export default function Home() {
  return (
    <main id="main-content">
      <section className="relative overflow-hidden">
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 pt-32 pb-16 md:px-8 lg:min-h-[100svh] lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.5fr)] lg:gap-6 lg:pt-28">
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            <h1 className="text-heading text-5xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-6xl lg:text-5xl xl:text-[3.4rem]">
              Making GenAI a native capability of hardware.
            </h1>
            <p className="text-label mt-7 max-w-2xl text-lg leading-relaxed md:text-xl lg:text-lg xl:text-xl">
              We are a team of Researchers, trying to build tiny generative AI and world models that
              run directly on devices, from laptops and phones to robots and sensors. No cloud in the loop: the hardware itself
              understands, reasons and acts. Offline, private and fast.
            </p>
          </div>
          <div className="animate-in fade-in -mx-5 duration-1000 md:-mx-8 lg:ml-0 lg:-mr-8 xl:mr-[calc((72rem-100vw)/2-2rem)]">
            <HeroVisual />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <TeamSection />
        <ContactSection />
      </div>
    </main>
  );
}
