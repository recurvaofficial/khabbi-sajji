import { useEffect, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { X, Plus, Minus, Trash2, ShoppingBag, MessageCircle } from "lucide-react";
import {
  CartItem,
  OrderType,
  calculateCartSubtotal,
  formatPKR,
  buildWhatsAppOrderUrl,
  validatePakistaniPhone,
} from "../utils/orderLogic";
import { DURATION, EASING } from "../config/animation.js";
import { SITE_CONFIG } from "../config/config.js";

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
}

function getInitialOrderContext(): { orderType: OrderType; note: string } {
  if (typeof window === "undefined") {
    return { orderType: "Delivery", note: "" };
  }
  try {
    const params = new URLSearchParams(window.location.search);
    const mode = params.get("mode")?.toLowerCase();
    const table = params.get("table")?.trim().slice(0, 20);
    if (mode === "dinein") {
      return {
        orderType: "Dine-in",
        note: table ? `Table ${table}` : "",
      };
    }
  } catch {
    // Ignore URL parsing errors
  }
  return { orderType: "Delivery", note: "" };
}

export function CartDrawer({
  open,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const prefersReduced = useReducedMotion();
  const initialContext = getInitialOrderContext();
  const [orderType, setOrderType] = useState<OrderType>(initialContext.orderType);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState(initialContext.note);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedUrl, setSubmittedUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  const subtotal = calculateCartSubtotal(items);

  const clearSubmission = () => {
    setSubmittedUrl(null);
  };

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    if (!name.trim()) {
      setErrorMsg("Please enter your name.");
      clearSubmission();
      return;
    }
    if (!validatePakistaniPhone(phone)) {
      setErrorMsg("Please enter a valid mobile number (e.g. 03XX-XXXXXXX).");
      clearSubmission();
      return;
    }
    if (orderType === "Delivery" && !address.trim()) {
      setErrorMsg("Please enter your delivery address.");
      clearSubmission();
      return;
    }

    setErrorMsg(null);
    const url = buildWhatsAppOrderUrl(items, {
      orderType,
      name,
      phone,
      address: orderType === "Delivery" ? address : "",
      note: orderType === "Delivery" ? undefined : note,
    });
    setSubmittedUrl(url);
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Your Order"
          className="fixed inset-0 z-[80] flex justify-end"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: DURATION.drawerSec, ease: EASING.smooth }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75"
          />

          <motion.aside
            initial={prefersReduced ? false : { x: "100%" }}
            animate={{ x: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { x: "100%" }}
            transition={{ duration: DURATION.drawerSec, ease: EASING.smooth }}
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#F5EBDD]/10 bg-[#14100E] text-[#F5EBDD]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#F5EBDD]/10 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-[#F2A71B]" aria-hidden="true" />
                <h2 className="font-heading text-xl font-bold">Your Order</h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close order cart"
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[8px] border border-[#F5EBDD]/15 bg-[#1C1714] text-[#F5EBDD] hover:border-[#F5EBDD]/40 cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-start justify-center py-10">
                  <p className="font-heading text-lg font-bold text-[#F5EBDD]">
                    Your order is empty
                  </p>
                  <p className="mt-1 text-sm text-[#F5EBDD]/70">
                    Add sajji, BBQ, or a thaal from the menu.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-3 rounded-[8px] border border-[#F5EBDD]/10 bg-[#1C1714] p-3"
                    >
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate font-heading text-base font-bold text-[#F5EBDD]">
                          {item.name}
                        </h3>
                        {item.variant && (
                          <p className="text-xs text-[#F5EBDD]/70">{item.variant}</p>
                        )}
                        <p className="mt-1 text-sm font-bold text-[#F2A71B] tabular-nums">
                          {formatPKR(item.unitPrice * item.qty)}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            clearSubmission();
                            onUpdateQty(item.id, -1);
                          }}
                          aria-label={`Decrease quantity of ${item.name}`}
                          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[8px] border border-[#F5EBDD]/15 bg-[#14100E] text-[#F5EBDD] hover:border-[#F5EBDD]/40 cursor-pointer"
                        >
                          <Minus className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <span className="min-w-[2.4rem] text-center text-xs font-bold tabular-nums">
                          {item.unitLabel === "kg" ? `${item.qty}kg` : item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            clearSubmission();
                            onUpdateQty(item.id, 1);
                          }}
                          aria-label={`Increase quantity of ${item.name}`}
                          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[8px] border border-[#F5EBDD]/15 bg-[#14100E] text-[#F5EBDD] hover:border-[#F5EBDD]/40 cursor-pointer"
                        >
                          <Plus className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            clearSubmission();
                            onRemoveItem(item.id);
                          }}
                          aria-label={`Remove ${item.name}`}
                          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[8px] text-[#F5EBDD]/65 hover:text-[#B3141B] cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))}

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        clearSubmission();
                        onClearCart();
                      }}
                      className="min-h-[44px] px-2 text-xs font-medium text-[#F5EBDD]/65 hover:text-[#F5EBDD] cursor-pointer"
                    >
                      Clear cart
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Footer Checkout Form */}
            {items.length > 0 && (
              <form
                onSubmit={handleCheckout}
                className="space-y-3 border-t border-[#F5EBDD]/10 bg-[#1C1714] px-5 py-4"
              >
                <div
                  role="group"
                  aria-label="Select order type"
                  className="grid grid-cols-3 gap-1.5 rounded-[8px] bg-[#14100E] p-1"
                >
                  {SITE_CONFIG.contact.services.map((svc) => {
                    const type = svc as OrderType;
                    const active = orderType === type;
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => {
                          setOrderType(type);
                          setErrorMsg(null);
                          clearSubmission();
                        }}
                        className={`min-h-[44px] rounded-[8px] text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? "bg-[#F2A71B] text-[#14100E]"
                            : "text-[#F5EBDD]/75 hover:text-[#F5EBDD]"
                        }`}
                      >
                        {type}
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="cart-name" className="sr-only">
                      Your Name
                    </label>
                    <input
                      id="cart-name"
                      type="text"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        clearSubmission();
                      }}
                      placeholder="Your name"
                      className="min-h-[44px] w-full rounded-[8px] border border-[#F5EBDD]/15 bg-[#14100E] px-3.5 text-sm text-[#F5EBDD] placeholder:text-[#F5EBDD]/40 focus:border-[#F2A71B] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="cart-phone" className="sr-only">
                      Phone Number
                    </label>
                    <input
                      id="cart-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        clearSubmission();
                      }}
                      placeholder="03XX-XXXXXXX"
                      className="min-h-[44px] w-full rounded-[8px] border border-[#F5EBDD]/15 bg-[#14100E] px-3.5 text-sm text-[#F5EBDD] placeholder:text-[#F5EBDD]/40 focus:border-[#F2A71B] focus:outline-none"
                    />
                  </div>
                </div>

                {orderType === "Delivery" ? (
                  <div>
                    <label htmlFor="cart-address" className="sr-only">
                      Delivery Address
                    </label>
                    <input
                      id="cart-address"
                      type="text"
                      value={address}
                      onChange={(e) => {
                        setAddress(e.target.value);
                        setErrorMsg(null);
                        clearSubmission();
                      }}
                      placeholder="House / Street / Block in Bahria Orchard"
                      className="min-h-[44px] w-full rounded-[8px] border border-[#F5EBDD]/15 bg-[#14100E] px-3.5 text-sm text-[#F5EBDD] placeholder:text-[#F5EBDD]/40 focus:border-[#F2A71B] focus:outline-none"
                    />
                  </div>
                ) : (
                  <div>
                    <label htmlFor="cart-note" className="sr-only">
                      {orderType === "Dine-in" ? "Dine-in note" : "Pickup note"}
                    </label>
                    <input
                      id="cart-note"
                      type="text"
                      value={note}
                      onChange={(e) => {
                        setNote(e.target.value);
                        setErrorMsg(null);
                        clearSubmission();
                      }}
                      placeholder={
                        orderType === "Dine-in"
                          ? "Arrival time or guests (optional)"
                          : "Pickup time or note (optional)"
                      }
                      className="min-h-[44px] w-full rounded-[8px] border border-[#F5EBDD]/15 bg-[#14100E] px-3.5 text-sm text-[#F5EBDD] placeholder:text-[#F5EBDD]/40 focus:border-[#F2A71B] focus:outline-none"
                    />
                  </div>
                )}

                {errorMsg && (
                  <p role="alert" className="text-xs font-medium text-[#F2A71B]">
                    {errorMsg}
                  </p>
                )}

                <div className="flex items-center justify-between pt-1">
                  <span className="text-sm text-[#F5EBDD]/80">Subtotal</span>
                  <span className="font-heading text-2xl font-bold text-[#F2A71B] tabular-nums">
                    {formatPKR(subtotal)}
                  </span>
                </div>

                {submittedUrl ? (
                  <a
                    href={submittedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[8px] bg-[#B3141B] px-5 py-3 text-sm font-semibold text-[#F5EBDD] hover:bg-[#961016] transition-colors"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Send {orderType} Order on WhatsApp</span>
                  </a>
                ) : (
                  <button
                    type="submit"
                    className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[8px] bg-[#B3141B] px-5 py-3 text-sm font-semibold text-[#F5EBDD] hover:bg-[#961016] transition-colors cursor-pointer"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Prepare {orderType} Order</span>
                  </button>
                )}
              </form>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
