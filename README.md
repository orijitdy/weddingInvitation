# 💍 Dolan & Arijit — Wedding Invitation Website

A royal, romantic-futuristic static wedding invitation site for **Dolan Biswas** and **Arijit Dey**.

---

## ✨ Features

- **Hero** — Parallax background, particle starfield, live countdown timer
- **Programs** — Ashirbad & Engagement / Wedding / Reception with Google Maps links
- **Gallery** — Swiper.js slider with category filters, slide-in animations, lightbox
- **Story Video** — Configurable homepage video with a local MP4 fallback embedded in the story section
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
Wedding invitation/
├── index.html                   ← Main page (all sections)
├── config.properties            ← Live configuration source
├── build.js                     ← Build script that writes dist/index.html
├── assets/
│   ├── css/styles.css           ← Theme, layout, responsive styles
│   └── js/
│       ├── config-parser.js     ← Loads config.properties at runtime
│       └── main.js              ← Gallery, countdown, RSVP, animations
├── Photo Galary/                ← Exact folder name (with space)
│   ├── Engagement/
│   ├── Wedding/
│   └── Reception/
├── dist/                        ← Generated deployment output
└── README.md
```

---

## ⚙️ Configuration

Edit **`config.properties`** to update the live event details. The current project configuration is:

```properties
engagement.date=01/10/2027
engagement.time=6:00 PM onwards
wedding.date=29/01/2027
wedding.time=11:00 AM onwards
reception.date=31/01/2027
reception.time=7:00 PM onwards

engagement.venue=https://www.google.com/maps?sca_esv=2c335ba9186fa769&rlz=1C1VDKB_enIN1138IN1138&cs=1&kgmid=/g/11dyxl1y7r&shem=rimspwouoe&shndl=30&kgs=635217be8edd4dac&um=1&ie=UTF-8&fb=1&gl=in&sa=X&geocode=KeN8ENI_dwI6MQaXQOd3nJBv&daddr=9+and+10,+Gokhale+Rd,+Gokhel+Road,+Bhowanipore,+Kolkata,+West+Bengal+700020
wedding.venue=https://www.google.com/maps?rlz=1C1VDKB_enIN1138IN1138&sca_esv=2c335ba9186fa769&sxsrf=ANbL-n48mH_4gWzjeqfLJWi68SVbWmUrvA:1780692799854&biw=1280&bih=585&um=1&ie=UTF-8&fb=1&gl=in&sa=X&geocode=KZFKrIk9dwI6MdqjujMv35oT&daddr=12,+Lee+Rd,+Sreepally,+Bhowanipore,+Kolkata,+West+Bengal+700020
reception.venue=https://www.google.com/maps/dir//ARYAN+PALACE,+6A,+behind+Mukundapur+bhavan,+Chit+Kalikapur,+Mukundapur,+Kolkata,+West+Bengal+700099/@22.577152,88.5096448,15z/data=!3m1!4b1!4m8!4m7!1m0!1m5!1m1!1s0x3a02716780131aaf:0x6289b89aa188493!2m2!1d88.4064956!2d22.4897134?entry=ttu&g_ep=EgoyMDI2MDYwMS4wIKXMDSoASAFQAw%3D%3D

engagement.venue.name=Gokhele Road, Kolkata
wedding.venue.name=Lee Banquet Hall, Kolkata
reception.venue.name=The Aryan Palace, Kolkata

bride.name=Dolan Biswas
groom.name=Arijit Dey

show.rsvp=no
show.registry=no

homePageVideoIsURL=no
homePageVideoURL=https://drive.google.com/file/d/1SvU69EFRKaZylPR2A2lfD9p7PD_OHufx/view?usp=drive_link
```

> The current config already sets RSVP and registry visibility to off (`show.rsvp=no`, `show.registry=no`). Change those to `yes` if those sections should appear in the site.
>
> `homePageVideoIsURL=no` uses the local file `Photo Galary/PreWedding/Video/preWeddingVideo.mp4`. Set it to `yes` to switch to `homePageVideoURL` instead.

> **How to get a Google Maps URL:** Open Google Maps → search for your venue → click Share → Copy Link. Paste the link as the venue value.

---

## 🖼 Adding Photos

Drop images into the appropriate folder:

| Event | Folder |
|-------|--------|
| Engagement | `Photo Galary/Engagement/` |
| Wedding | `Photo Galary/Wedding/` |
| Reception | `Photo Galary/Reception/` |

The story section uses the local video file at `Photo Galary/PreWedding/Video/preWeddingVideo.mp4` by default when `homePageVideoIsURL=no` in `config.properties`. If you want to use a remote URL instead, set `homePageVideoIsURL=yes` and update `homePageVideoURL`.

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
| Bride/groom names | `config.properties` → `bride.name`, `groom.name` |
| RSVP / Registry visibility | `config.properties` → `show.rsvp`, `show.registry` |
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
