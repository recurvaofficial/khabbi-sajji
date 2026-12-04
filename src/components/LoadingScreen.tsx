import { useEffect, useState } from "react";
import { SITE_CONFIG } from "../config/config.js";

const SESSION_KEY = "khabbi_sajji_loaded";

function shouldShowLoader(): boolean {
  try {
    return window.sessionStorage.getItem(SESSION_KEY) !== "1";
  } catch {
    return true;
  }
}

function prefersReducedMotion(): boolean {
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

export function LoadingScreen() {
  const [visible, setVisible] = useState<boolean>(shouldShowLoader);
  const [fadingOut, setFadingOut] = useState(false);
  const [progress, setProgress] = useState<number>(() =>
    prefersReducedMotion() ? 100 : 12
  );
  const reducedMotion = prefersReducedMotion();

  useEffect(() => {
    // Remove synchronous pre-hydration cover now that React loader is active
    const preLoader = document.getElementById("pre-loader");
    if (preLoader) {
      preLoader.remove();
    }

    if (!visible) return;

    let cancelled = false;
    let fadeStarted = false;

    const preloadImage = (src: string) =>
      new Promise<void>((resolve) => {
        const img = new Image();
        img.referrerPolicy = "no-referrer";
        img.onload = () => resolve();
        img.onerror = () => resolve();
        img.src = src;
        if (img.complete) resolve();
      });

    const fontsReady =
      typeof document !== "undefined" && document.fonts?.ready
        ? document.fonts.ready.catch(() => undefined)
        : Promise.resolve();

    const finishLoading = () => {
      if (cancelled || fadeStarted) return;
      fadeStarted = true;
      setProgress(100);
      try {
        window.sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        // Ignore sessionStorage restrictions
      }

      if (reducedMotion) {
        setVisible(false);
        return;
      }

      window.setTimeout(() => {
        if (cancelled) return;
        setFadingOut(true);
        window.setTimeout(() => {
          if (!cancelled) setVisible(false);
        }, 300);
      }, 150);
    };

    if (!reducedMotion) {
      const raf = window.requestAnimationFrame(() => {
        if (!cancelled) setProgress(75);
      });
      void raf;
    }

    // Hard cap of 2.5 seconds even if fonts or images fail/stall
    const maxTimer = window.setTimeout(finishLoading, 2500);

    Promise.all([
      preloadImage("/images/khabbi-sajji-logo.png"),
      preloadImage(SITE_CONFIG.brand.heroImage),
      fontsReady,
    ]).then(() => {
      window.clearTimeout(maxTimer);
      finishLoading();
    });

    return () => {
      cancelled = true;
      window.clearTimeout(maxTimer);
    };
  }, [visible, reducedMotion]);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-label="Loading Khabbi Sajji"
      className={`fixed inset-0 z-[200] flex flex-col items-center justify-center bg-[#14100E] px-6 ${
        reducedMotion ? "" : "transition-opacity duration-300"
      } ${fadingOut ? "opacity-0 pointer-events-none" : "opacity-100"}`}
    >
      <img
        src="/images/khabbi-sajji-logo.png"
        alt={SITE_CONFIG.brand.name}
        referrerPolicy="no-referrer"
        className="w-[260px] max-w-[80vw] h-auto object-contain"
      />

      <div className="mt-6 h-[2px] w-[160px] overflow-hidden bg-[#F5EBDD]/15">
        <div
          style={{ width: `${progress}%` }}
          className={`h-full bg-[#F2A71B] ${
            reducedMotion ? "" : "transition-[width] duration-300 ease-out"
          }`}
        />
      </div>
    </div>
  );
}
