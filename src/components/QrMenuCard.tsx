import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Check, Copy, Download, Globe, QrCode } from "lucide-react";
import { SITE_CONFIG } from "../config/config.js";

function getDefaultPublicUrl(): { url: string; isDevPreview: boolean } {
  if (typeof window === "undefined" || !window.location?.origin) {
    return { url: "https://khabbisajji.pk", isDevPreview: false };
  }
  const origin = window.location.origin;
  if (origin.startsWith("https://ais-dev-")) {
    return {
      url: origin.replace("https://ais-dev-", "https://ais-pre-"),
      isDevPreview: true,
    };
  }
  return { url: origin, isDevPreview: false };
}

export function QrMenuCard() {
  const initial = getDefaultPublicUrl();
  const [qrUrl, setQrUrl] = useState<string>(initial.url);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copied, setCopied] = useState(false);

  const normalizedUrl = qrUrl.trim() || initial.url;

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(normalizedUrl, {
      width: 480,
      margin: 2,
      errorCorrectionLevel: "M",
      color: {
        dark: "#14100E",
        light: "#F5EBDD",
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl("");
      });

    return () => {
      active = false;
    };
  }, [normalizedUrl]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(normalizedUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure in restricted contexts
    }
  };

  const handleDownloadCard = async () => {
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 720;
      canvas.height = 960;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Background
      ctx.fillStyle = "#14100E";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Border
      ctx.strokeStyle = "#F2A71B";
      ctx.lineWidth = 6;
      ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);

      // Brand header
      ctx.fillStyle = "#B3141B";
      ctx.fillRect(24, 24, canvas.width - 48, 128);

      ctx.fillStyle = "#F5EBDD";
      ctx.textAlign = "center";
      ctx.font = "bold 44px sans-serif";
      ctx.fillText("KHABBI SAJJI", canvas.width / 2, 86);

      ctx.fillStyle = "#F2A71B";
      ctx.font = "bold 20px sans-serif";
      ctx.fillText(SITE_CONFIG.brand.tagline.toUpperCase(), canvas.width / 2, 124);

      // Card title
      ctx.fillStyle = "#F5EBDD";
      ctx.font = "bold 30px sans-serif";
      ctx.fillText("SCAN TO VIEW MENU & ORDER", canvas.width / 2, 218);

      // QR Code Card
      const qrCanvas = document.createElement("canvas");
      await QRCode.toCanvas(qrCanvas, normalizedUrl, {
        width: 440,
        margin: 2,
        errorCorrectionLevel: "M",
        color: {
          dark: "#14100E",
          light: "#F5EBDD",
        },
      });

      const qrBoxSize = 480;
      const qrBoxX = (canvas.width - qrBoxSize) / 2;
      const qrBoxY = 260;

      ctx.fillStyle = "#F5EBDD";
      ctx.fillRect(qrBoxX, qrBoxY, qrBoxSize, qrBoxSize);
      ctx.drawImage(qrCanvas, qrBoxX + 20, qrBoxY + 20, 440, 440);

      // Footer info
      ctx.fillStyle = "#F2A71B";
      ctx.font = "bold 24px sans-serif";
      ctx.fillText(
        `WhatsApp / Call: ${SITE_CONFIG.contact.phoneDisplay}`,
        canvas.width / 2,
        808
      );

      ctx.fillStyle = "#F5EBDD";
      ctx.font = "20px sans-serif";
      ctx.fillText(SITE_CONFIG.contact.shortAddress, canvas.width / 2, 850);
      ctx.fillText(SITE_CONFIG.contact.hoursDisplay, canvas.width / 2, 886);

      const link = document.createElement("a");
      link.download = "khabbi-sajji-qr.png";
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch {
      if (!qrDataUrl) return;
      const link = document.createElement("a");
      link.download = "khabbi-sajji-qr.png";
      link.href = qrDataUrl;
      link.click();
    }
  };

  return (
    <div
      id="qr-menu"
      className="mt-6 scroll-mt-20 rounded-[8px] border border-[#F5EBDD]/10 bg-[#1C1714] p-5 sm:p-7"
    >
      <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12">
        <div className="space-y-4 md:col-span-7">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] bg-[#B3141B] text-[#F5EBDD]">
              <QrCode className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="font-heading text-xl font-bold text-[#F5EBDD] sm:text-2xl">
                Scan QR to visit Khabbi Sajji
              </h3>
              <p className="text-xs text-[#F5EBDD]/70">
                Works for both online visitors and guests dining at the restaurant.
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="qr-website-url"
              className="flex items-center gap-1.5 text-xs font-medium text-[#F5EBDD]/80"
            >
              <Globe className="h-3.5 w-3.5 text-[#F2A71B]" aria-hidden="true" />
              <span>Public Website Link</span>
            </label>
            <input
              id="qr-website-url"
              type="url"
              value={qrUrl}
              onChange={(e) => setQrUrl(e.target.value)}
              placeholder="https://your-live-website-url"
              className="min-h-[44px] w-full rounded-[8px] border border-[#F5EBDD]/15 bg-[#14100E] px-3.5 text-sm text-[#F5EBDD] placeholder:text-[#F5EBDD]/40 focus:border-[#F2A71B] focus:outline-none"
            />
            {initial.isDevPreview && (
              <p className="text-xs leading-relaxed text-[#F2A71B]/90">
                Note: Private developer preview links return 403 on phones. Use{" "}
                <strong>Share App</strong> / <strong>Deploy</strong> so the public link
                above works, or paste your live domain here.
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleDownloadCard}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[8px] bg-[#B3141B] px-4 py-2.5 text-sm font-semibold text-[#F5EBDD] hover:bg-[#961016] transition-colors cursor-pointer"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Download QR Card</span>
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[8px] border border-[#F5EBDD]/20 bg-[#14100E] px-4 py-2.5 text-sm font-semibold text-[#F5EBDD] hover:border-[#F2A71B] hover:text-[#F2A71B] transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-[#F2A71B]" aria-hidden="true" />
                  <span>Link Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  <span>Copy Link</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center md:col-span-5">
          <div className="rounded-[10px] border-2 border-[#F2A71B] bg-[#F5EBDD] p-3.5 text-center shadow-lg">
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt="QR code to visit Khabbi Sajji website"
                className="h-44 w-44 sm:h-48 sm:w-48"
              />
            ) : (
              <div className="flex h-44 w-44 items-center justify-center text-xs font-semibold text-[#14100E] sm:h-48 sm:w-48">
                Generating QR...
              </div>
            )}
            <p className="mt-2 font-heading text-xs font-extrabold uppercase tracking-wider text-[#14100E]">
              Khabbi Sajji
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
