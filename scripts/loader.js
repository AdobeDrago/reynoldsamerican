/*
 * Third-party script loader, driven by the DA workbook /configs/site-config (served as
 * /configs/site-config.json). One loader for the three phases that may add third-party scripts:
 *
 *   eager    start of loadEager() in scripts.js, before the first section renders. Scripts
 *            here compete with the LCP; use it only for a tool that must run before the page
 *            renders (the live site loads all its tags in <head>).
 *   lazy     end of loadLazy(), after the page has rendered
 *   delayed  loadDelayed(), 3 seconds after the page has loaded
 *
 * Moving a tool between phases is a workbook change only: cut its row from one tab, paste it
 * into another, then preview/publish the workbook. No code change is needed.
 *
 * Workbook: one sheet (tab) per phase, named eager, lazy and delayed, each with the columns
 *   key                   script.<name>, e.g. script.gtm (other keys are ignored)
 *   value                 https script URL; rows without a value are skipped. Only URLs of
 *                         the tools known to this loader (TOOLS: OneTrust, Google Tag Manager,
 *                         Microsoft Clarity) are loaded; any other host is skipped with a
 *                         warning. The check covers host and path only, not the IDs: the GTM
 *                         container, Clarity project and OneTrust domain script come from the
 *                         sheet, and a GTM container can run any JavaScript. So anyone who can
 *                         edit /configs/site-config can change what runs on the site; limit
 *                         edit and publish rights on it like code.
 *   OneTrustConsentGroup  OneTrust categories that allow the script, separated by | (any one
 *                         is enough), e.g. C0002|C0004. Empty: loads without consent.
 * Attributes a script needs go after a # in the URL as data-* pairs, e.g.
 *   https://cdn.cookielaw.org/scripttemplates/otSDKStub.js#data-domain-script=<id>
 * becomes <script src=".../otSDKStub.js" data-domain-script="<id>">.
 *
 * Consent: the phase is the earliest moment a script may load. A script with categories waits
 * until the visitor allows one of them and loads as soon as they do. The consent platform
 * (OneTrust, cdn.cookielaw.org) always loads in its phase. OneTrust categories: C0001 strictly
 * necessary, C0002 performance, C0003 functional, C0004 interest, C0005 social media.
 * GTM and Clarity load for every visitor by default, as on the live site (OneTrustConsentGroup
 * empty). GTM starts with Google Consent Mode denied (analytics and ads) and is updated from the
 * visitor's OneTrust choice: C0002 performance -> analytics_storage; C0004 interest -> ad_storage,
 * ad_user_data, ad_personalization. Tags inside the container follow that choice; OneTrust's
 * own OneTrustLoaded / OneTrustGroupsUpdated dataLayer events are pushed as well. To keep a tool
 * from loading at all until consent, put its categories in OneTrustConsentGroup (e.g. C0002).
 *
 * Saved choice: OneTrust's own cookies, as on the live site: OptanonConsent (categories, e.g.
 * groups=C0001:1,C0002:1,C0003:0,C0004:1) and OptanonAlertBoxClosed (when the visitor chose),
 * 1 year, SameSite=Lax. OneTrust writes them for the cookie domain configured in OneTrust
 * (.reynoldsamerican.com), which the browser rejects on the Edge Delivery hosts (*.aem.page,
 * *.aem.live) and localhost. On those hosts only, the domain is dropped so they are stored for
 * the current host instead; on any other host (production) document.cookie is not touched.
 * This only stores the choice the visitor made in the banner, so it is not a consent bypass.
 * A saved choice lets scripts start before OneTrust has loaded. A `consent.update` event
 * ({ consented, groups }) is dispatched on every change.
 *
 * Testing (*.aem.page and localhost only): ?consent=accept (all categories) or ?consent=decline
 * skips the consent platform and forces the decision without saving it. Ignored on *.aem.live
 * (public) and on production.
 */

const CONFIG_PATH = '/configs/site-config.json';
const PHASES = ['eager', 'lazy', 'delayed'];
const KEY_PREFIX = 'script.';
const GROUP_COLUMN = 'OneTrustConsentGroup';

const STRICTLY_NECESSARY = 'C0001';
const DEBUG_ALL_GROUPS = ['C0001', 'C0002', 'C0003', 'C0004', 'C0005'];

// OneTrust's cookies (names as on the live site)
const CONSENT_COOKIE = 'OptanonConsent';
const CHOICE_COOKIE = 'OptanonAlertBoxClosed';
const ONETRUST_COOKIES = /^\s*(Optanon[A-Za-z]*|OTAdditionalConsentString|eupubconsent(-v2)?)=/;

const HOST = window.location.hostname.toLowerCase();
const IS_LOCAL = HOST === 'localhost' || HOST === '127.0.0.1';

/**
 * Edge Delivery hosts (preview and live) and localhost, where OneTrust's cookie domain
 * (.reynoldsamerican.com) doesn't apply.
 * @returns {boolean}
 */
function isEdgeDeliveryHost() {
  return IS_LOCAL || HOST.endsWith('.aem.page') || HOST.endsWith('.aem.live');
}

/**
 * Hosts where the ?consent= test mode is allowed: the non-public preview (*.aem.page) and
 * localhost.
 * @returns {boolean}
 */
function isTestHost() {
  return IS_LOCAL || HOST.endsWith('.aem.page');
}

let configPromise;
const started = []; // entries already added to the page
const waiting = []; // entries whose phase has come but whose consent hasn't
const consent = { known: false, groups: [STRICTLY_NECESSARY], override: null };

/* ---------- consent state ---------- */

/**
 * Splits a category list ("C0001,C0002" from OneTrust, "C0002|C0004" from the sheet).
 * @param {string} value category list
 * @returns {string[]}
 */
function toGroups(value) {
  return `${value || ''}`.split(/[|,\s]+/).map((g) => g.trim().toUpperCase()).filter((g) => /^C\d{4}$/.test(g));
}

/**
 * @param {string} name cookie name
 * @returns {string|null} raw cookie value
 */
function readCookie(name) {
  const entry = document.cookie.split(';').map((c) => c.trim())
    .find((c) => c.startsWith(`${name}=`));
  return entry ? entry.slice(name.length + 1) : null;
}

/**
 * Reads the visitor's saved choice from OneTrust's cookies. OptanonConsent is also written
 * before the visitor chooses (all optional categories off), so it only counts once
 * OptanonAlertBoxClosed is set.
 * @returns {string[]|null} allowed category IDs, or null when no choice is saved
 */
function readSavedGroups() {
  const value = readCookie(CONSENT_COOKIE);
  if (!value || !readCookie(CHOICE_COOKIE)) return null;
  try {
    const groups = toGroups(`${new URLSearchParams(value).get('groups') || ''}`
      .split(',')
      .filter((pair) => pair.trim().endsWith(':1'))
      .map((pair) => pair.split(':')[0])
      .join(','));
    return groups.includes(STRICTLY_NECESSARY) ? groups : null;
  } catch (e) {
    return null;
  }
}

/**
 * Edge Delivery hosts and localhost only: lets OneTrust's cookies be stored where its
 * configured cookie domain doesn't cover the current host (.modoralbrands.com on *.aem.page).
 * The browser would reject those writes, so their domain attribute is dropped and the cookie is
 * stored for the current host. Every other cookie write, and every OneTrust write the browser
 * accepts, is passed on unchanged.
 */
function keepOneTrustCookiesOnThisHost() {
  if (!isEdgeDeliveryHost()) return; // production: OneTrust's cookie domain covers the host
  const native = Object.getOwnPropertyDescriptor(document, 'cookie')
    || Object.getOwnPropertyDescriptor(Document.prototype, 'cookie');
  if (!native || !native.get || !native.set || !native.configurable) return;
  const coversHost = (domain) => {
    const d = domain.trim().replace(/^\./, '').toLowerCase();
    return !d || HOST === d || HOST.endsWith(`.${d}`);
  };
  Object.defineProperty(document, 'cookie', {
    configurable: true,
    enumerable: true,
    get() {
      return native.get.call(document);
    },
    set(value) {
      let cookie = `${value}`;
      if (ONETRUST_COOKIES.test(cookie)) {
        cookie = cookie.replace(/;\s*domain=([^;]*)/gi, (attr, domain) => (coversHost(domain) ? attr : ''));
      }
      native.set.call(document, cookie);
    },
  });
}

/**
 * Does the current consent allow a script?
 * @param {object} entry script entry
 * @returns {boolean}
 */
function isAllowed(entry) {
  if (entry.tool.cmp) return true;
  const needed = entry.groups.filter((g) => g !== STRICTLY_NECESSARY);
  if (!needed.length) return true;
  return consent.known && needed.some((g) => consent.groups.includes(g));
}

/* ---------- known tools: setup they need before their script runs ---------- */

// Google Consent Mode types driven by each OneTrust category
const CONSENT_MODE = {
  C0002: ['analytics_storage'],
  C0004: ['ad_storage', 'ad_user_data', 'ad_personalization'],
};

/**
 * gtag() as in Google's snippet: Consent Mode commands must be pushed as an arguments object.
 */
function gtag() {
  window.dataLayer = window.dataLayer || [];
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer.push(arguments);
}

/**
 * Consent Mode state for the current OneTrust categories.
 * @returns {Record<string, string>}
 */
function consentModeState() {
  return Object.fromEntries(Object.entries(CONSENT_MODE).flatMap(([group, types]) => {
    const state = consent.known && consent.groups.includes(group) ? 'granted' : 'denied';
    return types.map((type) => [type, state]);
  }));
}

function setupGtm() {
  window.dataLayer = window.dataLayer || [];
  // everything denied until the visitor's OneTrust choice is known, then follow that choice
  gtag('consent', 'default', Object.fromEntries(Object.keys(consentModeState()).map((t) => [t, 'denied'])));
  if (consent.known) gtag('consent', 'update', consentModeState());
  window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
}

/**
 * Passes a OneTrust consent change on to Google Consent Mode.
 */
function gtmConsent() {
  gtag('consent', 'update', consentModeState());
}

/**
 * @param {object} entry script entry
 */
function setupClarity(entry) {
  // command queue, as in Clarity's own snippet: calls made before the tag loads are kept
  window.clarity = window.clarity || function clarity(...args) {
    (window.clarity.q = window.clarity.q || []).push(args);
  };
  // only a consent-gated row drives Clarity's consent API; without categories Clarity runs
  // with its project defaults, as Clarity's own snippet does
  if (entry.groups.length) window.clarity('consent');
}

/**
 * Tells Clarity whether it may keep tracking after a consent change.
 * @param {boolean} allowed consent for the row's categories
 * @param {object} entry script entry
 */
function clarityConsent(allowed, entry) {
  if (typeof window.clarity !== 'function' || !entry.groups.length) return;
  if (allowed) window.clarity('consent');
  else window.clarity('consent', false);
}

function setupOneTrust() {
  // OneTrust pushes OneTrustLoaded / OneTrustGroupsUpdated events here, which GTM reads later
  window.dataLayer = window.dataLayer || [];
  keepOneTrustCookiesOnThisHost();
  // called by OneTrust when it has loaded and after every consent change
  const previousWrapper = window.OptanonWrapper;
  window.OptanonWrapper = () => {
    if (typeof previousWrapper === 'function') previousWrapper();
    // eslint-disable-next-line no-use-before-define
    setConsent(toGroups(window.OnetrustActiveGroups));
  };
}

const TOOLS = [
  {
    name: 'onetrust',
    cmp: true,
    match: (url) => /(^|\.)cookielaw\.org$/.test(url.hostname) || /(^|\.)onetrust\.com$/.test(url.hostname),
    before: setupOneTrust,
  },
  {
    name: 'gtm',
    match: (url) => url.hostname === 'www.googletagmanager.com' && url.pathname === '/gtm.js',
    before: setupGtm,
    onConsent: gtmConsent,
  },
  {
    name: 'clarity',
    match: (url) => /(^|\.)clarity\.ms$/.test(url.hostname) && url.pathname.startsWith('/tag/'),
    before: setupClarity,
    onConsent: clarityConsent,
  },
];

/* ---------- loading ---------- */

/**
 * Adds a script to the page.
 * @param {object} entry script entry
 */
function addScript(entry) {
  if (started.some((s) => s.src === entry.src)) return;
  started.push(entry);
  if (entry.tool.before) entry.tool.before(entry);
  const script = document.createElement('script');
  script.async = true;
  if (!entry.tool.cmp) script.fetchPriority = 'low';
  Object.entries(entry.attributes).forEach(([name, value]) => script.setAttribute(name, value));
  script.dataset.key = entry.key;
  script.src = entry.src;
  document.head.append(script);
}

/**
 * Loads a script now if consent allows it, otherwise keeps it waiting.
 * @param {object} entry script entry
 */
function request(entry) {
  if (entry.tool.cmp && consent.override !== null) return; // test override: no banner
  if (isAllowed(entry)) addScript(entry);
  else if (!waiting.includes(entry)) waiting.push(entry);
}

/**
 * Updates the consent state, loads scripts that are now allowed and informs loaded tools.
 * @param {string[]} groups active category IDs
 */
function setConsent(groups) {
  consent.known = true;
  consent.groups = groups.includes(STRICTLY_NECESSARY) ? groups : [STRICTLY_NECESSARY, ...groups];
  const consented = consent.groups.some((g) => g !== STRICTLY_NECESSARY);
  window.dispatchEvent(new CustomEvent('consent.update', { detail: { consented, groups: consent.groups } }));
  waiting.splice(0).forEach(request);
  started.forEach((entry) => {
    if (entry.tool.onConsent) entry.tool.onConsent(isAllowed(entry), entry);
  });
}

/**
 * Turns one sheet row into a script entry.
 * @param {object} row sheet row (key, value, OneTrustConsentGroup)
 * @returns {object|null}
 */
function parseRow(row) {
  const key = `${row.key || row.Key || ''}`.trim();
  const value = `${row.value || row.Value || ''}`.trim();
  if (!key.toLowerCase().startsWith(KEY_PREFIX) || !value) return null;
  let url;
  try {
    url = new URL(value);
  } catch (e) {
    return null;
  }
  if (url.protocol !== 'https:') {
    // eslint-disable-next-line no-console
    console.warn(`${key} in ${CONFIG_PATH} is not an https URL and was skipped`);
    return null;
  }
  const attributes = {};
  new URLSearchParams(url.hash.slice(1)).forEach((attrValue, name) => {
    if (/^data-[a-z0-9-]+$/.test(name)) attributes[name] = attrValue;
  });
  url.hash = '';
  const tool = TOOLS.find((t) => t.match(url));
  if (!tool) {
    // eslint-disable-next-line no-console
    console.warn(`${key} in ${CONFIG_PATH} is not a known tool (${url.hostname}) and was skipped`);
    return null;
  }
  const groupCell = Object.entries(row)
    .find(([column]) => column.toLowerCase() === GROUP_COLUMN.toLowerCase());
  return {
    key,
    src: url.href,
    attributes,
    groups: toGroups(groupCell ? groupCell[1] : ''),
    tool,
  };
}

/**
 * Loads the workbook once per page view.
 * @returns {Promise<Record<string, object[]>>} phase -> script entries
 */
function getConfig() {
  if (!configPromise) {
    configPromise = fetch(CONFIG_PATH, { priority: 'low' })
      .then((resp) => (resp.ok ? resp.json() : null))
      .catch(() => null)
      .then((json) => {
        if (!json) {
          // eslint-disable-next-line no-console
          console.warn(`${CONFIG_PATH} could not be loaded; no third-party scripts are added`);
        }
        return Object.fromEntries(PHASES.map((phase) => {
          const sheet = json && json[phase];
          const rows = sheet && Array.isArray(sheet.data) ? sheet.data : [];
          return [phase, rows.map(parseRow).filter(Boolean)];
        }));
      });
  }
  return configPromise;
}

/**
 * Initial consent: the test override, else a saved choice (so scripts can start before the
 * consent platform has loaded). Otherwise consent stays unknown until the platform reports it.
 */
function initConsent() {
  const value = isTestHost() ? new URLSearchParams(window.location.search).get('consent') : null;
  if (value !== null) {
    consent.override = ['accept', 'true', '1', 'yes'].includes(value.toLowerCase());
    window.OnetrustActiveGroups = `,${(consent.override ? DEBUG_ALL_GROUPS : [STRICTLY_NECESSARY]).join(',')},`;
    // OneTrust isn't loaded in test mode: send the event it would send, so GTM's Consent Mode
    // update runs as it does after a real choice in the banner
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: 'OneTrustGroupsUpdated',
      OnetrustActiveGroups: window.OnetrustActiveGroups,
    });
    setConsent(toGroups(window.OnetrustActiveGroups));
    return;
  }
  const saved = readSavedGroups();
  if (saved) {
    window.OnetrustActiveGroups = `,${saved.join(',')},`;
    setConsent(saved);
  }
}

initConsent();

/**
 * Loads the scripts listed for a phase.
 * @param {'eager'|'lazy'|'delayed'} phase loading phase
 * @returns {Promise<void>}
 */
export default async function loadPhase(phase) {
  if (!PHASES.includes(phase)) return;
  const config = await getConfig();
  config[phase].forEach(request);
}
