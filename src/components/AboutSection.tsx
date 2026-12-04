import { useState } from "react";
import { SITE_CONFIG } from "../config/config.js";
import { SmartImage } from "./SmartImage";

export function AboutSection() {
  const [imageHidden, setImageHidden] = useState(false);
  const showImage = Boolean(SITE_CONFIG.howWeCook.image) && !imageHidden;

  return (
    <section
      id="how-we-cook"
      className="scroll-mt-16 border-b border-[#F5EBDD]/10 bg-[#14100E] px-4 py-12 sm:px-6 sm:py-16"
    >
      <div className="mx-auto max-w-6xl">
        <h2 className="text-left font-heading text-3xl font-extrabold text-[#F5EBDD] sm:text-4xl">
          {SITE_CONFIG.howWeCook.heading}
        </h2>

        <div
          className={`mt-6 grid grid-cols-1 gap-6 ${
            showImage ? "lg:grid-cols-12 lg:items-center lg:gap-10" : ""
          }`}
        >
          {showImage && (
            <div className="lg:col-span-6">
              <SmartImage
                src={SITE_CONFIG.howWeCook.image}
                alt={SITE_CONFIG.howWeCook.imageAlt}
                onHide={() => setImageHidden(true)}
                wrapperClassName="aspect-[4/3] w-full rounded-[8px] border border-[#F5EBDD]/10"
              />
            </div>
          )}

          <div
            className={`space-y-4 ${
              showImage ? "lg:col-span-6" : "max-w-3xl"
            }`}
          >
            {SITE_CONFIG.howWeCook.paragraphs.map((text) => (
              <p
                key={text}
                className="text-base leading-relaxed text-[#F5EBDD]/85"
              >
                {text}
              </p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
