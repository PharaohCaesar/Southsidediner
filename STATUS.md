# STATUS — southsidediner.net (diner-themed marketing site)

> Session bridge. Read this first; update **Current state** + **Next up** before you walk away.

## Where things live

| | |
|---|---|
| **Repo (source of truth)** | https://github.com/PharaohCaesar/southsidediner — private |
| **Ordering platform (data source)** | https://github.com/PharaohCaesar/akelt-ordering → https://akelt-ordering.vercel.app |
| **Production** | southsidediner.net — still on Webflow until the DNS cut-over (see Next up) |
| **Host** | Vercel (git-connected: pushes to `main` deploy) |
| **Email** | Resend, under JP's existing account (same one as blackagavegroup / mirabella) |

History: first built inside akelt-ordering as `sites/southsidediner/` (commit cafd8d5 on branch
`ccr-7b8d5726-vgq10m`), then moved here on 2026-10-26.

## What this is

The new southsidediner.net: a 1950s/60s diner experience that replaces the 2018 Webflow site.
Ordering, pop-ups, "closed today" and the menu all come from **Akelt** (the ordering platform in
the repo root) via `/embed.js`, `/api/site` and `/api/menu` — the site itself has no database.

Pilot facts live in ONE file: `src/lib/site.ts` (address, phone, hours, socials, the gallery
photos, press, job perks). Components never hardcode them.

## Stack

Next.js 16 (App Router, Turbopack) · React 19 · Tailwind v4 · Lenis · Resend (forms) ·
next/font (Anton = Googie display, Barlow = body, Pacifico = script, Special Elite = typewriter notes,
Kalam = guest-check ink,
UnifrakturMaguntia = press-archive masthead).

## Routes

`/` (video hero → story + awards + press → "From the kitchen" photo gallery → cherry-red visit band (was mint; JP 2026-12-16) with the live open state
→ receipt footer; the split-flap board was removed 2026-10-26 at JP's request) · `/menu` (Akelt `/api/menu`, prices never stale, every dish opens
the ordering popup) · `/story` · `/press` (In the news: newsprint archive of awards, On camera, In print, Stacker) · `/jobs` (application → `/api/jobs`) · `/contact` (map, hours,
form → `/api/contact`); both forms deliver to the **Akelt inbox** (`AKELT_INBOX_KEY`, `lib/inbox.ts`) AND
email (Resend), success when either lands, 503 only when neither is configured · `sitemap.xml` · `robots.txt`. `/gallery` → `/story`, `/reservation` → `/contact`.

## Effects (all built)

- **Video hero** `components/hero/video-hero.tsx`: the original Southside film from the old Webflow site
  (sandwich board out front, the griddle, plates going out) as a silent looping background, back by JP's
  request on 2026-12-16 (it replaced the interactive griddle, which is in git history before that date).
  `public/video/hero.mp4` (H.264, 3.4 MB) + `hero.webm` (VP9 fallback) + `hero-poster.jpg`, re-encoded from
  Webflow's copy and **trimmed to 0.05–30.7 s**: the source fades from a black frame and ends on a white
  logo card that would flash under the white headline every loop. Autoplay muted / loop / playsInline;
  pause button (top-right); paused under reduced motion. Phones: 16:9 frame with the copy below it;
  from `sm` up full-height with the copy overlaid. Buttons: Order online + See the menu.
- **Diner cursors** (CSS in `globals.css`, images in `public/cursors/`, 1x + @2x PNG): chrome dot with a
  neon glow; neon ring on links/buttons; counter bell on order buttons; handset on phone links. **Native
  cursor images**, so zero lag: the old JS-drawn follower (`fx/spatula.tsx`, eased toward the mouse each
  frame) was removed 2026-12-16 because it lagged. Fine-pointer devices only; each falls back to the
  normal cursor. Editable sources: `assets-src/cursors/*.svg` (32×32; render each to PNG at 1x and 2x with
  a transparent background; hotspots: dot/link 16 16, bell/phone 4 4).
- **Phone action bar** `action-bar.tsx`: Call · Order online · Directions pinned to the bottom on
  phones, slides up after the hero; while it's up the nav hides its own Order button
  (`html[data-bar-up]`). Footer is padded so the bar never covers it. Not shown from `md` up.
- **"From the kitchen" gallery** `home/kitchen-gallery.tsx` (server: live prices from Akelt `/api/menu`,
  matched by exact menu name) + `photo-gallery.tsx` (client): 40 real plates (`GALLERY` in site.ts, with
  real pixel sizes) in a **full-bleed, endlessly revolving strip** (~32 px/s; rendered 3× and kept in the
  middle copy so the loop has no seam; the twins are aria-hidden). Pauses on hover / focus / touch /
  off-screen / reduced motion; takes mouse drags (a drag never counts as a tap), swipes, trackpad
  scrolls and ‹ › arrows. Mint guest-check price tags. Tap → full-screen `<dialog>` viewer (arrows,
  swipe, ←/→, Esc, pauses Lenis via `window.__lenis`) with the price and "Order this", which closes the
  viewer and opens the Akelt ordering popup. **Back closes the viewer** (it's a `__viewer` history entry;
  "Order this" drops that entry first, then opens ordering, whose popup has its own Back entry). Replaced the jukebox, then the masonry grid (JP, 2026-10-26).
- **Neon** utilities (`.neon`, `.neon-tube`, flicker), **checkerboard floor** in perspective,
  **chrome strips** with a glint, **guest checks** modeled on the restaurant's real FMP 2-part pads (`components/guest-check.tsx`,
  `.guest-check`: mint sheet, blue "Guest Check", Date/Table/Guests/Server boxes, red number, course
  line, green rules, "Thank You — Please Come Again"; yellow `--kitchen` copy; Kalam handwriting) — used
  by the forms, the visit band and the menu fallback. The hero's "Order online" is a big cherry neon
  pill with a service bell (matches the nav + phone bar), **starburst** badges,
  **polaroids** + Kodachrome filter, CSS **steam**, **milkshake** scroll progress,
  **receipt** footer printing line by line.
- **No sound** anywhere on the site (the bell, toggle and griddle sizzle are all gone).
- **Holiday closures** (JP 2026-12-16): closed Easter Sunday, Thanksgiving & Christmas Day. `SITE.closedHolidays` /
  `SITE.holidayNote` in site.ts drive the visit band, contact hours, /story, the receipt footer and JSON-LD
  `specialOpeningHoursSpecification` (this year + next, dates from `lib/holidays.ts`). The live state comes from
  Akelt (Settings → Holidays & special days, migration 0017): the open-now pill reads "Closed for Christmas Day".
  Keep site.ts in step with Akelt's settings if the holidays change.
- **Live open/closed** `open-now.tsx` from Akelt `/api/site` (honours "Closed today").

## Current state (2026-10-26)

Built and verified locally against the Akelt mock env: tsc + eslint clean; **7/7 Playwright e2e**
(`npm run test:e2e`). Desktop + phone screenshots reviewed.

- **Press + awards** (from the Dropbox "Southside-Diner-12-Frame-Newsprint-Collection.pdf"):
  `AWARDS` (Best Diner, Scene Best of Cleveland 2016; Ohio's Best Diner, PureWow 2017), `TV` (three
  Fox 8 New Day Cleveland segments), `PRESS` (9 clippings, VERBATIM quotes + article links), `LISTS`
  (Stacker). Home story strip shows awards + 3 quotes; `/story` has a newsprint press archive; JSON-LD
  carries `award`.
- **"Family", not names** — the owners are never named on the site (JP's call).
- Guest checks + five-dish hero + phone hero layout (see Effects).

✅ **Inbox live (2026-10-26):** Akelt PR #32 merged, migration 0015 applied, `AKELT_INBOX_KEY` set on Vercel
(JP). Forms now land in Akelt Admin → Inbox and in email.

**Not yet:** custom domain (southsidediner.net is on Webflow), Resend env (`RESEND_API_KEY`, `RESEND_FROM`,
`LEADS_TO`; JP reports these are set), `NEXT_PUBLIC_AKELT_ORIGIN` check on Vercel,
Google Business Profile hours check.

## Next up

1. Vercel project + env (Akelt origin, site URL, Resend keys), then DNS cut-over from Webflow.
2. ~~Griddle photos~~ — the interactive griddle was replaced by the original film (2026-12-16).
3. ✅ The 2018 film is the hero again (trimmed loop, see Effects).
4. ✅ Next.js 16.4.3 → **16.5.2** (2026-12-16, JP approved): clears the moderate advisories; also dropped
   the unused `sharp` dev dependency (it served the deleted griddle image script) and applied
   `npm audit fix`. `npm audit`: 0 vulnerabilities. tsc, eslint, `next build` and 12/12 e2e green.
   `next.config.ts` sets `experimental.agentUpgrade: false`: Next 16.5's CLI "upgrade reminders" halt
   `next dev` and write a block into AGENTS.md telling AI agents to follow them. Check advisories with
   `npm audit` instead.
5. ~~Specials board~~ — dropped entirely (2026-10-26): the board is off the site and the Akelt specials
   editor was removed before it ever shipped.
6. DNS cut-over: move southsidediner.net from Webflow to Vercel; keep the redirects above.

## Hard-won lessons

- **A JS-drawn cursor always lags** (at least a frame, more with easing). Use real `cursor: url()` images.
- **Pointer capture steals clicks.** `setPointerCapture` on the griddle during pointerdown made the
  click land on the griddle, so "Order online" / "Start over" inside the hero never fired on desktop.
  Only capture for touch/pen, and never when the pointerdown target is a link or button.
- `role="alert"` test selectors must be scoped to the form (Next's route announcer is an alert).
- Ticket numbers and image sources must be deterministic at render (hydration mismatch otherwise).
- **Never import a VALUE from a `'use client'` module into a server component** — it arrives as a
  client-reference proxy (a `slice(0, MAX)` with an imported MAX silently returned nothing). Shared constants live in
  `src/lib/site.ts`; only components and types come from client modules.
- **Never paraphrase inside quotation marks.** Press quotes are verbatim from the clippings; two
  invented "quotes" had to be pulled. If it isn't in the article, it isn't in quotes.
- **Every full-screen overlay needs a history entry.** Phone Back otherwise skips it and leaves the site
  (closing the browser when the site was the tab's first page). Viewer: `photo-gallery.tsx`; ordering
  popup: Akelt `widget-script.ts`. Two overlays must not overlap their entries: drop one, then push the next.
- Always use absolute paths in scripted file writes; a `cd` that silently fails sends files to the wrong project.
