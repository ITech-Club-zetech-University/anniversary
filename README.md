# iTech turns five · v5.0 release night

The countdown and celebration page for the **Zetech University iTech Club 5th anniversary** and the launch of [itechcommunity.com](https://itechcommunity.com).

The whole page is themed as **"iTech OS v5.0"**: a dev environment shipping a release. It has a live countdown, a `git log` changelog, a photo gallery built from our Google Photos albums, a terminal and a small arcade of games to play while you wait for the 3:00 PM launch.

> **Live site:** https://itech-club-zetech-university.github.io/anniversary/
> (once GitHub Pages is switched on; see [Deploying to GitHub Pages](#deploying-to-github-pages))

---

## Contents

- [What's on the page](#whats-on-the-page)
- [Easter eggs and hidden commands](#easter-eggs-and-hidden-commands)
- [Project structure](#project-structure)
- [Deploying to GitHub Pages](#deploying-to-github-pages)
- [What works on GitHub Pages (and what doesn't)](#what-works-on-github-pages-and-what-doesnt)
- [Before you share the link: checklist](#before-you-share-the-link-checklist)
- [Editing the content](#editing-the-content)
- [Updating the photos](#updating-the-photos)
- [Presenter controls for launch day](#presenter-controls-for-launch-day)
- [Running it locally](#running-it-locally)
- [Accessibility and performance](#accessibility-and-performance)
- [Troubleshooting](#troubleshooting)

---

## What's on the page

| Section | What it does |
| --- | --- |
| **Hero** | Big coral "5" with a shimmering binary "5" behind it. Live countdown to **Fri 27 Nov 2026, 3:00 PM EAT**, an `uptime` readout since 2021, and the visitor's local time if they're outside Kenya. Buttons to share on WhatsApp and add the event to Google Calendar. |
| **`stat --club`** | Counters that count up as you scroll: years, communities, photos in the archive (counted automatically) and websites launched. |
| **Changelog** (`story.git`) | The club's history as a `git log --graph`, with commit hashes, version tags, an alumni branch merge and joke diffstats. Click a commit to open it. Real milestones show a strip of photos from the matching album. The dimmer commits are jokes. |
| **Communities** | The six tracks: Web, AI, Cybersecurity, Mobile, Data Science and Cloud. Hover a card to "type" its command, and click to copy it. |
| **Moments** (gallery) | A scrolling filmstrip, album cards and a photo grid with **all 202 photos** from our three Google Photos albums. Filter by album, shuffle and load more. Clicking a photo opens a **full-size viewer on the page** with arrow keys, swipe, a counter, a download link and an "open album" link. |
| **Arcade** (`arcade.exe`) | Four small original games, with a live "T-minus" banner. Best scores are saved on each visitor's device. |
| **Launch** (`deploy.sh`) | A fake terminal that "deploys" itechcommunity.com. The **Visit** button stays locked until the countdown hits zero, then everything flips to *live* with a burst of confetti. |

### The arcade

| Game | How to play | Score |
| --- | --- | --- |
| 🐛 **Bug Squash** | Bugs pop up on lines of code. Squash them fast, but squashing a ✨ feature costs points. 30 seconds, with a combo multiplier. | points |
| ⌨️ **Type Sprint** | Type three real one-liners (`git commit -m "ship it"`…). Mistakes turn red. Pasting is blocked. | words per minute |
| 🔢 **Bit Flip** | Flip 8 bits until the binary equals the target. The clock gets shorter each level, and every third level is in hex. Keys `1`–`8` flip bits. | levels |
| 🧱 **Stack Overflow** | Drop tech-stack layers (HTML → CSS → … → Kubernetes) on top of each other. Overhang gets sliced off. | layers |

All four work with a **mouse, touch screen or keyboard**, and each has a *share score on WhatsApp* button.

---

## Easter eggs and hidden commands

- **Press `/`** (or `Ctrl+K`, or the floating `>_` button) to open the **terminal**. Try:
  `help` · `whoami` · `neofetch` · `ls communities` · `cat story` · `open photos aws` · `play bugs` · `countdown` · `sudo party` · `matrix` · `coffee` · `vim` · `sudo rm -rf /`
  It has Tab completion and ↑ ↓ command history.
- **Konami code** (↑ ↑ ↓ ↓ ← → ← → B A) turns on **Matrix mode**. Press `Esc` to leave it.
- **Click the big 5** for confetti. Click it five times to unlock an achievement.
- **Open the browser's DevTools console** for a message to curious devs.
- First visit in a browser session shows a short **boot screen**. Press any key or click to skip it.

---

## Project structure

```
.
├── index.html            # the whole page: markup, styles and main script
├── games.js              # the 4 arcade games (loaded only when someone opens a game)
├── photos.js             # generated list of Google Photos image links + sizes
├── favicon.svg           # same icon as itechcommunity.com
├── og-image.jpg          # 1200×630 link-preview image (WhatsApp, X, LinkedIn…)
├── tools/
│   └── fetch-albums.sh   # regenerates photos.js from the shared album links
└── .nojekyll             # tells GitHub Pages to serve files as-is (no Jekyll build)
```

There is **no build step, no framework and no npm install**. It's plain HTML, CSS and JavaScript, which is exactly what GitHub Pages serves best.

The only outside things the page loads are:

- **Google Fonts**: Unbounded, Inter and JetBrains Mono.
- **Google Photos images** from `lh3.googleusercontent.com`.

---

## Deploying to GitHub Pages

1. Push the files to the `main` branch of `ITech-Club-zetech-University/anniversary`.
2. On GitHub, open the repo's **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Pick **Branch: `main`** and folder **`/ (root)`**, then **Save**.
5. Wait about a minute. The site appears at
   **https://itech-club-zetech-university.github.io/anniversary/**
6. Every push to `main` redeploys automatically. Progress shows under the repo's **Actions** tab ("pages build and deployment").

> **Custom domain (optional):** to serve the page from something like `five.itechcommunity.com`, add the domain in **Settings → Pages → Custom domain**. Then add a `CNAME` DNS record pointing to `itech-club-zetech-university.github.io`, and tick **Enforce HTTPS**. Update `SITE_URL` and the `og:` tags to match (see the checklist below).

---

## What works on GitHub Pages (and what doesn't)

GitHub Pages is **static hosting**: it serves files and runs no server code. Everything on this page was built for that, so it all runs in the visitor's browser.

### ✅ Works fully on GitHub Pages

| Feature | Why it works |
| --- | --- |
| Countdown, uptime, auto "go live" at 3:00 PM | Uses the visitor's own clock against a fixed time (`+03:00`), so it's correct in any timezone. |
| Photo gallery, filmstrip and full-size viewer | Image links are saved in `photos.js` and the images load straight from Google's image servers. No Google API or login needed. |
| Arcade games and high scores | Pure JavaScript. Scores are saved in the browser's `localStorage`. |
| Terminal, Konami code, confetti, Matrix mode | Pure JavaScript. |
| Share on WhatsApp / Add to Google Calendar | Ordinary links to `wa.me` and `calendar.google.com`. |
| Copy-to-clipboard on community cards | Needs HTTPS, which GitHub Pages provides. |
| Link previews in WhatsApp, Telegram, X and LinkedIn | Uses the `og:` meta tags plus `og-image.jpg`, once the URLs are set to the real address (see checklist). |
| Favicon / home-screen icon | `favicon.svg` is served next to the page. |
| Phone, tablet and desktop | Responsive down to 360px wide. |

### ⚠️ Limits to know about

| Limit | What it means | Workaround |
| --- | --- | --- |
| **High scores are per device** | There's no shared leaderboard, because Pages can't store data. Each visitor sees their own best. | Players can screenshot or use the WhatsApp *share score* button. A shared leaderboard would need a backend (e.g. Firebase or Supabase). |
| **Photos are a snapshot** | Photos added to an album later won't appear until `photos.js` is regenerated. | Re-run `tools/fetch-albums.sh` and push. |
| **Photos depend on the albums staying shared** | If an album's share link is turned off or deleted, its images stop loading. | Keep the albums shared. Missing photos are hidden automatically, and the album cards still link to Google Photos. |
| **Videos show as still images** | Some album items are videos. The page shows their thumbnail. | The viewer's *open album* link plays them in Google Photos. |
| **Countdown trusts the visitor's clock** | A phone with the wrong time will show the wrong countdown. | Nothing needed for most people. Presenters can force the launch (see below). |
| **The launch lock is cosmetic** | The *Visit* button unlocking at 3 PM is a show for the audience, not security. The link is in the page source. | Fine for a celebration. Don't use it to hide anything secret. |

---

## Before you share the link: checklist

Link previews (especially **WhatsApp**) need **absolute** URLs. The page still contains a placeholder:

1. In `index.html`, replace every `https://YOUR-USERNAME.github.io/itech-5/` with
   **`https://itech-club-zetech-university.github.io/anniversary/`**
   It appears in these `<head>` tags: `og:url`, `og:image` and `og:image:secure_url`. It also appears in `SITE_URL` in the script (`/* ===== EDIT THESE ===== */`).
2. Push, wait for the deploy, then check the preview with a debugger such as
   [opengraph.xyz](https://www.opengraph.xyz/) or LinkedIn's [Post Inspector](https://www.linkedin.com/post-inspector/).
3. Note that WhatsApp caches previews. If a preview looks wrong, share it with a cache-buster such as `…/anniversary/?v=2`.

---

## Editing the content

Everything editable is near the top of the main `<script>` in `index.html`, under `/* ===== EDIT THESE ===== */`:

| Setting | What it is |
| --- | --- |
| `EVENT` / `EVENT_END` | Start and end of the event, in Kenya time (`+03:00`). |
| `FOUNDED` | Used for the `uptime` readout. |
| `SITE_URL` | The public address of this page (used in share text and the calendar invite). |
| `VENUE` | Location shown in the calendar invite. |
| `COMS` | The six communities: icon, name, colour, description and the "command" shown on the card. |
| `ALBUMS` | Album title, date line, colours, Google Photos share link and cover image. The `id` must match a key in `photos.js`. |
| `GAMES` | Arcade card titles, descriptions, colours and score units. |

**Changelog commits** are written straight into the HTML (`<ol class="log" id="log">`), so they show even if JavaScript fails. To add a commit, copy one `<li>…</li>` block:

- Add `class="tagd"` for a version-tagged milestone, or `class="fun"` for a joke commit.
- Add `data-album="anniv|hack|aws"` to attach that album's photo strip.
- Use a 7-character **hex** hash (`0–9`, `a–f`). The tech crowd *will* check. 😉

---

## Updating the photos

`photos.js` is generated by reading the three public Google Photos share pages:

```bash
bash tools/fetch-albums.sh
git add photos.js && git commit -m "chore: refresh album photos" && git push
```

- Needs `bash`, `curl`, `grep`, `sed` and `awk`. Git Bash on Windows includes all of them.
- **To add a new album:**
  1. Add its share link to the list at the top of `tools/fetch-albums.sh`.
  2. Add its id to the `for id in …` line in the same script.
  3. Add a matching entry to `ALBUMS` in `index.html`.
- The script prints the total number of photos found. If it prints `0`, the album probably isn't shared publicly any more.

---

## Presenter controls for launch day

Use these to trigger the launch on stage exactly when you want:

| Control | Effect |
| --- | --- |
| **`Shift + L`** | Launch now: confetti, the deploy console types out, and the *Visit* button unlocks. |
| Open the page with **`#launch-now`** at the end of the URL | Same as above, as soon as the page loads (good for the projector laptop). |
| Terminal → **`sudo launch`** | Same, from the terminal. |

Each of these only changes the screen it's run on. Everyone else's page goes live on its own when the countdown reaches zero.

---

## Running it locally

Opening `index.html` directly in a browser works. For a setup closer to GitHub Pages, serve the folder:

```bash
python -m http.server 8000
# then open http://localhost:8000
```

---

## Accessibility and performance

- Keyboard friendly: every control can be reached with Tab. The photo viewer, terminal and games run in native dialogs that keep focus inside, and `Esc` closes them.
- Respects **reduced motion**: confetti, glitch effects, the filmstrip and the boot screen are turned off or toned down.
- Photos use small 600px thumbnails and load only as you scroll. The full-size image loads only in the viewer.
- `games.js` loads only the first time someone opens a game, so the first page load stays light.

---

## Troubleshooting

| Problem | Fix |
| --- | --- |
| Site shows **404** after enabling Pages | Wait 1–2 minutes and check the **Actions** tab. Make sure Pages is set to `main` and `/ (root)`. |
| **No photos** in the gallery | Check that `photos.js` was pushed. Re-run `tools/fetch-albums.sh` in case links changed, and confirm the albums are still shared. |
| WhatsApp preview shows the **wrong or no image** | The `og:` URLs must be absolute and correct (see checklist). Then share with `?v=2` to get around WhatsApp's cache. |
| Copy button says **clipboard blocked** | The page must be served over HTTPS (GitHub Pages is), not opened from some in-app browsers. |
| Countdown looks wrong for someone | Their device clock or timezone is off. |

---

<sub>Built with plain HTML, CSS and JavaScript for the iTech Club, Zetech University · Est. 2021 · `exit 0` · here's to the next five. 🎉</sub>
