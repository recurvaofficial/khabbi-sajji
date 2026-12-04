import { useState, useRef } from "react";
import { Check, Minus, Plus, Search, X } from "lucide-react";
import { MENU, MENU_TABS } from "../config/menu.js";
import {
  CartItem,
  formatPKR,
  searchMenuItems,
} from "../utils/orderLogic";
import { SmartImage } from "./SmartImage";

interface MenuAndSpecialsProps {
  activeTab: string;
  onSelectTab: (tabId: string) => void;
  onAddToCart: (item: Omit<CartItem, "id">) => void;
}

interface MenuCardProps {
  id: string;
  name: string;
  desc?: string;
  priceText: string;
  image?: string;
  addedId: string | null;
  onAdd: () => void;
  children?: React.ReactNode;
}

function MenuCard({
  id,
  name,
  desc,
  priceText,
  image,
  addedId,
  onAdd,
  children,
}: MenuCardProps) {
  const isAdded = addedId === id;

  return (
    <article
      className={`flex flex-col overflow-hidden rounded-[8px] border border-[#F5EBDD]/10 bg-[#1C1714] transition-colors hover:border-[#F5EBDD]/20 ${
        !image ? "self-start" : ""
      }`}
    >
      <SmartImage
        src={image}
        alt={name}
        wrapperClassName="aspect-[4/3] w-full shrink-0"
      />
      <div
        className={`flex flex-col gap-3 p-4 ${
          image ? "flex-1 justify-between" : ""
        }`}
      >
        <div>
          <h4 className="font-heading text-lg font-bold leading-snug text-[#F5EBDD] sm:text-xl">
            {name}
          </h4>
          {desc && (
            <p className="mt-1 text-sm leading-snug text-[#F5EBDD]/75">
              {desc}
            </p>
          )}
          {children}
        </div>

        <div className="flex flex-col items-start gap-2.5">
          <p className="font-heading text-xl font-bold text-[#F2A71B] tabular-nums">
            {priceText}
          </p>
          <button
            type="button"
            onClick={onAdd}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[8px] bg-[#B3141B] px-5 py-2 text-sm font-semibold text-[#F5EBDD] transition-colors hover:bg-[#961016] cursor-pointer"
          >
            {isAdded ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>Added</span>
              </>
            ) : (
              <span>Add to Order</span>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}

interface CompactMenuRowProps {
  id: string;
  name: string;
  desc?: string;
  priceText: string;
  addedId: string | null;
  onAdd: () => void;
}

function CompactMenuRow({
  id,
  name,
  desc,
  priceText,
  addedId,
  onAdd,
}: CompactMenuRowProps) {
  const isAdded = addedId === id;

  return (
    <div className="flex items-center justify-between gap-3 rounded-[8px] border border-[#F5EBDD]/10 bg-[#1C1714] px-4 py-3">
      <div className="min-w-0 flex-1">
        <h4 className="font-heading text-base font-bold leading-snug text-[#F5EBDD]">
          {name}
        </h4>
        {desc && (
          <p className="mt-0.5 text-xs leading-snug text-[#F5EBDD]/75 sm:text-sm">
            {desc}
          </p>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <p className="font-heading text-base font-bold text-[#F2A71B] tabular-nums whitespace-nowrap">
          {priceText}
        </p>
        <button
          type="button"
          onClick={onAdd}
          aria-label={`Add ${name} to order`}
          className="inline-flex min-h-[44px] min-w-[68px] items-center justify-center gap-1 rounded-[8px] bg-[#B3141B] px-3.5 text-sm font-semibold text-[#F5EBDD] transition-colors hover:bg-[#961016] cursor-pointer"
        >
          {isAdded ? (
            <>
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>Added</span>
            </>
          ) : (
            <span>Add</span>
          )}
        </button>
      </div>
    </div>
  );
}

type SajjiSizeKey = "Quarter" | "Half" | "Full";
type HalfFullKey = "Half" | "Full";

export function MenuAndSpecials({
  activeTab,
  onSelectTab,
  onAddToCart,
}: MenuAndSpecialsProps) {
  const [tradSajjiSize, setTradSajjiSize] = useState<SajjiSizeKey>("Half");
  const [flavouredSizes, setFlavouredSizes] = useState<Record<string, SajjiSizeKey>>({
    "Peri Peri Sajji": "Half",
    "Chipotle Sajji": "Half",
  });
  const [halfFullSizes, setHalfFullSizes] = useState<Record<string, HalfFullKey>>({});
  const [fishWeights, setFishWeights] = useState<Record<string, number>>({
    "Kala Rahu": 1,
    "Boneless (Pangasius)": 1,
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [addedId, setAddedId] = useState<string | null>(null);

  const menuTopRef = useRef<HTMLDivElement | null>(null);

  const triggerAdded = (id: string, payload: Omit<CartItem, "id">) => {
    onAddToCart(payload);
    setAddedId(id);
    window.setTimeout(() => {
      setAddedId((prev) => (prev === id ? null : prev));
    }, 1000);
  };

  const getHalfFull = (name: string): HalfFullKey =>
    halfFullSizes[name] || "Half";

  const getWeight = (name: string): number => fishWeights[name] || 1;

  const adjustWeight = (name: string, delta: number) => {
    setFishWeights((prev) => {
      const current = prev[name] || 1;
      const next = Math.max(0.5, Number((current + delta).toFixed(1)));
      return { ...prev, [name]: next };
    });
  };

  const activeTraditionalSajji =
    MENU.sajji.traditionalUnified.sizes.find((s) => s.size === tradSajjiSize) ||
    MENU.sajji.traditionalUnified.sizes[1];

  const trimmedQuery = searchQuery.trim();
  const filteredResults = trimmedQuery ? searchMenuItems(trimmedQuery) : [];

  return (
    <>
      {/* THAALS / DEALS SECTION */}
      <section
        id="deals"
        className="scroll-mt-16 border-b border-[#F5EBDD]/10 bg-[#14100E] px-4 py-12 sm:px-6 sm:py-16"
      >
        <div className="mx-auto max-w-6xl">
          <h2 className="text-left font-heading text-3xl font-extrabold text-[#F5EBDD] sm:text-4xl">
            Thaals
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {MENU.thaals.map((thaal) => {
              const cardId = `thaal-${thaal.name}`;
              const thaalImg =
                "image" in thaal && typeof thaal.image === "string"
                  ? thaal.image
                  : undefined;
              return (
                <MenuCard
                  key={thaal.name}
                  id={cardId}
                  name={thaal.name}
                  desc={thaal.includes}
                  priceText={formatPKR(thaal.price)}
                  image={thaalImg}
                  addedId={addedId}
                  onAdd={() =>
                    triggerAdded(cardId, {
                      name: thaal.name,
                      variant: `Serves ${thaal.serves}`,
                      unitPrice: thaal.price,
                      qty: 1,
                      image: thaalImg,
                    })
                  }
                >
                  <p className="mt-2 text-xs font-medium text-[#F5EBDD]/70">
                    Serves {thaal.serves}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[#F2A71B]">
                    {thaal.bonus}
                  </p>
                </MenuCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* MENU SECTION */}
      <section
        id="menu"
        ref={menuTopRef}
        className="scroll-mt-16 border-b border-[#F5EBDD]/10 bg-[#14100E] px-4 py-12 sm:px-6 sm:py-16"
      >
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="text-left font-heading text-3xl font-extrabold text-[#F5EBDD] sm:text-4xl">
              Menu
            </h2>

            {/* Clean inline menu filter */}
            <div className="relative w-full sm:max-w-xs">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#F5EBDD]/50"
                aria-hidden="true"
              />
              <label htmlFor="menu-search" className="sr-only">
                Search dishes
              </label>
              <input
                id="menu-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search sajji, tikka, karahi..."
                className="min-h-[44px] w-full rounded-[8px] border border-[#F5EBDD]/15 bg-[#1C1714] pl-9 pr-9 text-sm text-[#F5EBDD] placeholder:text-[#F5EBDD]/45 focus:border-[#F2A71B] focus:outline-none"
              />
              {trimmedQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-[8px] text-[#F5EBDD]/70 hover:text-[#F5EBDD] cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {/* Sticky Category Tabs */}
          <div className="sticky top-16 z-30 -mx-4 mt-6 border-y border-[#F5EBDD]/10 bg-[#14100E] px-4 py-3 sm:mx-0 sm:px-0">
            <div
              role="tablist"
              aria-label="Menu categories"
              className="no-scrollbar flex items-center gap-2 overflow-x-auto"
            >
              {MENU_TABS.map((tab) => {
                const isActive = !trimmedQuery && activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      setSearchQuery("");
                      onSelectTab(tab.id);
                      if (menuTopRef.current) {
                        const rect = menuTopRef.current.getBoundingClientRect();
                        if (rect.top < 64) {
                          window.scrollTo({
                            top: Math.max(0, rect.top + window.scrollY - 64),
                            behavior: "smooth",
                          });
                        }
                      }
                    }}
                    className={`min-h-[44px] shrink-0 whitespace-nowrap rounded-[8px] px-4 text-sm font-semibold transition-colors cursor-pointer ${
                      isActive
                        ? "bg-[#B3141B] text-[#F5EBDD]"
                        : "border border-[#F5EBDD]/10 bg-[#1C1714] text-[#F5EBDD]/80 hover:border-[#F5EBDD]/30 hover:text-[#F5EBDD]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Filtered Search Results */}
          {trimmedQuery ? (
            <div className="mt-8">
              <p className="mb-4 text-sm text-[#F5EBDD]/75">
                {filteredResults.length} result{filteredResults.length === 1 ? "" : "s"} for "{trimmedQuery}"
              </p>
              {filteredResults.length === 0 ? (
                <div className="rounded-[8px] border border-[#F5EBDD]/10 bg-[#1C1714] p-6 text-left">
                  <p className="text-sm text-[#F5EBDD]/80">
                    No matching dishes found. Clear search to browse categories.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredResults.map((item) => (
                    <MenuCard
                      key={item.id}
                      id={`search-${item.id}`}
                      name={item.name}
                      desc={item.desc || item.category}
                      priceText={item.priceDisplay}
                      image={item.image}
                      addedId={addedId}
                      onAdd={() =>
                        triggerAdded(`search-${item.id}`, {
                          name: item.name,
                          variant: item.defaultVariant,
                          unitLabel: item.unitLabel,
                          unitPrice: item.basePrice,
                          qty: 1,
                          image: item.image,
                        })
                      }
                    />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="mt-8">
              {/* SPECIALS TAB */}
              {activeTab === "specials" && (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {MENU.specials.map((item) => {
                    const cardId = `special-${item.name}`;
                    const itemImg =
                      "image" in item && typeof item.image === "string"
                        ? item.image
                        : undefined;
                    return (
                      <MenuCard
                        key={item.name}
                        id={cardId}
                        name={item.name}
                        desc={item.desc}
                        priceText={formatPKR(item.price)}
                        image={itemImg}
                        addedId={addedId}
                        onAdd={() =>
                          triggerAdded(cardId, {
                            name: item.name,
                            unitPrice: item.price,
                            qty: 1,
                            image: itemImg,
                          })
                        }
                      />
                    );
                  })}
                </div>
              )}

              {/* SAJJI TAB (Size selectors for both Traditional and Flavoured) */}
              {activeTab === "sajji" && (
                <div>
                  <p className="mb-5 text-sm text-[#F5EBDD]/75">
                    {MENU.sajji.note}
                  </p>
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {/* Traditional Balochi Sajji with Quarter / Half / Full */}
                    {(() => {
                      const tradImg =
                        "image" in activeTraditionalSajji &&
                        typeof activeTraditionalSajji.image === "string"
                          ? activeTraditionalSajji.image
                          : undefined;
                      return (
                        <MenuCard
                          id={`sajji-trad-${activeTraditionalSajji.size}`}
                          name={MENU.sajji.traditionalUnified.name}
                          desc={`${activeTraditionalSajji.note}. ${MENU.sajji.traditionalUnified.desc}`}
                          priceText={formatPKR(activeTraditionalSajji.price)}
                          image={tradImg}
                          addedId={addedId}
                          onAdd={() =>
                            triggerAdded(
                              `sajji-trad-${activeTraditionalSajji.size}`,
                              {
                                name: activeTraditionalSajji.cartName,
                                variant: "Traditional",
                                unitPrice: activeTraditionalSajji.price,
                                qty: 1,
                                image: tradImg,
                              }
                            )
                          }
                        >
                      <div
                        role="group"
                        aria-label={`Select size for ${MENU.sajji.traditionalUnified.name}`}
                        className="mt-4 grid grid-cols-3 gap-2"
                      >
                        {MENU.sajji.traditionalUnified.sizes.map((opt) => {
                          const selected = tradSajjiSize === opt.size;
                          return (
                            <button
                              key={opt.size}
                              type="button"
                              onClick={() => setTradSajjiSize(opt.size as SajjiSizeKey)}
                              className={`min-h-[44px] rounded-[8px] border px-2 text-xs font-semibold transition-colors cursor-pointer ${
                                selected
                                  ? "border-[#F2A71B] bg-[#F2A71B] text-[#14100E]"
                                  : "border-[#F5EBDD]/15 bg-[#14100E] text-[#F5EBDD]/80 hover:border-[#F5EBDD]/35"
                              }`}
                            >
                              {opt.size}
                            </button>
                          );
                        })}
                      </div>
                    </MenuCard>
                      );
                    })()}

                    {/* Flavoured Sajji with Quarter / Half / Full */}
                    {MENU.sajji.flavoured.map((item) => {
                      const size = flavouredSizes[item.name] || "Half";
                      const currentPrice = item.prices[size];
                      const cardId = `sajji-flav-${item.name}-${size}`;
                      return (
                        <MenuCard
                          key={item.name}
                          id={cardId}
                          name={item.name}
                          desc={item.desc}
                          priceText={formatPKR(currentPrice)}
                          image={item.image}
                          addedId={addedId}
                          onAdd={() =>
                            triggerAdded(cardId, {
                              name: item.name,
                              variant: size,
                              unitPrice: currentPrice,
                              qty: 1,
                              image: item.image,
                            })
                          }
                        >
                          <div
                            role="group"
                            aria-label={`Select size for ${item.name}`}
                            className="mt-4 grid grid-cols-3 gap-2"
                          >
                            {(["Quarter", "Half", "Full"] as const).map((sz) => {
                              const selected = size === sz;
                              return (
                                <button
                                  key={sz}
                                  type="button"
                                  onClick={() =>
                                    setFlavouredSizes((prev) => ({
                                      ...prev,
                                      [item.name]: sz,
                                    }))
                                  }
                                  className={`min-h-[44px] rounded-[8px] border px-2 text-xs font-semibold transition-colors cursor-pointer ${
                                    selected
                                      ? "border-[#F2A71B] bg-[#F2A71B] text-[#14100E]"
                                      : "border-[#F5EBDD]/15 bg-[#14100E] text-[#F5EBDD]/80 hover:border-[#F5EBDD]/35"
                                  }`}
                                >
                                  {sz}
                                </button>
                              );
                            })}
                          </div>
                        </MenuCard>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* BBQ TAB */}
              {activeTab === "bbq" && (
                <div className="space-y-10">
                  <div>
                    <h3 className="text-left font-heading text-xl font-bold text-[#F5EBDD]">
                      Boti ({MENU.bbq.boti.servingSize})
                    </h3>
                    {(() => {
                      const withPhoto = MENU.bbq.boti.items.filter(
                        (item) => "image" in item && typeof item.image === "string"
                      );
                      const withoutPhoto = MENU.bbq.boti.items.filter(
                        (item) => !("image" in item && typeof item.image === "string")
                      );
                      return (
                        <>
                          {withPhoto.length > 0 && (
                            <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                              {withPhoto.map((item) => {
                                const cardId = `bbq-boti-${item.name}`;
                                const img =
                                  "image" in item && typeof item.image === "string"
                                    ? item.image
                                    : undefined;
                                return (
                                  <MenuCard
                                    key={item.name}
                                    id={cardId}
                                    name={item.name}
                                    desc={item.desc}
                                    priceText={formatPKR(item.price)}
                                    image={img}
                                    addedId={addedId}
                                    onAdd={() =>
                                      triggerAdded(cardId, {
                                        name: item.name,
                                        variant: MENU.bbq.boti.servingSize,
                                        unitPrice: item.price,
                                        qty: 1,
                                        image: img,
                                      })
                                    }
                                  />
                                );
                              })}
                            </div>
                          )}
                          {withoutPhoto.length > 0 && (
                            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                              {withoutPhoto.map((item) => {
                                const cardId = `bbq-boti-${item.name}`;
                                return (
                                  <MenuCard
                                    key={item.name}
                                    id={cardId}
                                    name={item.name}
                                    desc={item.desc}
                                    priceText={formatPKR(item.price)}
                                    addedId={addedId}
                                    onAdd={() =>
                                      triggerAdded(cardId, {
                                        name: item.name,
                                        variant: MENU.bbq.boti.servingSize,
                                        unitPrice: item.price,
                                        qty: 1,
                                      })
                                    }
                                  />
                                );
                              })}
                            </div>
                          )}
                        </>
                      );
                    })()}
                  </div>

                  <div>
                    <h3 className="text-left font-heading text-xl font-bold text-[#F5EBDD]">
                      Pieces
                    </h3>
                    <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                      {MENU.bbq.pieces.map((item) => {
                        const cardId = `bbq-piece-${item.name}`;
                        const img =
                          "image" in item && typeof item.image === "string"
                            ? item.image
                            : undefined;
                        return (
                          <MenuCard
                            key={item.name}
                            id={cardId}
                            name={item.name}
                            desc={item.desc}
                            priceText={formatPKR(item.price)}
                            image={img}
                            addedId={addedId}
                            onAdd={() =>
                              triggerAdded(cardId, {
                                name: item.name,
                                unitPrice: item.price,
                                qty: 1,
                                image: img,
                              })
                            }
                          />
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-left font-heading text-xl font-bold text-[#F5EBDD]">
                      Kebabs ({MENU.bbq.kebab.servingSize})
                    </h3>
                    {(() => {
                      const withPhoto = MENU.bbq.kebab.items.filter(
                        (item) => "image" in item && typeof item.image === "string"
                      );
                      const withoutPhoto = MENU.bbq.kebab.items.filter(
                        (item) => !("image" in item && typeof item.image === "string")
                      );
                      return (
                        <>
                          {withPhoto.length > 0 && (
                            <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                              {withPhoto.map((item) => {
                                const cardId = `bbq-kebab-${item.name}`;
                                const img =
                                  "image" in item && typeof item.image === "string"
                                    ? item.image
                                    : undefined;
                                return (
                                  <MenuCard
                                    key={item.name}
                                    id={cardId}
                                    name={item.name}
                                    desc={item.desc}
                                    priceText={formatPKR(item.price)}
                                    image={img}
                                    addedId={addedId}
                                    onAdd={() =>
                                      triggerAdded(cardId, {
                                        name: item.name,
                                        variant: MENU.bbq.kebab.servingSize,
                                        unitPrice: item.price,
                                        qty: 1,
                                        image: img,
                                      })
                                    }
                                  />
                                );
                              })}
                            </div>
                          )}
                          {withoutPhoto.length > 0 && (
                            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                              {withoutPhoto.map((item) => {
                                const cardId = `bbq-kebab-${item.name}`;
                                return (
                                  <MenuCard
                                    key={item.name}
                                    id={cardId}
                                    name={item.name}
                                    desc={item.desc}
                                    priceText={formatPKR(item.price)}
                                    addedId={addedId}
                                    onAdd={() =>
                                      triggerAdded(cardId, {
                                        name: item.name,
                                        variant: MENU.bbq.kebab.servingSize,
                                        unitPrice: item.price,
                                        qty: 1,
                                      })
                                    }
                                  />
                                );
                              })}
                            </div>
                          )}
                        </>
                      );
                    })()}
                  </div>
                </div>
              )}

              {/* KARAHI & HANDI TAB */}
              {activeTab === "karahiHandi" && (
                <div className="space-y-10">
                  <div>
                    <h3 className="text-left font-heading text-xl font-bold text-[#F5EBDD]">
                      Chicken
                    </h3>
                    {(() => {
                      const withPhoto = MENU.karahiHandi.chicken.filter(
                        (item) => "image" in item && typeof item.image === "string"
                      );
                      const withoutPhoto = MENU.karahiHandi.chicken.filter(
                        (item) => !("image" in item && typeof item.image === "string")
                      );

                      const renderChickenCard = (
                        item: (typeof MENU.karahiHandi.chicken)[number]
                      ) => {
                        const img =
                          "image" in item && typeof item.image === "string"
                            ? item.image
                            : undefined;
                        if ("prices" in item && item.prices) {
                          const size = getHalfFull(item.name);
                          const unitPrice = item.prices[size];
                          const cardId = `kh-chk-${item.name}-${size}`;
                          return (
                            <MenuCard
                              key={item.name}
                              id={cardId}
                              name={item.name}
                              desc={item.desc}
                              priceText={formatPKR(unitPrice)}
                              image={img}
                              addedId={addedId}
                              onAdd={() =>
                                triggerAdded(cardId, {
                                  name: item.name,
                                  variant: size,
                                  unitPrice,
                                  qty: 1,
                                  image: img,
                                })
                              }
                            >
                              <div className="mt-4 grid grid-cols-2 gap-2">
                                {(["Half", "Full"] as const).map((sz) => (
                                  <button
                                    key={sz}
                                    type="button"
                                    onClick={() =>
                                      setHalfFullSizes((prev) => ({
                                        ...prev,
                                        [item.name]: sz,
                                      }))
                                    }
                                    className={`min-h-[44px] rounded-[8px] border px-3 text-xs font-semibold transition-colors cursor-pointer ${
                                      size === sz
                                        ? "border-[#F2A71B] bg-[#F2A71B] text-[#14100E]"
                                        : "border-[#F5EBDD]/15 bg-[#14100E] text-[#F5EBDD]/80 hover:border-[#F5EBDD]/35"
                                    }`}
                                  >
                                    {sz}
                                  </button>
                                ))}
                              </div>
                            </MenuCard>
                          );
                        }

                        const singlePrice = item.price ?? 0;
                        const cardId = `kh-chk-${item.name}`;
                        return (
                          <MenuCard
                            key={item.name}
                            id={cardId}
                            name={item.name}
                            desc={item.desc}
                            priceText={formatPKR(singlePrice)}
                            image={img}
                            addedId={addedId}
                            onAdd={() =>
                              triggerAdded(cardId, {
                                name: item.name,
                                unitPrice: singlePrice,
                                qty: 1,
                                image: img,
                              })
                            }
                          />
                        );
                      };

                      return (
                        <>
                          {withPhoto.length > 0 && (
                            <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                              {withPhoto.map(renderChickenCard)}
                            </div>
                          )}
                          {withoutPhoto.length > 0 && (
                            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                              {withoutPhoto.map(renderChickenCard)}
                            </div>
                          )}
                        </>
                      );
                    })()}
                  </div>

                  <div>
                    <h3 className="text-left font-heading text-xl font-bold text-[#F5EBDD]">
                      Mutton
                    </h3>
                    <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                      {MENU.karahiHandi.mutton.map((item) => {
                        const size = getHalfFull(item.name);
                        const unitPrice = item.prices[size];
                        const cardId = `kh-mut-${item.name}-${size}`;
                        const img =
                          "image" in item && typeof item.image === "string"
                            ? item.image
                            : undefined;
                        return (
                          <MenuCard
                            key={item.name}
                            id={cardId}
                            name={item.name}
                            desc={item.desc}
                            priceText={formatPKR(unitPrice)}
                            image={img}
                            addedId={addedId}
                            onAdd={() =>
                              triggerAdded(cardId, {
                                name: item.name,
                                variant: size,
                                unitPrice,
                                qty: 1,
                                image: img,
                              })
                            }
                          >
                            <div className="mt-4 grid grid-cols-2 gap-2">
                              {(["Half", "Full"] as const).map((sz) => (
                                <button
                                  key={sz}
                                  type="button"
                                  onClick={() =>
                                    setHalfFullSizes((prev) => ({
                                      ...prev,
                                      [item.name]: sz,
                                    }))
                                  }
                                  className={`min-h-[44px] rounded-[8px] border px-3 text-xs font-semibold transition-colors cursor-pointer ${
                                    size === sz
                                      ? "border-[#F2A71B] bg-[#F2A71B] text-[#14100E]"
                                      : "border-[#F5EBDD]/15 bg-[#14100E] text-[#F5EBDD]/80 hover:border-[#F5EBDD]/35"
                                  }`}
                                >
                                  {sz}
                                </button>
                              ))}
                            </div>
                          </MenuCard>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* FISH TAB */}
              {activeTab === "fish" && (
                <div className="space-y-10">
                  <div>
                    <h3 className="text-left font-heading text-xl font-bold text-[#F5EBDD]">
                      Fish Sajji
                    </h3>
                    <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                      {MENU.fish.sajji.map((item) => {
                        const size = getHalfFull(item.name);
                        const unitPrice = item.prices[size];
                        const cardId = `fish-sajji-${item.name}-${size}`;
                        const img =
                          "image" in item && typeof item.image === "string"
                            ? item.image
                            : undefined;
                        return (
                          <MenuCard
                            key={item.name}
                            id={cardId}
                            name={item.name}
                            desc={item.desc}
                            priceText={formatPKR(unitPrice)}
                            image={img}
                            addedId={addedId}
                            onAdd={() =>
                              triggerAdded(cardId, {
                                name: item.name,
                                variant: size,
                                unitPrice,
                                qty: 1,
                                image: img,
                              })
                            }
                          >
                            <div className="mt-4 grid grid-cols-2 gap-2">
                              {(["Half", "Full"] as const).map((sz) => (
                                <button
                                  key={sz}
                                  type="button"
                                  onClick={() =>
                                    setHalfFullSizes((prev) => ({
                                      ...prev,
                                      [item.name]: sz,
                                    }))
                                  }
                                  className={`min-h-[44px] rounded-[8px] border px-3 text-xs font-semibold transition-colors cursor-pointer ${
                                    size === sz
                                      ? "border-[#F2A71B] bg-[#F2A71B] text-[#14100E]"
                                      : "border-[#F5EBDD]/15 bg-[#14100E] text-[#F5EBDD]/80 hover:border-[#F5EBDD]/35"
                                  }`}
                                >
                                  {sz}
                                </button>
                              ))}
                            </div>
                          </MenuCard>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-left font-heading text-xl font-bold text-[#F5EBDD]">
                      Grill Fish
                    </h3>
                    <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                      {MENU.fish.grillFish.map((item) => {
                        const kg = getWeight(item.name);
                        const total = Math.round(item.pricePerKg * kg);
                        const cardId = `fish-grill-${item.name}`;
                        const img =
                          "image" in item && typeof item.image === "string"
                            ? item.image
                            : undefined;
                        return (
                          <MenuCard
                            key={item.name}
                            id={cardId}
                            name={item.name}
                            desc={item.desc}
                            priceText={`${formatPKR(total)} (${kg} kg)`}
                            image={img}
                            addedId={addedId}
                            onAdd={() =>
                              triggerAdded(cardId, {
                                name: item.name,
                                variant: "Grill Fish",
                                unitLabel: "kg",
                                unitPrice: item.pricePerKg,
                                qty: kg,
                                image: img,
                              })
                            }
                          >
                            <div className="mt-4 flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => adjustWeight(item.name, -0.5)}
                                aria-label={`Decrease ${item.name} weight`}
                                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[8px] border border-[#F5EBDD]/15 bg-[#14100E] text-[#F5EBDD] hover:border-[#F5EBDD]/40 cursor-pointer"
                              >
                                <Minus className="h-4 w-4" aria-hidden="true" />
                              </button>
                              <span className="min-w-[4.5rem] text-center text-sm font-semibold text-[#F5EBDD] tabular-nums">
                                {kg} kg
                              </span>
                              <button
                                type="button"
                                onClick={() => adjustWeight(item.name, 0.5)}
                                aria-label={`Increase ${item.name} weight`}
                                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[8px] border border-[#F5EBDD]/15 bg-[#14100E] text-[#F5EBDD] hover:border-[#F5EBDD]/40 cursor-pointer"
                              >
                                <Plus className="h-4 w-4" aria-hidden="true" />
                              </button>
                            </div>
                          </MenuCard>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* SIDES & SAUCES TAB */}
              {activeTab === "sides" && (
                <div className="space-y-8">
                  {[
                    { title: "Tandoor", items: MENU.sides.tandoor },
                    { title: "Sauces", items: MENU.sides.sauces },
                    { title: "Extras", items: MENU.sides.extras },
                  ].map((group) => (
                    <div key={group.title}>
                      <h3 className="text-left font-heading text-xl font-bold text-[#F5EBDD]">
                        {group.title}
                      </h3>
                      <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                        {group.items.map((item) => {
                          const rowId = `side-${item.name}`;
                          return (
                            <CompactMenuRow
                              key={item.name}
                              id={rowId}
                              name={item.name}
                              desc={item.desc}
                              priceText={formatPKR(item.price)}
                              addedId={addedId}
                              onAdd={() =>
                                triggerAdded(rowId, {
                                  name: item.name,
                                  unitPrice: item.price,
                                  qty: 1,
                                })
                              }
                            />
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* DRINKS TAB */}
              {activeTab === "drinks" && (
                <div className="space-y-8">
                  {[
                    { title: "Soft Drinks", items: MENU.drinks.soft },
                    { title: "Specials", items: MENU.drinks.special },
                  ].map((group) => (
                    <div key={group.title}>
                      <h3 className="text-left font-heading text-xl font-bold text-[#F5EBDD]">
                        {group.title}
                      </h3>
                      <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                        {group.items.map((item) => {
                          const rowId = `drink-${item.name}`;
                          return (
                            <CompactMenuRow
                              key={item.name}
                              id={rowId}
                              name={item.name}
                              desc={item.desc}
                              priceText={formatPKR(item.price)}
                              addedId={addedId}
                              onAdd={() =>
                                triggerAdded(rowId, {
                                  name: item.name,
                                  unitPrice: item.price,
                                  qty: 1,
                                })
                              }
                            />
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <p className="mt-6 text-left text-xs text-[#F5EBDD]/60">
            Images are illustrative.
          </p>
        </div>
      </section>
    </>
  );
}
