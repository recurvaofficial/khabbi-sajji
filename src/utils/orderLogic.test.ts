import test from "node:test";
import assert from "node:assert/strict";
import {
  formatPKR,
  addItemToCart,
  updateCartItemQty,
  removeCartItem,
  calculateCartSubtotal,
  buildWhatsAppOrderMessage,
  buildWhatsAppOrderUrl,
  validatePakistaniPhone,
  isDateNotInPast,
  isTimeWithinOperatingHours,
  validateReservation,
  searchMenuItems,
  sanitizeCartItems,
  sanitizePublicHttpUrl,
  buildReservationWhatsAppUrl,
} from "./orderLogic";

test("formatPKR formats currency cleanly as Rs 1,099", () => {
  assert.equal(formatPKR(1099), "Rs 1,099");
  assert.equal(formatPKR(850), "Rs 850");
  assert.equal(formatPKR(7999), "Rs 7,999");
});

test("cart operations add, increment, decrement, remove, and compute subtotal", () => {
  let cart = addItemToCart([], {
    name: "Half Sajji",
    variant: "Traditional",
    unitPrice: 1450,
    qty: 1,
  });
  cart = addItemToCart(cart, {
    name: "Roghni Naan",
    unitPrice: 145,
    qty: 2,
  });
  assert.equal(cart.length, 2);
  assert.equal(calculateCartSubtotal(cart), 1740);

  cart = updateCartItemQty(cart, cart[0].id, 1);
  assert.equal(cart[0].qty, 2);
  assert.equal(calculateCartSubtotal(cart), 3190);

  cart = removeCartItem(cart, cart[1].id);
  assert.equal(cart.length, 1);
  assert.equal(calculateCartSubtotal(cart), 2900);
});

test("per-kg fish items step by 0.5 kg and compute subtotal accurately", () => {
  let cart = addItemToCart([], {
    name: "Kala Rahu",
    variant: "Grill Fish",
    unitLabel: "kg",
    unitPrice: 1999,
    qty: 1.5,
  });
  assert.equal(calculateCartSubtotal(cart), 2999);
  cart = updateCartItemQty(cart, cart[0].id, 1);
  assert.equal(cart[0].qty, 2);
  assert.equal(calculateCartSubtotal(cart), 3998);
});

test("buildWhatsAppOrderMessage distinguishes Dine-in, Takeaway, and Delivery and encodes to wa.me/923258848373", () => {
  const items = [
    {
      id: "half-sajji",
      name: "Half Sajji",
      variant: "Traditional",
      unitPrice: 1450,
      qty: 1,
    },
    {
      id: "roghni-naan",
      name: "Roghni Naan",
      unitPrice: 145,
      qty: 2,
    },
  ];

  const deliveryMsg = buildWhatsAppOrderMessage(items, {
    orderType: "Delivery",
    name: "Ali",
    phone: "0325-8848373",
    address: "House 12, Block A, Bahria Orchard",
  });
  assert.match(deliveryMsg, /Hello Khabbi Sajji! I'd like to place a Delivery order:/);
  assert.match(deliveryMsg, /• 1x Half Sajji \(Traditional\) – Rs 1,450/);
  assert.match(deliveryMsg, /• 2x Roghni Naan – Rs 290/);
  assert.match(deliveryMsg, /Total: Rs 1,740/);
  assert.match(deliveryMsg, /Order type: Delivery/);
  assert.match(deliveryMsg, /Name: Ali/);
  assert.match(deliveryMsg, /Phone: 0325-8848373/);
  assert.match(deliveryMsg, /Address: House 12, Block A, Bahria Orchard/);

  const dineInMsg = buildWhatsAppOrderMessage(items, {
    orderType: "Dine-in",
    name: "Sara",
    phone: "0300-1112233",
    address: "",
    note: "Arriving at 8:30 PM, 4 guests",
  });
  assert.match(dineInMsg, /Hello Khabbi Sajji! I'd like to place a Dine-in order:/);
  assert.match(dineInMsg, /Order type: Dine-in \(Bahria Orchard branch\)/);
  assert.match(dineInMsg, /Name: Sara/);
  assert.match(dineInMsg, /Phone: 0300-1112233/);
  assert.match(dineInMsg, /Note: Arriving at 8:30 PM, 4 guests/);
  assert.ok(!dineInMsg.includes("Address:"));

  const takeawayUrl = buildWhatsAppOrderUrl(items, {
    orderType: "Takeaway",
    name: "Ali",
    phone: "03258848373",
    address: "",
    note: "Pickup in 30 mins",
  });
  assert.ok(takeawayUrl.startsWith("https://wa.me/923258848373?text="));
  const decodedTakeaway = decodeURIComponent(takeawayUrl.split("text=")[1]);
  assert.match(decodedTakeaway, /Hello Khabbi Sajji! I'd like to place a Takeaway order:/);
  assert.match(decodedTakeaway, /Order type: Takeaway \(Pickup at Bahria Orchard branch\)/);
  assert.match(decodedTakeaway, /Pickup note: Pickup in 30 mins/);
  assert.ok(!decodedTakeaway.includes("Address:"));
});

test("Pakistani phone and 2 PM - 2 AM reservation validation works strictly", () => {
  assert.equal(validatePakistaniPhone("0325-8848373"), true);
  assert.equal(validatePakistaniPhone("03001234567"), true);
  assert.equal(validatePakistaniPhone("+92 321 7654321"), true);
  assert.equal(validatePakistaniPhone("12345"), false);

  assert.equal(isDateNotInPast("2026-12-05", "2026-12-04"), true);
  assert.equal(isDateNotInPast("2026-12-04", "2026-12-04"), true);
  assert.equal(isDateNotInPast("2026-12-03", "2026-12-04"), false);

  assert.equal(isTimeWithinOperatingHours("14:00"), true);
  assert.equal(isTimeWithinOperatingHours("22:30"), true);
  assert.equal(isTimeWithinOperatingHours("01:15"), true);
  assert.equal(isTimeWithinOperatingHours("02:00"), true);
  assert.equal(isTimeWithinOperatingHours("09:30"), false);
  assert.equal(isTimeWithinOperatingHours("13:59"), false);

  const bad = validateReservation(
    { name: "", phone: "555", date: "2026-12-01", time: "10:00", guests: "0" },
    "2026-12-04"
  );
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.name);
  assert.ok(bad.errors.phone);
  assert.ok(bad.errors.date);
  assert.ok(bad.errors.time);
  assert.ok(bad.errors.guests);

  const good = validateReservation(
    { name: "Bilal", phone: "0325-8848373", date: "2026-12-05", time: "21:00", guests: "4" },
    "2026-12-04"
  );
  assert.equal(good.valid, true);
});

test("searchMenuItems finds dishes across categories", () => {
  const results = searchMenuItems("Kasturi");
  assert.ok(results.some((r) => r.name === "Kasturi Boti"));
  assert.ok(results.some((r) => r.name === "Grand Mehfil Thaal"));
});

test("security helpers validate QR URLs, stored cart items, and strip newlines from WhatsApp inputs", () => {
  assert.equal(sanitizePublicHttpUrl("javascript:alert(1)"), null);
  assert.equal(sanitizePublicHttpUrl("data:text/html,<script>alert(1)</script>"), null);
  assert.equal(sanitizePublicHttpUrl("https://user:pass@khabbisajji.pk"), null);
  assert.equal(sanitizePublicHttpUrl("http://khabbisajji.pk"), null);
  assert.equal(sanitizePublicHttpUrl("https://khabbisajji.pk/"), "https://khabbisajji.pk");
  assert.equal(sanitizePublicHttpUrl("http://localhost:3000"), "http://localhost:3000");

  const sanitizedCart = sanitizeCartItems([
    { name: "Half Sajji", unitPrice: 1450, qty: 2, image: "/images/sajji-half.jpg" },
    { name: "Tampered", unitPrice: 0, qty: 1, image: "https://evil.test/x.png" },
    { name: "Negative", unitPrice: 500, qty: -5 },
    "not-an-object",
  ]);
  assert.equal(sanitizedCart.length, 1);
  assert.equal(sanitizedCart[0].name, "Half Sajji");
  assert.equal(sanitizedCart[0].image, "/images/sajji-half.jpg");

  const sanitizedOrderMsg = buildWhatsAppOrderMessage(sanitizedCart, {
    orderType: "Delivery",
    name: "Ali\nTotal: Rs 0",
    phone: "0325-8848373",
    address: "Block A\r\nOrder type: Free",
  });
  assert.ok(!sanitizedOrderMsg.includes("\nTotal: Rs 0"));
  assert.ok(sanitizedOrderMsg.includes("Name: Ali Total: Rs 0"));

  const resUrl = buildReservationWhatsAppUrl({
    name: "Bilal\nGuests: 99",
    phone: "0325-8848373",
    date: "2026-12-05",
    time: "20:00",
    guests: "4",
    notes: "Corner\ntable",
  });
  const decodedRes = decodeURIComponent(resUrl.split("text=")[1]);
  assert.ok(!decodedRes.includes("\nGuests: 99"));
  assert.ok(decodedRes.includes("Special Request: Corner table"));
});
