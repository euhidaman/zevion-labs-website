"use client";

import { Marquee } from "@/components/magicui/marquee";
import { Button } from "@/components/ui/button";
import { ArrowUpRight } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";

function Footer() {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const marqueeRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Default to night image (which is now for light mode) or handle with mounted check
  const imageSrc = !mounted
    ? "/images/footer-day.png" // Default (SSR)
    : resolvedTheme === "dark"
      ? "/images/footer-day.png"
      : "/images/footer-night.png";

  const resourceLinks = [
    { name: "Ember OS", href: "/ember-os" },
    { name: "Platform", href: "/platform" },
    { name: "Research", href: "/blog" },
  ];

  const socialLinks = [
    { name: "X", href: "https://x.com/" },
    { name: "LinkedIn", href: "https://www.linkedin.com/in/euhidaman/" },
    { name: "Github", href: "https://github.com/euhidaman" },
  ];

  return (
    <div className="mt-10 bg-[linear-gradient(to_bottom,var(--background)_0%,var(--background)_20%,_rgb(29_39_54/0.8)_22%,_black_100%)]">
      <div
        className="relative w-full bg-transparent"
        role="img"
        aria-label="Landscape background decorative banner"
      >
        <img
          ref={imageRef}
          className="h-[36vh] w-full object-cover sm:h-[48vh] md:h-[64vh] lg:h-[70vh] transition-opacity duration-500"
          src={imageSrc}
          alt="Landscape background"
        />
        <h5
          ref={marqueeRef}
          className="pointer-events-none absolute -bottom-10 z-10 w-full select-none sm:-bottom-16 md:-bottom-24 lg:-bottom-32"
        >
          <Marquee className="[--duration:5s]">
            {["Z", "E", "V", "I", "O", "N"].map((char, idx) => (
              <span
                key={`ionio-outline-${idx}`}
                className={`text-primary-foreground/80 footer-slang font-extrabold uppercase`}
              >
                {char}
              </span>
            ))}
          </Marquee>
        </h5>
      </div>

      <footer
        className="relative z-10 rounded-3xl bg-transparent p-2"
        role="contentinfo"
        itemScope
        itemType="https://schema.org/Organization"
      >
        <div className="rounded-3xl bg-black/20 px-4 py-8 backdrop-blur-sm sm:px-6 md:py-14">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12 lg:gap-12">
            <div className="space-y-8 md:col-span-5 lg:col-span-4">
              <div className="space-y-6">
                <div
                  className="space-y-2 text-white/80"
                  itemScope
                  itemType="https://schema.org/Organization"
                >
                  <Image
                    src="/zevion-logo.png"
                    alt="Zevion Labs Logo"
                    width={400}
                    height={133}
                    className="h-32 w-auto mb-6 invert brightness-200"
                  />
                  <p className="text-sm">Copyrights © All Rights Reserved by Zevion Labs</p>
                  {/* <p className="text-sm">
                    <span className="sr-only">Phone:</span>
                    <a href="tel:+19103150746" itemProp="telephone" className="hover:underline">
                      +1-910-315-0746
                    </a>
                  </p> */}
                  <p
                    className="text-sm"
                    itemProp="address"
                    itemScope
                    itemType="https://schema.org/PostalAddress"
                  >
                    <span itemProp="streetAddress">
                      National Taiwan University of Science and Technology, <br />
                      No. 43, Section 4, Keelung
                      Rd, Da’an District
                    </span>
                  </p>
                  <p className="text-sm">
                    <span itemProp="addressLocality">Taipei City</span>,
                    <span itemProp="postalCode">106335</span>
                  </p>
                </div>

                {/* <div className="flex">
                  <a href="#work-with-us">
                    <Button
                      variant="outline"
                      className="border-primary-foreground/5 bg-white/5 cursor-pointer backdrop-blur-2xl text-white hover:bg-white/10 hover:text-white hover:backdrop-blur-2xl"
                    >
                      Work with us
                      <ArrowUpRight className="ml-2 h-4 w-4" />
                    </Button>
                  </a>
                </div> */}

              </div>
            </div>

            <div className="hidden md:col-span-1 md:block lg:col-span-2"></div>

            <div className="md:col-span-3 lg:col-span-3">
              <h3
                className="mb-6 text-sm font-medium tracking-wider text-gray-400 uppercase"
                id="footer-resources-heading"
              >
                Resources
              </h3>
              <nav className="space-y-4" aria-labelledby="footer-resources-heading">
                {resourceLinks.map((link) => (
                  <a
                    key={link.name}
                    href={link.href}
                    className="block text-gray-300 transition-colors duration-200 hover:text-white"
                    aria-label={`Resource: ${link.name}`}
                  >
                    {link.name}
                  </a>
                ))}
              </nav>
            </div>

            <div className="md:col-span-3 lg:col-span-3">
              <h3
                className="mb-6 text-sm font-medium tracking-wider text-gray-400 uppercase"
                id="footer-connect-heading"
              >
                Connect
              </h3>
              <nav className="space-y-4" aria-labelledby="footer-connect-heading">
                {socialLinks.map((link) => (
                  <a
                    key={link.name}
                    href={link.href}
                    className="block text-gray-300 transition-colors duration-200 hover:text-white"
                    rel="me noopener"
                    aria-label={`Follow us on ${link.name}`}
                  >
                    {link.name}
                  </a>
                ))}
              </nav>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Footer;
