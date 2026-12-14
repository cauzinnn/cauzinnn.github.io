# cauzinnn.github.io

A hand-built, zero-build links page with automatic brand icons, dark/light themes,
six accent colours, a command palette, live clock, QR sharing, PWA install and
enough sparkle to be fun without getting in the way.

**Live at:** https://b.gpnobre.com/

---

## The only file you need to edit

Everything lives in **`links.js`**. Add a link by dropping one object into the
`links` array:

```js
{ url: "https://example.com" }
```

That is enough. The title, domain, icon, colour and tag are all derived for you.

For more control:

```js
{
  url: "https://github.com/cauzinnn",
  title: "GitHub",
  description: "code, side projects & open source",
  tag: "code",
  brand: "github",
  featured: true,
  badge: "new",
}
```

| Field | Required | What it does |
| --- | --- | --- |
| `url` | yes | The destination. Missing `https://` is added automatically. |
| `title` | no | Falls back to a pretty version of the domain. |
| `description` | no | Shown under the title. |
| `tag` | no | Builds the filter row. Defaults to `links`. |
| `brand` | no | Simple Icons slug, e.g. `github`, `spotify`, `letterboxd`. |
| `icon` | no | Custom image URL. Overrides the automatic icon. |
| `color` | no | Hex tile colour, e.g. `"#ff5500"`. |
| `featured` | no | Makes the card span the full width. |
| `badge` | no | Tiny pill next to the title. |

### Icons, automatically

1. Known sites get their official brand glyph (GitHub, X, Instagram, Spotify,
   Letterboxd, MyAnimeList, WhatsApp, Discord, YouTube, and many more).
2. Unknown sites get their real favicon.
3. If all else fails, a letter tile is used.

The brand list lives in `BRANDS` inside `assets/js/app.js`. Add a domain there if
you want a new site recognised. Any [Simple Icons](https://simpleicons.org) slug
works via the `brand` field too.

### Profile, theme and socials

The same file controls:

```js
profile: {
  name, handle, avatar, bio,
  location, timezone,
  statuses: ["...", "..."],   // rotating typewriter text
  email: "",                  // optional mail icon
},
appearance: {
  accent: "violet",  // violet | cyan | lime | pink | amber | blue
  theme: "auto",     // auto | dark | light
  view: "grid",      // grid | list
},
socials: [
  { brand: "github", url: "...", label: "GitHub" },
],
footer: { note: "..." },
```

Replace `assets/img/avatar.jpg` with any square image to change the portrait.
Visitor preferences (theme, accent, layout, sound, motion) are remembered in
`localStorage`; they never override the defaults above for new visitors.

---

## Preview locally

No install, no build. Any static server works:

```bash
python -m http.server 8000
# or
npx serve .
```

Then open http://localhost:8000. Double-clicking `index.html` also mostly works,
though the service worker and clipboard behave better over http.

---

## Deploy

The repo includes `.github/workflows/pages.yml`, which uploads the static files to
GitHub Pages on every push to `main`.

1. Push to `main` (`git push origin discord:main` from this branch).
2. The workflow deploys to the `github-pages` environment.
3. Done.

The `github-pages` environment in this repo only allows deployments from `main`,
which is why the workflow is limited to that branch.

The custom domain is declared in `CNAME` and in **Settings → Pages**. Right now the
site is served at **https://b.gpnobre.com/**, and `cauzinnn.github.io` redirects
there. If you ever move to the GitHub domain, remove `CNAME`, clear the custom
domain in settings, then update `og:url`, the canonical URL, `sitemap.xml` and
`robots.txt`.

---

## Bells and whistles included

- Animated aurora, starfield canvas and a cursor glow
- Glass cards with brand-coloured spotlight, hover lift and copy buttons
- Command palette: `⌘K` / `Ctrl K` or `/` (search links + run actions)
- Theme toggle (`T`), system/auto mode and six accent colours
- Grid/list layouts, animated filters and search
- Live local time, time-based greeting and typewriter status
- Share dialog with QR code and native share
- Toast notifications, subtle generated sound effects (off by default)
- PWA: installable, offline shell and manifest
- SEO, Open Graph image, JSON-LD and a matching 404
- Reduced-motion support, keyboard navigation and focus trapping
- Confetti on the avatar and a hidden party mode

---

## Structure

```
index.html               page shell
links.js                 ← your content
404.html                 custom not-found page
assets/css/styles.css    design system + animations
assets/js/app.js         icons, palette, themes, effects
assets/img/              avatar, favicon, PWA icons, OG image
site.webmanifest         PWA metadata
sw.js                    offline service worker
.github/workflows/       Pages deployment
```

No frameworks, no build step, no analytics, no cookies.
