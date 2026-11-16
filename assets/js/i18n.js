/* Artima Edu i18n.js: loads content.json, renders active language, and manages language toggle */

const DEFAULT_LANG = 'id';
const STORAGE_KEY = 'artima-lang';

let CONTENT = null;

async function loadContent() {
  const res = await fetch('assets/js/content.json');
  CONTENT = await res.json();
}

function getLang() {
  return localStorage.getItem(STORAGE_KEY) || DEFAULT_LANG;
}

function setLang(lang) {
  localStorage.setItem(STORAGE_KEY, lang);
  applyLang(lang, true);
}

/* Resolve a dotted key path like "hero.title" against a lang object */
function resolveKey(obj, path) {
  return path.split('.').reduce((acc, part) => (acc ? acc[part] : undefined), obj);
}

function applyLang(lang, isUserSwitch = false) {
  if (!CONTENT) return;
  document.documentElement.lang = lang;
  const dict = CONTENT[lang] || CONTENT[DEFAULT_LANG];
  const fallback = CONTENT[DEFAULT_LANG];

  // Skip DOM text overwrite on initial load when active language is already the static HTML default
  if (isUserSwitch || lang !== DEFAULT_LANG) {
    document.querySelectorAll('[data-i18n], [data-i18n-html]').forEach((el) => {
      const isHtml = el.hasAttribute('data-i18n-html');
      const key = el.getAttribute(isHtml ? 'data-i18n-html' : 'data-i18n');
      const value = resolveKey(dict, key) ?? resolveKey(fallback, key);
      if (value !== undefined) {
        if (isHtml) {
          el.innerHTML = value;
        } else {
          el.textContent = value;
        }
      }
    });
  }

  // Re-render WhatsApp CTAs and product lists only when user actively switches language
  if (isUserSwitch) {
    if (typeof window.renderWhatsAppLinks === 'function') {
      window.renderWhatsAppLinks(lang);
    }
    if (typeof window.renderProducts === 'function') {
      window.renderProducts(lang);
    }
    if (typeof window.renderMerchPreview === 'function') {
      window.renderMerchPreview(lang);
    }
  }

  // Update the toggle button label to the OTHER language
  document.querySelectorAll('[data-lang-toggle]').forEach((btn) => {
    btn.textContent = lang === 'id' ? 'EN' : 'ID';
  });
}

function initToggle() {
  document.querySelectorAll('[data-lang-toggle]').forEach((btn) => {
    // Guard against double-binding if initToggle runs more than once
    if (btn.dataset.bound === '1') return;
    btn.dataset.bound = '1';
    btn.addEventListener('click', () => {
      const next = getLang() === 'id' ? 'en' : 'id';
      setLang(next);
    });
  });
}

async function initI18n() {
  initToggle();
  try {
    await loadContent();
  } catch (err) {
    console.error('[Artima i18n] Could not load content.json:', err);
    return;
  }
  applyLang(getLang(), false);
}

document.addEventListener('DOMContentLoaded', initI18n);
