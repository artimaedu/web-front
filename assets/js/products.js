/* Artima Edu products.js: JSON-driven merchandise for merchandise.html and product.html */

const PRODUCTS_FILE = 'assets/js/products.json';
/* WA_NUMBER is already declared in whatsapp.js (same value) */

/* ── Toggle: set to true when prices are confirmed ── */
const SHOW_PRICES = false;

let PRODUCTS = null;

/* --- helpers ------------------------------------------------ */

function currentLang() {
  return localStorage.getItem('artima-lang') || 'id';
}

/* A field in products.json is either a string or {id, en}. */
function pick(field, lang) {
  if (field === null || field === undefined) return '';
  return typeof field === 'object' ? (field[lang] || field.id || '') : field;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildProductWa(product, lang) {
  const name = pick(product.name, lang);
  const msg = lang === 'en'
    ? `Hi Artima Edu, I am interested in ${name}. Could you share more info?`
    : `Halo Artima Edu, saya tertarik dengan ${name}. Boleh info lebih lanjut?`;
  return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
}

/* Observe [data-reveal] that scroll.js missed (rendered after load). */
function observeReveals(root) {
  const reveals = root.querySelectorAll('[data-reveal]:not(.visible)');
  if (!reveals.length) return;
  if (!('IntersectionObserver' in window)) {
    reveals.forEach(el => el.classList.add('visible'));
    return;
  }
  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  reveals.forEach(el => observer.observe(el));
}

/* --- listing page (merchandise.html) ------------------------ */

function renderProductCard(product, lang) {
  const name = escapeHtml(pick(product.name, lang));
  const tagline = escapeHtml(pick(product.tagline, lang));
  const wa = buildProductWa(product, lang);
  const priceHtml = SHOW_PRICES && product.price
    ? `<span class="price">${escapeHtml(product.price)}</span><span class="price-unit">${escapeHtml(pick(product.priceUnit, lang))}</span>`
    : '';
  return `
    <article class="card card-tier card-price-tier merch-card" data-reveal>
      <div class="merch-card-media">
        <img src="${escapeHtml(product.image)}" alt="${name}" width="400" height="200" loading="lazy" decoding="async">
        <span class="age-badge age-cyan merch-age">${escapeHtml(product.age)}</span>
        <span class="merch-badge">${escapeHtml(product.badge)}</span>
      </div>
      <h3>${name}</h3>
      <p class="card-detail">${tagline}</p>
      ${priceHtml}
      <a class="btn btn-ghost btn-sm merch-view" href="product.html?id=${encodeURIComponent(product.slug)}">
        ${lang === 'en' ? 'View Details' : 'Lihat Detail'}
      </a>
    </article>
  `;
}

function renderProductList(lang) {
  const grid = document.getElementById('product-list');
  if (!grid || !PRODUCTS) return;
  const useLang = lang || currentLang();
  if (PRODUCTS.length === 0) {
    grid.innerHTML = `<div class="card" style="text-align:center;"><p>${useLang === 'en' ? 'No merchandise items available right now.' : 'Belum ada produk merchandise saat ini.'}</p></div>`;
    return;
  }
  grid.innerHTML = PRODUCTS.map(p => renderProductCard(p, useLang)).join('');
  observeReveals(grid);
}

/* --- detail page (product.html?id=) ------------------------- */

function youtubeThumb(videoId) {
  return `https://img.youtube.com/vi/${encodeURIComponent(videoId)}/hqdefault.jpg`;
}

/* Facade: show thumbnail + play button; swap to iframe on first click. */
function attachVideoFacades(root) {
  root.querySelectorAll('[data-video]').forEach(facade => {
    if (facade.dataset.bound === '1') return;
    facade.dataset.bound = '1';
    facade.addEventListener('click', () => {
      const id = facade.getAttribute('data-video');
      const title = facade.getAttribute('data-title') || 'Product video';
      const wrap = facade.parentElement;
      const iframe = document.createElement('iframe');
      iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`;
      iframe.title = title;
      iframe.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share');
      iframe.setAttribute('allowfullscreen', '');
      wrap.replaceChild(iframe, facade);
    });
  });
}

function findProduct(slug) {
  return (PRODUCTS || []).find(p => p.slug === slug);
}

function renderProductDetail(lang) {
  const root = document.getElementById('product-detail');
  if (!root || !PRODUCTS) return;
  const useLang = lang || currentLang();
  const slug = new URLSearchParams(window.location.search).get('id');
  const product = findProduct(slug);

  if (!product) {
    root.innerHTML = `
      <div class="product-notfound" data-reveal>
        <h1>${useLang === 'en' ? 'Product Not Found' : 'Produk Tidak Ditemukan'}</h1>
        <p>${useLang === 'en'
          ? 'The product you are looking for is not in our galaxy.'
          : 'Produk yang Anda cari tidak ada di galaksi kami.'}</p>
        <a class="btn btn-ghost btn-sm" href="merchandise.html">
          ${useLang === 'en' ? '← Back to Merchandise' : '← Kembali ke Merchandise'}
        </a>
      </div>`;
    observeReveals(root);
    return;
  }

  const name = pick(product.name, useLang);
  const tagline = pick(product.tagline, useLang);
  const wa = buildProductWa(product, useLang);
  const askLabel = useLang === 'en' ? 'Ask on WhatsApp' : 'Tanya via WhatsApp';
  const backLabel = useLang === 'en' ? '← Back to Merchandise' : '← Kembali ke Merchandise';
  const featuresTitle = useLang === 'en' ? 'Highlights' : 'Keunggulan';
  const specsTitle = useLang === 'en' ? 'Specifications' : 'Spesifikasi';
  const descriptionTitle = useLang === 'en' ? 'Description' : 'Deskripsi';
  const priceHtml = SHOW_PRICES && product.price
    ? `<span class="price">${escapeHtml(product.price)}</span><span class="price-unit">${escapeHtml(pick(product.priceUnit, useLang))}</span>`
    : '';
  const featuresHtml = (product.features || [])
    .map(f => `<li>${escapeHtml(pick(f, useLang))}</li>`).join('');

  const specsHtml = Object.entries(product.specs || {})
    .map(([k, v]) => `<dt>${escapeHtml(k)}</dt><dd>${escapeHtml(v)}</dd>`).join('');

  const descriptionHtml = (product.description || [])
    .map(p => `<p>${escapeHtml(pick(p, useLang))}</p>`).join('');

  root.innerHTML = `
    <article class="product" data-reveal>
      <a href="merchandise.html" class="blog-back product-back">${backLabel}</a>

      <div class="product-layout">
        <div class="product-gallery">
          <div class="product-hero-img">
            <img src="${escapeHtml(product.image)}" alt="${escapeHtml(name)}" width="500" height="400" decoding="async">
          </div>
          <div class="product-badges">
            <span class="age-badge age-cyan">${escapeHtml(product.age)}</span>
            <span class="merch-badge">${escapeHtml(product.badge)}</span>
          </div>
        </div>

        <div class="product-info">
          <h1 class="product-title">${escapeHtml(name)}</h1>
          <p class="product-tagline">${escapeHtml(tagline)}</p>
          ${priceHtml}
          <a class="btn btn-primary" href="${wa}" target="_blank" rel="noopener noreferrer">${askLabel}</a>
        </div>
      </div>

      <div class="product-body">
        <aside class="product-specs" data-reveal>
          <h2>${specsTitle}</h2>
          <dl>${specsHtml}</dl>
        </aside>
        <section class="product-description" data-reveal>
          <h2>${descriptionTitle}</h2>
          ${descriptionHtml}
        </section>
        <section class="product-features" data-reveal>
          <h2>${featuresTitle}</h2>
          <ul>${featuresHtml}</ul>
        </section>
      </div>

      <div class="blog-cta product-cta" data-reveal>
        <p>${useLang === 'en' ? 'Interested in this product?' : 'Tertarik dengan produk ini?'}</p>
        <a class="btn btn-primary" href="${wa}" target="_blank" rel="noopener noreferrer">${askLabel}</a>
      </div>
    </article>
  `;

  document.title = `${name} | Artima Edu`;
  observeReveals(root);
}

/* --- public entry: re-render everything for a language ------ */

function renderProducts(lang) {
  renderProductList(lang);
  renderProductDetail(lang);
}
window.renderProducts = renderProducts;

/* --- init --------------------------------------------------- */

async function init() {
  const listEl = document.getElementById('product-list');
  const detailEl = document.getElementById('product-detail');
  if (!listEl && !detailEl) return;

  const lang = currentLang();
  const loadingMsg = lang === 'en' ? 'Loading merchandise catalog...' : 'Memuat katalog merchandise...';
  if (listEl) listEl.innerHTML = `<p role="status" style="text-align:center;">${loadingMsg}</p>`;
  if (detailEl) detailEl.innerHTML = `<p role="status" style="text-align:center;">${loadingMsg}</p>`;

  try {
    const res = await fetch(PRODUCTS_FILE);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    PRODUCTS = Array.isArray(data.products) ? data.products : [];
  } catch (err) {
    console.error('[Artima products] Could not load products.json:', err);
    const errHtml = `
      <div class="card" role="alert" style="text-align:center;max-width:520px;margin:0 auto;">
        <p style="margin-bottom:12px;">${lang === 'en' ? 'Could not load merchandise catalog. Please try reloading the page.' : 'Gagal memuat katalog merchandise. Silakan muat ulang halaman.'}</p>
        <button type="button" class="btn btn-ghost btn-sm" onclick="window.location.reload()">${lang === 'en' ? 'Reload' : 'Muat Ulang'}</button>
      </div>`;
    if (listEl) listEl.innerHTML = errHtml;
    if (detailEl) detailEl.innerHTML = errHtml;
    return;
  }
  renderProducts(lang);
}

document.addEventListener('DOMContentLoaded', init);
