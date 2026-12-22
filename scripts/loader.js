/*
 * Third-party script loader, driven by the DA workbook /configs/site-config (served as
 * /configs/site-config.json). One loader for the two phases that may add third-party scripts:
 *
 *   lazy     end of loadLazy() in scripts.js, after the page has rendered
 *   delayed  loadDelayed(), 3 seconds after the page has loaded
 *
 * Nothing is added in the eager phase, so third-party scripts never compete with the LCP; an
 * eager tab in the workbook is ignored with a warning. Moving a tool between lazy and delayed is
 * a workbook change only: move its row to the other tab and preview/publish the workbook.
 *
 * The workbook is content: it must be PUBLISHED (not only previewed) for *.aem.live and
 * production to load anything. Without it the page logs a warning and adds no OneTrust banner,
 * GTM or Clarity. Keep "publish /configs/site-config" on the go-live checklist.
 *
 * Workbook: one sheet (tab) per phase, named lazy and delayed, each with the columns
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
 * Hosts: the workbook is shared by every branch and host, so tags (everything except the
 * consent platform) load only on PRODUCTION_HOSTS. Elsewhere (*.aem.page, *.aem.live, PR and
 * author previews, PageSpeed) only the OneTrust banner loads, so no visit reaches the
 * production GA4 property or Clarity project. To test the tags on *.aem.page or localhost, add
 * ?martech=on (for that page view only). Edit PRODUCTION_HOSTS when the production hostname
 * changes.
 *
 * Consent: the phase is the earliest moment a script may load. A script with categories waits
 * until the visitor allows one of them and loads as soon as they do. The consent platform
 * (OneTrust, cdn.cookielaw.org) always loads in its phase. OneTrust categories: C0001 strictly
 * necessary, C0002 performance, C0003 functional, C0004 interest, C0005 social media.
 * Google Consent Mode: the default (analytics and ads denied) is pushed to the dataLayer when
 * this module starts, before OneTrust's OneTrustLoaded / OneTrustGroupsUpdated events and
 * before GTM. Every OneTrust choice is then sent as an update: C0002 performance ->
 * analytics_storage; C0004 interest -> ad_storage, ad_user_data, ad_personalization.
 * Withdrawal: a loaded script can't be unloaded. When the visitor withdraws, in the banner, a
 * category that a running consent-gated row depends on, the page reloads, so it starts again
 * without that script. Ungated rows (all rows today) keep running and only receive the Consent
 * Mode / Clarity update.
 *
 * Saved choice: OneTrust's own cookies, as on the live site: OptanonConsent (categories, e.g.
 * groups=C0001:1,C0002:1,C0003:0,C0004:1) and OptanonAlertBoxClosed (when the visitor chose),
 * 1 year, SameSite=Lax. OneTrust writes them for the cookie domain configured in OneTrust
 * (.reynoldsamerican.com), which the browser rejects on *.aem.page and localhost. On those test
 * hosts only, the domain is dropped so they are stored for the current host instead; on any
 * other host document.cookie is not touched. This only stores the choice the visitor made in
 * the banner, so it is not a consent bypass. A saved choice lets scripts start before OneTrust
 * has loaded.
 *
 * Testing (*.aem.page and localhost only): ?consent=accept (all categories) or ?consent=decline
 * skips the consent platform and forces the decision without saving it; combine it with
 * ?martech=on to load the tags. Both are ignored on *.aem.live (public) and on production.
 */

const CONFIG_PATH = '/configs/site-config.json';
const PHASES = ['lazy', 'delayed'];
const KEY_PREFIX = 'script.';
const GROUP_COLUMN = 'OneTrustConsentGroup';

// hosts where tags load for every visitor; everywhere else they need ?martech=on on a test host
const PRODUCTION_HOSTS = ['www.reynoldsamerican.com', 'reynoldsamerican.com'];

const STRICTLY_NECESSARY = 'C0001';
const DEBUG_ALL_GROUPS = ['C0001', 'C0002', 'C0003', 'C0004', 'C0005'];

// OneTrust's cookies (names as on the live site)
const CONSENT_COOKIE = 'OptanonConsent';
const CHOICE_COOKIE = 'OptanonAlertBoxClosed';
const ONETRUST_COOKIES = /^\s*(Optanon[A-Za-z]*|OTAdditionalConsentString|eupubconsent(-v2)?)=/;

const HOST = window.location.hostname.toLowerCase();
const IS_LOCAL = HOST === 'localhost' || HOST === '127.0.0.1';
const PARAMS = new URLSearchParams(window.location.search);

/**
 * Test hosts: the non-public preview (*.aem.page) and localhost. The ?consent= and ?martech=
 * switches work here only, and OneTrust's cookies are kept on the current host.
 * @returns {boolean}
 */
function isTestHost() {
  return IS_LOCAL || HOST.endsWith('.aem.page');
}

// tags (GTM, Clarity) may load: production, or a test host with ?martech=on
const TAGS_ENABLED = PRODUCTION_HOSTS.includes(HOST)
  || (isTestHost() && `${PARAMS.get('martech') || ''}`.toLowerCase() === 'on');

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
 * Test hosts only (*.aem.page, localhost): lets OneTrust's cookies be stored where its
 * configured cookie domain (.reynoldsamerican.com) doesn't cover the current host.
 * The browser would reject those writes, so their domain attribute is dropped and the cookie is
 * stored for the current host. Every other cookie write, and every OneTrust write the browser
 * accepts, is passed on unchanged.
 */
function keepOneTrustCookiesOnThisHost() {
  if (!isTestHost()) return; // production and *.aem.live: document.cookie is not touched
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

/* ---------- Google Consent Mode ---------- */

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

/**
 * Pushes the Consent Mode default (everything denied) once, before anything else this loader or
 * OneTrust adds to the dataLayer.
 */
function pushConsentDefault() {
  const denied = Object.fromEntries(Object.values(CONSENT_MODE).flat().map((t) => [t, 'denied']));
  gtag('consent', 'default', denied);
}

/* ---------- known tools: setup they need before their script runs ---------- */

function setupGtm() {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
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
  // The first call reports the state OneTrust loaded with; later calls are the visitor's
  // changes, the only ones that may reload the page (so a mismatch can't cause a reload loop).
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
 * Loads a script now if host and consent allow it, otherwise keeps it waiting for consent.
 * @param {object} entry script entry
 */
function request(entry) {
  if (entry.tool.cmp && consent.override !== null) return; // test override: no banner
  if (!entry.tool.cmp && !TAGS_ENABLED) return; // not production and no ?martech=on
  if (isAllowed(entry)) addScript(entry);
  else if (!waiting.includes(entry)) waiting.push(entry);
}

/**
 * Updates the consent state, loads scripts that are now allowed and informs loaded tools.
 * When the visitor withdraws consent a running consent-gated script depends on, reloads the page.
 * @param {string[]} groups active category IDs
 * @param {boolean} [byVisitor] the change comes from the visitor, in the banner
 */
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
    // a loaded script can't be unloaded: start again without it
    window.location.reload();
    return;
  }
  waiting.splice(0).forEach(request);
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

/**
 * Initial consent: the test override, else a saved choice (so scripts can start before the
 * consent platform has loaded). Otherwise consent stays unknown until the platform reports it.
 */
function initConsent() {
  const value = isTestHost() ? PARAMS.get('consent') : null;
  if (value !== null) {
    consent.override = ['accept', 'true', '1', 'yes'].includes(value.toLowerCase());
    window.OnetrustActiveGroups = `,${(consent.override ? DEBUG_ALL_GROUPS : [STRICTLY_NECESSARY]).join(',')},`;
    // OneTrust isn't loaded in test mode: send the event it would send, so GTM sees the same
    // dataLayer as after a real choice in the banner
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

// Consent Mode default first, then the initial consent; both before any script is added
pushConsentDefault();
initConsent();

/**
 * Loads the scripts listed for a phase.
 * @param {'lazy'|'delayed'} phase loading phase
 * @returns {Promise<void>}
 */
export default async function loadPhase(phase) {
  if (!PHASES.includes(phase)) return;
  const config = await getConfig();
  config[phase].forEach(request);
}
