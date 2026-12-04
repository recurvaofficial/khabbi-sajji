import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { SITE_CONFIG } from "../config/config.js";

interface HeroSectionProps {
  onSeeMenu: () => void;
}

export function HeroSection({ onSeeMenu }: HeroSectionProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section
      id="hero"
      className="scroll-mt-16 relative overflow-hidden bg-[#14100E] border-b border-[#F5EBDD]/10"
    >
      {/* Mobile: hero.jpg stacked above headline, cropped cleanly around the sajji plate */}
      {!imgFailed && (
        <div className="md:hidden relative w-full aspect-[4/3] overflow-hidden bg-[#14100E]">
          <img
            src={SITE_CONFIG.brand.heroImage}
            alt="Charcoal-roasted Balochi sajji at Khabbi Sajji, Bahria Orchard, Lahore"
            loading="eager"
            decoding="sync"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover object-[78%_center] scale-[1.22] origin-right"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#14100E] to-transparent"
          />
        </div>
      )}

      {/* Desktop: hero.jpg behind hero text with dark gradient on text side */}
      {!imgFailed && (
        <img
          src={SITE_CONFIG.brand.heroImage}
          alt="Charcoal-roasted Balochi sajji at Khabbi Sajji, Bahria Orchard, Lahore"
          loading="eager"
          decoding="sync"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="hidden md:block absolute inset-0 h-full w-full object-cover object-right"
        />
      )}

      <div
        aria-hidden="true"
        className="hidden md:block absolute inset-0 bg-gradient-to-r from-[#14100E] via-[#14100E]/90 to-[#14100E]/15"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 pt-4 pb-8 sm:px-6 md:py-20 lg:py-24">
        <div className="max-w-xl">
          <h1 className="font-heading text-4xl font-extrabold leading-[1.08] tracking-tight text-[#F5EBDD] sm:text-5xl lg:text-6xl">
            {SITE_CONFIG.brand.heroHeadline}
          </h1>

          <p className="mt-3 text-base leading-relaxed text-[#F5EBDD]/85 sm:mt-4 sm:text-lg">
            {SITE_CONFIG.brand.heroSubline}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-2.5 sm:mt-7 sm:gap-3">
            <a
              href={SITE_CONFIG.contact.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-[8px] bg-[#B3141B] px-4 py-2.5 text-sm font-semibold text-[#F5EBDD] hover:bg-[#961016] transition-colors sm:gap-2 sm:px-6 sm:text-base"
            >
              <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Order on WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={onSeeMenu}
              className="inline-flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-[8px] border border-[#F5EBDD]/30 bg-[#14100E]/85 px-4 py-2.5 text-sm font-semibold text-[#F5EBDD] hover:border-[#F5EBDD] transition-colors cursor-pointer sm:px-6 sm:text-base"
            >
              See menu
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
