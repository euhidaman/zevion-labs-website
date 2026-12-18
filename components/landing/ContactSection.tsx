"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CONTACT_EMAIL } from "@/lib/site";
import type { FormEvent } from "react";

export function ContactSection() {
  // Static site with no server: hand the message to the visitor's email app.
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const subject = encodeURIComponent(`Message from ${data.get("name")}`);
    const body = encodeURIComponent(`${data.get("message")}\n\n${data.get("name")}\n${data.get("email")}`);
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
  };

  return (
    <section id="contact" className="grid scroll-mt-28 gap-10 py-20 md:grid-cols-2 md:py-28" aria-labelledby="contact-heading">
      <div>
        <h2 id="contact-heading" className="text-heading text-3xl font-semibold md:text-4xl">
          Get in touch
        </h2>
        <p className="text-label mt-4 max-w-md text-lg leading-relaxed">
          Want early access, or to work with us? Write to us.
        </p>
        <a href={`mailto:${CONTACT_EMAIL}`} className="text-heading mt-6 inline-block font-medium underline underline-offset-4">
          {CONTACT_EMAIL}
        </a>
      </div>
      <form onSubmit={handleSubmit} className="border-border bg-card space-y-5 rounded-2xl border p-6 md:p-8">
        <div className="grid gap-5 sm:grid-cols-2">
          <label htmlFor="contact-name" className="text-heading space-y-2 text-sm font-medium">
            <span>Name</span>
            <Input id="contact-name" name="name" autoComplete="name" placeholder="Your name" className="h-11" required />
          </label>
          <label htmlFor="contact-email" className="text-heading space-y-2 text-sm font-medium">
            <span>Email</span>
            <Input id="contact-email" name="email" type="email" autoComplete="email" placeholder="you@company.com" className="h-11" required />
          </label>
        </div>
        <label htmlFor="contact-message" className="text-heading block space-y-2 text-sm font-medium">
          <span>Message</span>
          <Textarea id="contact-message" name="message" placeholder="Tell us what you are working on" className="min-h-32 resize-none" required />
        </label>
        <Button type="submit" className="h-11 w-full">
          Send message
        </Button>
      </form>
    </section>
  );
}
