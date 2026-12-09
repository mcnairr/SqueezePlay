import { defaultMeasurementId } from '../site.config.js';

const measurementId = (import.meta.env.VITE_GA_MEASUREMENT_ID || defaultMeasurementId).trim();
const hasMeasurementId = /^G-[A-Z0-9]+$/.test(measurementId);
const preferenceKey = 'squeeze-play.analytics';
let active = false;
let initialized = false;
let preference = '';

try { preference = localStorage.getItem(preferenceKey) || ''; } catch { /* Storage is optional. */ }
const privacySignal = navigator.globalPrivacyControl || navigator.doNotTrack === '1';
const context = { page_name: document.body.dataset.page };
const entryPoints = ['header', 'hero', 'pricing_single', 'pricing_pair', 'design', 'faq', 'footer'];
const via = new URLSearchParams(location.search).get('via');
if (context.page_name === 'waitlist') context.entry_point = entryPoints.includes(via) ? via : 'direct';

function gtag() { window.dataLayer.push(arguments); }

function enableAnalytics() {
  if (active || !hasMeasurementId || privacySignal) return;
  active = true;
  window['ga-disable-' + measurementId] = false;
  if (initialized) return;
  initialized = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = gtag;
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
  document.head.append(script);
  gtag('js', new Date());
  const landing = new URL(location.href);
  const settings = {
    ...context, page_location: landing.origin + landing.pathname,
    page_referrer: document.referrer ? new URL(document.referrer).origin : '',
    allow_google_signals: false, allow_ad_personalization_signals: false,
  };
  // Campaign slugs are the only query values used for acquisition reporting.
  for (const field of ['source', 'medium', 'campaign', 'content', 'term']) {
    const value = landing.searchParams.get('utm_' + field);
    if (value && /^[a-z0-9_-]{1,60}$/i.test(value)) settings['campaign_' + (field === 'campaign' ? 'name' : field)] = value;
  }
  gtag('config', measurementId, settings);
  document.dispatchEvent(new Event('analytics-enabled'));
}

// Call sites pass fixed identifiers and numeric pack sizes, never input values.
export function track(event, parameters = {}) {
  if (!active) return false;
  gtag('event', event, { ...context, ...parameters });
  return true;
}

function savePreference(value) {
  preference = value;
  try { localStorage.setItem(preferenceKey, value); } catch { /* Keep this page's choice in memory. */ }
  if (value === 'allow') enableAnalytics();
  else {
    active = false;
    window['ga-disable-' + measurementId] = true;
  }
  document.querySelector('.consent')?.remove();
  const status = document.querySelector('#privacy-status');
  if (status) status.textContent = value === 'allow' ? 'Analytics are enabled for this browser.' : 'Analytics are turned off for this browser.';
}

function showChoice() {
  if (document.querySelector('.consent')) return;
  const banner = document.createElement('aside');
  banner.className = 'consent';
  banner.setAttribute('aria-label', 'Analytics preference');
  banner.innerHTML = '<p>Allow analytics to help us measure interest in the first run? <a href="./privacy.html">Privacy details</a></p><div class="consent-actions"><button type="button" data-choice="decline">Decline</button><button type="button" data-choice="allow">Allow</button></div>';
  banner.addEventListener('click', event => {
    const button = event.target.closest('[data-choice]');
    if (button) savePreference(button.dataset.choice);
  });
  document.body.append(banner);
}

export function setupAnalytics() {
  const settings = document.querySelector('#analytics-choice');
  if (!hasMeasurementId || privacySignal) {
    if (settings) {
      settings.hidden = true;
      document.querySelector('#privacy-status').textContent = privacySignal ? 'Analytics are off in response to your browser’s privacy signal.' : 'Analytics collection is currently off.';
    }
    return;
  }
  settings?.addEventListener('click', showChoice);
  if (preference === 'allow') enableAnalytics();
  else if (preference !== 'decline') showChoice();
}
