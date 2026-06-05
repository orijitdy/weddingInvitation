# 💍 Dolan & Arijit — Wedding Invitation Website

A royal, romantic-futuristic static wedding invitation site for **Dolan Biswas** and **Arijit Dey**.

---

## ✨ Features

- **Hero** — Parallax background, particle starfield, live countdown timer
- **Programs** — Ashirbad & Engagement / Wedding / Reception with Google Maps links
- **Gallery** — Swiper.js slider with category filters, slide-in animations, lightbox
- **RSVP** — Validated form with Netlify Forms / Formspree integration
- **Love Story** — Timeline-style narrative section
- **Registry** — Gift links
- **Footer** — Contact & social links
- **Config-driven** — All dates and venue URLs read from `config.properties`
- **Responsive** — Mobile (≤480px), Tablet (481–1024px), Desktop (≥1025px)
- **Accessible** — ARIA labels, keyboard navigation, WCAG AA colour contrast

---

## 📂 File Structure

```
wedding/
├── index.html                   ← Main page (all sections)
├── config.properties            ← Edit dates & venue URLs here
├── build.js                     ← Node.js build-time injector (optional)
├── package.json
├── README.md
├── assets/
│   ├── css/
│   │   └── styles.css
│   └── js/
│       ├── config-parser.js     ← Runtime config loader
│       └── main.js              ← All interactions
└── Photo Galary/                ← ⚠ Exact folder name (with space)
    ├── Engagement/
    │   ├── engagement-01.jpg
    │   └── ...
    ├── Wedding/
    │   ├── wedding-01.jpg
    │   └── ...
    └── Reception/
        ├── reception-01.jpg
        └── ...
```

---

## ⚙️ Configuration

Edit **`config.properties`** to update dates and venue links:

```properties
# Date format: DD/MM/YYYY
engagement.date=01/10/2027
wedding.date=29/01/2027
reception.date=31/01/2027

# Paste the full Google Maps share URL for each venue
engagement.venue=https://maps.google.com/?q=Your+Engagement+Venue+Address
wedding.venue=https://maps.google.com/?q=Your+Wedding+Venue+Address
reception.venue=https://maps.google.com/?q=Your+Reception+Venue+Address

# Venue display names
engagement.venue.name=Grand Ballroom, Kolkata
wedding.venue.name=Wedding Hall, Kolkata
reception.venue.name=The Royal Garden, Kolkata
```

> **How to get a Google Maps URL:** Open Google Maps → search for your venue → click Share → Copy Link. Paste the link as the venue value.

---

## 🖼 Adding Photos

Drop images into the appropriate folder:

| Event | Folder |
|-------|--------|
| Engagement | `Photo Galary/Engagement/` |
| Wedding | `Photo Galary/Wedding/` |
| Reception | `Photo Galary/Reception/` |

Then update the `GALLERY_IMAGES` array in `assets/js/main.js`:

```js
const GALLERY_IMAGES = [
  // Engagement
  { src: 'Photo Galary/Engagement/my-photo.jpg', alt: 'Description', category: 'engagement' },
  // Wedding
  { src: 'Photo Galary/Wedding/wedding-01.jpg',  alt: 'Description', category: 'wedding' },
  // Reception
  { src: 'Photo Galary/Reception/party.jpg',     alt: 'Description', category: 'reception' },
];
```

**Image tips:**
- Use `.jpg` or `.webp` for best compression
- Recommended size: 1200×1500px (portrait 4:5), max 300KB each
- Run through [Squoosh](https://squoosh.app) or [TinyPNG](https://tinypng.com) to compress

---

## 🚀 Local Development

```bash
# Serve directly (no build step needed)
npx serve . --port 3000
# Open http://localhost:3000
```

---

## 🏗 Build (Optional — Bakes Config into HTML)

The build step is optional but recommended for best performance on static hosts:

```bash
node build.js
# Output: dist/index.html (with dates/venues baked in)
```

---

## 📤 Deployment

### Option A — GitHub Pages (Recommended for free hosting)

1. Push all files to a GitHub repository
2. Go to **Settings → Pages**
3. Source: **main branch / root** (or `/dist` if you ran the build)
4. Your site will be at `https://yourusername.github.io/repo-name`

> If using subdirectory hosting, update all asset paths to be absolute.

### Option B — Netlify (Recommended for RSVP form support)

1. Drag-and-drop the project folder at [netlify.com/drop](https://app.netlify.com/drop)
   — OR —
   Connect your GitHub repo and set build command to `node build.js`, publish dir to `dist`

2. Netlify Forms are **already enabled** — the RSVP form has `data-netlify="true"`.
   - Go to your Netlify dashboard → **Forms** to see submissions.

3. Set up email notifications: Netlify Dashboard → **Forms → Notifications**

### Option C — Any Static Host (Vercel, Cloudflare Pages, etc.)

```bash
node build.js   # generates dist/
# Deploy the dist/ folder
```

---

## 📧 RSVP Form Integration

### Netlify Forms (Automatic on Netlify)

No changes needed. The form already has `data-netlify="true"`.

### Formspree (Works on any host)

1. Go to [formspree.io](https://formspree.io) and create a free account
2. Create a new form and copy your form ID (e.g. `xyzabcd`)
3. In `index.html`, change the form's `action` attribute:
   ```html
   <form ... action="https://formspree.io/f/xyzabcd" ...>
   ```
4. In `assets/js/main.js`, update the fetch URL:
   ```js
   const response = await fetch('https://formspree.io/f/xyzabcd', { ... });
   ```

### Custom Backend

Replace the fetch URL in `main.js` with your API endpoint and adjust headers/body as needed.

---

## 🎨 Personalisation Checklist

| Item | Where to Change |
|------|----------------|
| Wedding date | `config.properties` → `wedding.date` |
| Event dates | `config.properties` → `engagement.date`, `reception.date` |
| Venue names | `config.properties` → `*.venue.name` |
| Venue map links | `config.properties` → `*.venue` |
| Contact email | `index.html` → Footer `mailto:` link |
| Phone number | `index.html` → Footer `tel:` link |
| Social links | `index.html` → Footer `.footer-social` links |
| Registry links | `index.html` → Registry section `<a href="#">` links |
| Love story text | `index.html` → Story section paragraphs |
| Gallery photos | `Photo Galary/*/` + `GALLERY_IMAGES` in `main.js` |
| Bride/groom names | Already set as **Dolan Biswas** & **Arijit Dey** |
| Colour palette | `assets/css/styles.css` → `:root` CSS variables |

---

## 🧪 Test Checklist

### Desktop
- [ ] Hero loads with countdown and parallax
- [ ] Smooth scroll navigation works
- [ ] All program dates match `config.properties`
- [ ] Map buttons open Google Maps in a new tab
- [ ] Gallery slider autoplays, arrows and keyboard navigation work
- [ ] Category filter shows/hides slides correctly
- [ ] Lightbox opens, closes, and navigates (arrow keys, Escape)
- [ ] RSVP form validates and shows success message
- [ ] Registry links open correctly

### Android (Chrome / Samsung Browser)
- [ ] Hamburger menu opens/closes
- [ ] Touch swipe on gallery works
- [ ] Touch swipe on lightbox works
- [ ] Map links trigger Google Maps app (or browser)
- [ ] RSVP form inputs are touch-friendly

### iOS (Safari)
- [ ] Hamburger menu opens/closes
- [ ] Parallax hero works (iOS restricts scroll events — fallback is fine)
- [ ] Gallery swipe works
- [ ] Map links trigger Apple Maps / Google Maps
- [ ] Date input keyboard does not obscure form

---

## 🔧 Maintenance

### Update a date
1. Open `config.properties`
2. Change the date value (format: `DD/MM/YYYY`)
3. Save and re-deploy (or re-run `node build.js` for build-mode)

### Update a venue link
1. Get the new Google Maps share URL
2. Paste it as the value in `config.properties`
3. Re-deploy

### Add / replace photos
1. Drop new `.jpg` / `.webp` files into the appropriate `Photo Galary/` subfolder
2. Update the `GALLERY_IMAGES` array in `assets/js/main.js`
3. Re-deploy

### Change couple names
- Search and replace **"Dolan Biswas"** and **"Arijit Dey"** in `index.html` and the `config.properties` comments

### Update font or colours
Edit CSS variables in `assets/css/styles.css` under `:root`.

---

## 📦 Tech Stack

| Library | Version | Purpose |
|---------|---------|---------|
| [Swiper.js](https://swiperjs.com) | 11 | Gallery slider |
| [Google Fonts](https://fonts.google.com) | — | Cinzel Decorative, Cormorant Garamond, Jost |
| Vanilla JS | ES2020 | All interactions (no framework) |
| CSS Custom Properties | — | Theming |
| IntersectionObserver | — | Reveal animations |

---

*Made with ❤️ for Dolan & Arijit's special day.*
