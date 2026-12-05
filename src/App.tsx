import { useEffect, useState } from "react";
import { MotionConfig } from "motion/react";
import { DEFAULT_MENU_TAB } from "./config/menu.js";
import {
  CartItem,
  addItemToCart,
  getCartTotalCount,
  removeCartItem,
  updateCartItemQty,
} from "./utils/orderLogic";
import { Navbar } from "./components/Navbar";
import { HeroSection } from "./components/HeroSection";
import { MenuAndSpecials } from "./components/MenuAndSpecials";
import { AboutSection } from "./components/AboutSection";
import { GallerySection } from "./components/GallerySection";
import { ReservationSection } from "./components/ReservationSection";
import { LocationSection } from "./components/LocationSection";
import { FaqSection } from "./components/FaqSection";
import { Footer } from "./components/Footer";
import { CartDrawer } from "./components/CartDrawer";
import { FloatingControls } from "./components/FloatingControls";
import { LoadingScreen } from "./components/LoadingScreen";
import { ChatBot } from "./components/ChatBot";

const CART_STORAGE_KEY = "khabbi_sajji_cart_v1";

function loadInitialCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<string>(DEFAULT_MENU_TAB);
  const [activeSection, setActiveSection] = useState<string>("hero");
  const [cart, setCart] = useState<CartItem[]>(loadInitialCart);
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    const sectionIds = [
      "hero",
      "deals",
      "menu",
      "how-we-cook",
      "gallery",
      "reservation",
      "contact",
      "faq",
    ];
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0 || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              a.boundingClientRect.top - b.boundingClientRect.top
          );
        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: "-20% 0px -65% 0px", threshold: 0 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const hashId = window.location.hash.replace("#", "");
      const targetId = hashId || (params.get("mode") === "dinein" ? "menu" : "");
      if (!targetId) return;
      const timer = window.setTimeout(() => {
        const target = document.getElementById(targetId);
        if (!target) return;
        const top = target.getBoundingClientRect().top + window.scrollY - 64;
        window.scrollTo({ top: Math.max(0, top), behavior: "auto" });
      }, 100);
      return () => window.clearTimeout(timer);
    } catch {
      // Ignore URL parsing errors
    }
  }, []);

  const scrollToSection = (sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (!target) return;
    setActiveSection(sectionId);
    const headerOffset = 64;
    const top =
      target.getBoundingClientRect().top + window.scrollY - headerOffset;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    window.scrollTo({
      top: Math.max(0, top),
      behavior: prefersReduced ? "auto" : "smooth",
    });
  };

  const handleAddToCart = (incoming: Omit<CartItem, "id">) => {
    setCart((prev) => addItemToCart(prev, incoming));
  };

  const handleUpdateQty = (id: string, delta: number) => {
    setCart((prev) => updateCartItemQty(prev, id, delta));
  };

  const handleRemoveItem = (id: string) => {
    setCart((prev) => removeCartItem(prev, id));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const cartCount = getCartTotalCount(cart);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#14100E] text-[#F5EBDD] antialiased">
        <LoadingScreen />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[120] focus:rounded-[8px] focus:bg-[#F2A71B] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-[#14100E]"
        >
          Skip to content
        </a>

        <Navbar
          activeSection={activeSection}
          cartCount={cartCount}
          onNavigate={scrollToSection}
          onOpenCart={() => setCartOpen(true)}
        />

        <main id="main-content">
          <HeroSection onSeeMenu={() => scrollToSection("menu")} />

          <MenuAndSpecials
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            onAddToCart={handleAddToCart}
          />

          <AboutSection />

          <GallerySection />

          <ReservationSection />

          <LocationSection />

          <FaqSection />
        </main>

        <Footer onNavigate={scrollToSection} />

        <CartDrawer
          open={cartOpen}
          items={cart}
          onClose={() => setCartOpen(false)}
          onUpdateQty={handleUpdateQty}
          onRemoveItem={handleRemoveItem}
          onClearCart={handleClearCart}
        />

        <FloatingControls />
        <ChatBot />
      </div>
    </MotionConfig>
  );
}
