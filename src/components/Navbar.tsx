import { useState } from "react";
import { Menu, ShoppingBag, X } from "lucide-react";
import { SITE_CONFIG } from "../config/config.js";

interface NavbarProps {
  activeSection: string;
  cartCount: number;
  onNavigate: (sectionId: string) => void;
  onOpenCart: () => void;
}

export function Navbar({
  activeSection,
  cartCount,
  onNavigate,
  onOpenCart,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (id: string) => {
    setMobileMenuOpen(false);
    onNavigate(id);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[#F5EBDD]/10 bg-[#14100E]">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            handleNav("hero");
          }}
          className="inline-flex min-h-[44px] items-center shrink-0"
        >
          <img
            src="/images/khabbi-sajji-logo.png"
            alt={SITE_CONFIG.brand.name}
            referrerPolicy="no-referrer"
            className="h-6 w-auto object-contain md:h-8"
          />
        </a>

        {/* Desktop links */}
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-1">
          {SITE_CONFIG.navLinks.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNav(link.id);
                }}
                className={`inline-flex min-h-[44px] items-center rounded-[8px] px-3.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? "text-[#F2A71B] font-semibold"
                    : "text-[#F5EBDD]/80 hover:text-[#F5EBDD]"
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Right actions: Cart + Reserve */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={
              cartCount > 0 ? `Open order cart (${cartCount} items)` : "Open order cart"
            }
            className="relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-[8px] border border-[#F5EBDD]/15 bg-[#1C1714] px-3 text-sm font-medium text-[#F5EBDD] hover:border-[#F5EBDD]/40 transition-colors cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4 text-[#F2A71B]" aria-hidden="true" />
            <span className="hidden sm:inline">Cart</span>
            {cartCount > 0 && (
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-[8px] bg-[#F2A71B] px-1.5 text-xs font-bold text-[#14100E] tabular-nums">
                {cartCount}
              </span>
            )}
          </button>

          <a
            href="#reservation"
            onClick={(e) => {
              e.preventDefault();
              handleNav("reservation");
            }}
            className="hidden sm:inline-flex min-h-[44px] items-center justify-center rounded-[8px] bg-[#B3141B] px-4 text-sm font-semibold text-[#F5EBDD] hover:bg-[#961016] transition-colors whitespace-nowrap"
          >
            Reserve
          </a>

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            className="inline-flex md:hidden min-h-[44px] min-w-[44px] items-center justify-center rounded-[8px] border border-[#F5EBDD]/15 bg-[#1C1714] text-[#F5EBDD] cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile solid drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="absolute left-0 right-0 top-full z-50 border-b border-[#F5EBDD]/15 bg-[#14100E] px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {SITE_CONFIG.navLinks.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.id}
                  href={`#${link.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav(link.id);
                  }}
                  className={`flex min-h-[44px] items-center rounded-[8px] px-3 text-base font-medium transition-colors ${
                    isActive
                      ? "bg-[#1C1714] text-[#F2A71B] font-semibold"
                      : "text-[#F5EBDD] hover:bg-[#1C1714]"
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
            <a
              href="#reservation"
              onClick={(e) => {
                e.preventDefault();
                handleNav("reservation");
              }}
              className="mt-2 flex min-h-[44px] items-center justify-center rounded-[8px] bg-[#B3141B] px-4 text-base font-semibold text-[#F5EBDD]"
            >
              Reserve
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
