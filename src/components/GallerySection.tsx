import { useEffect, useState } from "react";
import { ExternalLink, X } from "lucide-react";
import { SITE_CONFIG } from "../config/config.js";
import { SmartImage } from "./SmartImage";

export function GallerySection() {
  const [hiddenMap, setHiddenMap] = useState<Record<string, boolean>>({});
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const instagram = SITE_CONFIG.socials[0];
  const selectedItem =
    lightboxIdx !== null ? SITE_CONFIG.gallery[lightboxIdx] : null;

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxIdx]);

  return (
    <section
      id="gallery"
      className="scroll-mt-16 border-b border-[#F5EBDD]/10 bg-[#14100E] px-4 py-12 sm:px-6 sm:py-16"
    >
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-left font-heading text-3xl font-extrabold text-[#F5EBDD] sm:text-4xl">
            Gallery
          </h2>

          {instagram && (
            <a
              href={instagram.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[8px] border border-[#F5EBDD]/20 bg-[#1C1714] px-4 text-sm font-semibold text-[#F5EBDD] hover:border-[#F2A71B] hover:text-[#F2A71B] transition-colors"
            >
              <span>Follow {instagram.handle}</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          )}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SITE_CONFIG.gallery.map((item, idx) => {
            const isTextOnly = Boolean(hiddenMap[item.id]);

            if (isTextOnly) {
              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between rounded-[8px] border border-[#F5EBDD]/10 bg-[#1C1714] p-4"
                >
                  <h3 className="font-heading text-lg font-bold text-[#F5EBDD]">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-sm text-[#F5EBDD]/70">{item.alt}</p>
                </div>
              );
            }

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxIdx(idx)}
                className="group overflow-hidden rounded-[8px] border border-[#F5EBDD]/10 bg-[#1C1714] text-left transition-colors hover:border-[#F5EBDD]/30 cursor-pointer"
              >
                <SmartImage
                  src={item.image}
                  alt={item.alt}
                  onHide={() =>
                    setHiddenMap((prev) => ({ ...prev, [item.id]: true }))
                  }
                  wrapperClassName="aspect-[4/3] w-full"
                />
                <div className="px-4 py-3">
                  <p className="font-heading text-base font-bold text-[#F5EBDD]">
                    {item.title}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Lightbox modal */}
      {selectedItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedItem.title}
          onClick={() => setLightboxIdx(null)}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/85 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl overflow-hidden rounded-[8px] border border-[#F5EBDD]/15 bg-[#1C1714]"
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Close photo"
              className="absolute right-3 top-3 z-10 flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[8px] bg-[#14100E]/90 text-[#F5EBDD] hover:bg-[#B3141B] cursor-pointer"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
            <SmartImage
              src={selectedItem.image}
              alt={selectedItem.alt}
              eager
              wrapperClassName="aspect-[4/3] w-full"
            />
            <div className="p-4">
              <p className="font-heading text-lg font-bold text-[#F5EBDD]">
                {selectedItem.title}
              </p>
              <p className="mt-1 text-sm text-[#F5EBDD]/75">{selectedItem.alt}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
