/* NeoShop - E-commerce interactions */
(function () {
  const qs = (sel, root = document) => root.querySelector(sel);
  const qsa = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const fmt = (n) => `$${n.toFixed(2)}`;

  // Theme & shared UI safety: reuse existing script.js handlers where possible
  const body = document.body;
  const savedTheme = localStorage.getItem('theme') || 'dark';
  body.setAttribute('data-theme', savedTheme);

  // Data
  const products = [
    { id: 'p-001', title: 'Quantum Headphones', price: 129.99, rating: 4.6, category: 'Audio', image: 'https://images.unsplash.com/photo-1518444050701-c89b1a1068ff?q=80&w=800&auto=format&fit=crop' },
    { id: 'p-002', title: 'Neon Keyboard', price: 89.0, rating: 4.4, category: 'Peripherals', image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?q=80&w=800&auto=format&fit=crop' },
    { id: 'p-003', title: 'Hologram Display', price: 349.5, rating: 4.8, category: 'Displays', image: 'https://images.unsplash.com/photo-1527443154391-507e9dc6c5cc?q=80&w=800&auto=format&fit=crop' },
    { id: 'p-004', title: 'Cyber Mouse', price: 59.99, rating: 4.2, category: 'Peripherals', image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?q=80&w=800&auto=format&fit=crop' },
    { id: 'p-005', title: 'Aurora Monitor 27"', price: 279.0, rating: 4.5, category: 'Displays', image: 'https://images.unsplash.com/photo-1517059224940-d4af9eec41e5?q=80&w=800&auto=format&fit=crop' },
    { id: 'p-006', title: 'Stellar Speaker', price: 199.0, rating: 4.7, category: 'Audio', image: 'https://images.unsplash.com/photo-1507874457470-272b3c8d8ee2?q=80&w=800&auto=format&fit=crop' },
    { id: 'p-007', title: 'Orbit Webcam', price: 69.0, rating: 4.1, category: 'Peripherals', image: 'https://images.unsplash.com/photo-1498049860654-af1a5c566876?q=80&w=800&auto=format&fit=crop' },
    { id: 'p-008', title: 'Pulse Soundbar', price: 149.0, rating: 4.3, category: 'Audio', image: 'https://images.unsplash.com/photo-1527525443983-6e60c75fff46?q=80&w=800&auto=format&fit=crop' },
  ];

  const categories = Array.from(new Set(products.map((p) => p.category)));

  // State
  const state = {
    search: '',
    sort: 'popularity',
    priceMax: 500,
    categories: new Set(),
    cart: /** @type {Record<string, number>} */ (JSON.parse(localStorage.getItem('cart') || '{}')),
    coupon: null,
  };

  function persistCart() {
    localStorage.setItem('cart', JSON.stringify(state.cart));
  }

  // UI Elements
  const productGrid = qs('#productGrid');
  const categoryFilters = qs('#categoryFilters');
  const searchInput = qs('#searchInput');
  const sortSelect = qs('#sortSelect');
  const priceRange = qs('#priceRange');
  const priceValue = qs('#priceValue');
  const cartDrawer = qs('#cartDrawer');
  const cartOverlay = qs('#cartOverlay');
  const cartItems = qs('#cartItems');
  const cartButton = qs('#cartButton');
  const closeCart = qs('#closeCart');
  const cartCount = qs('#cartCount');
  const subtotalEl = qs('#subtotal');
  const shippingEl = qs('#shipping');
  const totalEl = qs('#total');
  const couponInput = qs('#couponInput');
  const applyCoupon = qs('#applyCoupon');
  const checkoutBtn = qs('#checkoutBtn');
  const checkoutModal = qs('#checkoutModal');
  const checkoutClose = qs('#checkoutClose');
  const checkoutForm = qs('#checkoutForm');

  const productModal = qs('#productModal');
  const modalClose = qs('#modalClose');
  const modalBody = qs('#modalBody');

  // Build category filters
  function renderCategoryFilters() {
    categoryFilters.innerHTML = '';
    const allBtn = document.createElement('button');
    allBtn.className = 'cyber-btn px-3 py-2';
    allBtn.textContent = 'All';
    allBtn.addEventListener('click', () => {
      state.categories.clear();
      update();
    });
    categoryFilters.appendChild(allBtn);

    categories.forEach((cat) => {
      const btn = document.createElement('button');
      btn.className = 'cyber-btn px-3 py-2';
      btn.textContent = cat;
      btn.addEventListener('click', () => {
        if (state.categories.has(cat)) state.categories.delete(cat);
        else state.categories.add(cat);
        update();
      });
      categoryFilters.appendChild(btn);
    });
  }

  function renderStars(rating) {
    const full = Math.floor(rating);
    const half = rating - full >= 0.5 ? 1 : 0;
    return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(5 - full - half);
  }

  function filteredProducts() {
    let list = products.filter((p) =>
      p.title.toLowerCase().includes(state.search) && p.price <= state.priceMax &&
      (state.categories.size === 0 || state.categories.has(p.category))
    );
    switch (state.sort) {
      case 'price-asc':
        list.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        list.sort((a, b) => b.price - a.price);
        break;
      case 'rating-desc':
        list.sort((a, b) => b.rating - a.rating);
        break;
      case 'newest':
        list = list.reverse();
        break;
      default:
        // popularity placeholder -> by rating then price
        list.sort((a, b) => b.rating - a.rating || a.price - b.price);
    }
    return list;
  }

  function renderProducts() {
    const list = filteredProducts();
    productGrid.innerHTML = '';
    list.forEach((p) => {
      const card = document.createElement('div');
      card.className = 'product-card';
      card.innerHTML = `
        <div class="product-media">
          <img src="${p.image}" alt="${p.title}" loading="lazy" />
        </div>
        <div class="product-body">
          <div class="product-title">${p.title}</div>
          <div class="product-meta flex items-center justify-between">
            <span class="text-slate-400">${p.category}</span>
            <span class="rating">${renderStars(p.rating)}</span>
          </div>
          <div class="flex items-center justify-between">
            <div class="product-price">${fmt(p.price)}</div>
            <div class="text-slate-400 text-sm">${p.rating.toFixed(1)}</div>
          </div>
        </div>
        <div class="product-actions">
          <button class="cyber-btn flex-1" data-add="${p.id}">Add to Cart</button>
          <button class="cyber-btn" style="background: transparent; border:2px solid var(--primary)" data-view="${p.id}">Quick View</button>
        </div>
      `;
      productGrid.appendChild(card);
    });
  }

  function openModal(product) {
    modalBody.innerHTML = `
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div class="product-media"><img src="${product.image}" alt="${product.title}" /></div>
        <div>
          <h3 class="text-2xl font-bold mb-2">${product.title}</h3>
          <div class="text-slate-400 mb-3">Category: ${product.category}</div>
          <div class="rating mb-2">${renderStars(product.rating)} <span class="text-slate-400">(${product.rating.toFixed(1)})</span></div>
          <div class="text-3xl font-extrabold mb-4">${fmt(product.price)}</div>
          <p class="text-slate-400 mb-6">Experience premium build quality and futuristic style.
          </p>
          <div class="flex gap-3">
            <button class="cyber-btn" data-add="${product.id}">Add to Cart</button>
            <button class="cyber-btn" style="background: transparent; border:2px solid var(--primary)" data-close-modal>Close</button>
          </div>
        </div>
      </div>
    `;
    productModal.classList.add('open');
    productModal.classList.remove('hidden');
  }

  function closeModal() {
    productModal.classList.remove('open');
    setTimeout(() => productModal.classList.add('hidden'), 250);
  }

  // Cart logic
  function addToCart(id, qty = 1) {
    state.cart[id] = (state.cart[id] || 0) + qty;
    persistCart();
    renderCart();
  }

  function removeFromCart(id) {
    delete state.cart[id];
    persistCart();
    renderCart();
  }

  function setQty(id, qty) {
    if (qty <= 0) return removeFromCart(id);
    state.cart[id] = qty;
    persistCart();
    renderCart();
  }

  function cartItemsDetailed() {
    return Object.entries(state.cart).map(([id, qty]) => ({
      product: products.find((p) => p.id === id),
      qty: Number(qty),
    })).filter((x) => x.product);
  }

  function renderCart() {
    const items = cartItemsDetailed();
    cartItems.innerHTML = '';
    let subtotal = 0;

    items.forEach(({ product, qty }) => {
      subtotal += product.price * qty;
      const row = document.createElement('div');
      row.className = 'cart-item';
      row.innerHTML = `
        <img src="${product.image}" alt="${product.title}" />
        <div>
          <div class="cart-item-title">${product.title}</div>
          <div class="text-slate-400 text-sm mb-2">${fmt(product.price)} • ${product.category}</div>
          <div class="qty-controls" data-id="${product.id}">
            <button class="qty-btn" data-dec>-</button>
            <span>${qty}</span>
            <button class="qty-btn" data-inc>+</button>
          </div>
        </div>
        <div class="text-right">
          <div class="font-bold mb-2">${fmt(product.price * qty)}</div>
          <button class="remove-btn" data-remove="${product.id}">Remove</button>
        </div>
      `;
      cartItems.appendChild(row);
    });

    const shipping = subtotal > 0 ? 9.99 : 0;
    let total = subtotal + shipping;

    if (state.coupon === 'SAVE10') {
      total *= 0.9; // 10% off
    }

    subtotalEl.textContent = fmt(subtotal);
    shippingEl.textContent = fmt(shipping);
    totalEl.textContent = fmt(total);
    cartCount.textContent = items.reduce((acc, x) => acc + x.qty, 0);
  }

  function openCart() {
    cartOverlay.classList.add('open');
    cartOverlay.classList.remove('hidden');
    cartDrawer.classList.add('open');
  }
  function closeCartDrawer() {
    cartOverlay.classList.remove('open');
    cartDrawer.classList.remove('open');
    setTimeout(() => cartOverlay.classList.add('hidden'), 250);
  }

  // Events
  searchInput.addEventListener('input', (e) => {
    state.search = e.target.value.trim().toLowerCase();
    update();
  });
  sortSelect.addEventListener('change', (e) => {
    state.sort = e.target.value;
    update();
  });
  priceRange.addEventListener('input', (e) => {
    state.priceMax = Number(e.target.value);
    priceValue.textContent = `$${state.priceMax}`;
    update();
  });

  document.addEventListener('click', (e) => {
    const addBtn = e.target.closest('[data-add]');
    if (addBtn) {
      const id = addBtn.getAttribute('data-add');
      addToCart(id, 1);
      return;
    }
    const viewBtn = e.target.closest('[data-view]');
    if (viewBtn) {
      const id = viewBtn.getAttribute('data-view');
      const prod = products.find((p) => p.id === id);
      if (prod) openModal(prod);
      return;
    }
    const closeBtn = e.target.closest('[data-close-modal]');
    if (closeBtn) {
      closeModal();
      return;
    }
    const dec = e.target.closest('.qty-controls [data-dec]');
    const inc = e.target.closest('.qty-controls [data-inc]');
    if (dec || inc) {
      const wrap = e.target.closest('.qty-controls');
      const id = wrap.getAttribute('data-id');
      const current = state.cart[id] || 1;
      setQty(id, current + (inc ? 1 : -1));
      return;
    }
    const remove = e.target.closest('[data-remove]');
    if (remove) {
      const id = remove.getAttribute('data-remove');
      removeFromCart(id);
      return;
    }
  });

  cartButton.addEventListener('click', openCart);
  closeCart.addEventListener('click', closeCartDrawer);
  cartOverlay.addEventListener('click', closeCartDrawer);

  applyCoupon.addEventListener('click', () => {
    const code = (couponInput.value || '').trim().toUpperCase();
    state.coupon = code || null;
    renderCart();
  });

  modalClose.addEventListener('click', closeModal);
  productModal.addEventListener('click', (e) => {
    if (e.target === productModal) closeModal();
  });

  checkoutBtn.addEventListener('click', () => {
    checkoutModal.classList.add('open');
    checkoutModal.classList.remove('hidden');
  });
  checkoutClose.addEventListener('click', () => {
    checkoutModal.classList.remove('open');
    setTimeout(() => checkoutModal.classList.add('hidden'), 250);
  });
  checkoutModal.addEventListener('click', (e) => {
    if (e.target === checkoutModal) {
      checkoutModal.classList.remove('open');
      setTimeout(() => checkoutModal.classList.add('hidden'), 250);
    }
  });

  checkoutForm.addEventListener('submit', (e) => {
    e.preventDefault();
    // Simple fake checkout
    alert('Order placed! Thank you for shopping with NeoShop.');
    state.cart = {};
    persistCart();
    renderCart();
    checkoutModal.classList.remove('open');
    setTimeout(() => checkoutModal.classList.add('hidden'), 250);
    closeCartDrawer();
  });

  function update() {
    renderProducts();
  }

  // Init
  renderCategoryFilters();
  renderProducts();
  priceValue.textContent = `$${state.priceMax}`;
  renderCart();
})();
