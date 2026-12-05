import { SITE_CONFIG } from "../config/config.js";

interface FooterProps {
  onNavigate: (id: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-[#14100E] px-4 pt-10 pb-20 sm:px-6 md:pb-10">
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 gap-8 border-b border-[#F5EBDD]/10 pb-8 md:grid-cols-3">
          <div>
            <img
              src="/images/khabbi-sajji-logo.png"
              alt={SITE_CONFIG.brand.name}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="h-9 w-auto object-contain"
            />
            <p className="mt-2 text-sm text-[#F5EBDD]/75">
              Charcoal-roasted Balochi sajji in Bahria Orchard, Lahore.{" "}
              <span className="text-[#F2A71B] font-medium">
                {SITE_CONFIG.brand.tagline}
              </span>
              .
            </p>
            {SITE_CONFIG.socials.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {SITE_CONFIG.socials.map((soc) => (
                  <a
                    key={soc.name}
                    href={soc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center rounded-[8px] border border-[#F5EBDD]/15 bg-[#1C1714] px-3 text-xs font-medium text-[#F5EBDD] hover:border-[#F2A71B] hover:text-[#F2A71B] transition-colors"
                  >
                    {soc.name}
                  </a>
                ))}
              </div>
            )}
          </div>

          <div>
            <h3 className="font-heading text-base font-bold text-[#F5EBDD]">
              Sections
            </h3>
            <ul className="mt-3 grid grid-cols-2 gap-1 text-sm">
              {[
                { id: "deals", label: "Thaals" },
                { id: "menu", label: "Menu" },
                { id: "how-we-cook", label: "How we cook" },
                { id: "gallery", label: "Gallery" },
                { id: "reservation", label: "Reserve" },
                { id: "contact", label: "Location" },
                { id: "qr-menu", label: "QR Code" },
                { id: "faq", label: "FAQ" },
              ].map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(item.id);
                    }}
                    className="inline-flex min-h-[44px] items-center text-[#F5EBDD]/75 hover:text-[#F2A71B] transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2 text-sm text-[#F5EBDD]/80">
            <h3 className="font-heading text-base font-bold text-[#F5EBDD]">
              Visit &amp; Order
            </h3>
            <p>{SITE_CONFIG.contact.address}</p>
            <p>{SITE_CONFIG.contact.hoursDisplay}</p>
            <p>
              <a
                href={SITE_CONFIG.contact.phoneHref}
                className="inline-flex min-h-[44px] items-center font-semibold text-[#F2A71B] tabular-nums hover:underline"
              >
                {SITE_CONFIG.contact.phoneDisplay}
              </a>
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-start justify-between gap-2 text-xs text-[#F5EBDD]/60 sm:flex-row sm:items-center">
          <p>
            &copy; {new Date().getFullYear()} {SITE_CONFIG.brand.name}. All rights reserved.
          </p>
          <p>{SITE_CONFIG.contact.services.join(" · ")}</p>
        </div>
      </div>
    </footer>
  );
}
