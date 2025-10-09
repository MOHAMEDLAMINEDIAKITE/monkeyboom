// assets/js/panier.js
// Panier - Monkey Boom (simple, matches Informations page storage)

(() => {
  const STORAGE = "monkeyCartV2"; // [{ name, price:number, qty:number, img?:string }]

  // ---------- Small helpers ----------
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const money = (v) => `${Number(v).toLocaleString("fr-FR")} GNF`;

  const getCart = () => {
    try {
      const raw = localStorage.getItem(STORAGE);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  };

  const setCart = (items) => {
    localStorage.setItem(
      STORAGE,
      JSON.stringify(Array.isArray(items) ? items : [])
    );
  };

  const removeAt = (i) => {
    const cart = getCart();
    cart.splice(i, 1);
    setCart(cart);
  };

  const updateQty = (i, qty) => {
    const cart = getCart();
    if (!cart[i]) return;
    const next = Math.max(0, Number(qty) || 0);
    if (next === 0) cart.splice(i, 1);
    else cart[i].qty = next;
    setCart(cart);
  };

  // ---------- Select a container to render items ----------
  function ensureListContainer() {
    const ids = ["#cartList", "#panierItems", "#cartItems", "#cart-content"];
    for (const id of ids) {
      const found = $(id);
      if (found) return found;
    }
    // Fallback: create #cartList under <main>
    let main = $("main");
    if (!main) main = document.body;
    let div = document.createElement("div");
    div.id = "cartList";
    div.className = "space-y-4";
    main.insertBefore(div, main.firstChild);
    return div;
  }

  // ---------- Render the modern Panier layout ----------
  function renderPanier() {
    const listEl = ensureListContainer();
    const subtotalEl = $("#subtotal");
    const totalEl = $("#total");
    const nextBtn = $("#nextBtn");

    const cart = getCart();
    listEl.innerHTML = "";

    if (!cart.length) {
      if (subtotalEl) subtotalEl.textContent = "0 GNF";
      if (totalEl) totalEl.textContent = "0 GNF";
      if (nextBtn) nextBtn.disabled = true;

      // Empty state
      const empty = document.createElement("div");
      empty.className = "bg-white rounded-2xl p-8 text-center shadow-md";
      empty.innerHTML = `
        <p class="text-gray-600 mb-4">Votre panier est vide 🫗</p>
        <a href="boutique.html" class="inline-block bg-[#FF8C42] text-white px-5 py-3 rounded-xl">Voir la boutique</a>
      `;
      listEl.appendChild(empty);
      return;
    }

    if (nextBtn) nextBtn.disabled = false;

    let subtotal = 0;
    cart.forEach((it, idx) => {
      const unit = Number(it.price) || 0;
      const qty = Number(it.qty) || 1;
      const line = unit * qty;
      subtotal += line;

      const row = document.createElement("article");
      row.className =
        "bg-white rounded-2xl p-4 flex items-center gap-4 shadow-md";
      row.innerHTML = `
        <img src="${
          it.img || ""
        }" alt="" class="w-20 h-20 object-contain rounded-lg bg-[#FFF0E5]">
        <div class="flex-1">
          <p class="font-medium text-[#8B4513]">${it.name}</p>
          <p class="text-sm text-gray-500">Prix unitaire : ${money(unit)}</p>
        </div>
        <div class="flex items-center gap-3">
          <button class="minus w-9 h-9 rounded-lg border">−</button>
          <span class="qty min-w-[24px] text-center">${qty}</span>
          <button class="plus w-9 h-9 rounded-lg border">+</button>
        </div>
        <div class="w-24 text-right font-semibold">${money(line)}</div>
        <button class="rm text-red-500 hover:underline" title="Supprimer">🗑️</button>
      `;

      row.querySelector(".minus").addEventListener("click", () => {
        const c = getCart();
        const current = Number(c[idx]?.qty) || 1;
        updateQty(idx, current - 1);
        renderPanier();
      });
      row.querySelector(".plus").addEventListener("click", () => {
        const c = getCart();
        const current = Number(c[idx]?.qty) || 1;
        updateQty(idx, current + 1);
        renderPanier();
      });
      row.querySelector(".rm").addEventListener("click", () => {
        removeAt(idx);
        renderPanier();
      });

      listEl.appendChild(row);
    });

    if (subtotalEl) subtotalEl.textContent = money(subtotal);
    if (totalEl) totalEl.textContent = money(subtotal); // livraison à convenir

    if (nextBtn) {
      nextBtn.onclick = () => {
        if (getCart().length) window.location.href = "informations.html";
      };
    }
  }

  // ---------- Render legacy table if that structure exists ----------
  function renderLegacyIfPresent() {
    const tbody = $("#cartTable tbody");
    const totalPriceEl = $("#totalPrice");
    if (!tbody || !totalPriceEl) return;

    const cart = getCart();
    tbody.innerHTML = "";
    let total = 0;

    cart.forEach((it, idx) => {
      const unit = Number(it.price) || 0;
      const qty = Number(it.qty) || 1;
      const line = unit * qty;
      total += line;

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${it.name}</td>
        <td>${money(unit)}</td>
        <td>x ${qty}</td>
        <td>${money(line)}</td>
        <td><button class="rm">❌</button></td>
      `;
      tr.querySelector(".rm").addEventListener("click", () => {
        removeAt(idx);
        renderLegacyIfPresent();
        renderPanier(); // keep both views in sync if both exist
      });
      tbody.appendChild(tr);
    });

    totalPriceEl.textContent = String(total);
  }

  // ---------- Boot ----------
  document.addEventListener("DOMContentLoaded", () => {
    // Hook "Ajouter au panier" buttons too (if Panier JS is shared on boutique)
    $$(".addToCartBtn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const name = btn.getAttribute("data-name");
        const price = Number(btn.getAttribute("data-price") || "0");
        const items = getCart();
        const i = items.findIndex(
          (x) => x.name === name && Number(x.price) === price
        );
        if (i >= 0) items[i].qty = (Number(items[i].qty) || 1) + 1;
        else items.push({ name, price, qty: 1 });
        setCart(items);
        renderPanier();
        renderLegacyIfPresent();
      });
    });

    renderPanier(); // modern layout
    renderLegacyIfPresent(); // legacy table (if present)
  });
})();
