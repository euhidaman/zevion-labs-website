import { VideoFrame } from "@/components/landing/VideoFrame";
import { Button } from "@/components/ui/button";
import { generatePageMetadata } from "@/lib/metadata";
import {
  AppWindow,
  Check,
  Cpu,
  FileText,
  Folder,
  Globe,
  HardDrive,
  Layers,
  Loader2,
  MessageSquare,
  Minus,
  Sparkles,
  WifiOff,
  Zap,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = generatePageMetadata("emberos");

const apps = [
  { icon: Globe, label: "Browser" },
  { icon: FileText, label: "Documents" },
  { icon: Folder, label: "Files" },
  { icon: AppWindow, label: "Apps" },
];

const platforms = ["Windows", "macOS", "Linux"];

const promises = [
  { icon: Cpu, text: "Only our own models" },
  { icon: WifiOff, text: "Works offline" },
  { icon: HardDrive, text: "Your data stays on your device" },
  { icon: Check, text: "One-time price" },
];

const strengths = [
  {
    icon: HardDrive,
    title: "Completely local",
    text: "Only our own models, running on your device. No outside AI service ever sees your files or your requests.",
  },
  {
    icon: Zap,
    title: "Fast",
    text: "No trip to a server and back. It starts to work the moment you ask.",
  },
  {
    icon: Cpu,
    title: "Efficient",
    text: "Small models, built by us to run well on the computer you already have.",
  },
  {
    icon: Layers,
    title: "Built into your device",
    text: "It works with your files, documents, browser and apps, not in a separate chat window.",
  },
];

const comparison = [
  { label: "AI models", ember: "Our own, on your device", cloud: "Third-party, in the cloud" },
  { label: "Where the AI runs", ember: "On your device", cloud: "On remote servers" },
  {
    label: "Your files and requests",
    ember: "Stay on your device",
    cloud: "Are sent to the provider",
  },
  { label: "Without internet", ember: "Works", cloud: "Stops" },
  { label: "Speed", ember: "No network round trip", cloud: "Depends on your connection" },
  { label: "Price", ember: "Pay once", cloud: "Monthly subscription" },
];

const faqs = [
  {
    q: "Does any of my data leave my device?",
    a: "No. Ember OS runs our own models directly on your computer. Your files, your requests and the results stay on your device.",
  },
  {
    q: "Does it work without an internet connection?",
    a: "Yes. Everything runs locally, so Ember OS works offline, on a plane or anywhere without a network.",
  },
  {
    q: "How much does it cost?",
    a: "Ember OS is a one-time purchase, with no subscription. We share the price with early access users first.",
  },
  {
    q: "Which systems does it support?",
    a: "Windows, macOS and Linux. Ember OS is a layer on top of the system you already use, so you do not need to change anything.",
  },
  {
    q: "Whose AI models does it use?",
    a: "Only our own. Zevion Labs builds small generative AI models that run on the device itself. Ember OS does not use third-party models or outside AI services, so there is no account to connect and no API key to add.",
  },
];

/** A product mock-up: a plain-language request, the steps Ember OS takes, and the offline status. */
function CommandPreview() {
  const steps = [
    { label: "Read 4 PDFs in Downloads", done: true },
    { label: "Found the payment terms and deadlines", done: true },
    { label: "Drafting a reply in Mail", done: false },
  ];
  return (
    <div
      className="border-panel-border bg-panel rounded-2xl border shadow-xl dark:shadow-black/60"
      aria-hidden="true"
    >
      <div className="border-panel-border flex items-center gap-2 border-b px-5 py-3">
        <Sparkles className="h-4 w-4 text-[var(--brand-icon)]" />
        <span className="text-heading text-xs font-medium">Ember OS</span>
        <span className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-[var(--brand-line)] bg-[var(--brand-tint)] px-2.5 py-1 text-[11px] font-medium text-[var(--brand-ink)]">
          <WifiOff className="h-3 w-3" />
          Offline · on-device
        </span>
      </div>
      <div className="space-y-4 p-5 text-sm md:p-6">
        <div className="border-panel-border bg-inset flex items-start gap-3 rounded-lg border p-3">
          <MessageSquare className="text-label mt-0.5 h-4 w-4 shrink-0" />
          <p className="text-heading leading-relaxed">
            Summarise the contracts in my Downloads folder and draft a reply to Anna.
            <span className="ml-0.5 inline-block h-4 w-px translate-y-0.5 animate-pulse bg-[var(--brand-icon)]" />
          </p>
        </div>
        <ul className="space-y-2.5">
          {steps.map(({ label, done }) => (
            <li key={label} className="flex items-center gap-3">
              {done ? (
                <Check className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
              ) : (
                <Loader2 className="h-4 w-4 animate-spin text-[var(--brand-icon)]" />
              )}
              <span className={done ? "text-heading" : "text-label"}>{label}</span>
            </li>
          ))}
        </ul>
        <div className="border-panel-border text-label flex items-center gap-2 border-t pt-3 text-xs">
          <Cpu className="h-3.5 w-3.5" />
          Running on this device · 0 bytes sent
        </div>
      </div>
    </div>
  );
}

function AskVisual() {
  return (
    <div className="space-y-2 text-xs">
      <div className="border-panel-border bg-inset text-heading ml-auto w-fit max-w-[90%] rounded-xl rounded-br-sm border px-3 py-2">
        Rename my holiday photos by date
      </div>
      <div className="w-fit max-w-[90%] rounded-xl rounded-bl-sm border border-[var(--brand-line)] bg-[var(--brand-tint)] px-3 py-2 text-[var(--brand-ink)]">
        Done: 212 photos renamed.
      </div>
    </div>
  );
}

function FilesVisual() {
  const files = ["Contract_final.pdf", "Q3 report.xlsx", "Meeting notes.md"];
  return (
    <ul className="space-y-1.5 text-xs">
      {files.map((name) => (
        <li
          key={name}
          className="border-panel-border bg-inset flex items-center gap-2 rounded-lg border px-3 py-2"
        >
          <FileText className="text-label h-3.5 w-3.5" />
          <span className="text-heading truncate">{name}</span>
          <Check className="ml-auto h-3.5 w-3.5 text-emerald-500 dark:text-emerald-400" />
        </li>
      ))}
    </ul>
  );
}

function AppsVisual() {
  return (
    <div className="flex w-full items-center">
      {apps.map(({ icon: Icon, label }, i) => (
        <div key={label} className={`flex items-center ${i < apps.length - 1 ? "flex-1" : ""}`}>
          <div className="border-panel-border bg-inset flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border">
            <Icon className="text-heading h-4 w-4" aria-hidden="true" />
          </div>
          {i < apps.length - 1 && (
            <span className="mx-1.5 h-px min-w-2 flex-1 bg-[var(--brand-line)]" />
          )}
        </div>
      ))}
    </div>
  );
}

const ways = [
  {
    title: "Ask in plain words",
    text: "Tell it what you want, the way you would tell a person. No menus, no commands to learn.",
    visual: <AskVisual />,
  },
  {
    title: "It understands your files",
    text: "It reads your documents, spreadsheets and notes on the device, so it knows what they contain.",
    visual: <FilesVisual />,
  },
  {
    title: "It acts across your apps",
    text: "It moves between your browser, documents, files and apps to finish the task for you.",
    visual: <AppsVisual />,
  },
];

export default function EmberOSPage() {
  return (
    <main id="main-content" className="mx-auto max-w-6xl px-5 md:px-8">
      {/* Hero */}
      <section className="animate-in fade-in slide-in-from-bottom-4 grid items-center gap-12 pt-36 pb-20 duration-700 md:pt-44 lg:grid-cols-2 lg:gap-16">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--brand-line)] bg-[var(--brand-tint)] px-3 py-1 text-xs font-medium text-[var(--brand-ink)]">
            <Sparkles className="h-3.5 w-3.5 text-[var(--brand-icon)]" aria-hidden="true" />
            Ember OS
          </span>
          <h1 className="text-heading mt-5 text-4xl leading-[1.08] font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
            AI that lives on your computer.
          </h1>
          <p className="text-label mt-6 max-w-xl text-lg leading-relaxed">
            Ember OS is an AI layer for Windows, macOS and Linux. It runs our own models directly on
            your device: fast, efficient and completely local. Pay once, and it is yours.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Button asChild size="lg" className="h-12 px-6">
              <Link href="/#contact">Request early access</Link>
            </Button>
            <Link
              href="#demo"
              className="text-heading text-sm font-medium underline-offset-4 hover:underline"
            >
              See it in action →
            </Link>
          </div>
          <ul className="text-label mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {promises.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-2">
                <Icon className="h-4 w-4 text-[var(--brand-icon)]" aria-hidden="true" />
                {text}
              </li>
            ))}
          </ul>
        </div>
        <CommandPreview />
      </section>

      {/* Demo */}
      <section
        id="demo"
        className="border-border scroll-mt-28 border-t py-20 md:py-28"
        aria-labelledby="demo-heading"
      >
        <div className="max-w-2xl">
          <h2 id="demo-heading" className="text-heading text-3xl font-semibold md:text-4xl">
            See it in action
          </h2>
          <p className="text-label mt-4 text-lg leading-relaxed">
            Ember OS reads your files to understand them, then does the work on your machine.
          </p>
        </div>
        <div className="mt-10">
          <VideoFrame
            src="/videos/EmberOS-Demo.mp4"
            label="Ember OS demo"
            aspect="aspect-[1916/1198]"
          />
        </div>
      </section>

      {/* Strengths */}
      <section className="border-border border-t py-20 md:py-28" aria-labelledby="why-heading">
        <h2 id="why-heading" className="text-heading max-w-2xl text-3xl font-semibold md:text-4xl">
          Fast, efficient and completely yours
        </h2>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {strengths.map(({ icon: Icon, title, text }) => (
            <div key={title} className="border-panel-border bg-panel rounded-2xl border p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--brand-line)] bg-[var(--brand-tint)]">
                <Icon className="h-5 w-5 text-[var(--brand-icon)]" aria-hidden="true" />
              </div>
              <h3 className="text-heading mt-5 font-semibold">{title}</h3>
              <p className="text-label mt-2 text-sm leading-relaxed">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Ways it helps */}
      <section className="border-border border-t py-20 md:py-28" aria-labelledby="ways-heading">
        <h2 id="ways-heading" className="text-heading max-w-2xl text-3xl font-semibold md:text-4xl">
          How it helps
        </h2>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {ways.map(({ title, text, visual }) => (
            <div
              key={title}
              className="border-panel-border bg-panel flex flex-col rounded-2xl border p-6"
            >
              <div className="flex min-h-32 flex-col justify-center" aria-hidden="true">
                {visual}
              </div>
              <h3 className="text-heading mt-6 font-semibold">{title}</h3>
              <p className="text-label mt-2 text-sm leading-relaxed">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* One layer */}
      <section
        className="border-border grid items-center gap-12 border-t py-20 md:py-28 lg:grid-cols-[2fr_3fr]"
        aria-labelledby="layer-heading"
      >
        <div>
          <h2 id="layer-heading" className="text-heading text-3xl font-semibold md:text-4xl">
            One layer, every OS
          </h2>
          <p className="text-label mt-4 max-w-md text-lg leading-relaxed">
            Ember OS sits between you and the system you already use. Nothing to replace, nothing to
            learn.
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
          <div className="flex items-center justify-center gap-3 rounded-2xl border-[1.5px] border-[var(--brand-line)] bg-[var(--brand-tint)] p-6 text-[var(--brand-ink)] shadow-[0_10px_34px_-14px_var(--brand-glow)]">
            <Sparkles className="h-5 w-5 text-[var(--brand-icon)]" aria-hidden="true" />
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

      {/* Own it */}
      <section className="border-border border-t py-20 md:py-28" aria-labelledby="own-heading">
        <div className="max-w-2xl">
          <h2 id="own-heading" className="text-heading text-3xl font-semibold md:text-4xl">
            Own it. Don&apos;t rent it.
          </h2>
          <p className="text-label mt-4 text-lg leading-relaxed">
            Most AI assistants live on someone else&apos;s servers and charge you every month. Ember
            OS lives on your computer, and you pay for it once.
          </p>
        </div>
        <div className="border-panel-border bg-panel mt-12 overflow-hidden rounded-2xl border">
          <div className="border-panel-border hidden grid-cols-[1.1fr_1fr_1fr] border-b text-sm font-semibold sm:grid">
            <div className="p-4 md:px-6" />
            <div className="flex items-center gap-2 bg-[var(--brand-tint)] p-4 text-[var(--brand-ink)] md:px-6">
              <Sparkles className="h-4 w-4 text-[var(--brand-icon)]" aria-hidden="true" />
              Ember OS
            </div>
            <div className="text-label p-4 md:px-6">Cloud AI subscriptions</div>
          </div>
          {comparison.map(({ label, ember, cloud }) => (
            <div
              key={label}
              className="border-panel-border grid grid-cols-1 border-b text-sm last:border-b-0 sm:grid-cols-[1.1fr_1fr_1fr]"
            >
              <div className="text-label px-4 pt-4 text-xs font-medium tracking-wide uppercase sm:p-4 sm:text-sm sm:font-normal sm:tracking-normal sm:normal-case md:px-6">
                {label}
              </div>
              <div className="text-heading mx-4 mt-2 flex items-start gap-2 rounded-lg bg-[var(--brand-tint)] p-3 font-medium sm:m-0 sm:rounded-none sm:p-4 md:px-6">
                <Check
                  className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500 dark:text-emerald-400"
                  aria-hidden="true"
                />
                <span>
                  <span className="text-[var(--brand-ink)] sm:hidden">Ember OS: </span>
                  {ember}
                </span>
              </div>
              <div className="text-label flex items-start gap-2 px-4 pt-2 pb-4 sm:p-4 md:px-6">
                <Minus className="mt-0.5 h-4 w-4 shrink-0 opacity-60" aria-hidden="true" />
                <span>
                  <span className="sm:hidden">Cloud AI: </span>
                  {cloud}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section
        className="border-border grid gap-12 border-t py-20 md:py-28 lg:grid-cols-[2fr_3fr]"
        aria-labelledby="faq-heading"
      >
        <div>
          <h2 id="faq-heading" className="text-heading text-3xl font-semibold md:text-4xl">
            Questions
          </h2>
          <p className="text-label mt-4 max-w-md text-lg leading-relaxed">
            Something else you want to know?{" "}
            <Link href="/#contact" className="text-heading underline underline-offset-4">
              Write to us
            </Link>
            .
          </p>
        </div>
        <div className="divide-border border-border divide-y border-y">
          {faqs.map(({ q, a }) => (
            <details key={q} className="group py-5">
              <summary className="text-heading flex cursor-pointer list-none items-center justify-between gap-4 font-medium [&::-webkit-details-marker]:hidden">
                {q}
                <span className="text-label text-xl leading-none transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="text-label mt-3 leading-relaxed">{a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Closing call to action */}
      <section className="bg-primary text-primary-foreground mb-10 rounded-3xl px-6 py-14 text-center md:px-12 md:py-20">
        <h2 className="text-3xl font-semibold text-balance md:text-4xl">
          Bring AI home to your computer.
        </h2>
        <p className="mx-auto mt-4 max-w-xl opacity-80">
          Ember OS is in early access. Tell us about your setup, and we will get you started.
        </p>
        <Button asChild size="lg" variant="secondary" className="mt-8 h-12 px-6">
          <Link href="/#contact">Request early access</Link>
        </Button>
      </section>
    </main>
  );
}
