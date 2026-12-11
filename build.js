#!/usr/bin/env node
/**
 * build.js — Node.js build-time config injector
 * ────────────────────────────────────────────────────────────────────
 * Reads config.properties and bakes the values directly into the HTML
 * at build time, so the site works on any static host without needing
 * to fetch the .properties file at runtime.
 *
 * Usage:
 *   node build.js                  → writes dist/index.html
 *   node build.js --watch          → watches for changes (requires chokidar)
 *
 * Output: dist/index.html (and all other assets copied to dist/)
 * ────────────────────────────────────────────────────────────────────
 */

const fs   = require('fs');
const path = require('path');

// ── Parse config.properties ──────────────────────────────────────────
function parseProperties(text) {
  const result = {};
  const lines  = text.split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith('#') || line.startsWith('!')) continue;
    const sep = line.search(/[=:]/);
    if (sep === -1) continue;
    const key   = line.slice(0, sep).trim();
    const value = line.slice(sep + 1).trim();
    result[key] = value;
  }
  return result;
}

// ── Format date DD/MM/YYYY → "DD Month YYYY" ─────────────────────────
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

// ── Build map URL ─────────────────────────────────────────────────────
function buildMapUrl(rawUrl, venueName) {
  if (rawUrl && (rawUrl.startsWith('http://') || rawUrl.startsWith('https://'))) {
    return rawUrl;
  }
  return `https://maps.google.com/?q=${encodeURIComponent(venueName)}`;
}

// ── Copy directory recursively ────────────────────────────────────────
function copyDir(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const item of fs.readdirSync(src)) {
    const s = path.join(src, item);
    const d = path.join(dest, item);
    if (fs.statSync(s).isDirectory()) {
      copyDir(s, d);
    } else {
      fs.copyFileSync(s, d);
    }
  }
}

// ── Main build function ───────────────────────────────────────────────
function build() {
  const root = __dirname;
  const dist = path.join(root, 'dist');

  // 1. Read config
  const cfgPath = path.join(root, 'config.properties');
  if (!fs.existsSync(cfgPath)) {
    console.error('❌  config.properties not found at:', cfgPath);
    process.exit(1);
  }
  const cfg = parseProperties(fs.readFileSync(cfgPath, 'utf8'));

  const defaults = {
    'engagement.date':       '01/10/2027',
    'wedding.date':          '29/01/2027',
    'show.rsvp':             'yes',
    'show.registry':         'yes',
    'reception.date':        '31/01/2027',
    'engagement.venue':      'https://www.google.com/maps?sca_esv=2c335ba9186fa769&rlz=1C1VDKB_enIN1138IN1138&cs=1&kgmid=/g/11dyxl1y7r&shem=rimspwouoe&shndl=30&kgs=635217be8edd4dac&um=1&ie=UTF-8&fb=1&gl=in&sa=X&geocode=KeN8ENI_dwI6MQaXQOd3nJBv&daddr=9+and+10,+Gokhale+Rd,+Gokhel+Road,+Bhowanipore,+Kolkata,+West+Bengal+700020',
    'wedding.venue':         'https://www.google.com/maps?rlz=1C1VDKB_enIN1138IN1138&sca_esv=2c335ba9186fa769&sxsrf=ANbL-n48mH_4gWzjeqfLJWi68SVbWmUrvA:1780692799854&biw=1280&bih=585&um=1&ie=UTF-8&fb=1&gl=in&sa=X&geocode=KZFKrIk9dwI6MdqjujMv35oT&daddr=12,+Lee+Rd,+Sreepally,+Bhowanipore,+Kolkata,+West+Bengal+700020',
    'reception.venue':       'https://www.google.com/maps/dir//ARYAN+PALACE,+6A,+behind+Mukundapur+bhavan,+Chit+Kalikapur,+Mukundapur,+Kolkata,+West+Bengal+700099/@22.577152,88.5096448,15z/data=!3m1!4b1!4m8!4m7!1m0!1m5!1m1!1s0x3a02716780131aaf:0x6289b89aa188493!2m2!1d88.4064956!2d22.4897134?entry=ttu&g_ep=EgoyMDI2MDYwMS4wIKXMDSoASAFQAw%3D%3D',
    'engagement.venue.name': 'Gokhele Road, Kolkata',
    'wedding.venue.name':    'Lee Banquet Hall, Kolkata',
    'reception.venue.name':  'The Aryan Palace, Kolkata',
  };
  const merged = { ...defaults, ...cfg };

  const engDate     = formatDate(merged['engagement.date']);
  const wedDate     = formatDate(merged['wedding.date']);
  const recDate     = formatDate(merged['reception.date']);
  const engTime     = merged['engagement.time'] || '6:00 PM onwards';
  const wedTime     = merged['wedding.time'] || '11:00 AM onwards';
  const recTime     = merged['reception.time'] || '7:00 PM onwards';
  const engVenue    = merged['engagement.venue.name'];
  const wedVenue    = merged['wedding.venue.name'];
  const recVenue    = merged['reception.venue.name'];
  const engMapUrl   = buildMapUrl(merged['engagement.venue'], engVenue);
  const wedMapUrl   = buildMapUrl(merged['wedding.venue'], wedVenue);
  const recMapUrl   = buildMapUrl(merged['reception.venue'], recVenue);
  const homePageVideoUrl = merged['homePageVideoURL'] || 'Photo Galary/PreWedding/Video/Arijit_Dolan_Save_The_Date.mp4';

  // 2. Read source HTML
  const htmlPath = path.join(root, 'index.html');
  let html = fs.readFileSync(htmlPath, 'utf8');

  // 3. Inject values via regex replacements on data attributes / known patterns.
  //    These patterns match the placeholder elements inserted by config-parser.js.

  // Hero date
  html = html.replace(
    /(<p[^>]*id="heroWeddingDate"[^>]*>)[^<]*/,
    `$1${wedDate}`
  );

  // Program dates
  html = html.replace(/(<div[^>]*id="engDate"[^>]*>)[^<]*/, `$1${engDate}`);
  html = html.replace(/(<div[^>]*id="wedDate"[^>]*>)[^<]*/, `$1${wedDate}`);
  html = html.replace(/(<div[^>]*id="recDate"[^>]*>)[^<]*/, `$1${recDate}`);

  // Program times
  html = html.replace(/(<div[^>]*id="engTime"[^>]*>)[^<]*/, `$1${engTime}`);
  html = html.replace(/(<div[^>]*id="wedTime"[^>]*>)[^<]*/, `$1${wedTime}`);
  html = html.replace(/(<div[^>]*id="recTime"[^>]*>)[^<]*/, `$1${recTime}`);

  // Venue names
  html = html.replace(/(<span[^>]*id="engVenueName"[^>]*>)[^<]*/, `$1${engVenue}`);
  html = html.replace(/(<span[^>]*id="wedVenueName"[^>]*>)[^<]*/, `$1${wedVenue}`);
  html = html.replace(/(<span[^>]*id="recVenueName"[^>]*>)[^<]*/, `$1${recVenue}`);

  // Map button hrefs
  html = html.replace(
    /(<a[^>]*id="engMapBtn"[^>]*href=")[^"]*(")/,
    `$1${engMapUrl}$2`
  );
  html = html.replace(
    /(<a[^>]*id="wedMapBtn"[^>]*href=")[^"]*(")/,
    `$1${wedMapUrl}$2`
  );
  html = html.replace(
    /(<a[^>]*id="recMapBtn"[^>]*href=")[^"]*(")/,
    `$1${recMapUrl}$2`
  );

  // Inject wedding date as a JS variable for the countdown timer.
  const wedRaw = merged['wedding.date'];
  const [dd, mm, yyyy] = wedRaw.split('/');
  const isoWed = `${yyyy}-${mm.padStart(2,'0')}-${dd.padStart(2,'0')}`;

  html = html.replace(
    '</head>',
    `  <script>\n    window.__APP_CONFIG = window.__APP_CONFIG || {};\n    window.__APP_CONFIG.homePageVideoURL = ${JSON.stringify(homePageVideoUrl)};\n  </script>\n  <script>window.__weddingDate = new Date('${isoWed}T00:00:00');</script>\n</head>`
  );

  // 4. Generate gallery manifest and write dist/
  const preWeddingDir = path.join(root, 'Photo Galary', 'PreWedding');
  const engagementDir = path.join(root, 'Photo Galary', 'Engagement');
  const reelsDir = path.join(root, 'Photo Galary', 'Reels');
  const supportedImage = /\.(jpe?g|png|webp)$/i;
  const supportedVideo = /\.(mp4|webm|ogg)$/i;
  const preWeddingFiles = fs.existsSync(preWeddingDir)
    ? fs.readdirSync(preWeddingDir).filter(name => supportedImage.test(name)).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    : [];
  const engagementFiles = fs.existsSync(engagementDir)
    ? fs.readdirSync(engagementDir).filter(name => supportedImage.test(name)).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    : [];
  const reelsFiles = fs.existsSync(reelsDir)
    ? fs.readdirSync(reelsDir).filter(name => supportedVideo.test(name)).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    : [];
  const galleryManifest = JSON.stringify({ prewedding: preWeddingFiles, engagement: engagementFiles, reels: reelsFiles }, null, 2);
  const galleryFilesScript = `  <script>
    window.__GALLERY_PREWEDDING_FILES = ${JSON.stringify(preWeddingFiles)};
    window.__GALLERY_ENGAGEMENT_FILES = ${JSON.stringify(engagementFiles)};
    window.__GALLERY_REELS_FILES = ${JSON.stringify(reelsFiles)};
  </script>
`;

  fs.mkdirSync(dist, { recursive: true });
  fs.writeFileSync(path.join(root, 'gallery-manifest.json'), galleryManifest, 'utf8');
  fs.writeFileSync(path.join(dist, 'gallery-manifest.json'), galleryManifest, 'utf8');

  // 5. Copy assets
  copyDir(path.join(root, 'assets'),          path.join(dist, 'assets'));
  copyDir(path.join(root, 'Photo Galary'),    path.join(dist, 'Photo Galary'));
  fs.copyFileSync(cfgPath, path.join(dist, 'config.properties'));

  html = html.replace('</head>', `${galleryFilesScript}</head>`);

  fs.writeFileSync(path.join(dist, 'index.html'), html, 'utf8');
  console.log('✅  dist/index.html written');

  console.log('✅  Assets copied to dist/');
  console.log('🎉  Build complete! Deploy the dist/ folder.\n');
}

// ── Run ───────────────────────────────────────────────────────────────
try {
  build();
} catch (err) {
  console.error('❌  Build failed:', err.message);
  process.exit(1);
}
