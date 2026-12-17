import { loadScript } from './aem.js';

/**
 * Site integrations: consent manager (OneTrust) and tag manager (Google Tag Manager).
 *
 * Loaders run only on the live hosts below, so nothing is sent from localhost,
 * *.aem.page or *.aem.live. Edit LIVE_HOSTS when the production hostname changes.
 *
 * Local check mode: on localhost / 127.0.0.1 only, the URL parameter
 * `?integrations=check` turns the loaders on and exposes
 * `window.excatIntegrations.grantConsent()`, which grants consent through the same
 * path OneTrust's accept uses.
 */
export const LIVE_HOSTS = ['www.reynoldsamerican.com'];

const ONETRUST_DOMAIN_SCRIPT = 'eaae15f1-7301-4676-8568-8809bb93b7b0';
const GTM_CONTAINER_ID = 'GTM-T2GHLL3';

// OneTrust groups → consent bus categories (C0001 strictly necessary is always on).
const ONETRUST_GROUPS = {
  C0002: 'analytics',
  C0003: 'functional',
  C0004: 'marketing',
};

const CHECK_MODE = ['localhost', '127.0.0.1'].includes(window.location.hostname)
  && new URLSearchParams(window.location.search).get('integrations') === 'check';

/**
 * Whether integrations may load on this page.
 * @returns {boolean}
 */
export function integrationsActive() {
  return LIVE_HOSTS.includes(window.location.hostname) || CHECK_MODE;
}

/* ---------------------------------------------------------------- consent bus */

const granted = new Set();
const listeners = {};
const withdrawListeners = [];

/**
 * Runs `fn` once `category` is granted (immediately if it already is).
 * @param {string} category analytics | functional | marketing
 * @param {Function} fn callback
 */
export function onConsent(category, fn) {
  if (granted.has(category)) {
    fn();
    return;
  }
  (listeners[category] = listeners[category] || []).push(fn);
}

/**
 * Runs `fn(category)` before the page reloads after a withdrawal.
 * @param {Function} fn callback
 */
export function onWithdraw(fn) {
  withdrawListeners.push(fn);
}

function grant(category) {
  if (granted.has(category)) return;
  granted.add(category);
  (listeners[category] || []).splice(0).forEach((fn) => {
    try { fn(); } catch (e) { /* a failing loader must not block the others */ }
  });
}

function withdraw(category) {
  if (!granted.has(category)) return;
  granted.delete(category);
  withdrawListeners.forEach((fn) => {
    try { fn(category); } catch (e) { /* ignore */ }
  });
  // A loaded tag can't be unloaded: start again in the denied state.
  window.location.reload();
}

if (CHECK_MODE) {
  window.excatIntegrations = {
    grantConsent: () => Object.values(ONETRUST_GROUPS).forEach(grant),
  };
}

/* ----------------------------------------------------------------- OneTrust */

let oneTrustLoaded = false;

/**
 * Loads the OneTrust consent banner. Call from loadLazy, before any tag it governs.
 */
export function loadOneTrust() {
  if (oneTrustLoaded || !integrationsActive()) return;
  oneTrustLoaded = true;
  window.OptanonWrapper = () => {
    const active = (window.OnetrustActiveGroups || '').split(',');
    Object.entries(ONETRUST_GROUPS).forEach(([group, category]) => {
      if (active.includes(group)) grant(category);
      else withdraw(category);
    });
  };
  loadScript('https://cdn.cookielaw.org/scripttemplates/otSDKStub.js', {
    'data-domain-script': ONETRUST_DOMAIN_SCRIPT,
    charset: 'UTF-8',
    type: 'text/javascript',
  }).catch(() => { /* banner unavailable: tags stay in the denied state */ });
}

/* ------------------------------------------------------- Google Tag Manager */

let gtmLoaded = false;

/**
 * Loads the GTM container. The source loads it before consent, so it loads
 * ungated from loadDelayed; Consent Mode starts denied and follows OneTrust, so
 * tags inside the container see the visitor's choice. OneTrust also pushes its own
 * OneTrustLoaded / OneTrustGroupsUpdated data-layer events, which the container uses.
 */
export function loadGTM() {
  if (gtmLoaded || !integrationsActive()) return;
  gtmLoaded = true;
  window.dataLayer = window.dataLayer || [];
  // eslint-disable-next-line prefer-rest-params
  function gtag() { window.dataLayer.push(arguments); }
  const ADS = ['ad_storage', 'ad_user_data', 'ad_personalization'];
  const fields = (names, value) => Object.fromEntries(names.map((name) => [name, value]));
  gtag('consent', 'default', { analytics_storage: 'denied', ...fields(ADS, 'denied') });
  onConsent('analytics', () => gtag('consent', 'update', { analytics_storage: 'granted' }));
  onConsent('marketing', () => gtag('consent', 'update', fields(ADS, 'granted')));
  onWithdraw((category) => {
    if (category === 'analytics') gtag('consent', 'update', { analytics_storage: 'denied' });
    if (category === 'marketing') gtag('consent', 'update', fields(ADS, 'denied'));
  });
  window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  loadScript(`https://www.googletagmanager.com/gtm.js?id=${GTM_CONTAINER_ID}`, { async: '' })
    .catch(() => { /* container unavailable */ });
}
