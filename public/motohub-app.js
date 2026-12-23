(function () {
  let BIKES = [];
  let SHOP = [];

  const siteBar = document.getElementById('site-bar');
  const mobileMenu = document.getElementById('mobile-menu');
  const cartDrawer = document.getElementById('cart-drawer');
  const wishDrawer = document.getElementById('wish-drawer');
  const bikeFilterPanel = document.getElementById('bike-filter-panel');

  let cart = [];
  let wishlist = [];
  let currentProductIndex = 0;
  let currentImageIndex = 0;
  let selectedVolume = null;
  let currentBikeIndex = 0;
  let currentBikeImage = 0;
  let gearFilter = 'all';
  let oilsFilter = 'all';
  let bikeTypeFilter = 'all';
  let homeTypeFilter = 'all';
  let stuckState = false;
  let panelSource = 'catalog';
  let catalogApplied = defaultCatalogFilters();

  try {
    const saved = JSON.parse(localStorage.getItem('mh-cart') || '[]');
    if (Array.isArray(saved)) cart = saved;
    const savedW = JSON.parse(localStorage.getItem('mh-wish') || '[]');
    if (Array.isArray(savedW)) wishlist = savedW;
  } catch (_) {}

  function persist() {
    localStorage.setItem('mh-cart', JSON.stringify(cart));
    localStorage.setItem('mh-wish', JSON.stringify(wishlist));
    updateBadges();
    syncWishButtons();
  }

  function currentTheme() {
    return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  }

  function applyTheme(theme) {
    const next = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try { localStorage.setItem('mh-theme', next); } catch (_) {}
    document.querySelectorAll('[data-theme-set]').forEach((btn) => {
      const on = btn.dataset.themeSet === next;
      btn.classList.toggle('is-on', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    const toggle = document.getElementById('theme-toggle');
    if (toggle) toggle.setAttribute('aria-label', next === 'dark' ? 'Світла тема' : 'Темна тема');
  }

  function updateBadges() {
    const c = document.getElementById('cart-count');
    const w = document.getElementById('wish-count');
    if (c) {
      c.textContent = cart.length;
      c.hidden = cart.length === 0;
    }
    if (w) {
      w.textContent = wishlist.length;
      w.hidden = wishlist.length === 0;
    }
  }

  function escapeHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatMoney(n) {
    return Number(n || 0).toLocaleString('uk-UA') + ' ₴';
  }

  function starsMarkup(rating) {
    const full = Math.round(Number(rating) || 5);
    return '<span class="stars" aria-hidden="true">' + '★'.repeat(full) + '☆'.repeat(Math.max(0, 5 - full)) + '</span>';
  }

  function mileageLabel(n) {
    return n ? n.toLocaleString('uk-UA') + ' км' : '0 км';
  }

  function bikeCardMarkup(b) {
    const badge = b.inStock === false
      ? '<div class="product-badges"><span class="badge badge--order">Під замовлення</span></div>'
      : '';
    return `
    <article class="product product--bike">
      <a href="#bike/${escapeHtml(b.id)}" class="product-link" data-nav="bike" data-bike="${escapeHtml(b.id)}">
        <div class="product-img">
          ${badge}
          <img src="${escapeHtml(b.images[0])}" alt="${escapeHtml(b.name)}" loading="lazy">
          <span class="product-price-pill">${escapeHtml(b.price)}</span>
        </div>
        <div class="product-info">
          <div class="product-name">${escapeHtml(b.name)}</div>
          <div class="product-sub">${escapeHtml(b.brand)} · ${escapeHtml(b.type)} · ${escapeHtml(b.condition)}</div>
          <dl class="product-facts">
            <div><dt>Рік</dt><dd>${escapeHtml(String(b.year))}</dd></div>
            <div><dt>Об’єм</dt><dd>${escapeHtml(String(b.cc))} см³</dd></div>
            <div><dt>Пробіг</dt><dd>${escapeHtml(mileageLabel(b.mileage))}</dd></div>
          </dl>
        </div>
      </a>
    </article>`;
  }

  function productCardMarkup(p) {
    const badges = [];
    if (p.badge) badges.push(`<span class="badge badge--promo">${escapeHtml(p.badge)}</span>`);
    if (p.isNew) badges.push('<span class="badge">NEW</span>');
    return `
    <article class="product">
      <a href="#product/${escapeHtml(p.id)}" class="product-link" data-nav="product" data-product="${escapeHtml(p.id)}">
        <div class="product-img">
          ${badges.length ? `<div class="product-badges">${badges.join('')}</div>` : ''}
          <img src="${escapeHtml(p.images[0])}" alt="${escapeHtml(p.name)}" loading="lazy">
          <button class="wish" type="button" data-wish-id="${escapeHtml(p.id)}" aria-label="У вішлист"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.2l-1.45-1.32C5.4 14.36 2 11.28 2 7.5 2 4.42 4.42 2 7.5 2c1.74 0 3.41.81 4.5 2.09C13.09 2.81 14.76 2 16.5 2 19.58 2 22 4.42 22 7.5c0 3.78-3.4 6.86-8.55 11.38L12 20.2z"/></svg></button>
          <span class="product-price-pill">${escapeHtml(p.price)}</span>
        </div>
        <div class="product-info">
          <div class="product-name">${escapeHtml(p.name)}</div>
          <p class="product-desc">${escapeHtml(p.description)}</p>
          <div class="product-rating">${starsMarkup(p.rating)} <span>(${escapeHtml(String(p.reviews || 0))})</span></div>
        </div>
      </a>
      <button class="product-cart" type="button" data-add-cart="${escapeHtml(p.id)}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 7h15l-1.4 8.2a2 2 0 01-2 1.8H9.2a2 2 0 01-2-1.7L5.2 4H3"/><circle cx="10" cy="20" r="1.2"/><circle cx="17" cy="20" r="1.2"/></svg>
        До кошика
      </button>
    </article>`;
  }

  function isWished(id) {
    return wishlist.some((x) => x.id === id);
  }

  function syncWishButtons() {
    document.querySelectorAll('[data-wish-id]').forEach((btn) => {
      const on = isWished(btn.dataset.wishId);
      btn.classList.toggle('is-on', on);
      if (btn.classList.contains('pdp-wishlist-link')) {
        btn.textContent = on ? 'У вішлисті' : 'Додати у вішлист';
      }
    });
  }

  function toggleWish(id, e) {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const p = SHOP.find((x) => x.id === id);
    if (!p) return;
    const i = wishlist.findIndex((x) => x.id === id);
    if (i >= 0) wishlist.splice(i, 1);
    else wishlist.push({ id: p.id, name: p.name, price: p.price, priceNum: p.priceNum, image: p.images[0] });
    persist();
    renderWishDrawer();
  }

  function addToCart(id, volume) {
    const p = SHOP.find((x) => x.id === id);
    if (!p) return;
    const vol = volume || (p.volumeOptions && p.volumeOptions[0]) || '1 шт';
    cart.push({ id: p.id, name: p.name, price: p.price, priceNum: p.priceNum, volume: vol, image: p.images[0] });
    persist();
    renderCartDrawer();
    openCart();
  }

  function bindShopCards(root) {
    if (!root) return;
    root.querySelectorAll('[data-wish-id]').forEach((btn) => {
      btn.addEventListener('click', (e) => toggleWish(btn.dataset.wishId, e));
    });
    root.querySelectorAll('[data-add-cart]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        addToCart(btn.dataset.addCart);
      });
    });
    root.querySelectorAll('[data-nav="product"]').forEach((el) => {
      el.addEventListener('click', (e) => {
        if (e.target.closest('[data-wish-id], [data-add-cart]')) return;
        e.preventDefault();
        location.hash = 'product/' + el.getAttribute('data-product');
      });
    });
    syncWishButtons();
  }

  function bindBikeCards(root) {
    if (!root) return;
    root.querySelectorAll('[data-nav="bike"]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        location.hash = 'bike/' + el.getAttribute('data-bike');
      });
    });
  }

  function bikeCountLabel(n) {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return 'мотоцикл';
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'мотоцикли';
    return 'мотоциклів';
  }

  function defaultCatalogFilters() {
    return {
      brand: 'all',
      condition: 'all',
      year: 0,
      cc: 0,
      priceMin: 0,
      priceMax: 0,
      mileage: -1,
      sort: 'price-asc',
    };
  }

  function numPrice(value) {
    const n = Number(String(value || '').replace(/\D/g, ''));
    return Number.isFinite(n) ? n : 0;
  }

  function formatPriceField(el) {
    if (!el) return;
    const n = numPrice(el.value);
    el.value = n ? n.toLocaleString('uk-UA') : '';
  }

  function fieldValue(id, fallback) {
    const el = document.getElementById(id);
    return el ? el.value : fallback;
  }

  function setField(id, value) {
    const el = document.getElementById(id);
    if (el) el.value = value;
  }

  function readCatalogForm() {
    return {
      brand: fieldValue('f-brand', 'all'),
      condition: fieldValue('f-condition', 'all'),
      year: Number(fieldValue('f-year', 0) || 0),
      cc: Number(fieldValue('f-cc', 0) || 0),
      priceMin: numPrice(fieldValue('f-price-min', '')),
      priceMax: numPrice(fieldValue('f-price-max', '')),
      mileage: Number(fieldValue('f-mileage', -1)),
      sort: fieldValue('bike-sort', 'price-asc'),
    };
  }

  function writeCatalogForm(f) {
    setField('f-brand', f.brand);
    setField('f-condition', f.condition);
    setField('f-year', String(f.year));
    setField('f-cc', String(f.cc));
    setField('f-price-min', f.priceMin ? f.priceMin.toLocaleString('uk-UA') : '');
    setField('f-price-max', f.priceMax ? f.priceMax.toLocaleString('uk-UA') : '');
    setField('f-mileage', String(f.mileage));
    setField('bike-sort', f.sort || 'price-asc');
  }

  function fillSelect(id, values) {
    const el = document.getElementById(id);
    if (!el) return;
    const current = el.value;
    const first = el.querySelector('option');
    el.innerHTML = '';
    if (first) el.appendChild(first);
    values.forEach((v) => {
      const opt = document.createElement('option');
      opt.value = v;
      opt.textContent = v;
      el.appendChild(opt);
    });
    if ([...el.options].some((o) => o.value === current)) el.value = current;
  }

  function bikeFilters() {
    return {
      ...catalogApplied,
      type: bikeTypeFilter || 'all',
    };
  }

  function filteredBikes() {
    const f = bikeFilters();
    let list = BIKES.filter((b) => {
      if (f.brand !== 'all' && b.brand !== f.brand) return false;
      if (f.type !== 'all' && b.type !== f.type) return false;
      if (f.condition !== 'all' && b.condition !== f.condition) return false;
      if (f.year && b.year < f.year) return false;
      if (f.cc && b.cc > f.cc) return false;
      if (f.priceMin && b.priceNum < f.priceMin) return false;
      if (f.priceMax && b.priceNum > f.priceMax) return false;
      if (f.mileage === 0 && b.mileage !== 0) return false;
      if (f.mileage > 0 && b.mileage > f.mileage) return false;
      return true;
    });
    list = list.slice().sort((a, b) => {
      if (f.sort === 'price-desc') return b.priceNum - a.priceNum;
      if (f.sort === 'year-desc') return b.year - a.year;
      if (f.sort === 'mileage-asc') return a.mileage - b.mileage;
      if (f.sort === 'cc-desc') return b.cc - a.cc;
      if (f.sort === 'name') return a.name.localeCompare(b.name, 'uk');
      return a.priceNum - b.priceNum;
    });
    return list;
  }

  function updateCatalogStats(list) {
    const count = document.getElementById('cat-stat-count');
    const neu = document.getElementById('cat-stat-new');
    const brands = document.getElementById('cat-stat-brands');
    if (count) count.textContent = String(list.length);
    if (neu) neu.textContent = String(list.filter((b) => b.condition === 'Новий').length);
    if (brands) brands.textContent = String(new Set(list.map((b) => b.brand)).size);
  }

  function renderHomeStats() {
    const bikes = document.getElementById('home-stat-bikes');
    const brands = document.getElementById('home-stat-brands');
    const types = document.getElementById('home-stat-types');
    if (bikes) bikes.textContent = String(BIKES.length);
    if (brands) brands.textContent = String(new Set(BIKES.map((b) => b.brand)).size);
    if (types) types.textContent = String(new Set(BIKES.map((b) => b.type)).size);
  }

  function renderBikes() {
    const grid = document.getElementById('bikes-grid');
    if (!grid) return;
    const list = filteredBikes();
    grid.innerHTML = list.length
      ? list.map(bikeCardMarkup).join('')
      : '<p class="empty-state">За цими фільтрами мотоциклів немає. Спробуйте скинути параметри.</p>';
    bindBikeCards(grid);
    const c1 = document.getElementById('bike-count');
    if (c1) c1.innerHTML = `Показано <strong>${list.length}</strong> ${bikeCountLabel(list.length)}`;
    updateCatalogStats(list);
    document.querySelectorAll('#bike-type-filters [data-bike-type]').forEach((btn) => {
      const on = btn.dataset.bikeType === bikeTypeFilter;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    });
  }

  function renderTypeTabs(wrapId, active, onPick) {
    const wrap = document.getElementById(wrapId);
    if (!wrap) return;
    const types = ['all', ...new Set(BIKES.map((b) => b.type))];
    wrap.innerHTML = types
      .map((t) => `<button type="button" role="tab" class="${t === active ? 'is-active' : ''}" data-bike-type="${escapeHtml(t)}" aria-selected="${t === active ? 'true' : 'false'}">${t === 'all' ? 'Усі' : escapeHtml(t)}</button>`)
      .join('');
    wrap.querySelectorAll('[data-bike-type]').forEach((btn) => {
      btn.addEventListener('click', () => onPick(btn.dataset.bikeType || 'all'));
    });
  }

  function renderBikeTypeFilters() {
    renderTypeTabs('bike-type-filters', bikeTypeFilter, (type) => {
      bikeTypeFilter = type;
      location.hash = bikeTypeFilter === 'all' ? 'bikes' : 'bikes/' + encodeURIComponent(bikeTypeFilter);
    });
  }

  function renderHomeTypeFilters() {
    renderTypeTabs('home-type-filters', homeTypeFilter, (type) => {
      homeTypeFilter = type;
      setField('hf-type', type);
      renderHomeTypeFilters();
    });
  }

  function applyCatalogFilters() {
    formatPriceField(document.getElementById('f-price-min'));
    formatPriceField(document.getElementById('f-price-max'));
    catalogApplied = readCatalogForm();
    renderBikes();
  }

  function extraFilterIds() {
    return panelSource === 'home'
      ? { year: 'hf-year', cc: 'hf-cc', mileage: 'hf-mileage' }
      : { year: 'f-year', cc: 'f-cc', mileage: 'f-mileage' };
  }

  function syncPanelChips() {
    const ids = extraFilterIds();
    const year = fieldValue(ids.year, '0');
    const cc = fieldValue(ids.cc, '0');
    const mileage = fieldValue(ids.mileage, '-1');
    document.querySelectorAll('#panel-year [data-year]').forEach((btn) => {
      btn.classList.toggle('is-on', btn.dataset.year === year);
    });
    document.querySelectorAll('#panel-cc [data-cc]').forEach((btn) => {
      btn.classList.toggle('is-on', btn.dataset.cc === cc);
    });
    document.querySelectorAll('#panel-mileage [data-mileage]').forEach((btn) => {
      btn.classList.toggle('is-on', btn.dataset.mileage === mileage);
    });
  }

  function openBikeFilters(source) {
    panelSource = source;
    mobileMenu?.classList.remove('open');
    mobileMenu?.setAttribute('aria-hidden', 'true');
    cartDrawer?.classList.remove('open');
    wishDrawer?.classList.remove('open');
    bikeFilterPanel?.classList.add('open');
    document.getElementById('panel-backdrop')?.classList.add('open');
    syncPanelChips();
  }

  function closeBikeFilters() {
    bikeFilterPanel?.classList.remove('open');
  }

  function renderHomeBikes() {
    const grid = document.getElementById('home-bikes-grid');
    if (!grid) return;
    grid.innerHTML = BIKES.slice(0, 8).map(bikeCardMarkup).join('');
    bindBikeCards(grid);
  }

  function renderShopSection(section) {
    const grid = document.getElementById(section + '-grid');
    const count = document.getElementById(section + '-count');
    const filter = section === 'gear' ? gearFilter : oilsFilter;
    if (!grid) return;
    let list = SHOP.filter((p) => p.section === section);
    if (filter !== 'all') list = list.filter((p) => p.category === filter);
    grid.innerHTML = list.map(productCardMarkup).join('');
    bindShopCards(grid);
    if (count) count.innerHTML = `Показано <strong>${list.length}</strong> товарів`;
    document.querySelectorAll(`#${section}-filters [data-shop-filter]`).forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.shopFilter === filter);
    });
  }

  function renderShopFilters(section) {
    const wrap = document.getElementById(section + '-filters');
    if (!wrap) return;
    const cats = ['all', ...new Set(SHOP.filter((p) => p.section === section).map((p) => p.category))];
    wrap.innerHTML = cats
      .map((c) => `<button type="button" class="filter-chip${c === 'all' ? ' is-active' : ''}" data-shop-filter="${escapeHtml(c)}">${c === 'all' ? 'Усе' : escapeHtml(c)}</button>`)
      .join('');
    wrap.querySelectorAll('[data-shop-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = btn.dataset.shopFilter || 'all';
        if (section === 'gear') gearFilter = next;
        else oilsFilter = next;
        const hash = next === 'all' ? section : section + '/' + encodeURIComponent(next);
        if ((location.hash || '').replace('#', '') !== hash) location.hash = hash;
        else renderShopSection(section);
      });
    });
  }

  function renderCartDrawer() {
    const list = document.getElementById('cart-list');
    const sub = document.getElementById('cart-subtotal');
    if (!list || !sub) return;
    if (!cart.length) {
      list.innerHTML = '<p class="panel-empty">Кошик порожній. Сюди потрапляють екіпірування і мастила.</p>';
      sub.textContent = '0 ₴';
      return;
    }
    list.innerHTML = cart
      .map(
        (item, i) => `
      <div class="panel-item">
        <img src="${escapeHtml(item.image)}" alt="" width="64" height="64">
        <div>
          <p class="panel-item-name">${escapeHtml(item.name)}</p>
          <p class="panel-item-meta">${escapeHtml(item.volume)} · ${escapeHtml(item.price)}</p>
        </div>
        <button type="button" class="panel-remove" data-cart-remove="${i}" aria-label="Видалити">×</button>
      </div>`
      )
      .join('');
    sub.textContent = formatMoney(cart.reduce((s, i) => s + i.priceNum, 0));
    list.querySelectorAll('[data-cart-remove]').forEach((btn) => {
      btn.addEventListener('click', () => {
        cart.splice(Number(btn.dataset.cartRemove), 1);
        persist();
        renderCartDrawer();
      });
    });
  }

  function renderWishDrawer() {
    const list = document.getElementById('wish-list');
    if (!list) return;
    if (!wishlist.length) {
      list.innerHTML = '<p class="panel-empty">Вішлист порожній</p>';
      return;
    }
    list.innerHTML = wishlist
      .map(
        (item) => `
      <div class="panel-item">
        <img src="${escapeHtml(item.image)}" alt="" width="64" height="64">
        <div>
          <p class="panel-item-name">${escapeHtml(item.name)}</p>
          <p class="panel-item-meta">${escapeHtml(item.price)}</p>
          <button type="button" class="panel-add" data-wish-to-cart="${escapeHtml(item.id)}">У кошик</button>
        </div>
        <button type="button" class="panel-remove" data-wish-remove="${escapeHtml(item.id)}" aria-label="Прибрати">×</button>
      </div>`
      )
      .join('');
    list.querySelectorAll('[data-wish-remove]').forEach((btn) => {
      btn.addEventListener('click', () => toggleWish(btn.dataset.wishRemove));
    });
    list.querySelectorAll('[data-wish-to-cart]').forEach((btn) => {
      btn.addEventListener('click', () => addToCart(btn.dataset.wishToCart));
    });
  }

  function renderCheckout() {
    const box = document.getElementById('checkout-items');
    const total = document.getElementById('checkout-total');
    if (!box || !total) return;
    if (!cart.length) {
      box.innerHTML = '<p class="panel-empty">Кошик порожній</p>';
      total.textContent = '0 ₴';
      return;
    }
    box.innerHTML = cart
      .map((item) => `<p class="panel-item-meta" style="margin-bottom:8px;">${escapeHtml(item.name)} · ${escapeHtml(item.price)}</p>`)
      .join('');
    total.textContent = formatMoney(cart.reduce((s, i) => s + i.priceNum, 0));
  }

  function openCart() {
    mobileMenu?.classList.remove('open');
    mobileMenu?.setAttribute('aria-hidden', 'true');
    cartDrawer?.classList.add('open');
    document.getElementById('panel-backdrop')?.classList.add('open');
    renderCartDrawer();
  }

  function openWish() {
    mobileMenu?.classList.remove('open');
    mobileMenu?.setAttribute('aria-hidden', 'true');
    wishDrawer?.classList.add('open');
    document.getElementById('panel-backdrop')?.classList.add('open');
    renderWishDrawer();
  }

  function closePanels() {
    cartDrawer?.classList.remove('open');
    wishDrawer?.classList.remove('open');
    closeBikeFilters();
    document.getElementById('panel-backdrop')?.classList.remove('open');
    mobileMenu?.classList.remove('open');
    mobileMenu?.setAttribute('aria-hidden', 'true');
  }

  function toggleMenu() {
    const opening = !mobileMenu?.classList.contains('open');
    closePanels();
    if (!opening) return;
    mobileMenu?.classList.add('open');
    mobileMenu?.setAttribute('aria-hidden', 'false');
    document.getElementById('panel-backdrop')?.classList.add('open');
  }

  function updateStuck() {
    const onHome = document.body.classList.contains('home-on');
    const scrollTop = window.scrollY || 0;
    let next = false;
    if (onHome) {
      const hero = document.querySelector('.home-hero-stage');
      const heroBottom = hero ? hero.getBoundingClientRect().bottom : 0;
      next = stuckState ? scrollTop > 24 || heroBottom < 96 : scrollTop > 56 || heroBottom < 64;
    } else {
      next = true;
    }
    if (next !== stuckState) {
      stuckState = next;
      siteBar?.classList.toggle('is-stuck', stuckState);
    }
  }

  function setBikeImage(i) {
    const b = BIKES[currentBikeIndex];
    if (!b?.images?.length) return;
    currentBikeImage = (i + b.images.length) % b.images.length;
    document.getElementById('bike-main-img').src = b.images[currentBikeImage];
    document.querySelectorAll('#bike-thumbs .pdp-thumb').forEach((btn) => {
      btn.classList.toggle('is-active', Number(btn.dataset.thumb) === currentBikeImage);
    });
  }

  function renderBike(index) {
    const b = BIKES[index];
    if (!b) return;
    currentBikeIndex = index;
    currentBikeImage = 0;
    document.getElementById('bike-title').textContent = b.name;
    document.getElementById('bike-crumb-name').textContent = b.name;
    document.getElementById('bike-subtitle').textContent = b.description;
    document.getElementById('bike-price').textContent = b.price;
    document.getElementById('bike-desc').textContent = b.longDescription;
    document.getElementById('bike-stock').textContent = b.inStock ? 'В салоні' : 'Під замовлення';
    document.getElementById('bike-badges').innerHTML = `
      <span class="pdp-pill">${escapeHtml(b.condition)}</span>
      <span class="pdp-pill">${escapeHtml(b.type)}</span>`;
    document.getElementById('bike-specs').innerHTML = `
      <div><strong>Марка</strong>${escapeHtml(b.brand)}</div>
      <div><strong>Модель</strong>${escapeHtml(b.model)}</div>
      <div><strong>Рік</strong>${escapeHtml(String(b.year))}</div>
      <div><strong>Пробіг</strong>${escapeHtml(mileageLabel(b.mileage))}</div>
      <div><strong>Об’єм</strong>${escapeHtml(String(b.cc))} см³</div>
      <div><strong>Потужність</strong>${escapeHtml(b.power)}</div>
      <div><strong>КПП</strong>${escapeHtml(b.transmission)}</div>
      <div><strong>Тип</strong>${escapeHtml(b.type)}</div>`;
    document.getElementById('bike-main-img').src = b.images[0];
    document.getElementById('bike-main-img').alt = b.name;
    const showNav = b.images.length > 1;
    document.getElementById('bike-prev-img')?.classList.toggle('is-hidden', !showNav);
    document.getElementById('bike-next-btn')?.classList.toggle('is-hidden', !showNav);
    const thumbs = document.getElementById('bike-thumbs');
    if (b.images.length > 1) {
      thumbs.hidden = false;
      thumbs.innerHTML = b.images
        .map((src, i) => `<button type="button" class="pdp-thumb${i === 0 ? ' is-active' : ''}" data-thumb="${i}"><img src="${escapeHtml(src)}" alt=""></button>`)
        .join('');
    } else {
      thumbs.hidden = true;
      thumbs.innerHTML = '';
    }
  }

  function setImage(i) {
    const p = SHOP[currentProductIndex];
    if (!p?.images?.length) return;
    currentImageIndex = (i + p.images.length) % p.images.length;
    document.getElementById('pdp-main-img').src = p.images[currentImageIndex];
    document.querySelectorAll('#pdp-thumbs .pdp-thumb').forEach((btn) => {
      btn.classList.toggle('is-active', Number(btn.dataset.thumb) === currentImageIndex);
    });
  }

  function renderProduct(index) {
    const p = SHOP[index];
    if (!p) return;
    currentProductIndex = index;
    currentImageIndex = 0;
    selectedVolume = (p.volumeOptions && p.volumeOptions[0]) || '1 шт';
    document.getElementById('pdp-title').textContent = p.name;
    document.getElementById('pdp-crumb-name').textContent = p.name;
    const crumb = document.getElementById('pdp-crumb-cat');
    crumb.textContent = p.section === 'oils' ? 'Мастила' : 'Екіпірування';
    crumb.setAttribute('data-nav', p.section === 'oils' ? 'oils' : 'gear');
    crumb.setAttribute('href', p.section === 'oils' ? '#oils' : '#gear');
    document.getElementById('pdp-subtitle').textContent = p.description;
    document.getElementById('pdp-price').textContent = p.price;
    document.getElementById('pdp-desc').textContent = p.longDescription;
    document.getElementById('pdp-rating').innerHTML = `${starsMarkup(p.rating)} <span>${p.rating} (${p.reviews || 0})</span>`;
    document.getElementById('pdp-stock').textContent = p.inStock ? 'В наявності' : 'Під замовлення';
    const badges = [];
    if (p.badge) badges.push(`<span class="pdp-pill pdp-pill--promo">${escapeHtml(p.badge)}</span>`);
    badges.push(`<span class="pdp-pill">${escapeHtml(p.category)}</span>`);
    document.getElementById('pdp-badges').innerHTML = badges.join('');
    document.getElementById('pdp-main-img').src = p.images[0];
    document.getElementById('pdp-main-img').alt = p.name;
    const showNav = p.images.length > 1;
    document.getElementById('pdp-prev-img')?.classList.toggle('is-hidden', !showNav);
    document.getElementById('pdp-next-btn')?.classList.toggle('is-hidden', !showNav);
    const thumbs = document.getElementById('pdp-thumbs');
    if (p.images.length > 1) {
      thumbs.hidden = false;
      thumbs.innerHTML = p.images
        .map((src, i) => `<button type="button" class="pdp-thumb${i === 0 ? ' is-active' : ''}" data-thumb="${i}"><img src="${escapeHtml(src)}" alt=""></button>`)
        .join('');
    } else {
      thumbs.hidden = true;
    }
    const options = p.volumeOptions || ['1 шт'];
    document.getElementById('pdp-volumes').innerHTML = options
      .map((sz, i) => `<button class="pdp-size${i === 0 ? ' is-active' : ''}" type="button" data-volume="${escapeHtml(sz)}">${escapeHtml(sz)}</button>`)
      .join('');
    const label = `До кошика ${p.price}`;
    document.getElementById('pdp-add-cart').textContent = label;
    document.getElementById('pdp-add-cart-mobile').textContent = label;
    document.getElementById('pdp-wish').dataset.wishId = p.id;
    const related = SHOP.filter((x) => x.section === p.section && x.id !== p.id).slice(0, 4);
    const grid = document.getElementById('pdp-related-grid');
    grid.innerHTML = related.map(productCardMarkup).join('');
    bindShopCards(grid);
    syncWishButtons();
  }

  function showPage(name) {
    document.querySelectorAll('.page').forEach((pg) => pg.classList.toggle('active', pg.dataset.page === name));
    document.body.classList.toggle('home-on', name === 'home');
    document.body.classList.toggle('product-on', name === 'product' || name === 'bike');
    const current = name === 'bike' ? 'bikes' : name === 'product' ? '' : name;
    document.querySelectorAll('.site-nav a[data-nav], .mobile-menu nav a[data-nav]').forEach((link) => {
      link.classList.toggle('is-current', Boolean(current) && link.getAttribute('data-nav') === current);
    });
    closePanels();
    updateStuck();
    window.scrollTo(0, 0);
  }

  function route() {
    const hash = (location.hash || '#home').replace('#', '');
    if (hash === 'bikes' || hash.startsWith('bikes/')) {
      bikeTypeFilter = hash.includes('/') ? decodeURIComponent(hash.split('/')[1] || 'all') : 'all';
      renderBikes();
      showPage('bikes');
    } else if (hash.startsWith('bike/')) {
      const id = hash.split('/')[1];
      const idx = BIKES.findIndex((b) => b.id === id);
      renderBike(idx >= 0 ? idx : 0);
      showPage('bike');
    } else if (hash === 'gear' || hash.startsWith('gear/')) {
      gearFilter = hash.includes('/') ? decodeURIComponent(hash.split('/')[1] || 'all') : 'all';
      renderShopSection('gear');
      showPage('gear');
    } else if (hash === 'oils' || hash.startsWith('oils/')) {
      oilsFilter = hash.includes('/') ? decodeURIComponent(hash.split('/')[1] || 'all') : 'all';
      renderShopSection('oils');
      showPage('oils');
    } else if (hash.startsWith('product/')) {
      const id = hash.split('/')[1];
      const idx = SHOP.findIndex((p) => p.id === id);
      renderProduct(idx >= 0 ? idx : 0);
      showPage('product');
    } else if (hash === 'checkout') {
      renderCheckout();
      showPage('checkout');
    } else if (hash === 'cart') {
      showPage('gear');
      openCart();
    } else if (hash === 'about') {
      showPage('about');
    } else if (hash === 'contacts') {
      showPage('contacts');
    } else {
      showPage('home');
    }
  }

  function bindCategoryCarousel() {
    const track = document.getElementById('cat-track');
    const prev = document.getElementById('cat-prev');
    const next = document.getElementById('cat-next');
    if (!track) return;
    const step = () => Math.min(track.clientWidth * 0.8, 360);
    prev?.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
    next?.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
  }

  function bindUi() {
    document.querySelectorAll('[data-nav]').forEach((el) => {
      if (el.closest('#home-bikes-grid') || el.closest('#bikes-grid') || el.closest('#gear-grid') || el.closest('#oils-grid') || el.closest('#pdp-related-grid')) return;
      el.addEventListener('click', (e) => {
        const page = el.getAttribute('data-nav');
        if (!page) return;
        e.preventDefault();
        if (page === 'cart') {
          location.hash = 'cart';
          return;
        }
        if (page === 'bikes' || page === 'gear' || page === 'oils') {
          const filter = el.getAttribute('data-filter');
          location.hash = filter && filter !== 'all' ? page + '/' + encodeURIComponent(filter) : page;
          return;
        }
        location.hash = page;
      });
    });

    ['hf-price-min', 'hf-price-max', 'f-price-min', 'f-price-max'].forEach((id) => {
      const el = document.getElementById(id);
      el?.addEventListener('blur', () => formatPriceField(el));
    });
    document.getElementById('bike-sort')?.addEventListener('change', () => {
      catalogApplied.sort = fieldValue('bike-sort', 'price-asc');
      renderBikes();
    });
    document.getElementById('bike-show')?.addEventListener('click', applyCatalogFilters);
    document.getElementById('home-filters-open')?.addEventListener('click', () => openBikeFilters('home'));
    document.getElementById('bike-filters-open')?.addEventListener('click', () => openBikeFilters('catalog'));
    document.getElementById('bike-filter-close')?.addEventListener('click', closePanels);
    document.getElementById('panel-year')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-year]');
      if (!btn) return;
      setField(extraFilterIds().year, btn.dataset.year);
      syncPanelChips();
    });
    document.getElementById('panel-cc')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cc]');
      if (!btn) return;
      setField(extraFilterIds().cc, btn.dataset.cc);
      syncPanelChips();
    });
    document.getElementById('panel-mileage')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-mileage]');
      if (!btn) return;
      setField(extraFilterIds().mileage, btn.dataset.mileage);
      syncPanelChips();
    });
    document.getElementById('panel-reset')?.addEventListener('click', () => {
      const ids = extraFilterIds();
      setField(ids.year, '0');
      setField(ids.cc, '0');
      setField(ids.mileage, '-1');
      syncPanelChips();
    });
    document.getElementById('panel-show')?.addEventListener('click', () => {
      if (panelSource === 'home') {
        document.getElementById('home-finder')?.requestSubmit();
        return;
      }
      closePanels();
      applyCatalogFilters();
    });
    document.getElementById('home-finder')?.addEventListener('submit', (e) => {
      e.preventDefault();
      formatPriceField(document.getElementById('hf-price-min'));
      formatPriceField(document.getElementById('hf-price-max'));
      const next = {
        brand: fieldValue('hf-brand', 'all'),
        condition: fieldValue('hf-condition', 'all'),
        year: Number(fieldValue('hf-year', 0) || 0),
        cc: Number(fieldValue('hf-cc', 0) || 0),
        priceMin: numPrice(fieldValue('hf-price-min', '')),
        priceMax: numPrice(fieldValue('hf-price-max', '')),
        mileage: Number(fieldValue('hf-mileage', -1)),
        sort: 'price-asc',
      };
      writeCatalogForm(next);
      catalogApplied = next;
      const type = homeTypeFilter || fieldValue('hf-type', 'all');
      bikeTypeFilter = type;
      closePanels();
      location.hash = type === 'all' ? 'bikes' : 'bikes/' + encodeURIComponent(type);
    });

    document.getElementById('bike-reset')?.addEventListener('click', () => {
      catalogApplied = defaultCatalogFilters();
      writeCatalogForm(catalogApplied);
      bikeTypeFilter = 'all';
      if ((location.hash || '').replace('#', '') !== 'bikes') location.hash = 'bikes';
      else {
        renderBikeTypeFilters();
        renderBikes();
      }
    });

    document.getElementById('bike-prev-img')?.addEventListener('click', () => setBikeImage(currentBikeImage - 1));
    document.getElementById('bike-next-btn')?.addEventListener('click', () => setBikeImage(currentBikeImage + 1));
    document.getElementById('bike-thumbs')?.addEventListener('click', (e) => {
      const btn = e.target.closest('.pdp-thumb');
      if (btn) setBikeImage(Number(btn.dataset.thumb));
    });

    document.getElementById('pdp-prev-img')?.addEventListener('click', () => setImage(currentImageIndex - 1));
    document.getElementById('pdp-next-btn')?.addEventListener('click', () => setImage(currentImageIndex + 1));
    document.getElementById('pdp-thumbs')?.addEventListener('click', (e) => {
      const btn = e.target.closest('.pdp-thumb');
      if (btn) setImage(Number(btn.dataset.thumb));
    });
    document.getElementById('pdp-volumes')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-volume]');
      if (!btn) return;
      document.querySelectorAll('#pdp-volumes .pdp-size').forEach((s) => s.classList.remove('is-active'));
      btn.classList.add('is-active');
      selectedVolume = btn.dataset.volume;
    });
    const addCurrent = () => addToCart(SHOP[currentProductIndex].id, selectedVolume);
    document.getElementById('pdp-add-cart')?.addEventListener('click', addCurrent);
    document.getElementById('pdp-add-cart-mobile')?.addEventListener('click', addCurrent);
    document.getElementById('pdp-buy-now')?.addEventListener('click', () => {
      addCurrent();
      location.hash = 'checkout';
    });
    document.getElementById('pdp-wish')?.addEventListener('click', (e) => toggleWish(SHOP[currentProductIndex].id, e));

    document.getElementById('btn-cart')?.addEventListener('click', openCart);
    document.getElementById('btn-wish')?.addEventListener('click', openWish);
    applyTheme(currentTheme());
    document.getElementById('theme-switch')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-theme-set]');
      if (!btn) return;
      applyTheme(btn.dataset.themeSet);
    });
    document.getElementById('theme-toggle')?.addEventListener('click', () => {
      applyTheme(currentTheme() === 'dark' ? 'light' : 'dark');
    });
    document.getElementById('btn-search')?.addEventListener('click', () => {
      location.hash = 'bikes';
    });
    document.getElementById('btn-menu')?.addEventListener('click', toggleMenu);
    document.getElementById('panel-backdrop')?.addEventListener('click', closePanels);
    document.getElementById('cart-close')?.addEventListener('click', closePanels);
    document.getElementById('wish-close')?.addEventListener('click', closePanels);
    document.querySelectorAll('[data-close-menu]').forEach((el) => el.addEventListener('click', closePanels));
    mobileMenu?.addEventListener('click', (e) => {
      if (e.target === mobileMenu) closePanels();
    });

    document.getElementById('cart-checkout')?.addEventListener('click', () => {
      if (!cart.length) return;
      closePanels();
      location.hash = 'checkout';
    });
    document.getElementById('checkout-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!cart.length) return;
      document.getElementById('checkout-ok')?.classList.add('show');
      cart = [];
      persist();
      renderCheckout();
      e.currentTarget.reset();
    });
    document.getElementById('contact-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      document.getElementById('form-ok')?.classList.add('show');
      e.currentTarget.reset();
    });
    document.getElementById('chat-fab')?.addEventListener('click', () => {
      window.open('https://t.me/motohub_demo', '_blank', 'noopener');
    });

    window.addEventListener('scroll', updateStuck, { passive: true });
    window.addEventListener('resize', updateStuck);
    window.addEventListener('hashchange', route);
  }

  Promise.all([
    fetch('/motohub-bikes.json').then((r) => r.json()),
    fetch('/motohub-shop.json').then((r) => r.json()),
  ])
    .then(([bikes, shop]) => {
      BIKES = Array.isArray(bikes) ? bikes : [];
      SHOP = Array.isArray(shop) ? shop : [];
      fillSelect('f-brand', [...new Set(BIKES.map((b) => b.brand))].sort());
      fillSelect('hf-brand', [...new Set(BIKES.map((b) => b.brand))].sort());
      fillSelect('hf-type', [...new Set(BIKES.map((b) => b.type))]);
      bindUi();
      bindCategoryCarousel();
      renderHomeStats();
      renderHomeTypeFilters();
      renderBikeTypeFilters();
      renderHomeBikes();
      renderBikes();
      renderShopFilters('gear');
      renderShopFilters('oils');
      renderShopSection('gear');
      renderShopSection('oils');
      renderCartDrawer();
      renderWishDrawer();
      updateBadges();
      route();
    })
    .catch((err) => {
      console.error(err);
      bindUi();
      route();
    });
})();
