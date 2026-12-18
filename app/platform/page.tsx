import { Button } from "@/components/ui/button";
import { generatePageMetadata } from "@/lib/metadata";
import { Check, Loader2, Upload } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = generatePageMetadata("platform");

const steps = [
  {
    title: "Upload your data",
    text: "Bring the examples your model should learn from: text, images, logs or sensor readings.",
  },
  {
    title: "Pick your hardware",
    text: "Tell us where it has to run, from a laptop to a phone, a robot or a small embedded board.",
  },
  {
    title: "Click build",
    text: "We train, compress and test the model on our GPUs, then hand you a file ready to deploy.",
  },
];

const benefits = [
  {
    title: "No ML team needed",
    text: "No training code, no GPU cluster, no tuning. The platform does the full pipeline.",
  },
  {
    title: "Sized for the device",
    text: "Every model is compressed to fit the memory and power budget of the hardware you chose.",
  },
  {
    title: "Your data stays yours",
    text: "Your dataset is used only to build your model, and the model is yours to keep.",
  },
];

function BuildPreview() {
  return (
    <div
      className="border-panel-border bg-panel rounded-2xl border shadow-xl dark:shadow-black/60"
      aria-hidden="true"
    >
      <div className="border-panel-border flex items-center gap-2 border-b px-5 py-3">
        <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
        <span className="text-label ml-3 text-xs">New model</span>
      </div>
      <div className="space-y-4 p-5 text-sm md:p-6">
        <div className="border-panel-border bg-inset flex items-center gap-3 rounded-lg border border-dashed p-3">
          <Upload className="text-label h-4 w-4 shrink-0" />
          <span className="text-heading truncate font-medium">inspection_images.zip</span>
          <span className="text-label ml-auto shrink-0 text-xs">12,400 files</span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="border-panel-border bg-inset rounded-lg border p-3">
            <p className="text-label text-xs">Task</p>
            <p className="text-heading mt-1 font-medium">Defect detection</p>
          </div>
          <div className="border-panel-border bg-inset rounded-lg border p-3">
            <p className="text-label text-xs">Runs on</p>
            <p className="text-heading mt-1 font-medium">Jetson Orin Nano</p>
          </div>
        </div>
        <div className="bg-primary text-primary-foreground rounded-lg py-2.5 text-center font-semibold">
          Build model
        </div>
        <ul className="space-y-2.5 pt-1">
          {["Training on GPUs", "Compressing to 4-bit", "Testing on target device"].map(
            (label, i) => (
              <li key={label} className="flex items-center gap-3">
                {i < 2 ? (
                  <Check className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
                ) : (
                  <Loader2 className="h-4 w-4 animate-spin text-blue-500 dark:text-blue-400" />
                )}
                <span className={i < 2 ? "text-heading" : "text-label"}>{label}</span>
              </li>
            )
          )}
        </ul>
      </div>
    </div>
  );
}

export default function PlatformPage() {
  return (
    <main id="main-content" className="mx-auto max-w-6xl px-5 md:px-8">
      <section className="animate-in fade-in slide-in-from-bottom-4 grid items-center gap-14 pt-36 pb-20 duration-700 md:pt-44 lg:grid-cols-2">
        <div>
          <h1 className="text-heading text-4xl leading-[1.08] font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
            Bring your data. Get a model that runs on your device.
          </h1>
          <p className="text-label mt-6 max-w-xl text-lg leading-relaxed">
            Upload a dataset, choose the hardware, and click build. We train and optimise a custom
            model on our GPUs and give you back one that runs on-device, for any use case.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Button asChild size="lg" className="h-12 px-6">
              <Link href="/#contact">Request early access</Link>
            </Button>
          </div>
        </div>
        <BuildPreview />
      </section>

      <section className="border-border border-t py-20 md:py-28" aria-labelledby="how-heading">
        <h2 id="how-heading" className="text-heading text-3xl font-semibold md:text-4xl">
          How it works
        </h2>
        <ol className="mt-12 grid gap-10 md:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step.title}>
              <span className="text-heading flex h-9 w-9 items-center justify-center rounded-full border text-sm font-semibold">
                {index + 1}
              </span>
              <h3 className="text-heading mt-5 text-xl font-semibold">{step.title}</h3>
              <p className="text-label mt-2 leading-relaxed">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-border border-t py-20 md:py-28" aria-labelledby="why-heading">
        <h2 id="why-heading" className="text-heading text-3xl font-semibold md:text-4xl">
          Why build with us
        </h2>
        <ul className="mt-12 grid gap-8 md:grid-cols-3">
          {benefits.map((item) => (
            <li key={item.title} className="border-t-2 border-blue-500 pt-4">
              <h3 className="text-heading text-lg font-semibold">{item.title}</h3>
              <p className="text-label mt-2 leading-relaxed">{item.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-primary text-primary-foreground mb-10 rounded-3xl px-6 py-14 text-center md:px-12 md:py-20">
        <h2 className="text-3xl font-semibold md:text-4xl">Have data and a device in mind?</h2>
        <p className="mx-auto mt-4 max-w-xl opacity-80">
          We are onboarding early users now. Tell us what you want to build.
        </p>
        <Button asChild size="lg" variant="secondary" className="mt-8 h-12 px-6">
          <Link href="/#contact">Request early access</Link>
        </Button>
      </section>
    </main>
  );
}
