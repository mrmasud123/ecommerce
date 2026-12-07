// One place for the store's details. Change values here and the whole website updates.
//
// ⚠️ PLACEHOLDERS: values marked "TODO: client" are temporary. Replace them with
// Alimon Express's real business details before going live.

export const site = {
  name: "Alimon Express",
  shortName: "Alimon",
  tagline: "Smart products for everyday life",
  description:
    "Alimon Express is a Bangladesh-focused online store for home & kitchen, smart gadgets, lifestyle, fashion, personal care and gift items, with Cash on Delivery all over Bangladesh.",

  contact: {
    phone: "+880 1XXX-XXXXXX", // TODO: client — hotline number
    phoneHref: "tel:+8801000000000", // TODO: client — same number, digits only
    whatsapp: "+880 1XXX-XXXXXX", // TODO: client
    email: "support@alimonexpress.com", // TODO: client — confirm email address
    address: "House __, Road __, Area __, Dhaka, Bangladesh", // TODO: client — business address
    hours: "Saturday – Thursday, 10:00 AM – 8:00 PM", // TODO: client
  },

  social: {
    facebook: "#", // TODO: client — page URL
    instagram: "#", // TODO: client
    youtube: "#", // TODO: client
  },

  // Delivery charges in BDT. TODO: client — confirm charges and delivery times.
  delivery: {
    insideDhaka: { label: "Inside Dhaka", charge: 60, time: "1–2 days" },
    outsideDhaka: { label: "Outside Dhaka", charge: 120, time: "3–5 days" },
  },

  // TODO: client — confirm the return window and conditions.
  returns: {
    days: 7,
  },

  payments: {
    cod: { label: "Cash on Delivery", available: true },
    // Mobile banking: needs merchant accounts (bKash / Nagad / Rocket) or a gateway such as SSLCommerz.
    mobile: [
      { id: "bkash", label: "bKash", available: false },
      { id: "nagad", label: "Nagad", available: false },
      { id: "rocket", label: "Rocket", available: false },
    ],
  },
} as const;

export type DeliveryZone = keyof typeof site.delivery;
