import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { SITE_CONFIG } from "../config/config.js";

export function FaqSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="scroll-mt-16 border-b border-[#F5EBDD]/10 bg-[#14100E] px-4 py-12 sm:px-6 sm:py-16"
    >
      <div className="mx-auto max-w-4xl">
        <h2 className="text-left font-heading text-3xl font-extrabold text-[#F5EBDD] sm:text-4xl">
          FAQ
        </h2>

        <div className="mt-6 space-y-3">
          {SITE_CONFIG.faqs.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={faq.q}
                className="overflow-hidden rounded-[8px] border border-[#F5EBDD]/10 bg-[#1C1714]"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="flex min-h-[44px] w-full items-center justify-between gap-4 px-5 py-3.5 text-left cursor-pointer"
                >
                  <span className="font-heading text-base font-bold text-[#F5EBDD] sm:text-lg">
                    {faq.q}
                  </span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-[#F2A71B] transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {isOpen && (
                  <div className="border-t border-[#F5EBDD]/10 px-5 py-4 text-sm leading-relaxed text-[#F5EBDD]/80">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
