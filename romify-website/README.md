# Romify Collectives website

A static website: plain HTML, CSS and JavaScript. No build tools, server or database needed.
Open `index.html` in a browser to preview it, or upload the whole `romify-website` folder
to any web host (Netlify, Vercel, GitHub Pages, Hostinger, cPanel).

Everything the site needs is in this folder, including fonts and animation libraries,
so it works without loading anything from the internet.

## Folder structure

```
romify-website/
├── index.html                  All page text and sections
├── README.md                   This guide
└── assets/
    ├── css/
    │   ├── fonts.css           Font definitions (points to assets/fonts)
    │   ├── style.css           Colours, layout, all page styling
    │   └── motion.css          Styles used by the animations
    ├── js/
    │   ├── trips-data.js       ★ THE TRIPS: names, prices, dates, pictures
    │   ├── main.js             Trip slider, filters, sort, enquiry form, menu
    │   ├── motion.js           Scroll animations and hover effects
    │   ├── boot.js             Tiny helper so the hero animation starts cleanly
    │   └── vendor/             Animation libraries (do not edit)
    │       ├── gsap.min.js, ScrollTrigger.min.js, SplitText.min.js, DrawSVGPlugin.min.js
    │       └── lenis.min.js    Smooth scrolling
    ├── images/
    │   ├── banner/             Hero photo (hero-western-ghats-sunrise.webp + .jpg)
    │   ├── brand/              Logo (romify-logo.svg vector, .webp/.png) and header mark
    │   ├── favicon/            Browser tab icons
    │   ├── journeys/           Six "Choose your adventure" pictures
    │   ├── trips/              One picture per trip, named after the trip
    │   └── offsite/            ROMIFY for Business picture
    └── fonts/                  Montserrat, DM Sans, IBM Plex Mono (+ licences)
```

## Page sections (top to bottom)
1. Header menu: Home, Motorcycle Expeditions, Trekking & Nature, Domestic, International, About, Contact
2. Hero: "Find your true north."
3. Choose your adventure: six picture cards (images in `assets/images/journeys/`)
4. Featured journeys: trip cards with filters, Domestic/International switch, sort, and a "View journey" page
5. Why travel with ROMIFY?
6. Our story (About), with the animated logo
7. ROMIFY for Business
8. How it works
9. Plan with us: Call, WhatsApp, Email and Follow cards, plus the step-by-step trip planner
10. Closing call to action, then the footer

## Trip fields (assets/js/trips-data.js)
Each trip now also has `scope` (`domestic` or `international`), `activity`, `group`, `overview`,
`highlights` and a day-by-day `itinerary`. These fill the "View journey" page.
`includes` / `excludes` are optional; without them the defaults at the top of the file are used.
A departure date that has passed shows "New dates soon" automatically.

## Choose-your-adventure pictures
Replace the files in `assets/images/journeys/` with photos (same names, or change the `src`
in `index.html`): motorcycle-expeditions, trekking-and-nature, custom-holidays,
corporate-journeys, solo-travel, group-adventures. Best size 1600 × 1000 px.

## Trip planner
The planner (Plan with us) builds a message and opens it in WhatsApp or the visitor's email app.
It never sends anything by itself and needs no server. The number and email are set at the top of
`assets/js/main.js` (`WA`, `EMAIL`). Visitors' unfinished answers are remembered in their own browser.

## Footer
The big ROMIFY word at the bottom is filled with the banner photo automatically (it re-uses
`assets/images/banner/hero-western-ghats-sunrise.webp`), so changing the banner photo changes it too.
The glowing logo and the word's draw-and-fill animation are in `assets/css/style.css` ("Footer (v5)")
and `assets/js/motion.js` ("Footer").

## Trip planner rules
- Name: letters only, at least 2. Phone: 10-digit Indian mobile (starting 6–9), or + country code
  for other countries. Email: optional, but required when the visitor picks "Reply by Email".
- Solo Travel is always 1 person (with a button to switch to Group Adventure); Couple is 2;
  Friends/Family 2–40; Corporate Journey 10–150. Change these in `sizeRule()` in `assets/js/main.js`.
- Motorcycle Expeditions ask which bike the visitor will ride.

## YouTube and Facebook
In `index.html`, find "Add your YouTube and Facebook links", put in your page addresses
and delete the word `hidden` from those two links.

## Common changes

### Add, remove or edit a trip
Open `assets/js/trips-data.js`. Each trip is one line, for example:

```js
{ name: "Kudremukh Trek", type: "trek", region: "Karnataka", from: "COK", to: "KDM",
  days: "3D / 2N", price: 6499, date: "2026-12-18", rank: 11,
  image: "assets/images/trips/kudremukh-trek.svg" },
```

- `type` must be one of: `bike` (Motorcycle Expeditions), `trek` (Trekking & Nature), `group` (Group Adventures), `solo` (Solo Travel), `custom` (Custom Holidays).
- `scope`: `domestic` or `international`.
- `price`: numbers only, no ₹ or commas. Use `null` to show "On request".
- `date`: `"YYYY-MM-DD"`. Use `null` to show "Your dates".
- `rank`: order for the "Recommended" sort.
- To add a trip, copy a line, change the values, and keep the comma between lines.
- Filter counts, the "trips to pick from" number and the enquiry form list update automatically.

**All 15 trips in the file now are placeholders** (names, prices, dates, itineraries). Replace them with real packages.

### Change a trip picture
1. Put your photo in `assets/images/trips/` and name it after the trip, e.g. `kudremukh-trek.jpg`.
2. In `trips-data.js`, change that trip's `image` to `"assets/images/trips/kudremukh-trek.jpg"`.

Best size: 1200 × 750 px (landscape, 16:10). JPG or WEBP under 250 KB loads fastest.

### Change the banner photo
Replace `assets/images/banner/hero-western-ghats-sunrise.webp` with a new photo using the
**same file name**, or put in a new file and change the `src` of `<img id="heroPhoto" …>` in `index.html`.
Best size: 2400 × 1350 px or larger, landscape. Keep the left side calm so the headline stays readable.

### Change the logo or favicon
Replace the files in `assets/images/brand/` and `assets/images/favicon/` with new ones
using the same names and similar sizes (favicon 32 × 32 and 180 × 180 px).

### Change the ROMIFY for Business picture
In `index.html`, find the comment starting `Business picture` and follow it: replace the
`<svg>…</svg>` with `<img src="assets/images/offsite/your-photo.jpg" alt="…">`.
(The drawing has its own sun/tent animation; a photo gets the "opens up" animation only.)

### About us section
In `index.html`, find `ABOUT US`. All story text, the quote, the four values and the
closing lines are plain text there. The animated logo inside it is the same drawing as
`assets/images/brand/romify-logo.svg` (a sharp vector version of the logo, usable for
print and social media too). Its build-up animation is in `assets/js/motion.js`
under "About us".

### Change text
All headings, paragraphs and button labels are in `index.html`. Open it in any text editor
(VS Code is free and easiest), search for the words, edit, save.

### Change phone, WhatsApp, email or Instagram
- Phone / WhatsApp `9656139659` appears in `index.html` (4 places, search `9656139659` and `96561 39659`)
  and once in `assets/js/main.js` (`const WA = "919656139659"`, country code 91 + number).
- Email `romifycollectives@gmail.com`: 2 places in `index.html`.
- Instagram `romify.collectives`: search for it in `index.html`.

### Change the numbers in the "Why Romify" band
In `index.html`, search `class="stats"`. Change both the text and the `data-count` value
(the animation counts up to `data-count`).

### Change colours
At the top of `assets/css/style.css`, the `:root { … }` block holds every brand colour
(`--sand`, `--slate`, `--pine`, `--sunset`, `--coral`, `--gold`, `--teal` …). Change a value
there and it updates across the whole site.

### Turn animations down
- Visitors with "reduce motion" switched on in their phone or computer settings automatically
  get gentle fades only.
- To remove all animations for everyone, delete these `<script>` lines in `index.html`:
  `boot.js`, the four GSAP files, `lenis.min.js` and `motion.js`. The site works fully without them.

## Libraries and licences
- GSAP 3.15.1 with ScrollTrigger, SplitText, DrawSVGPlugin (free for commercial use, gsap.com)
- Lenis 1.3.28, MIT licence (github.com/darkroomengineering/lenis)
- Fonts: Montserrat, DM Sans, IBM Plex Mono, SIL Open Font License 1.1 (licence files in `assets/fonts/`)
