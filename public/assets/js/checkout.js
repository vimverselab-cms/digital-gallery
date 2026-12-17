/* ============================================================
   CHECKOUT.JS — order summary, contact form validation,
   saved details and the WhatsApp order message.
   ============================================================ */

(function () {
  "use strict";

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const esc = DG.escapeHtml;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const CONTACT_KEY = CONFIG.storageKeys.contact;
  const PHONE_RE = /^(\+?880|0)1[3-9]\d{8}$/;
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  let orderSent = false;

  const form = $("#checkoutForm");
  const emptyScreen = $("#emptyScreen");
  const successScreen = $("#successScreen");
  const checkoutGrid = $("#checkoutGrid");
  const summaryList = $("#summaryList");
  const summaryTotal = $("#summaryTotal");
  const summarySubtotal = $("#summarySubtotal");
  const summaryCount = $("#summaryCount");
  const submitBtn = $("#submitBtn");
  const licenseGroup = $("#licenseGroup");

  /* --------------------------- config bindings --------------------------- */

  function phoneDisplay(number) {
    const clean = String(number).replace(/\D/g, "");
    if (clean.length === 13) {
      return "+" + clean.slice(0, 3) + " " + clean.slice(3, 7) + "-" + clean.slice(7);
    }
    return "+" + clean;
  }

  function bindConfig() {
    $$("[data-brand]").forEach((el) => (el.textContent = CONFIG.brandName));
    $$("[data-phone]").forEach((el) => (el.textContent = phoneDisplay(CONFIG.whatsappNumber)));
    $$("[data-email]").forEach((el) => {
      el.textContent = CONFIG.email;
      el.setAttribute("href", "mailto:" + CONFIG.email);
    });
    $$("[data-hours]").forEach((el) => (el.textContent = CONFIG.workingHours));
    $$("[data-refund]").forEach((el) => (el.textContent = CONFIG.refundNote));
    $$("[data-payment-note]").forEach((el) => (el.textContent = CONFIG.paymentNote));

    const year = $("#year");
    if (year) year.textContent = new Date().getFullYear();

    document.title = "Checkout — " + CONFIG.brandName;

    $$(".wa-chat").forEach((link) => {
      const msg = link.dataset.waMsg || CONFIG.whatsappMessage;
      link.setAttribute("href", DG.waLink(msg));
      link.setAttribute("target", "_blank");
      link.setAttribute("rel", "noopener noreferrer");
    });
  }

  /* ------------------------------- licenses ------------------------------ */

  function renderLicenses() {
    if (!licenseGroup) return;
    licenseGroup.innerHTML = CONFIG.licenses
      .map(
        (lic, i) =>
          '<label class="license-option">' +
            '<input type="radio" name="license" value="' + esc(lic.id) + '"' + (i === 0 ? " checked" : "") + ">" +
            "<span><strong>" + esc(lic.label) + "</strong><small>" + esc(lic.note) + "</small></span>" +
          "</label>"
      )
      .join("");
  }

  function selectedLicenseLabel() {
    const checked = $('input[name="license"]:checked');
    if (!checked) return "";
    const lic = CONFIG.licenses.find((l) => l.id === checked.value);
    return lic ? lic.label : "";
  }

  /* ---------------------------- saved details ---------------------------- */

  function loadContact() {
    let saved = null;
    try {
      saved = JSON.parse(localStorage.getItem(CONTACT_KEY) || "null");
    } catch (err) {
      saved = null;
    }
    if (!saved) return;

    if (saved.name && $("#fullName")) $("#fullName").value = saved.name;
    if (saved.phone && $("#phone")) $("#phone").value = saved.phone;
    if (saved.email && $("#email")) $("#email").value = saved.email;
  }

  function saveContact(data) {
    try {
      localStorage.setItem(CONTACT_KEY, JSON.stringify(data));
    } catch (err) {
      /* private mode — ignore */
    }
  }

  function clearContact() {
    try {
      localStorage.removeItem(CONTACT_KEY);
    } catch (err) {
      /* ignore */
    }
    ["fullName", "phone", "email", "note"].forEach((id) => {
      const el = $("#" + id);
      if (el) el.value = "";
    });
    clearAllErrors();
    const first = $('input[name="license"]');
    if (first) first.checked = true;
    DG.toast("Saved details cleared", "info");
  }

  /* ------------------------------- summary ------------------------------- */

  function summaryItemHTML(product) {
    return (
      '<div class="summary-item">' +
        '<img src="' + esc(product.image) + '" alt="' + esc(product.title) + '" loading="lazy" decoding="async"' +
          ' data-title="' + esc(product.title) + '" data-type="' + esc(product.type) + '"' +
          ' onerror="DG.imgFallback(this)">' +
        "<div>" +
          '<span class="si-type">' + esc(product.type) + "</span>" +
          "<h4>" + esc(product.title) + "</h4>" +
          '<div class="si-meta">' + esc(product.format) + " · " + esc(product.fileSize) + "</div>" +
        "</div>" +
        '<span class="si-price">' + DG.formatPrice(product.price) + "</span>" +
      "</div>"
    );
  }

  function renderSummary() {
    const items = Cart.items();
    const count = items.length;

    const badge = $("#bagCount");
    if (badge) {
      badge.textContent = count;
      badge.hidden = count === 0;
    }

    if (orderSent) return;

    if (summaryCount) summaryCount.textContent = count + (count === 1 ? " item" : " items");

    if (summaryList) {
      summaryList.innerHTML = count
        ? items.map(summaryItemHTML).join("")
        : '<div class="summary-empty"><i data-lucide="package-open"></i>' +
          "<p>Nothing in the bag yet.</p></div>";
    }

    if (summarySubtotal) summarySubtotal.textContent = DG.formatPrice(Cart.total());
    if (summaryTotal) summaryTotal.textContent = DG.formatPrice(Cart.total());

    const isEmpty = count === 0;
    if (emptyScreen) emptyScreen.hidden = !isEmpty;
    if (checkoutGrid) checkoutGrid.hidden = isEmpty;
    if (form) form.hidden = isEmpty;
    if (submitBtn) {
      submitBtn.disabled = isEmpty;
      submitBtn.classList.toggle("is-disabled", isEmpty);
    }

    DG.renderIcons();
  }

  /* ------------------------------ validation ----------------------------- */

  function fieldWrap(input) {
    return input ? input.closest(".field") : null;
  }

  function setError(input, hasError) {
    const wrap = fieldWrap(input);
    if (!wrap) return;
    wrap.classList.toggle("has-error", hasError);
    input.setAttribute("aria-invalid", String(hasError));
    if (!hasError) input.removeAttribute("aria-invalid");
  }

  function clearAllErrors() {
    $$(".field.has-error").forEach((f) => f.classList.remove("has-error"));
    $$(".input, .textarea").forEach((i) => i.removeAttribute("aria-invalid"));
  }

  function validate() {
    clearAllErrors();
    const problems = [];

    const name = $("#fullName");
    if (!name.value.trim() || name.value.trim().length < 2) {
      setError(name, true);
      problems.push(name);
    }

    const phone = $("#phone");
    const phoneClean = phone.value.replace(/[\s-]/g, "");
    if (!PHONE_RE.test(phoneClean)) {
      setError(phone, true);
      problems.push(phone);
    }

    const email = $("#email");
    if (email.value.trim() && !EMAIL_RE.test(email.value.trim())) {
      setError(email, true);
      problems.push(email);
    }

    if (problems.length) {
      problems[0].focus({ preventScroll: false });
      DG.toast("Please check the highlighted fields", "error");
      return false;
    }
    return true;
  }

  /* --------------------------- WhatsApp message -------------------------- */

  function buildMessage({ name, phone, note, email, license }) {
    const items = Cart.items();
    const lines = items.map(
      (p, i) =>
        i + 1 + ". " + p.title + " (" + p.type + ") [ID: " + p.id + "] = " + DG.formatPrice(p.price)
    );

    const noteLine = (note.trim() || "—") + (license ? " | License: " + license : "");

    const stamp = new Date().toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });

    return (
      "🛒 NEW DIGITAL ORDER\n\n" +
      "👤 Name: " + name + "\n" +
      "📞 Phone: " + phone + "\n" +
      "✉️ Email: " + (email.trim() || "—") + "\n" +
      "📝 Note: " + noteLine + "\n\n" +
      "📦 Items:\n" +
      lines.join("\n") + "\n\n" +
      "TOTAL: " + DG.formatPrice(Cart.total()) + "\n\n" +
      "Order time: " + stamp + "\n" +
      "Please confirm payment details and send the files."
    );
  }

  function makeReference() {
    return "DG-" + Date.now().toString(36).slice(-5).toUpperCase();
  }

  /* ------------------------------- success ------------------------------- */

  function showSuccess(reference, waUrl) {
    orderSent = true;

    if (checkoutGrid) checkoutGrid.hidden = true;
    if (emptyScreen) emptyScreen.hidden = true;
    if (successScreen) successScreen.hidden = false;

    const refEl = $("#successRef");
    if (refEl) refEl.textContent = reference;

    const again = $("#successWa");
    if (again) again.href = waUrl;

    DG.renderIcons();
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  }

  /* -------------------------------- submit ------------------------------- */

  function bindForm() {
    if (!form) return;

    // clear errors as soon as the buyer fixes a field
    form.addEventListener("input", (e) => {
      const field = e.target.closest(".field");
      if (field && field.classList.contains("has-error")) {
        field.classList.remove("has-error");
        e.target.removeAttribute("aria-invalid");
      }
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!validate()) return;

      const name = $("#fullName").value.trim();
      const phone = $("#phone").value.trim();
      const email = $("#email").value.trim();
      const note = $("#note").value;
      const license = selectedLicenseLabel();
      const reference = makeReference();

      const message = buildMessage({ name, phone, email, note, license });
      const waUrl = DG.waLink(message);

      saveContact({ name, phone, email });

      window.open(waUrl, "_blank", "noopener,noreferrer");
      DG.toast("Order message ready — press send in WhatsApp");

      orderSent = true;
      Cart.clear();
      showSuccess(reference, waUrl);
    });

    const clearBtn = $("#clearDetails");
    if (clearBtn) clearBtn.addEventListener("click", clearContact);

    const again = $("#successWa");
    if (again) {
      again.addEventListener("click", () => DG.toast("Opening WhatsApp…", "info"));
    }
  }

  /* -------------------------------- chrome ------------------------------- */

  function bindChrome() {
    const nav = $("#nav");
    const toTop = $("#toTop");

    const onScroll = () => {
      if (nav) nav.classList.toggle("is-scrolled", window.scrollY > 12);
      if (toTop) toTop.classList.toggle("is-visible", window.scrollY > 500);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if (toTop) {
      toTop.addEventListener("click", () =>
        window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" })
      );
    }
  }

  /* --------------------------------- boot -------------------------------- */

  function boot() {
    bindConfig();
    renderLicenses();
    loadContact();
    renderSummary();
    bindForm();
    bindChrome();
    Cart.subscribe(renderSummary);
    DG.renderIcons();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
