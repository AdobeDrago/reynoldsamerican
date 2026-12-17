import { onConsent } from './integrations.js';

let consentedLoaded = false;

/**
 * Loads consented scripts (analytics, martech, etc.) once the visitor grants
 * performance/analytics consent in OneTrust. The consent state comes from the
 * integrations module (scripts/integrations.js), which only runs on the live hosts
 * (or with ?integrations=check on localhost), so nothing loads on preview.
 */
function loadConsented() {
  if (consentedLoaded) return;
  consentedLoaded = true;
  import('./consented.js');
}

/**
 * Notifies listeners of the consent state and loads consented scripts.
 * Listeners receive a `consent.update` event on window with `detail.consented`.
 */
window.dispatchEvent(new CustomEvent('consent.update', { detail: { consented: false } }));
onConsent('analytics', () => {
  window.dispatchEvent(new CustomEvent('consent.update', { detail: { consented: true } }));
  loadConsented();
});
