import { Clock, MapPin, MessageCircle, Navigation, Phone } from "lucide-react";
import { SITE_CONFIG } from "../config/config.js";
import { QrMenuCard } from "./QrMenuCard";

export function LocationSection() {
  return (
    <section
      id="contact"
      className="scroll-mt-16 border-b border-[#F5EBDD]/10 bg-[#14100E] px-4 py-12 sm:px-6 sm:py-16"
    >
      <div className="mx-auto max-w-6xl">
        <h2 className="text-left font-heading text-3xl font-extrabold text-[#F5EBDD] sm:text-4xl">
          Location &amp; hours
        </h2>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="flex flex-col justify-between rounded-[8px] border border-[#F5EBDD]/10 bg-[#1C1714] p-5 sm:p-7 lg:col-span-5">
            <div className="space-y-5">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#F2A71B]" aria-hidden="true" />
                <div>
                  <h3 className="font-heading text-lg font-bold text-[#F5EBDD]">
                    Address
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#F5EBDD]/80">
                    {SITE_CONFIG.contact.address}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#F2A71B]" aria-hidden="true" />
                <div>
                  <h3 className="font-heading text-lg font-bold text-[#F5EBDD]">
                    Hours
                  </h3>
                  <p className="mt-1 text-sm text-[#F5EBDD]/80">
                    {SITE_CONFIG.contact.hoursDisplay}
                  </p>
                  <p className="mt-0.5 text-xs text-[#F5EBDD]/65">
                    {SITE_CONFIG.contact.services.join(" · ")}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#F2A71B]" aria-hidden="true" />
                <div>
                  <h3 className="font-heading text-lg font-bold text-[#F5EBDD]">
                    Phone &amp; WhatsApp
                  </h3>
                  <a
                    href={SITE_CONFIG.contact.phoneHref}
                    className="inline-flex min-h-[44px] items-center text-sm font-semibold text-[#F2A71B] tabular-nums hover:underline"
                  >
                    {SITE_CONFIG.contact.phoneDisplay}
                  </a>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-2.5">
              <a
                href={SITE_CONFIG.map.directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-[8px] border border-[#F5EBDD]/20 bg-[#14100E] px-4 text-sm font-semibold text-[#F5EBDD] hover:border-[#F5EBDD]/50 transition-colors whitespace-nowrap"
              >
                <Navigation className="h-4 w-4" aria-hidden="true" />
                <span>Directions</span>
              </a>

              <a
                href={SITE_CONFIG.contact.phoneHref}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-[8px] bg-[#B3141B] px-4 text-sm font-semibold text-[#F5EBDD] hover:bg-[#961016] transition-colors whitespace-nowrap"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                <span>Call Now</span>
              </a>

              <a
                href={SITE_CONFIG.contact.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[8px] border border-[#F5EBDD]/20 bg-[#14100E] px-4 text-sm font-semibold text-[#F5EBDD] hover:border-[#F2A71B] hover:text-[#F2A71B] transition-colors"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>WhatsApp ({SITE_CONFIG.contact.phoneDisplay})</span>
              </a>
            </div>
          </div>

          <div className="min-h-[320px] overflow-hidden rounded-[8px] border border-[#F5EBDD]/10 bg-[#1C1714] lg:col-span-7">
            <iframe
              title="Khabbi Sajji Bahria Orchard Lahore Map"
              src={SITE_CONFIG.map.embedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-full min-h-[320px] w-full border-0"
            />
          </div>
        </div>

        <QrMenuCard />
      </div>
    </section>
  );
}
