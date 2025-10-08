/* main.js - interactions: menu mobile, panier (localStorage), filtres, formulaire, back-to-top */

document.addEventListener("DOMContentLoaded", () => {
  /* ---------- Helpers ---------- */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ---------- Year ---------- */
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Mobile menu ---------- */
  const mobileBtn = $("#mobile-menu-button");
  const mobileMenu = $("#mobile-menu");
  mobileBtn?.addEventListener("click", () => {
    const expanded = mobileBtn.getAttribute("aria-expanded") === "true";
    mobileBtn.setAttribute("aria-expanded", String(!expanded));
    mobileMenu.classList.toggle("hidden");
  });
  // close mobile menu on link click
  $$("#mobile-menu a").forEach((a) =>
    a.addEventListener("click", () => mobileMenu.classList.add("hidden"))
  );

  /* ---------- Cart (localStorage) ---------- */
  const CART_KEY = "mb_cart_v1";
  const cartCountEl = $("#cart-count");

  function getCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }
  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartBadge();
  }
  function updateCartBadge() {
    const total = getCart().reduce((s, it) => s + (it.qty || 0), 0);
    cartCountEl.textContent = total;
    cartCountEl.style.display = total > 0 ? "flex" : "none";
  }
  updateCartBadge();

  function addToCart(item) {
    const cart = getCart();
    const found = cart.find((i) => i.id === item.id);
    if (found) found.qty += item.qty;
    else cart.push(item);
    saveCart(cart);
    showToast(`${item.name} ajouté au panier (${item.qty}).`);
  }

  /* simple toast */
  function showToast(msg) {
    const t = document.createElement("div");
    t.className =
      "fixed bottom-6 left-1/2 transform -translate-x-1/2 bg-gray-900 text-white px-4 py-2 rounded shadow-lg z-50";
    t.style.opacity = "0";
    t.textContent = msg;
    document.body.appendChild(t);
    requestAnimationFrame(() => (t.style.opacity = "1"));
    setTimeout(() => {
      t.style.opacity = "0";
      t.addEventListener("transitionend", () => t.remove());
    }, 2000);
  }

  /* Bind add-to-cart buttons (static and dynamic) */
  function bindAddButtons(ctx = document) {
    $$(".add-to-cart, .btn-add", ctx).forEach((btn) => {
      if (btn.dataset.bound) return;
      btn.dataset.bound = "1";
      btn.addEventListener("click", () => {
        const id = btn.dataset.id || btn.closest("[data-id]")?.dataset?.id;
        const name =
          btn.dataset.name || btn.closest("[data-id]")?.dataset?.name;
        const price = parseFloat(
          btn.dataset.price || btn.closest("[data-id]")?.dataset?.price || 0
        );
        if (!id || !name) return;
        addToCart({ id: String(id), name, price, qty: 1 });
      });
    });
  }
  bindAddButtons();

  /* ---------- Category filtering ---------- */
  const categoryButtons = $$("#category-filters .category-btn");
  const productsGrid = $("#products-grid");

  function setActiveCategory(btn) {
    categoryButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
  }

  categoryButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      setActiveCategory(btn);
      const cat = btn.dataset.category;
      // show/hide product cards by data-category attribute
      $$(".candy-card", productsGrid).forEach((card) => {
        const c = card.dataset.category || "all";
        if (cat === "all" || c === cat) card.style.display = "";
        else card.style.display = "none";
      });
    });
  });

  /* ---------- Contact form validation ---------- */
  const contactForm = $("#contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = $("#name");
      const email = $("#email");
      const message = $("#message");
      let ok = true;

      // reset errors
      $$(".field-error").forEach((el) => el.classList.add("hidden"));

      if (!name.value.trim()) {
        $("#err-name").classList.remove("hidden");
        ok = false;
      }
      if (!/^\S+@\S+\.\S+$/.test(email.value.trim())) {
        $("#err-email").classList.remove("hidden");
        ok = false;
      }
      if (!message.value.trim()) {
        $("#err-message").classList.remove("hidden");
        ok = false;
      }

      if (!ok) return;

      // simulate sending
      showToast("Message envoyé — merci !");
      contactForm.reset();
    });
  }

  /* ---------- Back to top ---------- */
  const backBtn = $("#back-to-top");
  window.addEventListener("scroll", () => {
    if (window.scrollY > 300) backBtn.classList.remove("hidden");
    else backBtn.classList.add("hidden");
  });
  backBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* ---------- Initial dynamic product injection (optional) ----------
     If tu veux charger dynamiquement plus de produits tu peux ajouter ici un array de produits.
     Pour l'instant on bind simplement les boutons existants.
  */
  bindAddButtons();

  /* Accessibility: handle keyboard for cart icon (open future modal) */
  const cartIcon = $("#cart-icon");
  cartIcon?.addEventListener("click", () => {
    // placeholder - could open modal
    const cart = getCart();
    if (cart.length === 0) showToast("Votre panier est vide.");
    else {
      // display simple summary
      const lines = cart.map((i) => `${i.name} x${i.qty}`).join("\n");
      alert(`Panier:\n${lines}`);
    }
  });

  // ensure cart badge initial state
  updateCartBadge();
});
