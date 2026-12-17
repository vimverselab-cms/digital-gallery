/* ============================================================
   CART.JS — bag state, localStorage persistence and shared helpers.
   Loaded on BOTH index.html and checkout.html.
   Digital products are unique, so the bag stores product ids only
   (no quantity, no duplicates).
   ============================================================ */

(function () {
  "use strict";

  const KEY = CONFIG.storageKeys.cart;
  const listeners = new Set();

  /* ----------------------------- storage ----------------------------- */

  function readIds() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || "[]");
      if (!Array.isArray(raw)) return [];
      // only keep ids that still exist in the catalogue
      return raw.filter((id) => PRODUCTS.some((p) => p.id === id));
    } catch (err) {
      return [];
    }
  }

  let ids = readIds();

  function persist() {
    try {
      localStorage.setItem(KEY, JSON.stringify(ids));
    } catch (err) {
      /* storage may be blocked in private mode — cart just won't survive reload */
    }
    listeners.forEach((fn) => fn());
  }

  /* ------------------------------- API ------------------------------- */

  const Cart = {
    ids() {
      return ids.slice();
    },

    items() {
      return ids
        .map((id) => PRODUCTS.find((p) => p.id === id))
        .filter(Boolean);
    },

    has(id) {
      return ids.includes(id);
    },

    add(id) {
      if (!PRODUCTS.some((p) => p.id === id)) return "missing";
      if (ids.includes(id)) return "exists";
      ids.push(id);
      persist();
      return "added";
    },

    remove(id) {
      ids = ids.filter((x) => x !== id);
      persist();
    },

    clear() {
      ids = [];
      persist();
    },

    count() {
      return ids.length;
    },

    total() {
      return Cart.items().reduce((sum, p) => sum + p.price, 0);
    },

    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    }
  };

  /* --------------------------- shared utils -------------------------- */

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatPrice(amount) {
    return CONFIG.currency + Number(amount || 0).toLocaleString("en-US");
  }

  /* Gradient SVG stand-in so previews never show a broken image. */
  function fallbackSvg(title, type) {
    const palettes = {
      Image: ["#1b1030", "#3b1d63", "#22d3ee"],
      "3D Design": ["#0f1024", "#3b2a6b", "#a78bfa"],
      "3D Mockup": ["#0a1a24", "#0f3f52", "#67e8f9"],
      PSD: ["#1a1224", "#4b2560", "#f0abfc"]
    };
    const [a, b, c] = palettes[type] || palettes.Image;
    const label = String(type || "Preview").toUpperCase();
    const safeTitle = String(title || "")
      .replace(/&/g, "and")
      .replace(/[<>]/g, "")
      .slice(0, 34);

    const svg =
      "<svg xmlns='http://www.w3.org/2000/svg' width='900' height='1150' viewBox='0 0 900 1150'>" +
      "<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>" +
      "<stop offset='0' stop-color='" + a + "'/><stop offset='.55' stop-color='" + b + "'/>" +
      "<stop offset='1' stop-color='" + c + "' stop-opacity='.85'/></linearGradient>" +
      "<radialGradient id='r' cx='.78' cy='.2' r='.6'>" +
      "<stop offset='0' stop-color='" + c + "' stop-opacity='.55'/>" +
      "<stop offset='1' stop-color='" + c + "' stop-opacity='0'/></radialGradient></defs>" +
      "<rect width='900' height='1150' fill='url(#g)'/><rect width='900' height='1150' fill='url(#r)'/>" +
      "<g fill='none' stroke='#ffffff' stroke-opacity='.16'>" +
      "<circle cx='450' cy='470' r='190'/><circle cx='450' cy='470' r='255' stroke-opacity='.1'/>" +
      "<path d='M160 760 L450 590 L740 760'/><path d='M160 840 L450 670 L740 840' stroke-opacity='.08'/></g>" +
      "<text x='64' y='1060' fill='#ffffff' fill-opacity='.55' font-family='monospace' font-size='22' letter-spacing='6'>" +
      escapeHtml(label) +
      "</text>" +
      "<text x='64' y='1108' fill='#ffffff' fill-opacity='.9' font-family='Arial, sans-serif' font-size='30' font-weight='700'>" +
      escapeHtml(safeTitle) +
      "</text></svg>";

    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  /* First failure → gradient art. Second failure → static placeholder. */
  function imgFallback(img) {
    if (!img) return;
    if (!img.dataset.fallbackTried) {
      img.dataset.fallbackTried = "1";
      img.src = fallbackSvg(img.dataset.title || img.alt, img.dataset.type);
    } else if (!img.dataset.placeholderTried) {
      img.dataset.placeholderTried = "1";
      img.src = "/assets/img/placeholder.svg";
    }
  }

  /* Larger crop for the lightbox, derived from the card image URL. */
  function largeImage(url) {
    return String(url || "").replace(/\/(\d+)\/(\d+)(?=$|\?)/, "/1500/1100");
  }

  /* ------------------------------ toasts ----------------------------- */

  function toastHost() {
    let host = document.getElementById("toastHost");
    if (!host) {
      host = document.createElement("div");
      host.id = "toastHost";
      host.className = "toast-host";
      host.setAttribute("aria-live", "polite");
      host.setAttribute("aria-atomic", "true");
      document.body.appendChild(host);
    }
    return host;
  }

  function toast(message, tone) {
    const host = toastHost();
    const el = document.createElement("div");
    el.className = "toast" + (tone ? " toast-" + tone : "");
    el.innerHTML =
      '<span class="toast-icon"><i data-lucide="' +
      (tone === "error" ? "alert-triangle" : tone === "info" ? "info" : "check-circle-2") +
      '"></i></span><span class="toast-msg">' +
      escapeHtml(message) +
      "</span>";
    host.appendChild(el);
    if (window.lucide) window.lucide.createIcons();

    requestAnimationFrame(() => el.classList.add("is-in"));
    setTimeout(() => {
      el.classList.remove("is-in");
      setTimeout(() => el.remove(), 320);
    }, 2600);
  }

  /* --------------------------- whatsapp links ------------------------ */

  function waLink(message) {
    const text = encodeURIComponent(message);
    return "https://wa.me/" + CONFIG.whatsappNumber + "?text=" + text;
  }

  function renderIcons() {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }
  }

  window.Cart = Cart;
  window.DG = {
    escapeHtml,
    formatPrice,
    fallbackSvg,
    imgFallback,
    largeImage,
    toast,
    waLink,
    renderIcons
  };
})();
