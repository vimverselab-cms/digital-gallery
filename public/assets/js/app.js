/* ============================================================
   APP.JS — landing page behaviour.
   Gallery rendering, filters/search/sort, 3D tilt, lightbox,
   cart drawer, config bindings, scroll effects.
   ============================================================ */

(function () {
  "use strict";

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const esc = DG.escapeHtml;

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
    $$("[data-location]").forEach((el) => (el.textContent = CONFIG.locationNote));
    $$("[data-refund]").forEach((el) => (el.textContent = CONFIG.refundNote));
    $$("[data-footer-note]").forEach((el) => (el.textContent = CONFIG.footerNote));
    $$("[data-payment-note]").forEach((el) => (el.textContent = CONFIG.paymentNote));

    const yearEl = $("#year");
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    const badges = $("#payBadges");
    if (badges) {
      badges.innerHTML = CONFIG.paymentMethods
        .map((m) => '<span class="pay-badge">' + esc(m) + "</span>")
        .join("");
    }

    $$("[data-social]").forEach((link) => {
      const key = link.dataset.social;
      if (CONFIG.socials[key]) link.setAttribute("href", CONFIG.socials[key]);
    });

    $$("[data-license-label]").forEach((el) => {
      const lic = CONFIG.licenses[Number(el.dataset.licenseLabel)];
      if (lic) el.textContent = lic.label;
    });

    $$("[data-license-note]").forEach((el) => {
      const lic = CONFIG.licenses[Number(el.dataset.licenseNote)];
      if (lic) el.textContent = lic.note;
    });

    if (document.title.indexOf("LUMEN STUDIO") === 0) {
      document.title = CONFIG.brandName + " — Premium Images, 3D Designs & PSD";
    }
  }

  /* ---------------------------- whatsapp links --------------------------- */

  function bindWhatsApp() {
    $$(".wa-chat").forEach((link) => {
      const message = link.dataset.waMsg || CONFIG.whatsappMessage;
      link.setAttribute("href", DG.waLink(message));
      link.setAttribute("target", "_blank");
      link.setAttribute("rel", "noopener noreferrer");
    });
  }

  /* ------------------------------- nav / ui ------------------------------ */

  function bindChrome() {
    const nav = $("#nav");
    const toTop = $("#toTop");
    const onScroll = () => {
      if (nav) nav.classList.toggle("is-scrolled", window.scrollY > 12);
      if (toTop) toTop.classList.toggle("is-visible", window.scrollY > 600);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if (toTop) {
      toTop.addEventListener("click", () =>
        window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" })
      );
    }

    const menuBtn = $("#menuBtn");
    const mobileMenu = $("#mobileMenu");
    if (menuBtn && mobileMenu) {
      menuBtn.addEventListener("click", () => {
        const open = mobileMenu.classList.toggle("is-open");
        menuBtn.setAttribute("aria-expanded", String(open));
        menuBtn.innerHTML = '<i data-lucide="' + (open ? "x" : "menu") + '"></i>';
        DG.renderIcons();
      });
      mobileMenu.addEventListener("click", (e) => {
        if (e.target.closest("a")) {
          mobileMenu.classList.remove("is-open");
          menuBtn.setAttribute("aria-expanded", "false");
          menuBtn.innerHTML = '<i data-lucide="menu"></i>';
          DG.renderIcons();
        }
      });
    }
  }

  /* ------------------------------ hero parallax -------------------------- */

  function bindHero() {
    const stage = $("#heroStage");
    if (!stage || reduceMotion || !finePointer) return;

    let frame = null;
    stage.addEventListener("pointermove", (e) => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = null;
        const rect = stage.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        stage.style.setProperty("--mx", (x * 2).toFixed(3));
        stage.style.setProperty("--my", (y * 2).toFixed(3));
      });
    });

    stage.addEventListener("pointerleave", () => {
      stage.style.setProperty("--mx", "0");
      stage.style.setProperty("--my", "0");
    });
  }

  /* --------------------------------- tilt -------------------------------- */

  function initTilt(scope) {
    if (reduceMotion || !finePointer) return;
    $$(".tilt", scope || document).forEach((el) => {
      if (el.dataset.tiltBound) return;
      el.dataset.tiltBound = "1";

      el.addEventListener("pointermove", (e) => {
        const rect = el.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        el.classList.add("is-tilting");
        el.style.setProperty("--ry", ((px - 0.5) * 10).toFixed(2) + "deg");
        el.style.setProperty("--rx", ((0.5 - py) * 9).toFixed(2) + "deg");
        el.style.setProperty("--gx", (px * 100).toFixed(1) + "%");
        el.style.setProperty("--gy", (py * 100).toFixed(1) + "%");
      });

      el.addEventListener("pointerleave", () => {
        el.classList.remove("is-tilting");
        el.style.setProperty("--ry", "0deg");
        el.style.setProperty("--rx", "0deg");
      });
    });
  }

  /* ------------------------------ reveal --------------------------------- */

  let revealObserver = null;

  function observeReveals(scope) {
    const nodes = $$(".reveal", scope || document).filter((n) => !n.dataset.revealed);
    if (reduceMotion || !("IntersectionObserver" in window)) {
      nodes.forEach((n) => {
        n.dataset.revealed = "1";
        n.classList.add("is-in");
      });
      return;
    }

    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.dataset.revealed = "1";
            entry.target.classList.add("is-in");
            revealObserver.unobserve(entry.target);
          });
        },
        { threshold: 0.06, rootMargin: "0px 0px -30px 0px" }
      );
    }

    nodes.forEach((n) => revealObserver.observe(n));
  }

  /* ------------------------------ gallery state -------------------------- */

  const PAGE_SIZE = 6;
  const state = { filter: "All", query: "", sort: "newest", shown: PAGE_SIZE };
  const grid = $("#galleryGrid");
  const emptyBox = $("#galleryEmpty");
  const loadMoreBtn = $("#loadMore");
  const resultsText = $("#resultsText");
  const tabs = $$(".tab");

  let lightboxList = [];
  let lightboxIndex = 0;

  function ratioFor(product) {
    return product.aspect ? Math.min(Math.max(product.aspect, 0.55), 1.5) : 1;
  }

  function badgeClass(type) {
    if (type === "PSD") return " t-psd";
    if (type === "3D Design" || type === "3D Mockup") return " t-3d";
    return "";
  }

  /* Mix the catalogue types so the default view feels like a curated
     gallery instead of one category after another. */
  function interleave(list) {
    const order = ["Image", "3D Design", "3D Mockup", "PSD"];
    const buckets = {};
    order.forEach((t) => (buckets[t] = []));
    list.forEach((p) => {
      if (buckets[p.type]) buckets[p.type].push(p);
    });

    const mixed = [];
    let row = 0;
    while (mixed.length < list.length) {
      let added = false;
      order.forEach((t) => {
        if (buckets[t][row]) {
          mixed.push(buckets[t][row]);
          added = true;
        }
      });
      if (!added) break;
      row++;
    }

    // never drop a product type we didn't expect
    const seen = {};
    mixed.forEach((p) => (seen[p.id] = true));
    list.forEach((p) => {
      if (!seen[p.id]) mixed.push(p);
    });

    return mixed;
  }

  function filteredProducts() {
    let list = PRODUCTS.slice();

    if (state.filter !== "All") {
      list = list.filter((p) => p.type === state.filter);
    }

    const q = state.query.trim().toLowerCase();
    if (q) {
      list = list.filter((p) =>
        [p.title, p.type, p.description, p.format, p.tags.join(" ")]
          .join(" ")
          .toLowerCase()
          .includes(q)
      );
    }

    if (state.sort === "price-low") list.sort((a, b) => a.price - b.price);
    else if (state.sort === "price-high") list.sort((a, b) => b.price - a.price);
    else if (state.filter === "All") list = interleave(list);

    return list;
  }

  function cardHTML(product, index) {
    const added = Cart.has(product.id);
    return (
      '<article class="card tilt reveal" style="--ar:' + ratioFor(product) + ";--i:" + (index % 6) + '"' +
      ' data-id="' + esc(product.id) + '" role="button" tabindex="0"' +
      ' aria-label="Preview ' + esc(product.title) + '">' +
        '<div class="card-media">' +
          '<img src="' + esc(product.image) + '" alt="' + esc(product.title) + ' preview"' +
          ' loading="lazy" decoding="async" draggable="false"' +
          ' data-title="' + esc(product.title) + '" data-type="' + esc(product.type) + '"' +
          ' onerror="DG.imgFallback(this)">' +
          '<span class="wm" aria-hidden="true"><span>PREVIEW</span></span>' +
          '<span class="badge-type' + badgeClass(product.type) + '">' + esc(product.type) + "</span>" +
        "</div>" +
        '<div class="card-body">' +
          '<div class="card-meta"><span>' + esc(product.format.split(" / ")[0]) + "</span><span>" +
            esc(product.resolution) + "</span></div>" +
          '<h3 class="card-title">' + esc(product.title) + "</h3>" +
          '<div class="card-foot">' +
            '<span class="price">' + DG.formatPrice(product.price) + "<small>BDT</small></span>" +
            '<button class="btn-add' + (added ? " is-added" : "") + '" data-add="' + esc(product.id) + '"' +
              ' aria-label="' + (added ? "Already in bag" : "Add " + esc(product.title) + " to bag") + '">' +
              '<i data-lucide="' + (added ? "check" : "plus") + '"></i>' +
              "<span>" + (added ? "Added" : "Add to bag") + "</span>" +
            "</button>" +
          "</div>" +
        "</div>" +
      "</article>"
    );
  }

  function renderGallery() {
    if (!grid) return;
    const list = filteredProducts();
    const visible = list.slice(0, state.shown);

    grid.innerHTML = visible.map(cardHTML).join("");
    grid.hidden = visible.length === 0;

    if (emptyBox) {
      const isEmpty = visible.length === 0;
      emptyBox.hidden = !isEmpty;
      emptyBox.innerHTML = isEmpty
        ? '<div class="empty-state"><i data-lucide="search-x"></i>' +
          "<p>No assets match that search. Try a different keyword or category.</p>" +
          '<button class="btn btn-ghost" id="resetFilters" style="margin-top:16px;">' +
          '<i data-lucide="rotate-ccw"></i> Reset filters</button></div>'
        : "";
    }

    if (loadMoreBtn) loadMoreBtn.hidden = visible.length >= list.length || list.length === 0;

    if (resultsText) {
      const label = state.filter === "All" ? "assets" : state.filter.toLowerCase() + " assets";
      resultsText.innerHTML =
        "Showing <strong>" + visible.length + "</strong> of " + list.length + " " + label;
    }

    initTilt(grid);
    observeReveals(grid);
    DG.renderIcons();

    const reset = $("#resetFilters");
    if (reset) {
      reset.addEventListener("click", () => {
        state.query = "";
        state.filter = "All";
        state.shown = PAGE_SIZE;
        const search = $("#searchInput");
        if (search) search.value = "";
        syncTabs();
        renderGallery();
      });
    }
  }

  function syncTabs() {
    tabs.forEach((tab) => {
      const active = tab.dataset.filter === state.filter;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
    });
  }

  function setFilter(type, scroll) {
    state.filter = type;
    state.shown = PAGE_SIZE;
    syncTabs();
    renderGallery();
    if (scroll) {
      const gallery = $("#gallery");
      if (gallery) gallery.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    }
  }

  function bindGallery() {
    if (!grid) return;

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => setFilter(tab.dataset.filter, false));
    });

    const search = $("#searchInput");
    if (search) {
      let timer = null;
      search.addEventListener("input", () => {
        clearTimeout(timer);
        timer = setTimeout(() => {
          state.query = search.value;
          state.shown = PAGE_SIZE;
          renderGallery();
        }, 140);
      });
    }

    const sortSelect = $("#sortSelect");
    if (sortSelect) {
      sortSelect.addEventListener("change", () => {
        state.sort = sortSelect.value;
        state.shown = PAGE_SIZE;
        renderGallery();
      });
    }

    if (loadMoreBtn) {
      loadMoreBtn.addEventListener("click", () => {
        state.shown += PAGE_SIZE;
        renderGallery();
        DG.toast("More assets loaded", "info");
      });
    }

    grid.addEventListener("click", (e) => {
      const addBtn = e.target.closest("[data-add]");
      if (addBtn) {
        e.stopPropagation();
        addToBag(addBtn.dataset.add);
        return;
      }
      const card = e.target.closest(".card");
      if (card) openLightbox(card.dataset.id);
    });

    grid.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      if (e.target.closest("[data-add]")) return;
      const card = e.target.closest(".card");
      if (!card) return;
      e.preventDefault();
      openLightbox(card.dataset.id);
    });

    $$("[data-cat]").forEach((tile) => {
      tile.addEventListener("click", () => setFilter(tile.dataset.cat, true));
    });

    $$("[data-cat-link]").forEach((link) => {
      link.addEventListener("click", () => setFilter(link.dataset.catLink, true));
    });

    const navSearch = $("#navSearch");
    if (navSearch) {
      navSearch.addEventListener("click", () => {
        const gallery = $("#gallery");
        if (gallery) gallery.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
        setTimeout(() => {
          const input = $("#searchInput");
          if (input) input.focus({ preventScroll: true });
        }, reduceMotion ? 0 : 420);
      });
    }

    $$("[data-count]").forEach((el) => {
      el.textContent = PRODUCTS.filter((p) => p.type === el.dataset.count).length;
    });
  }

  /* ------------------------------ featured strip ------------------------- */

  function renderFeatured() {
    const strip = $("#featuredStrip");
    if (!strip) return;
    const featured = PRODUCTS.filter((p) => p.featured).slice(0, 8);
    strip.innerHTML = featured.map((p, i) => cardHTML(p, i)).join("");

    strip.addEventListener("click", (e) => {
      const addBtn = e.target.closest("[data-add]");
      if (addBtn) {
        e.stopPropagation();
        addToBag(addBtn.dataset.add);
        return;
      }
      const card = e.target.closest(".card");
      if (card) openLightbox(card.dataset.id);
    });

    const scrollBy = (dir) => {
      strip.scrollBy({ left: dir * 300, behavior: reduceMotion ? "auto" : "smooth" });
    };
    const prev = $("#stripPrev");
    const next = $("#stripNext");
    if (prev) prev.addEventListener("click", () => scrollBy(-1));
    if (next) next.addEventListener("click", () => scrollBy(1));

    initTilt(strip);
    observeReveals(strip);
    DG.renderIcons();
  }

  /* ------------------------------- lightbox ------------------------------ */

  const lightbox = $("#lightbox");
  let lastFocused = null;

  function specRow(label, value) {
    return "<div class=\"spec\"><dt>" + esc(label) + "</dt><dd>" + esc(value) + "</dd></div>";
  }

  function renderLightbox() {
    const product = lightboxList[lightboxIndex];
    if (!product) return;

    const img = $("#lbImage");
    if (img) {
      delete img.dataset.fallbackTried;
      delete img.dataset.placeholderTried;
      img.dataset.title = product.title;
      img.dataset.type = product.type;
      img.src = DG.largeImage(product.image);
      img.alt = product.title + " preview";
    }

    const set = (id, text) => {
      const el = $("#" + id);
      if (el) el.textContent = text;
    };

    set("lbType", product.type);
    set("lbTitle", product.title);
    set("lbDesc", product.description);
    set("lbPrice", DG.formatPrice(product.price));
    set("lbLicense", product.license);
    set("lbCounter", lightboxIndex + 1 + " / " + lightboxList.length);

    const badge = $("#lbType");
    if (badge) badge.className = "lb-type" + badgeClass(product.type);

    const specs = $("#lbSpecs");
    if (specs) {
      specs.innerHTML =
        specRow("Format", product.format) +
        specRow("Resolution", product.resolution) +
        specRow("File size", product.fileSize) +
        specRow("License", product.license) +
        specRow("Delivery", "WhatsApp link after payment");
    }

    const tags = $("#lbTags");
    if (tags) {
      tags.innerHTML = product.tags.map((t) => '<span class="tag">' + esc(t) + "</span>").join("");
    }

    syncLightboxButton();
  }

  function syncLightboxButton() {
    const btn = $("#lbAdd");
    if (!btn) return;
    const product = lightboxList[lightboxIndex];
    if (!product) return;
    const added = Cart.has(product.id);
    btn.classList.toggle("is-added", added);
    btn.innerHTML =
      '<i data-lucide="' + (added ? "check" : "shopping-bag") + '"></i><span>' +
      (added ? "Already in bag" : "Add to bag") +
      "</span>";
    btn.dataset.add = product.id;
    DG.renderIcons();
  }

  function openLightbox(id) {
    if (!lightbox) return;
    let list = filteredProducts();
    let index = list.findIndex((p) => p.id === id);

    // card opened from the featured strip (not part of the current filter)
    if (index < 0) {
      list = PRODUCTS.slice();
      index = list.findIndex((p) => p.id === id);
    }

    lightboxList = list.length ? list : PRODUCTS.slice();
    lightboxIndex = index >= 0 ? index : 0;

    lastFocused = document.activeElement;
    renderLightbox();
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
    const closeBtn = $("#lbClose");
    if (closeBtn) closeBtn.focus({ preventScroll: true });
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("no-scroll");
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus({ preventScroll: true });
    }
  }

  function stepLightbox(dir) {
    if (!lightboxList.length) return;
    lightboxIndex = (lightboxIndex + dir + lightboxList.length) % lightboxList.length;
    renderLightbox();
  }

  function bindLightbox() {
    if (!lightbox) return;

    const closeBtn = $("#lbClose");
    const prevBtn = $("#lbPrev");
    const nextBtn = $("#lbNext");
    const addBtn = $("#lbAdd");

    if (closeBtn) closeBtn.addEventListener("click", closeLightbox);
    if (prevBtn) prevBtn.addEventListener("click", () => stepLightbox(-1));
    if (nextBtn) nextBtn.addEventListener("click", () => stepLightbox(1));

    if (addBtn) {
      addBtn.addEventListener("click", () => {
        const product = lightboxList[lightboxIndex];
        if (product) addToBag(product.id);
        syncLightboxButton();
      });
    }

    // click the dark area (outside the shell) closes
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    // touch swipe
    let startX = 0;
    let startY = 0;
    lightbox.addEventListener(
      "touchstart",
      (e) => {
        startX = e.changedTouches[0].clientX;
        startY = e.changedTouches[0].clientY;
      },
      { passive: true }
    );
    lightbox.addEventListener(
      "touchend",
      (e) => {
        const dx = e.changedTouches[0].clientX - startX;
        const dy = e.changedTouches[0].clientY - startY;
        if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          stepLightbox(dx > 0 ? -1 : 1);
        }
      },
      { passive: true }
    );
  }

  /* -------------------------------- cart drawer -------------------------- */

  const drawer = $("#cartDrawer");
  const overlay = $("#cartOverlay");

  function openDrawer() {
    if (!drawer) return;
    renderDrawer();
    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    if (overlay) overlay.classList.add("is-open");
    document.body.classList.add("no-scroll");
    const bagBtn = $("#bagBtn");
    if (bagBtn) bagBtn.setAttribute("aria-expanded", "true");
    const close = $("#drawerClose");
    if (close) close.focus({ preventScroll: true });
  }

  function closeDrawer() {
    if (!drawer) return;
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    if (overlay) overlay.classList.remove("is-open");
    if (!lightbox || !lightbox.classList.contains("is-open")) {
      document.body.classList.remove("no-scroll");
    }
    const bagBtn = $("#bagBtn");
    if (bagBtn) bagBtn.setAttribute("aria-expanded", "false");
  }

  function renderDrawer() {
    const items = Cart.items();
    const count = items.length;

    const badge = $("#bagCount");
    if (badge) {
      badge.textContent = count;
      badge.hidden = count === 0;
    }

    const drawerCount = $("#drawerCount");
    if (drawerCount) drawerCount.textContent = count + (count === 1 ? " item" : " items");

    const itemsEl = $("#drawerItems");
    if (itemsEl) itemsEl.textContent = count;

    const totalEl = $("#drawerTotal");
    if (totalEl) totalEl.textContent = DG.formatPrice(Cart.total());

    const body = $("#drawerBody");
    if (body) {
      body.innerHTML = count
        ? items
            .map(
              (p) =>
                '<div class="cart-item">' +
                  '<img src="' + esc(p.image) + '" alt="' + esc(p.title) + '" loading="lazy" decoding="async"' +
                    ' data-title="' + esc(p.title) + '" data-type="' + esc(p.type) + '"' +
                    ' onerror="DG.imgFallback(this)">' +
                  "<div>" +
                    '<span class="ci-type">' + esc(p.type) + "</span>" +
                    "<h4>" + esc(p.title) + "</h4>" +
                    '<span class="ci-price">' + DG.formatPrice(p.price) + "</span>" +
                  "</div>" +
                  '<button class="ci-remove" data-remove="' + esc(p.id) + '" aria-label="Remove ' +
                    esc(p.title) + ' from bag"><i data-lucide="trash-2"></i></button>' +
                "</div>"
            )
            .join("")
        : '<div class="drawer-empty">' +
            '<span class="ring"><i data-lucide="shopping-bag"></i></span>' +
            "<p>Your bag is empty. Browse the gallery and add a few assets.</p>" +
            '<a class="btn btn-ghost" href="#gallery" id="drawerBrowse" style="margin-top:6px;">' +
            '<i data-lucide="layout-grid"></i> Browse gallery</a></div>';
    }

    const checkoutBtn = $("#checkoutBtn");
    if (checkoutBtn) {
      checkoutBtn.classList.toggle("is-disabled", count === 0);
      if (count === 0) checkoutBtn.setAttribute("aria-disabled", "true");
      else checkoutBtn.removeAttribute("aria-disabled");
    }

    const browse = $("#drawerBrowse");
    if (browse) browse.addEventListener("click", () => closeDrawer());

    syncAddButtons();
    DG.renderIcons();
  }

  function syncAddButtons() {
    $$("[data-add]").forEach((btn) => {
      const id = btn.dataset.add;
      const added = Cart.has(id);
      const inLightbox = !!btn.closest(".lb-buy");
      btn.classList.toggle("is-added", added);
      btn.innerHTML =
        '<i data-lucide="' + (added ? "check" : inLightbox ? "shopping-bag" : "plus") + '"></i>' +
        "<span>" + (added ? (inLightbox ? "Already in bag" : "Added") : "Add to bag") + "</span>";
      btn.setAttribute("aria-label", (added ? "Already in bag: " : "Add to bag: ") + id);
    });
    DG.renderIcons();
  }

  function addToBag(id) {
    const product = PRODUCTS.find((p) => p.id === id);
    if (!product) return;
    const result = Cart.add(id);

    if (result === "added") {
      DG.toast("Added to bag — " + product.title);
      const badge = $("#bagCount");
      if (badge && typeof badge.animate === "function" && !reduceMotion) {
        badge.animate(
          [
            { transform: "scale(1)" },
            { transform: "scale(1.35)" },
            { transform: "scale(1)" }
          ],
          { duration: 380, easing: "ease-out" }
        );
      }
      if (drawer && drawer.classList.contains("is-open")) renderDrawer();
    } else if (result === "exists") {
      DG.toast("Already in your bag", "info");
    }
  }

  function bindCart() {
    const bagBtn = $("#bagBtn");
    const closeBtn = $("#drawerClose");
    const body = $("#drawerBody");

    if (bagBtn) bagBtn.addEventListener("click", openDrawer);
    if (closeBtn) closeBtn.addEventListener("click", closeDrawer);
    if (overlay) overlay.addEventListener("click", closeDrawer);

    if (body) {
      body.addEventListener("click", (e) => {
        const remove = e.target.closest("[data-remove]");
        if (!remove) return;
        const product = PRODUCTS.find((p) => p.id === remove.dataset.remove);
        Cart.remove(remove.dataset.remove);
        DG.toast("Removed from bag", "info");
        renderDrawer();
        syncLightboxButton();
        if (product) {
          $$('[data-add="' + product.id + '"]').forEach((b) => b.classList.remove("is-added"));
        }
      });
    }

    Cart.subscribe(() => {
      renderDrawer();
      syncLightboxButton();
    });

    $("#checkoutBtn") &&
      $("#checkoutBtn").addEventListener("click", (e) => {
        if (Cart.count() === 0) {
          e.preventDefault();
          DG.toast("Your bag is empty", "error");
        }
      });

    renderDrawer();
  }

  /* --------------------------------- FAQ --------------------------------- */

  function bindFaq() {
    const list = $("#faqList");
    if (!list) return;
    list.addEventListener("click", (e) => {
      const btn = e.target.closest(".faq-q");
      if (!btn) return;
      const item = btn.closest(".faq-item");
      const isOpen = item.classList.contains("is-open");

      $$(".faq-item", list).forEach((other) => {
        other.classList.remove("is-open");
        const q = other.querySelector(".faq-q");
        if (q) q.setAttribute("aria-expanded", "false");
      });

      if (!isOpen) {
        item.classList.add("is-open");
        btn.setAttribute("aria-expanded", "true");
      }
    });
  }

  /* --------------------------- newsletter capture ------------------------ */

  function bindNewsletter() {
    const btn = $("#waJoin");
    const input = $("#waUpdates");
    if (!btn || !input) return;

    btn.addEventListener("click", () => {
      const value = input.value.trim();
      if (!/^(\+?880|0)1[3-9]\d{8}$/.test(value.replace(/[\s-]/g, ""))) {
        DG.toast("Enter a valid WhatsApp number (01XXXXXXXXX)", "error");
        input.focus();
        return;
      }
      const msg =
        "Hi, please add me to your new design updates. My WhatsApp number: " + value;
      window.open(DG.waLink(msg), "_blank", "noopener");
      input.value = "";
    });
  }

  /* ------------------------ preview image protection --------------------- */

  function bindPreviewProtection() {
    const selector = ".card-media img, .lb-media img, .float-card img, .cart-item img";

    document.addEventListener("contextmenu", (e) => {
      if (e.target.closest(selector)) e.preventDefault();
    });

    document.addEventListener("dragstart", (e) => {
      if (e.target.closest(selector)) e.preventDefault();
    });

    // stop long-press "save image" menu on touch devices
    document.addEventListener(
      "touchstart",
      (e) => {
        const img = e.target.closest(selector);
        if (img) img.style.webkitTouchCallout = "none";
      },
      { passive: true }
    );
  }

  /* ----------------------------- global keys ----------------------------- */

  function bindKeys() {
    document.addEventListener("keydown", (e) => {
      const lightboxOpen = lightbox && lightbox.classList.contains("is-open");

      if (lightboxOpen) {
        if (e.key === "Escape") closeLightbox();
        else if (e.key === "ArrowLeft") stepLightbox(-1);
        else if (e.key === "ArrowRight") stepLightbox(1);
        else if (e.key === "Tab") {
          // keep focus inside the dialog
          const focusables = $$("button, a[href], input, select, textarea", lightbox).filter(
            (el) => el.offsetParent !== null
          );
          if (!focusables.length) return;
          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
        return;
      }

      if (e.key === "Escape" && drawer && drawer.classList.contains("is-open")) {
        closeDrawer();
      }
    });
  }

  /* --------------------------------- boot -------------------------------- */

  function boot() {
    bindConfig();
    bindWhatsApp();
    bindChrome();
    bindHero();
    bindGallery();
    renderGallery();
    renderFeatured();
    bindLightbox();
    bindCart();
    bindFaq();
    bindNewsletter();
    bindPreviewProtection();
    bindKeys();
    initTilt(document);
    observeReveals(document);
    DG.renderIcons();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
