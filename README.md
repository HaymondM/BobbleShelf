# BobbleShelf

A single-page, no-backend web app: a cozy wooden shelf lined with original, cartoon
bobbleheads. Each figure is generated from a person's initials and a palette derived
from their handle, so no two shelves look the same. Clicking a bobblehead gives it a
big spring wobble with a "boing", then opens that person's X profile in a new tab.

Runs as plain HTML/CSS/JS with no build step, so it deploys directly to GitHub Pages.

## Screenshot

![BobbleShelf screenshot](docs/screenshot.png)

_(Placeholder — drop a screenshot at `docs/screenshot.png` to replace it.)_

## What's inside

| File          | Purpose                                                        |
| ------------- | -------------------------------------------------------------- |
| `index.html`  | Page shell: masthead, shelf switcher, viewport, disclaimer     |
| `styles.css`  | Warm room lighting, wood-grain shelf planks, bobble animations |
| `app.js`      | Loads `shelves.json`, builds SVG figures, sound + navigation    |
| `shelves.json`| The data: shelves and the people standing on them              |

## Running locally

Open the folder with any static server, e.g.:

```
npx serve .
# or
python -m http.server
```

Opening `index.html` directly from disk also works in most browsers, but fetching
`shelves.json` is blocked on `file://` in some of them, so a local server is the
reliable option.

## Deploying to GitHub Pages

1. Push this repository to GitHub.
2. In the repo, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select `main`
   and the `/ (root)` folder.
4. Save, and the site appears at `https://<user>.github.io/BobbleShelf/`.

## Adding a shelf or a person

Edit `shelves.json` — that is the only change needed. Each shelf is an object with a
`name` and a list of `people`; each person needs a display `name` and an X `handle`
(without the leading `@`).

To add a whole new shelf:

```json
{
  "name": "Web Wizards",
  "people": [
    { "name": "Ada Lovelace", "handle": "ada-example" }
  ]
}
```

To add a person to an existing shelf, append an entry to that shelf's `people` array:

```json
{ "name": "Grace Hopper", "handle": "grace-example" }
```

Reload the page and the new figure appears with its own generated bobblehead, palette,
and nameplate.

## Notes

- All characters are original stylized cartoons in a fixed toy-line palette: heads and
  headgear come from abstract colors (mint, coral, lavender, sky blue, ...), never from
  human skin tones or hair colors, so a figure never implies anything about a real
  person's appearance.
- The app respects `prefers-reduced-motion`: idle bobbing and wobbles are disabled
  for visitors who ask for reduced motion.
- Every figure is a real button with an `aria-label`; it can be focused with Tab and
  activated with Enter, and the shelf tabs support Left/Right arrow keys.

## Attribution

Built with Kiro.

_Fan-made tribute. Not affiliated with or endorsed by X or the people shown._
