/**
 * config-parser.js
 * ─────────────────────────────────────────────────────
 * Fetches and parses config.properties at runtime,
 * then populates all date/venue placeholders in the DOM.
 *
 * Keys read:
 *   engagement.date      | wedding.date      | reception.date
 *   engagement.time      | wedding.time      | reception.time
 *   show.rsvp            | show.registry
 *   engagement.venue     | wedding.venue     | reception.venue
 *   engagement.venue.name | wedding.venue.name | reception.venue.name
 *   homePageVideoURL
 * ─────────────────────────────────────────────────────
 */

(function () {
  'use strict';

  /**
   * Parse a Java-style .properties file into a plain object.
   * Handles: comments (#/!), blank lines, key=value, key: value.
   */
  function parseProperties(text) {
    const result = {};
    const lines = text.split(/\r?\n/);
    for (const raw of lines) {
      const line = raw.trim();
      // Skip comments and blank lines
      if (!line || line.startsWith('#') || line.startsWith('!')) continue;

      const sep = line.search(/[=:]/);
      if (sep === -1) continue;

      const key   = line.slice(0, sep).trim();
      const value = line.slice(sep + 1).trim();
      result[key] = value;
    }
    return result;
  }

  /**
   * Format a date string from "DD/MM/YYYY" → "DD Month YYYY"
   * e.g. "29/01/2027" → "29 January 2027"
   */
  function formatDate(raw) {
    if (!raw) return raw;
    const parts = raw.split('/');
    if (parts.length !== 3) return raw;
    const [dd, mm, yyyy] = parts;
    const months = [
      'January','February','March','April','May','June',
      'July','August','September','October','November','December'
    ];
    const month = months[parseInt(mm, 10) - 1] || mm;
    return `${parseInt(dd, 10)} ${month} ${yyyy}`;
  }

  /**
   * Convert "DD/MM/YYYY" → JS Date object (local time at midnight)
   */
  function parseDate(raw) {
    if (!raw) return null;
    const parts = raw.split('/');
    if (parts.length !== 3) return null;
    const [dd, mm, yyyy] = parts;
    return new Date(parseInt(yyyy, 10), parseInt(mm, 10) - 1, parseInt(dd, 10));
  }

  function isEnabled(raw, fallback = true) {
    const value = String(raw ?? '').trim().toLowerCase();
    if (!value) return fallback;
    return !['no', 'false', '0', 'off'].includes(value);
  }

  function normalizeVideoUrl(rawUrl) {
    if (!rawUrl) return rawUrl;

    const fileMatch = String(rawUrl).match(/drive\.google\.com\/file\/d\/([^/?#]+)/i);
    if (fileMatch) {
      return `https://drive.google.com/uc?export=download&id=${fileMatch[1]}`;
    }

    return rawUrl;
  }

  /**
   * Apply config values to DOM elements.
   * Called once config has been loaded.
   */
  function applyConfig(cfg) {
    // ── Dates ────────────────────────────────────────────────────
    const engDate = formatDate(cfg['engagement.date']);
    const wedDate = formatDate(cfg['wedding.date']);
    const recDate = formatDate(cfg['reception.date']);

    // Hero date shows the wedding date
    const heroWedDate = document.getElementById('heroWeddingDate');
    if (heroWedDate && wedDate) heroWedDate.textContent = wedDate;

    // Program section dates
    const engEl = document.getElementById('engDate');
    const wedEl = document.getElementById('wedDate');
    const recEl = document.getElementById('recDate');
    if (engEl && engDate) engEl.textContent = engDate;
    if (wedEl && wedDate) wedEl.textContent = wedDate;
    if (recEl && recDate) recEl.textContent = recDate;

    // ── Times ────────────────────────────────────────────────────
    const engTime = cfg['engagement.time'] || '6:00 PM onwards';
    const wedTime = cfg['wedding.time'] || '11:00 AM onwards';
    const recTime = cfg['reception.time'] || '7:00 PM onwards';

    const engTimeEl = document.getElementById('engTime');
    const wedTimeEl = document.getElementById('wedTime');
    const recTimeEl = document.getElementById('recTime');
    if (engTimeEl) engTimeEl.textContent = engTime;
    if (wedTimeEl) wedTimeEl.textContent = wedTime;
    if (recTimeEl) recTimeEl.textContent = recTime;

    // ── Section Visibility ──────────────────────────────────────
    const showRsvp = isEnabled(cfg['show.rsvp'], true);
    const showRegistry = isEnabled(cfg['show.registry'], true);

    const rsvpSection = document.getElementById('rsvp');
    const registrySection = document.getElementById('registry');
    const rsvpNav = document.getElementById('rsvpNav');
    const registryNav = document.getElementById('registryNav');

    if (rsvpSection) rsvpSection.style.display = showRsvp ? '' : 'none';
    if (registrySection) registrySection.style.display = showRegistry ? '' : 'none';
    if (rsvpNav) rsvpNav.style.display = showRsvp ? '' : 'none';
    if (registryNav) registryNav.style.display = showRegistry ? '' : 'none';

    // ── Venue Names ──────────────────────────────────────────────
    const engVenueName = cfg['engagement.venue.name'] || 'Grand Ballroom, Kolkata';
    const wedVenueName = cfg['wedding.venue.name']    || 'Wedding Hall, Kolkata';
    const recVenueName = cfg['reception.venue.name']  || 'The Royal Garden, Kolkata';

    const engVN = document.getElementById('engVenueName');
    const wedVN = document.getElementById('wedVenueName');
    const recVN = document.getElementById('recVenueName');
    if (engVN) engVN.textContent = engVenueName;
    if (wedVN) wedVN.textContent = wedVenueName;
    if (recVN) recVN.textContent = recVenueName;

    // ── Story Video ─────────────────────────────────────────────
    const useUrlVideo = String(cfg['homePageVideoIsURL'] ?? 'no').trim().toLowerCase() === 'yes';
    const defaultVideoUrl = 'Photo Galary/PreWedding/Video/Arijit_Dolan_Save_The_Date.mp4';
    const homePageVideoURL = useUrlVideo
      ? normalizeVideoUrl(cfg['homePageVideoURL'] || defaultVideoUrl)
      : defaultVideoUrl;

    const storyVideo = document.getElementById('homePageVideo');
    if (storyVideo) {
      storyVideo.src = homePageVideoURL;
      storyVideo.load();
    }

    // ── Venue Map Links ──────────────────────────────────────────
    const engUrl = cfg['engagement.venue'];
    const wedUrl = cfg['wedding.venue'];
    const recUrl = cfg['reception.venue'];

    const engBtn = document.getElementById('engMapBtn');
    const wedBtn = document.getElementById('wedMapBtn');
    const recBtn = document.getElementById('recMapBtn');

    if (engBtn && engUrl) {
      engBtn.href = buildMapUrl(engUrl, engVenueName);
    }
    if (wedBtn && wedUrl) {
      wedBtn.href = buildMapUrl(wedUrl, wedVenueName);
    }
    if (recBtn && recUrl) {
      recBtn.href = buildMapUrl(recUrl, recVenueName);
    }

    // ── Countdown ────────────────────────────────────────────────
    const weddingDate = parseDate(cfg['wedding.date']);
    if (weddingDate) {
      window.__weddingDate = weddingDate; // expose for main.js
    }
  }

  /**
   * Build a cross-platform map URL.
   * On iOS, prepend maps:// deep link as fallback via onclick.
   * On Android, Google Maps intent works with https:// directly.
   */
  function buildMapUrl(rawUrl, venueName) {
    // If the URL is already a full maps URL, use it directly.
    if (rawUrl.startsWith('http://') || rawUrl.startsWith('https://')) {
      return rawUrl;
    }
    // Otherwise build a generic Google Maps search URL.
    return `https://maps.google.com/?q=${encodeURIComponent(venueName)}`;
  }

  /**
   * Fetch config.properties and kick everything off.
   * Falls back to hardcoded defaults if fetch fails (offline / CORS).
   */
  async function loadConfig() {
    const inlineCfg = (window.__APP_CONFIG && typeof window.__APP_CONFIG === 'object') ? window.__APP_CONFIG : {};
    const defaults = {
      'engagement.date':       '01/10/2027',
      'engagement.time':       '6:00 PM onwards',
      'wedding.date':          '29/01/2027',
      'show.rsvp':             'yes',
      'show.registry':         'yes',
      'wedding.time':          '11:00 AM onwards',
      'reception.date':        '31/01/2027',
      'reception.time':        '7:00 PM onwards',
      'engagement.venue':      'https://www.google.com/maps?sca_esv=2c335ba9186fa769&rlz=1C1VDKB_enIN1138IN1138&cs=1&kgmid=/g/11dyxl1y7r&shem=rimspwouoe&shndl=30&kgs=635217be8edd4dac&um=1&ie=UTF-8&fb=1&gl=in&sa=X&geocode=KeN8ENI_dwI6MQaXQOd3nJBv&daddr=9+and+10,+Gokhale+Rd,+Gokhel+Road,+Bhowanipore,+Kolkata,+West+Bengal+700020',
      'wedding.venue':         'https://www.google.com/maps?rlz=1C1VDKB_enIN1138IN1138&sca_esv=2c335ba9186fa769&sxsrf=ANbL-n48mH_4gWzjeqfLJWi68SVbWmUrvA:1780692799854&biw=1280&bih=585&um=1&ie=UTF-8&fb=1&gl=in&sa=X&geocode=KZFKrIk9dwI6MdqjujMv35oT&daddr=12,+Lee+Rd,+Sreepally,+Bhowanipore,+Kolkata,+West+Bengal+700020',
      'reception.venue':       'https://www.google.com/maps/dir//ARYAN+PALACE,+6A,+behind+Mukundapur+bhavan,+Chit+Kalikapur,+Mukundapur,+Kolkata,+West+Bengal+700099/@22.577152,88.5096448,15z/data=!3m1!4b1!4m8!4m7!1m0!1m5!1m1!1s0x3a02716780131aaf:0x6289b89aa188493!2m2!1d88.4064956!2d22.4897134?entry=ttu&g_ep=EgoyMDI2MDYwMS4wIKXMDSoASAFQAw%3D%3D',
      'engagement.venue.name': 'Gokhele Road, Kolkata',
      'wedding.venue.name':    'Lee Banquet Hall, Kolkata',
      'reception.venue.name':  'The Aryan Palace, Kolkata',
      'homePageVideoIsURL':    'no',
      'homePageVideoURL':      'Photo Galary/PreWedding/Video/Arijit_Dolan_Save_The_Date.mp4',
    };

    if (window.location.protocol === 'file:' && Object.keys(inlineCfg).length) {
      applyConfig({ ...defaults, ...inlineCfg });
      return;
    }

    try {
      const configUrl = 'config.properties?ts=' + Date.now();
      const response = await fetch(configUrl, { cache: 'no-store' });
      if (!response.ok) {
        const fallback = await fetch('./config.properties?ts=' + Date.now(), { cache: 'no-store' });
        if (!fallback.ok) throw new Error(`HTTP ${fallback.status}`);
        const text = await fallback.text();
        const cfg  = parseProperties(text);
        applyConfig({ ...defaults, ...inlineCfg, ...cfg });
        return;
      }
      const text = await response.text();
      const cfg  = parseProperties(text);
      // Merge with defaults so missing keys always have a value
      applyConfig({ ...defaults, ...inlineCfg, ...cfg });
    } catch (err) {
      console.warn('[config-parser] Could not load config.properties, using defaults.', err);
      applyConfig({ ...defaults, ...inlineCfg });
    }
  }

  // Run when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadConfig);
  } else {
    loadConfig();
  }
})();
