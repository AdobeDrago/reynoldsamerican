/*
 * Third-party script loader, configured by the DA sheet /configs/site-config.
 *
 * Tabs: lazy (after render) and delayed (3s after load); an eager tab is ignored.
 * Columns: key (script.<name>), value (https URL; data-* attributes after #),
 * OneTrustConsentGroup (e.g. C0002|C0004; empty = no consent needed).
 * Only OneTrust, GTM and Clarity URLs are accepted; sheet editors control what runs.
 *
 * Tags load only on PRODUCTION_HOSTS; elsewhere only OneTrust loads.
 * Test on *.aem.page / localhost: ?martech=on, ?consent=accept|decline.
 * The sheet must be published for *.aem.live and production.
 */

const CONFIG_PATH = '/configs/site-config.json';
const PHASES = ['lazy', 'delayed'];
const KEY_PREFIX = 'script.';
const GROUP_COLUMN = 'OneTrustConsentGroup';

const PRODUCTION_HOSTS = ['www.reynoldsamerican.com', 'reynoldsamerican.com'];

const STRICTLY_NECESSARY = 'C0001';
const DEBUG_ALL_GROUPS = ['C0001', 'C0002', 'C0003', 'C0004', 'C0005'];

const CONSENT_COOKIE = 'OptanonConsent';
const CHOICE_COOKIE = 'OptanonAlertBoxClosed';
const ONETRUST_COOKIES = /^\s*(Optanon[A-Za-z]*|OTAdditionalConsentString|eupubconsent(-v2)?)=/;

const HOST = window.location.hostname.toLowerCase();
const IS_LOCAL = HOST === 'localhost' || HOST === '127.0.0.1';
const PARAMS = new URLSearchParams(window.location.search);

/** *.aem.page or localhost: test switches allowed. */
function isTestHost() {
  return IS_LOCAL || HOST.endsWith('.aem.page');
}

const TAGS_ENABLED = PRODUCTION_HOSTS.includes(HOST)
  || (isTestHost() && `${PARAMS.get('martech') || ''}`.toLowerCase() === 'on');

let configPromise;
const started = []; // entries already added to the page
const waiting = []; // entries waiting for consent
const consent = { known: false, groups: [STRICTLY_NECESSARY], override: null };

/* ---------- consent state ---------- */

/** Parses a OneTrust category list ("C0001,C0002" or "C0002|C0004"). */
function toGroups(value) {
  return `${value || ''}`.split(/[|,\s]+/).map((g) => g.trim().toUpperCase()).filter((g) => /^C\d{4}$/.test(g));
}

/** Returns a cookie value, or null. */
function readCookie(name) {
  const entry = document.cookie.split(';').map((c) => c.trim())
    .find((c) => c.startsWith(`${name}=`));
  return entry ? entry.slice(name.length + 1) : null;
}

/** Allowed categories from OneTrust's cookies, or null if the visitor hasn't chosen. */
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

/** Test hosts only: drops the cookie domain on OneTrust cookies so the browser keeps them. */
function keepOneTrustCookiesOnThisHost() {
  if (!isTestHost()) return;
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

/** Whether current consent allows the entry. */
function isAllowed(entry) {
  if (entry.tool.cmp) return true;
  const needed = entry.groups.filter((g) => g !== STRICTLY_NECESSARY);
  if (!needed.length) return true;
  return consent.known && needed.some((g) => consent.groups.includes(g));
}

/* ---------- Google Consent Mode ---------- */

// OneTrust category -> Consent Mode types
const CONSENT_MODE = {
  C0002: ['analytics_storage'],
  C0004: ['ad_storage', 'ad_user_data', 'ad_personalization'],
};

/** Google's gtag(): pushes an arguments object. */
function gtag() {
  window.dataLayer = window.dataLayer || [];
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer.push(arguments);
}

/** Consent Mode state for the current OneTrust categories. */
function consentModeState() {
  return Object.fromEntries(Object.entries(CONSENT_MODE).flatMap(([group, types]) => {
    const state = consent.known && consent.groups.includes(group) ? 'granted' : 'denied';
    return types.map((type) => [type, state]);
  }));
}

/** Consent Mode default (all denied), pushed before anything else. */
function pushConsentDefault() {
  const denied = Object.fromEntries(Object.values(CONSENT_MODE).flat().map((t) => [t, 'denied']));
  gtag('consent', 'default', denied);
}

/* ---------- tools ---------- */

function setupGtm() {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
}

function setupClarity(entry) {
  window.clarity = window.clarity || function clarity(...args) {
    (window.clarity.q = window.clarity.q || []).push(args);
  };
  if (entry.groups.length) window.clarity('consent');
}

/** Passes consent changes to Clarity (gated rows only). */
function clarityConsent(allowed, entry) {
  if (typeof window.clarity !== 'function' || !entry.groups.length) return;
  if (allowed) window.clarity('consent');
  else window.clarity('consent', false);
}

function setupOneTrust() {
  window.dataLayer = window.dataLayer || [];
  keepOneTrustCookiesOnThisHost();
  // first call = state on load; later calls = visitor changes (only these may reload)
  const previousWrapper = window.OptanonWrapper;
  let calls = 0;
  window.OptanonWrapper = () => {
    if (typeof previousWrapper === 'function') previousWrapper();
    calls += 1;
    // eslint-disable-next-line no-use-before-define
    setConsent(toGroups(window.OnetrustActiveGroups), calls > 1);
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
  },
  {
    name: 'clarity',
    match: (url) => /(^|\.)clarity\.ms$/.test(url.hostname) && url.pathname.startsWith('/tag/'),
    before: setupClarity,
    onConsent: clarityConsent,
  },
];

/* ---------- loading ---------- */

/** Adds the script tag once. */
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

/** Loads the entry if host and consent allow, else queues it. */
function request(entry) {
  if (entry.tool.cmp && consent.override !== null) return; // test override: no banner
  if (!entry.tool.cmp && !TAGS_ENABLED) return; // not production and no ?martech=on
  if (isAllowed(entry)) addScript(entry);
  else if (!waiting.includes(entry)) waiting.push(entry);
}

/** Applies a consent change; reloads if a running gated script loses consent. */
function setConsent(groups, byVisitor = false) {
  const gated = started.filter((entry) => !entry.tool.cmp && entry.groups.length);
  const allowedBefore = gated.filter(isAllowed);
  consent.known = true;
  consent.groups = groups.includes(STRICTLY_NECESSARY) ? groups : [STRICTLY_NECESSARY, ...groups];
  gtag('consent', 'update', consentModeState());
  started.forEach((entry) => {
    if (entry.tool.onConsent) entry.tool.onConsent(isAllowed(entry), entry);
  });
  if (byVisitor && allowedBefore.some((entry) => !isAllowed(entry))) {
    window.location.reload();
    return;
  }
  waiting.splice(0).forEach(request);
}

/** Sheet row to script entry, or null. */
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

/** Fetches the sheet once per page view. */
function getConfig() {
  if (!configPromise) {
    configPromise = fetch(CONFIG_PATH, { priority: 'low' })
      .then((resp) => (resp.ok ? resp.json() : null))
      .catch(() => null)
      .then((json) => {
        if (!json) {
          // eslint-disable-next-line no-console
          console.warn(`${CONFIG_PATH} could not be loaded (is it published?); no third-party scripts are added`);
        }
        const eager = json && json.eager && Array.isArray(json.eager.data) ? json.eager.data : [];
        if (eager.some((row) => `${row.value || row.Value || ''}`.trim())) {
          // eslint-disable-next-line no-console
          console.warn(`the eager tab in ${CONFIG_PATH} is ignored; use lazy or delayed`);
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

/** Initial consent: test override, else the saved choice. */
function initConsent() {
  const value = isTestHost() ? PARAMS.get('consent') : null;
  if (value !== null) {
    consent.override = ['accept', 'true', '1', 'yes'].includes(value.toLowerCase());
    window.OnetrustActiveGroups = `,${(consent.override ? DEBUG_ALL_GROUPS : [STRICTLY_NECESSARY]).join(',')},`;
    // mimic OneTrust's event, as the banner isn't loaded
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

pushConsentDefault();
initConsent();

/** Loads the scripts for a phase (lazy or delayed). */
export default async function loadPhase(phase) {
  if (!PHASES.includes(phase)) return;
  const config = await getConfig();
  config[phase].forEach(request);
}
