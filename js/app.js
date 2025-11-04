window.TZ = (function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  const state = {
    lang: localStorage.getItem('tz_lang') || 'es',
    cart: JSON.parse(localStorage.getItem('tz_cart') || '[]'),
    products: window.TZ_DATA || [],
    current: null
  };

  function saveCart() {
    localStorage.setItem('tz_cart', JSON.stringify(state.cart));
    updateCartCount();
  }
  function updateCartCount() {
    const el = $('#cartCount');
    if (el) el.textContent = state.cart.reduce((s, i) => s + i.qty, 0);
  }
  function showToast(msg) {
    const t = $('#tz-toast');
    const b = $('#tz-toast-body');
    if (!t) return;
    b.textContent = msg;
    new bootstrap.Toast(t).show();
  }
  function hideToast() {
    const t = $('#tz-toast');
    if (!t) return;
    bootstrap.Toast.getInstance(t)?.hide();
  }

  function submitSearch(e) {
    if (e) e.preventDefault();
    const val = ($('#searchInput') || {}).value || '';
    const u = new URL('./productos.html', location.href);
    if (val) u.searchParams.set('q', val);
    location.href = u.href;
  }

  function fmt(n) {
    return new Intl.NumberFormat(state.lang === 'es' ? 'es-EC' : 'en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(n);
  }

  function renderCard(p) {
    const price = fmt(p.price);
    return `<div class="col-12 col-md-6 col-xl-4">
      <div class="card h-100 shadow-sm card-product">
        <img src="${p.images[0]}" class="card-img-top p-3" alt="${p.name}" referrerpolicy="no-referrer" crossorigin="anonymous" onerror="this.onerror=null;this.src='../assets/img/phone1.png'"/>
        <div class="card-body d-flex flex-column">
          <h3 class="h6">${p.name}</h3>
          <div class="d-flex justify-content-between align-items-center mb-2">
            <span class="fw-semibold">${price}</span>
            <span class="badge badge-rating">★ ${p.rating}</span>
          </div>
          <div class="mt-auto d-flex gap-2">
            <a class="btn btn-primary btn-sm" href="./producto.html?id=${p.id}" data-i18n="ver_detalles">Ver detalles</a>
            <button class="btn btn-outline-primary btn-sm" onclick="TZ.addToCart(${p.id})" data-i18n="agregar">Agregar</button>
          </div>
        </div>
      </div>
    </div>`;
  }

  function getFilters() {
    const marca = $('#fMarca')?.value || '';
    const min = parseFloat($('#fMin')?.value || '0') || 0;
    const max = parseFloat($('#fMax')?.value || '0') || 0;
    const orden = $('#fOrden')?.value || '';
    const q = (new URL(location.href)).searchParams.get('q')?.toLowerCase() || '';
    return { marca, min, max, orden, q };
  }

  function applyFilters() {
    renderCatalog();
    showToast(state.lang === 'es' ? 'Filtros aplicados' : 'Filters applied');
  }
  function clearFilters() {
    ['fMarca', 'fMin', 'fMax', 'fOrden'].forEach(id => {
      const e = $('#' + id);
      if (e) e.value = '';
    });
    renderCatalog();
  }

  function renderCatalog() {
    const root = $('#catalogGrid');
    if (!root) return;
    const { marca, min, max, orden, q } = getFilters();
    let arr = state.products.filter(p => !q || p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q));
    if (marca) arr = arr.filter(p => p.brand === marca);
    if (min > 0) arr = arr.filter(p => p.price >= min);
    if (max > 0) arr = arr.filter(p => p.price <= max);
    if (orden === 'precio_asc') arr.sort((a, b) => a.price - b.price);
    if (orden === 'precio_desc') arr.sort((a, b) => b.price - a.price);
    if (orden === 'rating_desc') arr.sort((a, b) => b.rating - a.rating);
    root.innerHTML = arr.map(renderCard).join('') || `<p>No hay resultados.</p>`;
  }

  function loadPopular() {
    const el = $('#popularGrid');
    if (!el) return;
    el.innerHTML = state.products.slice(0, 6).map(renderCard).join('');
  }

  // Product view
  function loadProduct() {
    const id = parseInt((new URL(location.href)).searchParams.get('id') || '0');
    const p = state.products.find(x => x.id === id) || state.products[0];
    if (!p) return;
    state.current = p;
    $('#pName').textContent = p.name;
    $('#pPrice').textContent = fmt(p.price);
    const thumbs = $('#thumbs');
    const main = $('#mainImg');
    if (thumbs && main) {
      thumbs.innerHTML = p.images.map((s, i) => `<img src="${s}" class="rounded border ${i === 0 ? 'border-primary' : ''}" style="width:70px;height:52px;object-fit:cover;cursor:pointer" onclick="TZ.setMainImg('${s}',this)" alt="Vista ${i + 1} de ${p.name}"/>`).join('');
      main.src = p.images[0];
      main.onerror = () => { main.onerror = null; main.src = '../assets/img/phone1.png'; };
    }
    $('#pSpecs').innerHTML = `<ul class="mb-0">
      <li>Marca: ${p.brand}</li>
      <li>Sistema: ${p.os}</li>
      <li>Almacenamiento: ${p.storage.join(', ')}</li>
      <li>Colores: ${p.colors.join(', ')}</li>
    </ul>`;
  }
  function setMainImg(src, el) {
    const main = $('#mainImg');
    if (main) main.src = src;
    $$('#thumbs img').forEach(t => t.classList.remove('border-primary'));
    if (el) el.classList.add('border-primary');
  }

  // Cart
  function addToCart(id, qty = 1) {
    const p = state.products.find(x => x.id === id);
    if (!p) return;
    const ex = state.cart.find(x => x.id === id);
    if (ex) ex.qty += qty; else state.cart.push({ id, qty });
    saveCart();
    showToast(state.lang === 'es' ? 'Producto agregado al carrito' : 'Added to cart');
  }
  const addCurrentToCart = () => state.current && addToCart(state.current.id, 1);
  function renderCart() {
    const list = $('#cartList');
    if (!list) return;
    list.innerHTML = state.cart.map(item => {
      const p = state.products.find(x => x.id === item.id);
      const price = p.price * item.qty;
      return `<div class="card shadow-sm">
        <div class="card-body d-flex align-items-center gap-3">
          <img src="${p.images[0]}" class="rounded" style="width:88px;height:66px;object-fit:cover" alt="${p.name}"/>
          <div class="flex-grow-1">
            <div class="fw-semibold">${p.name}</div>
            <div class="small text-muted">${fmt(p.price)} × 
              <input type="number" min="1" value="${item.qty}" onchange="TZ.changeQty(${p.id}, this.value)" class="form-control d-inline-block" style="width:80px"/>
            </div>
          </div>
          <div class="text-end">
            <div class="fw-bold">${fmt(price)}</div>
            <button class="btn btn-sm btn-outline-danger mt-1" onclick="TZ.removeItem(${p.id})" aria-label="Eliminar ${p.name} del carrito">✕</button>
          </div>
        </div>
      </div>`;
    }).join('') || `<p>Tu carrito está vacío.</p>`;
    const subtotal = state.cart.reduce((s, i) => {
      const p = state.products.find(x => x.id === i.id);
      return s + (p ? p.price * i.qty : 0);
    }, 0);
    const envio = state.cart.length ? 4.99 : 0;
    $('#sumSubtotal') && ($('#sumSubtotal').textContent = fmt(subtotal));
    $('#sumEnvio') && ($('#sumEnvio').textContent = fmt(envio));
    $('#sumTotal') && ($('#sumTotal').textContent = fmt(subtotal + envio));
  }
  function changeQty(id, val) {
    const q = Math.max(1, parseInt(val || '1'));
    const it = state.cart.find(x => x.id === id);
    if (it) { it.qty = q; saveCart(); renderCart(); }
  }
  function removeItem(id) { state.cart = state.cart.filter(x => x.id !== id); saveCart(); renderCart(); }
  function clearCart() { if (confirm('¿Vaciar carrito?')) { state.cart = []; saveCart(); renderCart(); } }

  // Checkout
  function nextStep(n) {
    $$('.nav-link').forEach(s => s.classList.toggle('active', s.dataset.step == n));
    $$('.step-panel').forEach(p => p.hidden = (p.dataset.step != n));
    if (n == 3) buildOrderSummary();
  }
  function buildOrderSummary() {
    const box = $('#orderSummary'); if (!box) return;
    const subtotal = state.cart.reduce((s, i) => {
      const p = state.products.find(x => x.id === i.id);
      return s + (p ? p.price * i.qty : 0);
    }, 0);
    const envio = state.cart.length ? 4.99 : 0;
    box.innerHTML = `<h3 class="h5">Resumen de pedido</h3>
      <ul class="mb-2">${state.cart.map(i => {
      const p = state.products.find(x => x.id === i.id);
      return `<li>${p.name} × ${i.qty}</li>`;
    }).join('')}</ul>
      <div>Subtotal: <strong>${fmt(subtotal)}</strong></div>
      <div>Envío: <strong>${fmt(envio)}</strong></div>
      <div>Total: <strong>${fmt(subtotal + envio)}</strong></div>`;
  }

  // Forms
  document.addEventListener('change', (e) => {
    if (e.target && e.target.name === 'auth') {
      const box = $('#loginBox'); if (box) box.hidden = e.target.value !== 'login';
    }
  });
  document.addEventListener('submit', (e) => {
    const f = e.target;
    if (f?.id === 'contactForm') { e.preventDefault(); if (!f.checkValidity()) { showToast('Corrige los errores'); return; } showToast('Mensaje enviado'); f.reset(); }
    if (f?.id === 'checkoutForm') { e.preventDefault(); if (!f.checkValidity()) { showToast('Revisa tus datos'); return; } localStorage.removeItem('tz_cart'); state.cart = []; showToast(state.lang === 'es' ? 'Compra confirmada' : 'Order confirmed'); setTimeout(() => location.href = './index.html', 1200); }
  });

  // Language
  function applyLang() { window.TZ_I18N && window.TZ_I18N.apply(state.lang); updateCartCount(); }
  function toggleLang() { state.lang = state.lang === 'es' ? 'en' : 'es'; localStorage.setItem('tz_lang', state.lang); applyLang(); showToast(state.lang === 'es' ? 'Idioma: Español' : 'Language: English'); }

  // 🧩 CARRUSEL ACCESIBLE (teclado)
  function enableCarouselKeyboard() {
    const el = document.getElementById('heroCarousel');
    if (!el) return;
    const carousel = bootstrap.Carousel.getOrCreateInstance(el, { interval: 5000, ride: false });

    // Pausar cuando tiene foco
    el.addEventListener('focusin', () => carousel.pause());
    el.addEventListener('focusout', () => carousel.cycle());

    // Flechas ← → o Enter/Espacio para avanzar
    el.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { carousel.prev(); e.preventDefault(); }
      if (e.key === 'ArrowRight') { carousel.next(); e.preventDefault(); }
      if (e.key === ' ' || e.key === 'Enter') { carousel.next(); e.preventDefault(); }
    });
  }

  // Init per page
  document.addEventListener('DOMContentLoaded', () => {
    applyLang(); updateCartCount();
    const path = location.pathname;
    if (path.endsWith('index.html')) { loadPopular(); enableCarouselKeyboard(); }
    if (path.endsWith('productos.html')) renderCatalog();
    if (path.endsWith('producto.html')) loadProduct();
    if (path.endsWith('carrito.html')) renderCart();
    if (path.endsWith('checkout.html')) nextStep(1);
  });

  // Zoom
  function openZoom() {
    const main = document.getElementById('mainImg');
    const zoom = document.getElementById('zoomImg');
    if (main && zoom) { zoom.src = main.src; }
    const modal = new bootstrap.Modal(document.getElementById('zoomModal'), { keyboard: true });
    modal.show();
  }

  return {
    submitSearch, applyFilters, clearFilters, addToCart, addCurrentToCart, setMainImg,
    changeQty, removeItem, clearCart, nextStep, toggleLang, hideToast, openZoom
  };
})();
