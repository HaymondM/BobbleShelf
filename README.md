# BobbleShelf

A single-page, no-backend web app: a cozy wooden shelf lined with original cartoon
bobbleheads. Each figure is generated from a person's initials and a palette derived
from their X handle — no two look the same. Click one and it springs into a wobble
with a "boing" sound, then opens that person's X profile in a new tab.

No build step, no dependencies. Deploys directly to GitHub Pages.

🌐 **Live site:** https://haymondm.github.io/BobbleShelf/

---

![BobbleShelf screenshot](docs/screenshot.png)

---

## Features

- **5 shelves** — Tech Voices, AI Builders, Open Source Maintainers, Infosec & Security Research, Dev Tools
- **Original SVG bobbleheads** — big round head, spring neck, small body, brass nameplate. Abstract toy-line colors only; no skin tones or real likenesses
- **Three animation tiers** — gentle idle bob, faster hover wind-up, big spring wobble + WebAudio "boing" on click
- **Shelf switcher** — tab buttons and arrow navigation with a smooth slide transition
- **Keyboard accessible** — Tab to focus, Enter to activate, Left/Right arrows to switch shelves, full `aria-label` coverage
- **Responsive** — figures wrap to multiple rows on mobile
- **Easter egg** — try the Konami code 👑
- **Easy to edit** — all shelf and people data lives in one `shelves.json` file

## What's inside

| File            | Purpose                                                         |
| --------------- | --------------------------------------------------------------- |
| `index.html`    | Page shell: masthead, shelf switcher, viewport, disclaimer      |
| `styles.css`    | Warm room lighting, wood-grain planks, bobble animations        |
| `app.js`        | Loads `shelves.json`, builds SVG figures, sound + navigation    |
| `shelves.json`  | All shelf and people data — the only file you need to edit      |
| `docs/screenshot.png` | README screenshot                                         |

## Running locally

```bash
npx serve .
# or
python -m http.server
```

Opening `index.html` directly from disk works in most browsers, but `fetch()` on
`file://` is blocked in some. A local server is the reliable option.

## Adding a shelf

Open `shelves.json` and append a new object to the array:

```json
{
  "name": "Web Wizards",
  "people": [
    { "name": "Ada Lovelace", "handle": "ada-example" },
    { "name": "Grace Hopper", "handle": "grace-example" }
  ]
}
```

Reload the page — the new tab and figures appear immediately.

## Adding a person to an existing shelf

Find that shelf's `people` array and append an entry:

```json
{ "name": "Grace Hopper", "handle": "grace-example" }
```

The bobblehead, palette, and nameplate are all generated automatically from the handle.

## Deploying to GitHub Pages

1. Push the repo to GitHub.
2. Go to **Settings → Pages**.
3. Under **Build and deployment** choose **Deploy from a branch**, select `master` and `/ (root)`.
4. Save. The site goes live at `https://<your-username>.github.io/BobbleShelf/`.

Future pushes redeploy automatically within about a minute.

## Notes

- Figures use abstract toy-line colors (mint, coral, lavender, sky blue, etc.) — never human skin tones or hair colors — so no figure implies anything about a real person's appearance.
- `prefers-reduced-motion` is respected: all animations are disabled for users who request it.
- The WebAudio boing is synthesized in-browser; no audio files are needed.

## Attribution

Built with GitHub Copilot Fusion #CopilotFusionSweepstakes

---

*Fan-made tribute. Not affiliated with or endorsed by X or the people shown.*
