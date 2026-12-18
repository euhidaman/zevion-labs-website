"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ThemeToggle } from "../ThemeToggle";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Ember OS", href: "/ember-os" },
  { name: "Platform", href: "/platform" },
  { name: "Research", href: "/blog" },
  { name: "Contact", href: "/#contact" },
];

function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const pathname = usePathname();

  // Hide on scroll down, show on scroll up
  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setIsHidden(y > lastY && y > 80);
      lastY = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!isMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMenuOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isMenuOpen]);

  const linkClass = (href: string) =>
    (href === "/" ? pathname === "/" : pathname.startsWith(href)) ? "text-foreground font-bold" : "text-foreground/70 font-semibold hover:text-foreground";

  return (
    <>
      <a href="#main-content" className="bg-primary text-primary-foreground sr-only z-50 rounded-md px-4 py-2 focus:not-sr-only focus:absolute focus:top-4 focus:left-4">
        Skip to main content
      </a>

      <header
        className={`bg-background fixed inset-x-0 top-2 z-40 mx-auto w-full max-w-6xl rounded-lg px-5 transition-transform duration-300 ${
          isHidden && !isMenuOpen ? "-translate-y-[120%]" : "translate-y-0"
        }`}
      >
        <nav className="flex items-center justify-between py-4" aria-label="Primary navigation">
          <Link href="/" className="rounded-md transition-opacity hover:opacity-80" aria-label="Zevion Labs home" onClick={() => setIsMenuOpen(false)}>
            <Image
              src="/zevion-logo.png"
              alt="Zevion Labs"
              width={400}
              height={400}
              className="h-12 w-auto object-contain md:h-16 dark:brightness-200 dark:invert"
            />
          </Link>

          <ul className="hidden items-center gap-8 text-sm md:flex">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={`transition-colors ${linkClass(link.href)}`}>
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="relative h-10 w-10 rounded-md md:hidden"
              aria-expanded={isMenuOpen}
              aria-controls="mobile-menu"
              aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            >
              <span aria-hidden="true" className={`bg-foreground absolute left-2 h-0.5 w-6 rounded-sm transition-all ${isMenuOpen ? "top-[19px] rotate-45" : "top-4"}`} />
              <span aria-hidden="true" className={`bg-foreground absolute left-2 h-0.5 w-6 rounded-sm transition-all ${isMenuOpen ? "top-[19px] -rotate-45" : "top-[23px]"}`} />
            </button>
          </div>
        </nav>

        {isMenuOpen && (
          <ul id="mobile-menu" className="space-y-1 pb-4 md:hidden">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={`hover:bg-accent block rounded-md px-3 py-2 text-base ${linkClass(link.href)}`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </header>
    </>
  );
}

export default Navbar;
