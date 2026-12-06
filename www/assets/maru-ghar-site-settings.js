/* Admin-controlled app-wide settings.
 * Reads settings/app from Firestore (public read, admin-only write) and applies
 * the values the owner edits in the admin panel: app name, tagline, hero text,
 * support/WhatsApp numbers, announcement bar and the default city.
 * Values are cached so the first paint is instant and works offline.
 */
import { firebaseConfig } from '../firebase-config.js';

const CACHE_KEY = 'mg_app_settings_v1';
const DISMISS_KEY = 'mg_announcement_dismissed';
const CITY_CHOSEN_KEY = 'mg_city_user_chosen';

const FIELDS = ['appName', 'tagline', 'heroTitle', 'heroSubtitle', 'supportPhone', 'whatsappNumber', 'announcement', 'announcementEnabled', 'defaultCity'];

const lang = () => {
  try { return localStorage.getItem('mg_language') || 'gu'; } catch (_) { return 'gu'; }
};
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function readCache() {
  try {
    const c = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
    if (c && c.items && typeof c.items === 'object') return c.items;
  } catch (_) {}
  return null;
}
function writeCache(items) {
  try { localStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), items })); } catch (_) {}
}

/* Firestore REST values arrive as tagged unions; flatten the ones we use. */
function flatValue(f) {
  if (!f || typeof f !== 'object') return '';
  if ('stringValue' in f) return f.stringValue;
  if ('booleanValue' in f) return f.booleanValue;
  if ('integerValue' in f) return Number(f.integerValue);
  if ('doubleValue' in f) return Number(f.doubleValue);
  return '';
}

async function fetchSettings() {
  const { projectId, apiKey } = firebaseConfig || {};
  if (!projectId || !apiKey) return null;
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents/settings/app?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, { headers: { Accept: 'application/json' } });
  if (res.status === 404) return {}; // No settings document yet: keep the built-in content.
  if (!res.ok) throw new Error('app settings read failed: ' + res.status);
  const json = await res.json();
  const out = {};
  FIELDS.forEach((k) => {
    const f = json?.fields?.[k];
    const v = flatValue(f);
    if (v !== '' && v != null) out[k] = v;
  });
  return out;
}

function heroTitleHtml(value) {
  const lines = String(value).split(/\r?\n/).filter((l) => l.trim());
  if (!lines.length) return '';
  return lines.map((line, i) => (i === 0 ? esc(line) : '<span>' + esc(line) + '</span>')).join('<br>');
}

function applyAnnouncement(text) {
  const existing = document.getElementById('mgAppAnnouncement');
  if (!text) { existing?.remove(); return; }
  let dismissed = '';
  try { dismissed = localStorage.getItem(DISMISS_KEY) || ''; } catch (_) {}
  if (dismissed === text) { existing?.remove(); return; }
  if (existing) { existing.querySelector('span').textContent = text; return; }
  const bar = document.createElement('div');
  bar.id = 'mgAppAnnouncement';
  bar.setAttribute('role', 'status');
  bar.style.cssText = 'position:sticky;top:0;z-index:9000;display:flex;align-items:center;gap:10px;justify-content:center;padding:9px 40px 9px 14px;background:linear-gradient(90deg,#8b6b14,#c9a33e);color:#fff;font-weight:700;font-size:13.5px;line-height:1.35;text-align:center';
  const span = document.createElement('span');
  span.textContent = text;
  const close = document.createElement('button');
  close.type = 'button';
  close.setAttribute('aria-label', 'બંધ કરો');
  close.textContent = '×';
  close.style.cssText = 'position:absolute;right:8px;top:50%;transform:translateY(-50%);border:0;background:#00000022;color:#fff;width:28px;height:28px;border-radius:50%;font-size:18px;line-height:1;cursor:pointer';
  close.addEventListener('click', () => {
    try { localStorage.setItem(DISMISS_KEY, text); } catch (_) {}
    bar.remove();
  });
  bar.append(span, close);
  document.body.insertBefore(bar, document.body.firstChild);
}

function applyContact(settings) {
  const phone = String(settings.supportPhone || '').replace(/[^0-9+]/g, '');
  const wa = String(settings.whatsappNumber || '').replace(/[^0-9]/g, '');
  if (phone) {
    document.querySelectorAll('a[href^="tel:"]').forEach((a) => {
      a.href = 'tel:' + phone;
      if (/^[\d+\s()-]+$/.test(a.textContent.trim())) a.textContent = settings.supportPhone;
    });
  }
  if (wa) {
    document.querySelectorAll('a[href*="wa.me/"], a[href*="api.whatsapp.com"]').forEach((a) => {
      a.href = 'https://wa.me/' + wa;
    });
  }
}

function applyDefaultCity(city, tries = 0) {
  const el = document.getElementById('cityFilter');
  let chosen = '';
  try { chosen = localStorage.getItem(CITY_CHOSEN_KEY) || ''; } catch (_) {}
  if (!el || chosen) return;
  const option = [...el.options].find((o) => o.value === city);
  if (!option) {
    if (tries < 12) setTimeout(() => applyDefaultCity(city, tries + 1), 400);
    return;
  }
  el.value = city;
  if (typeof window.mgSelectCity === 'function') window.mgSelectCity(city).catch(() => {});
  else el.dispatchEvent(new Event('change', { bubbles: true }));
}

function apply(settings) {
  if (!settings || typeof settings !== 'object') return;
  window.mgAppSettings = settings;
  const l = lang();
  const pick = (base) => settings[l + base.charAt(0).toUpperCase() + base.slice(1)] || settings[base] || '';

  const appName = pick('appName');
  const tagline = pick('tagline');
  if (appName) {
    document.title = tagline ? `${appName} — ${tagline}` : appName;
    document.querySelectorAll('.brand strong, .brand b').forEach((n) => { n.textContent = appName; });
  }
  const heroTitle = pick('heroTitle');
  const heroSubtitle = pick('heroSubtitle');
  const h1 = document.querySelector('.hero h1');
  if (heroTitle && h1) h1.innerHTML = heroTitleHtml(heroTitle);
  const heroP = document.querySelector('.hero p');
  if (heroSubtitle && heroP) heroP.textContent = heroSubtitle;

  applyContact(settings);
  const announce = settings.announcementEnabled === false ? '' : pick('announcement');
  applyAnnouncement(String(announce || '').trim());
  if (settings.defaultCity) applyDefaultCity(String(settings.defaultCity));

  document.dispatchEvent(new CustomEvent('mg-app-settings', { detail: settings }));
}

function boot() {
  const cached = readCache();
  if (cached) apply(cached);
  fetchSettings().then((fresh) => {
    if (!fresh) return;
    writeCache(fresh);
    apply(fresh);
  }).catch((e) => console.warn('Maru Ghar app settings not loaded (built-in content used):', e));
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
else boot();
