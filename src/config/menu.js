// Complete menu data for Khabbi Sajji (Bahria Orchard, Lahore)
// All prices are in PKR.

export const MENU_TABS = [
  { id: "specials", label: "Specials" },
  { id: "sajji", label: "Sajji" },
  { id: "bbq", label: "BBQ" },
  { id: "karahiHandi", label: "Karahi & Handi" },
  { id: "fish", label: "Fish" },
  { id: "sides", label: "Sides & Sauces" },
  { id: "drinks", label: "Drinks" },
];

export const DEFAULT_MENU_TAB = "sajji";

export const MENU = {
  specials: [
    {
      name: "Hyderabadi Boti",
      price: 1099,
      desc: "Sweet and spicy boneless chicken boti, char-grilled on skewers.",
      image: "/images/boti-hyderabadi.jpg",
    },
    {
      name: "Kasturi Boti",
      price: 1450,
      desc: "Creamy malai marinade finished with our house spice blend.",
      image: "/images/boti-kasturi.jpg",
    },
    {
      name: "Lahori Karahi",
      price: 2199,
      desc: "Thick tomato gravy, bold spices, cooked fresh in the karahi.",
      image: "/images/karahi-lahori.jpg",
    },
    {
      name: "Mughlai Handi",
      price: 1499,
      desc: "Rich cashew gravy simmered with traditional Mughlai spices.",
      image: "/images/handi-mughlai.jpg",
    },
  ],

  sajji: {
    note: "All sajji is served with rice.",
    traditional: [
      {
        name: "Quarter Sajji",
        note: "Leg or chest piece, served with rice",
        price: 850,
        image: "/images/sajji-quarter.jpg",
      },
      {
        name: "Half Sajji",
        note: "Half chicken, served with rice",
        price: 1450,
        image: "/images/sajji-half.jpg",
      },
      {
        name: "Full Sajji",
        note: "Whole chicken, served with rice",
        price: 2799,
        image: "/images/sajji-full.jpg",
      },
    ],
    traditionalUnified: {
      name: "Traditional Balochi Sajji",
      desc: "Slow-roasted beside live charcoal and served with rice.",
      sizes: [
        {
          size: "Quarter",
          cartName: "Quarter Sajji",
          note: "Leg or chest piece",
          price: 850,
          image: "/images/sajji-quarter.jpg",
        },
        {
          size: "Half",
          cartName: "Half Sajji",
          note: "Half chicken",
          price: 1450,
          image: "/images/sajji-half.jpg",
        },
        {
          size: "Full",
          cartName: "Full Sajji",
          note: "Whole chicken",
          price: 2799,
          image: "/images/sajji-full.jpg",
        },
      ],
    },
    flavoured: [
      {
        name: "Peri Peri Sajji",
        desc: "Fiery, tangy peri peri glaze over charcoal-roasted sajji with rice.",
        prices: { Quarter: 950, Half: 1699, Full: 3299 },
        image: "/images/sajji-periperi.jpg",
      },
      {
        name: "Chipotle Sajji",
        desc: "Smoky, mildly spicy chipotle glaze over charcoal-roasted sajji with rice.",
        prices: { Quarter: 950, Half: 1699, Full: 3299 },
        image: "/images/sajji-chipotle.jpg",
      },
    ],
  },

  bbq: {
    boti: {
      servingSize: "8 pcs",
      items: [
        { name: "Chicken Tikka", price: 999, desc: "8 pcs charcoal-grilled chicken boti.", image: "/images/bbq-tikka.jpg" },
        { name: "Malai Boti", price: 1299, desc: "8 pcs tender cream-marinated chicken boti.", image: "/images/bbq-malai-boti.jpg" },
        { name: "Kasturi Boti", price: 1450, desc: "8 pcs creamy chef-special boti.", image: "/images/boti-kasturi.jpg" },
        { name: "Hyderabadi Boti", price: 1099, desc: "8 pcs sweet and spicy boneless boti.", image: "/images/boti-hyderabadi.jpg" },
        { name: "Niblets", price: 845, desc: "8 pcs spiced charcoal wings.", image: "/images/bbq-niblets.jpg" },
      ],
    },
    pieces: [
      { name: "Leg Piece", price: 495, desc: "Single charcoal-grilled chicken leg piece.", image: "/images/bbq-leg-piece.jpg" },
      { name: "Chest Piece", price: 550, desc: "Single charcoal-grilled chicken chest piece.", image: "/images/bbq-chest-piece.jpg" },
    ],
    kebab: {
      servingSize: "4 pcs",
      items: [
        { name: "Chicken Kebab", price: 940, desc: "4 pcs minced chicken seekh kebabs.", image: "/images/kebab-chicken.jpg" },
        { name: "Chicken Cheese Kebab", price: 1099, desc: "4 pcs chicken seekh kebabs stuffed with cheese.", image: "/images/kebab-chicken-cheese.jpg" },
        { name: "Beef Kebab", price: 1099, desc: "4 pcs spiced beef seekh kebabs.", image: "/images/kebab-beef.jpg" },
        { name: "Beef Cheese Kebab", price: 1149, desc: "4 pcs beef seekh kebabs with melted cheese.", image: "/images/kebab-beef-cheese.jpg" },
      ],
    },
  },

  thaals: [
    {
      name: "Mini Mehfil Thaal",
      serves: "2 persons",
      price: 1899,
      bonus: "Free 0.5 Ltr Coke",
      includes: "Quarter Sajji + 3 pcs Tikka + 2 Chicken Kebab + 1 Raita, served with rice",
      image: "/images/thaal-mini.jpg",
    },
    {
      name: "3 Ki Yarri Thaal",
      serves: "3 persons",
      price: 3399,
      bonus: "Free 1.5 Ltr Coke",
      includes: "Half Sajji + 3 pcs Tikka + 3 pcs Malai Boti + 3 pcs Chicken Kebab + 1 Raita + 1 Imli Sauce, served with rice",
      image: "/images/thaal-3yaar.jpg",
    },
    {
      name: "Char Yar Thaal",
      serves: "4 persons",
      price: 4545,
      bonus: "Free 1.5 Ltr Coke",
      includes: "Half Sajji + 5 pcs Tikka + 5 pcs Malai Boti + 3 pcs Chicken Kebab + 2 pcs Beef Kebab + 2 Raita + 1 Imli Sauce, served with rice",
      image: "/images/thaal-charyaar.jpg",
    },
    {
      name: "Khandani Thaal",
      serves: "5 persons",
      price: 5759,
      bonus: "Free 1.5 Ltr Coke",
      includes: "Full Sajji + 5 pcs Tikka + 5 pcs Malai Boti + 3 pcs Chicken Kebab + 2 pcs Beef Kebab + 2 Raita + 1 Imli Sauce, served with rice",
      image: "/images/thaal-khandani.jpg",
    },
    {
      name: "Grand Mehfil Thaal",
      serves: "6–8 persons",
      price: 7999,
      bonus: "Free Jumbo drink",
      includes: "Full Sajji + 5 pcs Tikka + 5 pcs Malai Boti + 5 pcs Kasturi Boti + 5 pcs Hyderabadi Boti + 3 Chicken Kebab + 3 Beef Kebab + 2 Raita + 2 Imli Sauce, served with rice",
      image: "/images/thaal-grand.jpg",
    },
  ],

  karahiHandi: {
    chicken: [
      { name: "Lahori Karahi", prices: { Half: 1250, Full: 2199 }, desc: "Classic tomato and black pepper chicken karahi.", image: "/images/karahi-lahori.jpg" },
      { name: "Makhni Karahi", prices: { Half: 1350, Full: 2399 }, desc: "Buttery chicken karahi cooked with fresh cream.", image: "/images/karahi-makhni.jpg" },
      { name: "Achari Handi", price: 1599, desc: "Boneless chicken cooked with tangy pickle spices.", image: "/images/handi-achari.jpg" },
      { name: "Ginger Handi", price: 1599, desc: "Boneless chicken simmered with fresh julienned ginger.", image: "/images/handi-ginger.jpg" },
      { name: "Mughlai Handi", price: 1699, desc: "Rich cashew gravy with traditional Mughlai spices.", image: "/images/handi-mughlai.jpg" },
      { name: "Kabab Masala", price: 1699, desc: "Seekh kebabs simmered in spiced karahi gravy.", image: "/images/karahi-kabab-masala.jpg" },
      { name: "Tawa Chicken", price: 1699, desc: "Spicy tawa-seared chicken finished with green chilies.", image: "/images/tawa-chicken.jpg" },
    ],
    mutton: [
      { name: "Mutton Karahi", prices: { Half: 2400, Full: 4499 }, desc: "Tender mutton cooked in traditional karahi gravy.", image: "/images/karahi-mutton.jpg" },
      { name: "Mutton Shinwari", prices: { Half: 2400, Full: 4499 }, desc: "Peshawari-style mutton with fresh tomatoes and salt.", image: "/images/karahi-mutton-shinwari.jpg" },
    ],
  },

  fish: {
    sajji: [
      {
        name: "Boneless Fish Sajji",
        desc: "Boneless fish fillets roasted with house spices, served with rice and chutneys.",
        prices: { Half: 2499, Full: 4499 },
        image: "/images/fish-boneless-sajji.jpg",
      },
      {
        name: "Kala Rahu Fish Platter",
        desc: "Charcoal-grilled Kala Rahu served over fragrant rice with chutneys.",
        prices: { Half: 1849, Full: 2999 },
        image: "/images/fish-kala-rahu-platter.jpg",
      },
    ],
    grillFish: [
      { name: "Kala Rahu", pricePerKg: 1999, desc: "Whole Kala Rahu grilled over charcoal. Priced per kg.", image: "/images/fish-grill-kala-rahu.jpg" },
      { name: "Boneless (Pangasius)", pricePerKg: 3299, desc: "Charcoal-grilled boneless Pangasius fillets. Priced per kg.", image: "/images/fish-grill-pangasius.jpg" },
    ],
  },

  sides: {
    tandoor: [
      { name: "Roti", price: 30, desc: "Fresh tandoori roti." },
      { name: "Roghni Naan", price: 145, desc: "Soft sesame and butter brushed naan." },
      { name: "Garlic Naan", price: 130, desc: "Tandoori naan topped with fresh garlic." },
      { name: "Plain Naan", price: 75, desc: "Freshly baked tandoori naan." },
    ],
    sauces: [
      { name: "Imli Sauce", price: 145, desc: "Sweet and tangy tamarind chutney." },
      { name: "Chilli Sauce", price: 125, desc: "Spicy house red chilli sauce." },
      { name: "Tomato Sauce", price: 110, desc: "Spiced house tomato dip." },
    ],
    extras: [
      { name: "Mint Raita", price: 100, desc: "Chilled yogurt with fresh mint and cumin." },
      { name: "Salad", price: 150, desc: "Freshly sliced onions, cucumber, and tomatoes." },
    ],
  },

  drinks: {
    soft: [
      { name: "Regular", price: 99, desc: "Chilled 250ml soft drink." },
      { name: "Half Liter", price: 150, desc: "Chilled 500ml bottle." },
      { name: "1.5 Liter", price: 250, desc: "Chilled 1.5 liter sharing bottle." },
      { name: "Jumbo", price: 280, desc: "Chilled 2.25 liter family bottle." },
    ],
    special: [
      { name: "Fresh Lime", price: 200, desc: "Lemon juice, mint leaves with soda." },
      { name: "Mint Margarita", price: 250, desc: "Fresh mint, lemon, and crushed ice." },
      { name: "Seasonal Fresh Juice", price: 350, desc: "Freshly pressed seasonal fruit juice." },
      { name: "Strawberry Mojito", price: 350, desc: "Strawberry puree, mint, lime, and soda." },
    ],
  },
};
