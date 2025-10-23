// Neo Shop - E-commerce interactions
(function() {
  // Product catalog
  /** @type {Array<{id:string,name:string,price:number,category:string,rating:number,inStock:boolean,emoji:string,description:string}>} */
  const products = [
    { id: 'w1', name: "Apex Chrono", price: 199, category: 'Watches', rating: 4.6, inStock: true, emoji: '⌚', description: 'Minimal chronograph with sapphire glass.' },
    { id: 'w2', name: "Pulse Pro", price: 149, category: 'Watches', rating: 4.3, inStock: true, emoji: '⌚', description: 'Fitness smart watch with AMOLED.' },
    { id: 'p1', name: "Nova Phone X", price: 699, category: 'Phones', rating: 4.8, inStock: true, emoji: '📱', description: 'Flagship performance, stunning display.' },
    { id: 'p2', name: "Aura Mini", price: 299, category: 'Phones', rating: 4.4, inStock: true, emoji: '📱', description: 'Compact power, all-day battery.' },
    { id: 'l1', name: "QuantumBook 14", price: 1199, category: 'Laptops', rating: 4.7, inStock: true, emoji: '💻', description: 'Ultra-portable performance laptop.' },
    { id: 'l2', name: "DevStation 16", price: 1599, category: 'Laptops', rating: 4.9, inStock: true, emoji: '💻', description: 'Creator-grade powerhouse.' },
    { id: 'a1', name: "Sonic Buds", price: 89, category: 'Audio', rating: 4.2, inStock: true, emoji: '🎧', description: 'True wireless with ANC.' },
    { id: 'a2', name: "BassBeam Speaker", price: 129, category: 'Audio', rating: 4.5, inStock: true, emoji: '🔊', description: 'Room-filling portable speaker.' },
    { id: 'x1', name: "Flux Charger 30W", price: 25, category: 'Accessories', rating: 4.4, inStock: true, emoji: '⚡', description: 'Fast USB‑C wall charger.' },
    { id: 'x2', name: "Nimbus Case", price: 19, category: 'Accessories', rating: 4.3, inStock: true, emoji: '🧳', description: 'Impact-resistant phone case.' },
    { id: 'x3', name: "Glide Mouse", price: 49, category: 'Accessories', rating: 4.1, inStock: true, emoji: '🖱️', description: 'Ergonomic, silent clicks.' },
    { id: 'x4', name: "Orbit Stand", price: 39, category: 'Accessories', rating: 4.0, inStock: true, emoji: '🛸', description: 'Adjustable phone/laptop stand.' }
  ];

  // State
  let selectedCategory = 'All';
  let searchQuery = '';
  let sortBy = 'featured';
  /** @type {Array<{id:string,qty:number}>} */
  let cart = [];

  // Elements
  const productGrid = document.getElementById('productGrid');
  const categoryChips = document.getElementById('categoryChips');
  const searchInput = document.getElementById('searchInput');
  const sortSelect = document.getElementById('sortSelect');
  const openCartBtn = document.getElementById('openCartBtn');
  const closeCartBtn = document.getElementById('closeCartBtn');
  const cartDrawer = document.getElementById('cartDrawer');
  const cartBackdrop = document.getElementById('cartBackdrop');
  const cartItemsContainer = document.getElementById('cartItems');
  const cartSubtotalEl = document.getElementById('cartSubtotal');
  const cartCountEl = document.getElementById('cartCount');
  const clearCartBtn = document.getElementById('clearCartBtn');
  const checkoutBtn = document.getElementById('checkoutBtn');

  // Utils
  const money = (n) => `$${n.toFixed(2)}`;
  const loadCart = () => {
    try {
      const saved = localStorage.getItem('neo_cart');
      cart = saved ? JSON.parse(saved) : [];
    } catch {
      cart = [];
    }
  };
  const saveCart = () => localStorage.setItem('neo_cart', JSON.stringify(cart));

  const getCartItem = (id) => cart.find((c) => c.id === id);
  const setCartQty = (id, qty) => {
    const existing = getCartItem(id);
    if (existing) {
      existing.qty = qty;
    } else {
      cart.push({ id, qty });
    }
    if (qty <= 0) {
      cart = cart.filter((c) => c.id !== id);
    }
    saveCart();
    renderCart();
    updateCartCountBadge();
  };

  const addToCart = (id, delta = 1) => {
    const existing = getCartItem(id);
    const newQty = (existing?.qty || 0) + delta;
    setCartQty(id, newQty);
    // Small feedback animation on button
    const btn = document.querySelector(`[data-add="${id}"]`);
    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Added ✓';
      setTimeout(() => {
        btn.disabled = false;
        btn.textContent = 'Add to Cart';
      }, 800);
    }
  };

  const filteredAndSortedProducts = () => {
    let list = products.filter((p) => p.inStock);
    if (selectedCategory !== 'All') list = list.filter((p) => p.category === selectedCategory);
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q));
    }
    switch (sortBy) {
      case 'price-asc':
        list.sort((a, b) => a.price - b.price); break;
      case 'price-desc':
        list.sort((a, b) => b.price - a.price); break;
      case 'rating-desc':
        list.sort((a, b) => b.rating - a.rating); break;
      default:
        // featured: by rating then price
        list.sort((a, b) => (b.rating - a.rating) || (a.price - b.price));
    }
    return list;
  };

  // Rendering
  const renderProducts = () => {
    const list = filteredAndSortedProducts();
    productGrid.innerHTML = list.map((p) => {
      const inCartQty = getCartItem(p.id)?.qty || 0;
      return `
        <div class="product-card glass p-4 rounded-2xl flex flex-col">
          <div class="relative h-44 mb-4 rounded-xl bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center text-7xl">
            <span>${p.emoji}</span>
            <span class="absolute top-2 left-2 px-2 py-0.5 text-xs rounded-full bg-indigo-600/30 border border-[var(--border)]">${p.category}</span>
            ${p.rating ? `<span class=\"absolute top-2 right-2 text-yellow-400\">⭐ ${p.rating.toFixed(1)}</span>` : ''}
          </div>
          <div class="flex-1">
            <h3 class="text-lg font-bold">${p.name}</h3>
            <p class="text-slate-400 text-sm mb-3">${p.description}</p>
            <div class="flex items-center justify-between">
              <div class="text-2xl font-extrabold text-indigo-400">${money(p.price)}</div>
              ${inCartQty > 0 ? `<div class=\"text-sm text-green-400\">In cart: ${inCartQty}</div>` : ''}
            </div>
          </div>
          <div class="mt-4 grid grid-cols-2 gap-3">
            <button data-add="${p.id}" class="cyber-btn">Add to Cart</button>
            <button data-buy-now="${p.id}" class="cyber-btn" style="background: transparent; border: 2px solid var(--primary);">Buy Now</button>
          </div>
        </div>
      `;
    }).join('');

    // Wire buttons
    productGrid.querySelectorAll('[data-add]').forEach((btn) => {
      btn.addEventListener('click', () => addToCart(btn.getAttribute('data-add')));
    });
    productGrid.querySelectorAll('[data-buy-now]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-buy-now');
        setCartQty(id, (getCartItem(id)?.qty || 0) + 1);
        openCart();
      });
    });
  };

  const renderCart = () => {
    if (!cartItemsContainer) return;
    if (cart.length === 0) {
      cartItemsContainer.innerHTML = `
        <div class="text-center text-slate-400 py-20">
          <div class="text-5xl mb-3">🛒</div>
          Your cart is empty
        </div>
      `;
      cartSubtotalEl.textContent = money(0);
      return;
    }

    let subtotal = 0;
    cartItemsContainer.innerHTML = cart.map(({ id, qty }) => {
      const p = products.find((x) => x.id === id);
      const line = p.price * qty;
      subtotal += line;
      return `
        <div class="glass p-3 rounded-xl">
          <div class="flex items-start gap-3">
            <div class="w-14 h-14 rounded-lg bg-slate-700 flex items-center justify-center text-3xl">${p.emoji}</div>
            <div class="flex-1">
              <div class="flex items-center justify-between">
                <h4 class="font-bold">${p.name}</h4>
                <button data-remove="${p.id}" class="text-slate-400 hover:text-red-400 transition">✕</button>
              </div>
              <div class="text-slate-400 text-sm mb-2">${p.category}</div>
              <div class="flex items-center justify-between">
                <div class="font-bold text-indigo-400">${money(p.price)}</div>
                <div class="flex items-center gap-2">
                  <button data-dec="${p.id}" class="px-2 py-1 rounded bg-slate-800 border border-[var(--border)]">-</button>
                  <span class="min-w-[2ch] text-center">${qty}</span>
                  <button data-inc="${p.id}" class="px-2 py-1 rounded bg-slate-800 border border-[var(--border)]">+</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;
    }).join('');

    cartSubtotalEl.textContent = money(subtotal);

    // Wire quantity and remove
    cartItemsContainer.querySelectorAll('[data-inc]').forEach((btn) => btn.addEventListener('click', () => setCartQty(btn.getAttribute('data-inc'), (getCartItem(btn.getAttribute('data-inc'))?.qty || 0) + 1)));
    cartItemsContainer.querySelectorAll('[data-dec]').forEach((btn) => btn.addEventListener('click', () => setCartQty(btn.getAttribute('data-dec'), (getCartItem(btn.getAttribute('data-dec'))?.qty || 0) - 1)));
    cartItemsContainer.querySelectorAll('[data-remove]').forEach((btn) => btn.addEventListener('click', () => setCartQty(btn.getAttribute('data-remove'), 0)));
  };

  const updateCartCountBadge = () => {
    const count = cart.reduce((sum, it) => sum + it.qty, 0);
    cartCountEl.textContent = String(count);
  };

  // Drawer controls
  const openCart = () => {
    cartDrawer.classList.remove('translate-x-full');
    cartBackdrop.classList.remove('pointer-events-none');
    requestAnimationFrame(() => {
      cartBackdrop.style.opacity = '1';
    });
  };
  const closeCart = () => {
    cartDrawer.classList.add('translate-x-full');
    cartBackdrop.style.opacity = '0';
    setTimeout(() => cartBackdrop.classList.add('pointer-events-none'), 200);
  };

  // Events
  if (openCartBtn) openCartBtn.addEventListener('click', openCart);
  if (closeCartBtn) closeCartBtn.addEventListener('click', closeCart);
  if (cartBackdrop) cartBackdrop.addEventListener('click', closeCart);

  if (categoryChips) {
    categoryChips.querySelectorAll('[data-category]').forEach((chip) => {
      chip.addEventListener('click', () => {
        categoryChips.querySelectorAll('[data-category]').forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
        selectedCategory = chip.getAttribute('data-category') || 'All';
        renderProducts();
      });
    });
  }

  if (searchInput) searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderProducts();
  });

  if (sortSelect) sortSelect.addEventListener('change', (e) => {
    sortBy = e.target.value;
    renderProducts();
  });

  if (clearCartBtn) clearCartBtn.addEventListener('click', () => {
    cart = [];
    saveCart();
    renderCart();
    updateCartCountBadge();
  });

  if (checkoutBtn) checkoutBtn.addEventListener('click', () => {
    if (cart.length === 0) {
      alert('Your cart is empty. Add items before checkout.');
      return;
    }
    alert('Checkout complete! (Demo)');
    cart = [];
    saveCart();
    renderCart();
    updateCartCountBadge();
    closeCart();
  });

  // Init
  loadCart();
  renderProducts();
  renderCart();
  updateCartCountBadge();
})();
