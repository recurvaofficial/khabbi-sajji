// Central restaurant configuration for Khabbi Sajji

export const SITE_CONFIG = {
  brand: {
    name: "Khabbi Sajji",
    tagline: "Lahore da Swad",
    heroHeadline: "Charcoal sajji in Bahria Orchard",
    heroSubline: "Open daily 2 PM to 2 AM. Dine-in, takeaway and delivery.",
    heroImage: "/images/hero.jpg",
  },

  contact: {
    address: "18 – Central Block, Bahria Orchard, Lahore, Punjab, Pakistan",
    shortAddress: "18 – Central Block, Bahria Orchard, Lahore",
    phoneDisplay: "0325-8848373",
    phoneHref: "tel:+923258848373",
    whatsappNumber: "923258848373",
    whatsappUrl: "https://wa.me/923258848373",
    hoursDisplay: "Daily 2:00 PM – 2:00 AM",
    hoursSchema: "Mo-Su 14:00-02:00",
    services: ["Dine-in", "Takeaway", "Delivery"],
  },

  map: {
    lat: 31.3182327,
    lng: 74.2205484,
    embedUrl: "https://www.google.com/maps?q=31.3182327,74.2205484&z=16&output=embed",
    shortUrl: "https://maps.app.goo.gl/yw8rWU9NWa3N2eye9",
    directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=31.3182327,74.2205484",
  },

  /** @type {Array<{ name: string; handle: string; url: string }>} */
  socials: [],

  navLinks: [
    { id: "menu", label: "Menu" },
    { id: "deals", label: "Deals" },
    { id: "gallery", label: "Gallery" },
    { id: "contact", label: "Contact" },
  ],

  howWeCook: {
    heading: "How we cook",
    image: "/images/charcoal-pit.jpg",
    imageAlt: "Whole chickens skewered and roasting beside live charcoal at Khabbi Sajji",
    paragraphs: [
      "Whole chickens are marinated fresh every day with rock salt, citrus, and hand-ground spices, locked onto heavy iron skewers, and slow-roasted beside live charcoal — never steamed or baked in an oven.",
      "Every order is carved hot onto buttered rice and packed fresh for dine-in, takeaway, or fast delivery across Bahria Orchard. Real Lahore da Swad, served daily from 2 PM to 2 AM.",
    ],
  },

  gallery: [
    {
      id: "gal-1",
      title: "Charcoal Skewer Sajji",
      image: "/images/hero.jpg",
      alt: "Whole Balochi chicken sajji on an iron skewer over rice with glowing charcoal",
    },
    {
      id: "gal-2",
      title: "Quarter Sajji",
      image: "/images/sajji-quarter.jpg",
      alt: "Quarter charcoal-roasted Balochi sajji served on rice with lemon wedges",
    },
    {
      id: "gal-3",
      title: "Mini Mehfil Thaal",
      image: "/images/thaal-mini.jpg",
      alt: "Mini Mehfil Thaal with quarter sajji, tikka, seekh kebabs, mint raita, and rice",
    },
    {
      id: "gal-4",
      title: "Grand Mehfil Thaal",
      image: "/images/thaal-grand.jpg",
      alt: "Grand Mehfil Thaal platter with full sajji, tikka, boti, kebabs, and rice",
    },
    {
      id: "gal-5",
      title: "Lahori Karahi",
      image: "/images/karahi-lahori.jpg",
      alt: "Freshly cooked Lahori chicken karahi in a black iron wok",
    },
    {
      id: "gal-6",
      title: "Peri Peri Sajji",
      image: "/images/sajji-periperi.jpg",
      alt: "Chicken sajji with red peri peri glaze over rice",
    },
  ],

  faqs: [
    {
      q: "What are your opening hours?",
      a: "We are open daily from 2:00 PM to 2:00 AM for dine-in, takeaway, and delivery.",
    },
    {
      q: "Which areas do you deliver to?",
      a: "We deliver across all blocks of Bahria Orchard, Lahore, and nearby Raiwind Road areas. Message us on WhatsApp at 0325-8848373 to confirm your block.",
    },
    {
      q: "How long does fresh sajji take to prepare?",
      a: "Takeaway and delivery orders typically take 25 to 35 minutes because our sajji is slow-roasted fresh beside live charcoal.",
    },
    {
      q: "Do you take bulk or party orders?",
      a: "Yes. For family dawats, events, and bulk Thaal orders, call or WhatsApp us on 0325-8848373 ahead of time.",
    },
    {
      q: "Is parking available at the restaurant?",
      a: "Yes, parking is available directly outside 18 – Central Block, Bahria Orchard.",
    },
    {
      q: "What payment methods do you accept?",
      a: "We accept Cash on Delivery, cash at the counter, and local bank transfers.",
    },
  ],
};
