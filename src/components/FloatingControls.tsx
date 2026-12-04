import { MessageCircle } from "lucide-react";
import { SITE_CONFIG } from "../config/config.js";

export function FloatingControls() {
  return (
    <a
      href={SITE_CONFIG.contact.whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Order on WhatsApp"
      className="fixed bottom-4 right-4 z-40 inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#B3141B] text-[#F5EBDD] hover:bg-[#961016] transition-colors md:h-auto md:min-h-[44px] md:w-auto md:gap-2 md:rounded-[8px] md:px-4 md:py-2.5 md:text-sm md:font-semibold"
    >
      <MessageCircle className="h-5 w-5 shrink-0 md:h-4 md:w-4" aria-hidden="true" />
      <span className="hidden md:inline">WhatsApp</span>
    </a>
  );
}
