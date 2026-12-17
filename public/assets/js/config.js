/* ============================================================
   CONFIG.JS — the ONLY file the shop owner needs to edit.
   Change your brand name, WhatsApp number, payment note, etc.
   Everything on every page reads from this object.
   ============================================================ */

const CONFIG = {
  /* ---------- Brand ---------- */
  brandName: "LUMEN STUDIO",          // shown in navbar, footer, page titles
  tagline: "Premium visuals, 3D & PSD assets",

  /* ---------- Orders ---------- */
  // International format: country code first, NO "+" and NO spaces.
  // Bangladesh example: 8801817807594
  whatsappNumber: "8801817807594",
  whatsappMessage: "Hi, I want to know about your digital products",

  currency: "৳",
  paymentNote: "Payment via bKash / Nagad / bank will be confirmed on WhatsApp.",
  paymentMethods: ["bKash", "Nagad", "Bank transfer"],

  /* ---------- Contact / footer ---------- */
  email: "hello@yourbrand.com",
  workingHours: "Sat – Thu, 10:00 AM – 8:00 PM",
  locationNote: "Delivering worldwide — files sent digitally",

  socials: {
    facebook: "#",
    instagram: "#",
    behance: "#",
    youtube: "#"
  },

  /* ---------- Policies ---------- */
  refundNote: "Digital products are non-refundable after delivery.",
  footerNote: "All previews are watermarked. Full-resolution files are delivered after payment confirmation.",

  /* ---------- License tiers offered at checkout ---------- */
  licenses: [
    { id: "personal", label: "Personal use", note: "One personal project. No resale or client work." },
    { id: "commercial", label: "Commercial use", note: "Client work and paid projects. No resale of source files." }
  ],

  /* ---------- Storage keys (leave as-is) ---------- */
  storageKeys: {
    cart: "dg_cart",
    contact: "dg_contact"
  }
};
