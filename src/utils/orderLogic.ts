import { MENU } from "../config/menu.js";
import { SITE_CONFIG } from "../config/config.js";

export type OrderType = "Dine-in" | "Takeaway" | "Delivery";

export interface CartItem {
  id: string;
  name: string;
  variant?: string;
  unitLabel?: string;
  unitPrice: number;
  qty: number;
  image?: string;
}

export interface OrderCustomer {
  orderType: OrderType;
  name: string;
  phone: string;
  address: string;
  note?: string;
}

export interface ReservationInput {
  name: string;
  phone: string;
  date: string;
  time: string;
  guests: string;
  notes?: string;
}

export interface SearchableMenuItem {
  id: string;
  name: string;
  category: string;
  tabId: string;
  priceDisplay: string;
  basePrice: number;
  defaultVariant?: string;
  unitLabel?: string;
  desc?: string;
  image?: string;
}

export function formatPKR(amount: number): string {
  const rounded = Math.round(amount);
  return `Rs ${rounded.toLocaleString("en-PK")}`;
}

export function makeCartItemId(name: string, variant?: string): string {
  return `${name}__${variant || "standard"}`
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, "-");
}

export function sanitizeSingleLineText(raw: unknown, maxLength: number): string {
  if (typeof raw !== "string") return "";
  return raw
    .replace(/[\r\n\t\u0000-\u001F\u007F]+/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim()
    .slice(0, maxLength);
}

export function sanitizePublicHttpUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 300) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.username || parsed.password) {
      return null;
    }
    const isHttps = parsed.protocol === "https:";
    const isLocalHttp =
      parsed.protocol === "http:" &&
      (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1");
    if (!isHttps && !isLocalHttp) {
      return null;
    }
    return parsed.toString().replace(/\/$/, "");
  } catch {
    return null;
  }
}

export function sanitizeCartItems(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) return [];
  const valid: CartItem[] = [];

  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const item = entry as Record<string, unknown>;
    const name = sanitizeSingleLineText(item.name, 100);
    const unitPrice = Number(item.unitPrice);
    const qty = Number(item.qty);

    if (!name || !Number.isFinite(unitPrice) || unitPrice <= 0 || unitPrice > 100000) {
      continue;
    }
    if (!Number.isFinite(qty) || qty <= 0 || qty > 100) {
      continue;
    }

    const variant = sanitizeSingleLineText(item.variant, 60) || undefined;
    const unitLabel = item.unitLabel === "kg" ? "kg" : undefined;
    const rawImage = typeof item.image === "string" ? item.image.trim() : "";
    const image =
      rawImage.startsWith("/images/") && !rawImage.includes("..")
        ? rawImage
        : undefined;

    valid.push({
      id: makeCartItemId(name, variant),
      name,
      variant,
      unitLabel,
      unitPrice: Math.round(unitPrice),
      qty: Number(qty.toFixed(2)),
      image,
    });
  }

  return valid;
}

export function addItemToCart(
  cart: CartItem[],
  incoming: Omit<CartItem, "id">
): CartItem[] {
  const id = makeCartItemId(incoming.name, incoming.variant);
  const existing = cart.find((item) => item.id === id);
  if (existing) {
    return cart.map((item) =>
      item.id === id
        ? { ...item, qty: Math.min(100, Number((item.qty + incoming.qty).toFixed(2))) }
        : item
    );
  }
  return [...cart, { ...incoming, id }];
}

export function updateCartItemQty(
  cart: CartItem[],
  id: string,
  delta: number
): CartItem[] {
  return cart
    .map((item) => {
      if (item.id !== id) return item;
      const step = item.unitLabel === "kg" ? delta * 0.5 : delta;
      const nextQty = Math.min(100, Number((item.qty + step).toFixed(2)));
      return { ...item, qty: nextQty };
    })
    .filter((item) => item.qty > 0);
}

export function removeCartItem(cart: CartItem[], id: string): CartItem[] {
  return cart.filter((item) => item.id !== id);
}

export function calculateCartSubtotal(cart: CartItem[]): number {
  return Math.round(
    cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0)
  );
}

export function getCartTotalCount(cart: CartItem[]): number {
  return cart.reduce((sum, item) => {
    return sum + (item.unitLabel === "kg" ? 1 : item.qty);
  }, 0);
}

export function buildWhatsAppOrderMessage(
  items: CartItem[],
  customer: OrderCustomer
): string {
  const lines = items.map((item) => {
    const qtyText =
      item.unitLabel === "kg" ? `${item.qty}kg` : `${item.qty}x`;
    const safeName = sanitizeSingleLineText(item.name, 100);
    const safeVariant = sanitizeSingleLineText(item.variant, 60);
    const variantText = safeVariant ? ` (${safeVariant})` : "";
    const lineTotal = formatPKR(item.unitPrice * item.qty);
    return `• ${qtyText} ${safeName}${variantText} – ${lineTotal}`;
  });

  const total = formatPKR(calculateCartSubtotal(items));
  const customerName = sanitizeSingleLineText(customer.name, 80) || "Guest";
  const customerPhone = sanitizeSingleLineText(customer.phone, 20) || "Not provided";
  const note = sanitizeSingleLineText(customer.note, 140);

  if (customer.orderType === "Dine-in") {
    const msg = [
      "Hello Khabbi Sajji! I'd like to place a Dine-in order:",
      ...lines,
      `Total: ${total}`,
      "Order type: Dine-in (Bahria Orchard branch)",
      `Name: ${customerName}`,
      `Phone: ${customerPhone}`,
    ];
    if (note) {
      msg.push(`Note: ${note}`);
    }
    return msg.join("\n");
  }

  if (customer.orderType === "Takeaway") {
    const msg = [
      "Hello Khabbi Sajji! I'd like to place a Takeaway order:",
      ...lines,
      `Total: ${total}`,
      "Order type: Takeaway (Pickup at Bahria Orchard branch)",
      `Name: ${customerName}`,
      `Phone: ${customerPhone}`,
    ];
    if (note) {
      msg.push(`Pickup note: ${note}`);
    }
    return msg.join("\n");
  }

  const customerAddress =
    sanitizeSingleLineText(customer.address, 200) || "Not provided";
  return [
    "Hello Khabbi Sajji! I'd like to place a Delivery order:",
    ...lines,
    `Total: ${total}`,
    "Order type: Delivery",
    `Name: ${customerName}`,
    `Phone: ${customerPhone}`,
    `Address: ${customerAddress}`,
  ].join("\n");
}

export function buildWhatsAppOrderUrl(
  items: CartItem[],
  customer: OrderCustomer
): string {
  const message = buildWhatsAppOrderMessage(items, customer);
  return `https://wa.me/${SITE_CONFIG.contact.whatsappNumber}?text=${encodeURIComponent(
    message
  )}`;
}

export function validatePakistaniPhone(raw: string): boolean {
  const cleaned = raw.replace(/[\s\-()]/g, "");
  // Matches 03XXXXXXXXX (11 digits), +923XXXXXXXXX (13 chars), or 923XXXXXXXXX (12 digits)
  return /^(?:\+92|92|0)3\d{9}$/.test(cleaned);
}

export function isDateNotInPast(
  dateStr: string,
  todayOverride?: string
): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const now = new Date();
  const localToday = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(now.getDate()).padStart(2, "0")}`;
  const today = todayOverride || localToday;
  return dateStr >= today;
}

export function isTimeWithinOperatingHours(timeStr: string): boolean {
  const match = /^(\d{2}):(\d{2})$/.exec(timeStr);
  if (!match) return false;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return false;
  const totalMinutes = hours * 60 + minutes;
  // Open 14:00 (2:00 PM) through 02:00 (2:00 AM next day)
  const afterOpen = totalMinutes >= 14 * 60;
  const beforeLateClose = totalMinutes <= 2 * 60;
  return afterOpen || beforeLateClose;
}

export function validateReservation(
  input: ReservationInput,
  todayOverride?: string
): { valid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};

  if (!input.name.trim() || input.name.trim().length < 2) {
    errors.name = "Please enter your name.";
  }

  if (!validatePakistaniPhone(input.phone)) {
    errors.phone = "Enter a valid Pakistani mobile (e.g. 03XX-XXXXXXX).";
  }

  if (!isDateNotInPast(input.date, todayOverride)) {
    errors.date = "Please choose today or a future date.";
  }

  if (!isTimeWithinOperatingHours(input.time)) {
    errors.time = "We are open daily from 2:00 PM to 2:00 AM.";
  }

  const guestCount = Number(input.guests);
  if (!Number.isFinite(guestCount) || guestCount < 1 || guestCount > 40) {
    errors.guests = "Guests must be between 1 and 40.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function buildReservationWhatsAppUrl(input: ReservationInput): string {
  const safeName = sanitizeSingleLineText(input.name, 80);
  const safePhone = sanitizeSingleLineText(input.phone, 20);
  const safeDate = sanitizeSingleLineText(input.date, 20);
  const safeTime = sanitizeSingleLineText(input.time, 20);
  const safeGuests = sanitizeSingleLineText(input.guests, 10);
  const safeNotes = sanitizeSingleLineText(input.notes, 160);

  const lines = [
    "Hello Khabbi Sajji! I'd like to reserve a table:",
    `Name: ${safeName}`,
    `Phone: ${safePhone}`,
    `Date: ${safeDate}`,
    `Time: ${safeTime}`,
    `Guests: ${safeGuests}`,
  ];
  if (safeNotes) {
    lines.push(`Special Request: ${safeNotes}`);
  }
  return `https://wa.me/${SITE_CONFIG.contact.whatsappNumber}?text=${encodeURIComponent(
    lines.join("\n")
  )}`;
}

export function getAllSearchableMenuItems(): SearchableMenuItem[] {
  const items: SearchableMenuItem[] = [];

  MENU.specials.forEach((item) => {
    items.push({
      id: `special-${item.name}`,
      name: item.name,
      category: "Our Specials",
      tabId: "specials",
      priceDisplay: formatPKR(item.price),
      basePrice: item.price,
      desc: item.desc,
      image: "image" in item && typeof item.image === "string" ? item.image : undefined,
    });
  });

  MENU.sajji.traditional.forEach((item) => {
    items.push({
      id: `sajji-trad-${item.name}`,
      name: item.name,
      category: "Traditional Sajji",
      tabId: "sajji",
      priceDisplay: formatPKR(item.price),
      basePrice: item.price,
      defaultVariant: "Traditional",
      desc: item.note,
      image: "image" in item && typeof item.image === "string" ? item.image : undefined,
    });
  });

  MENU.sajji.flavoured.forEach((item) => {
    items.push({
      id: `sajji-flav-${item.name}`,
      name: item.name,
      category: "Flavoured Sajji",
      tabId: "sajji",
      priceDisplay: `${formatPKR(item.prices.Quarter)} – ${formatPKR(item.prices.Full)}`,
      basePrice: item.prices.Quarter,
      defaultVariant: "Quarter",
      desc: item.desc,
      image: "image" in item && typeof item.image === "string" ? item.image : undefined,
    });
  });

  MENU.bbq.boti.items.forEach((item) => {
    items.push({
      id: `bbq-boti-${item.name}`,
      name: item.name,
      category: `BBQ (${MENU.bbq.boti.servingSize})`,
      tabId: "bbq",
      priceDisplay: formatPKR(item.price),
      basePrice: item.price,
      defaultVariant: MENU.bbq.boti.servingSize,
      desc: item.desc,
      image: "image" in item && typeof item.image === "string" ? item.image : undefined,
    });
  });

  MENU.bbq.pieces.forEach((item) => {
    items.push({
      id: `bbq-piece-${item.name}`,
      name: item.name,
      category: "BBQ Pieces",
      tabId: "bbq",
      priceDisplay: formatPKR(item.price),
      basePrice: item.price,
      desc: item.desc,
      image: "image" in item && typeof item.image === "string" ? item.image : undefined,
    });
  });

  MENU.bbq.kebab.items.forEach((item) => {
    items.push({
      id: `bbq-kebab-${item.name}`,
      name: item.name,
      category: `Kebabs (${MENU.bbq.kebab.servingSize})`,
      tabId: "bbq",
      priceDisplay: formatPKR(item.price),
      basePrice: item.price,
      defaultVariant: MENU.bbq.kebab.servingSize,
      desc: item.desc,
      image: "image" in item && typeof item.image === "string" ? item.image : undefined,
    });
  });

  MENU.thaals.forEach((item) => {
    items.push({
      id: `thaal-${item.name}`,
      name: item.name,
      category: `Thaals (${item.serves})`,
      tabId: "deals",
      priceDisplay: formatPKR(item.price),
      basePrice: item.price,
      defaultVariant: `Serves ${item.serves}`,
      desc: item.includes,
      image: "image" in item && typeof item.image === "string" ? item.image : undefined,
    });
  });

  MENU.karahiHandi.chicken.forEach((item) => {
    const hasSizes = "prices" in item && item.prices;
    const price = hasSizes ? item.prices.Half : (item.price ?? 0);
    const display = hasSizes
      ? `${formatPKR(item.prices.Half)} / ${formatPKR(item.prices.Full)}`
      : formatPKR(price);
    items.push({
      id: `karahi-chk-${item.name}`,
      name: item.name,
      category: "Chicken Karahi & Handi",
      tabId: "karahiHandi",
      priceDisplay: display,
      basePrice: price,
      defaultVariant: hasSizes ? "Half" : undefined,
      desc: item.desc,
      image: "image" in item && typeof item.image === "string" ? item.image : undefined,
    });
  });

  MENU.karahiHandi.mutton.forEach((item) => {
    items.push({
      id: `karahi-mut-${item.name}`,
      name: item.name,
      category: "Mutton Karahi",
      tabId: "karahiHandi",
      priceDisplay: `${formatPKR(item.prices.Half)} / ${formatPKR(item.prices.Full)}`,
      basePrice: item.prices.Half,
      defaultVariant: "Half",
      desc: item.desc,
      image: "image" in item && typeof item.image === "string" ? item.image : undefined,
    });
  });

  MENU.fish.sajji.forEach((item) => {
    items.push({
      id: `fish-sajji-${item.name}`,
      name: item.name,
      category: "Fish Sajji",
      tabId: "fish",
      priceDisplay: `${formatPKR(item.prices.Half)} / ${formatPKR(item.prices.Full)}`,
      basePrice: item.prices.Half,
      defaultVariant: "Half",
      desc: item.desc,
      image: "image" in item && typeof item.image === "string" ? item.image : undefined,
    });
  });

  MENU.fish.grillFish.forEach((item) => {
    items.push({
      id: `fish-grill-${item.name}`,
      name: item.name,
      category: "Grill Fish (per kg)",
      tabId: "fish",
      priceDisplay: `${formatPKR(item.pricePerKg)} / kg`,
      basePrice: item.pricePerKg,
      defaultVariant: "Grill Fish",
      unitLabel: "kg",
      desc: item.desc,
      image: "image" in item && typeof item.image === "string" ? item.image : undefined,
    });
  });

  [...MENU.sides.tandoor, ...MENU.sides.sauces, ...MENU.sides.extras].forEach(
    (item) => {
      items.push({
        id: `side-${item.name}`,
        name: item.name,
        category: "Sides & Sauces",
        tabId: "sides",
        priceDisplay: formatPKR(item.price),
        basePrice: item.price,
        desc: item.desc,
      });
    }
  );

  [...MENU.drinks.soft, ...MENU.drinks.special].forEach((item) => {
    items.push({
      id: `drink-${item.name}`,
      name: item.name,
      category: "Drinks",
      tabId: "drinks",
      priceDisplay: formatPKR(item.price),
      basePrice: item.price,
      desc: "desc" in item && typeof item.desc === "string" ? item.desc : undefined,
    });
  });

  return items;
}

export function searchMenuItems(query: string): SearchableMenuItem[] {
  const q = query.trim().toLowerCase();
  const all = getAllSearchableMenuItems();
  if (!q) return all.slice(0, 8);
  return all.filter(
    (item) =>
      item.name.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      (item.desc && item.desc.toLowerCase().includes(q))
  );
}
