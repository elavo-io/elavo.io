# Elavo site

A staging marketing site for [Elavo](https://elavo.io), a desktop for PCs. Plain HTML and CSS, with a small script for the section pills, the highlights, the galleries, and copy buttons. There is no build step.

Preview from the repository root so root paths (`/assets/site.css`) resolve:

```bash
python3 -m http.server 4180
```

Then open <http://127.0.0.1:4180/>.

Colors follow the system light or dark setting.

## Pages

| Path | What it is |
| --- | --- |
| `index.html` | Home. Laid out like Apple's macOS and iPadOS pages: hero, highlights, a dark Design stage, feature galleries, a grid of smaller things, and two closing panels. |
| `for-the-nerds/` | The image, Folio, the compositor, hardware, and source. Linked from the header, the footer, and the end of the home page. |
| `404.html` | Missing pages. |

There is no download page and no install button. That stays off this staging site.

## Home page copy

The home page is written for someone who expects Linux to be work. Each section leads with what they do, in their words: drag an app in, update without worry, find things where they'd look. Component names and internals stay on `for-the-nerds/`.

Every claim on the home page is backed by `for-the-nerds/`. Check there before changing one.

## Files

| Path | What it is |
| --- | --- |
| `logo.svg` | The sun and the wordmark, including the fade. It is drawn for a dark background, and no page uses it right now. |
| `assets/sun.svg` | Favicon and header mark. It follows the system light or dark setting. |
| `assets/site.css` | All styles. |
| `assets/site.js` | Section pills, highlights (dots, play and pause), gallery arrows, and copy buttons. Everything still scrolls without it. |
| `assets/shots/` | Every picture on the home page, named for the section it sits in. |
| `screenshot-raw/` | The captures those pictures are cut from. |
| `tools/crop-shots.sh` | Cuts `assets/shots/` from `screenshot-raw/`. Needs ImageMagick. |

The header and footer are repeated in every page. Change them together.

## Screenshots

Captures go in `screenshot-raw/` as they come off the desktop. `tools/crop-shots.sh` cuts each picture on the page from one of them, at the shape of the slot it fills, and saves it in `assets/shots/`. One capture can fill several slots.

| Slot | Shape | What goes in it |
| --- | --- | --- |
| Hero, Design stage | 2400 × 1350 | A whole desktop. |
| Highlight | 1280 × 1176 | The window sits 64px in from the top left and runs off the right. |
| Gallery card | 744 × 900 | A detail at real size, or a little under. |
| Wide gallery card | 1392 × 900 | A whole window, centered on its wallpaper. |

The captures are 2x, so a region saved at its own size shows the desktop at its real size on the page. A smaller region is fine as long as it keeps the slot's proportions.

To add or change a picture, edit its line in the script and run it:

```bash
tools/crop-shots.sh
```

To fill an empty slot, drop the `placeholder` class and put the image where the label was:

```html
<div class="media">
  <img class="shot" src="/assets/shots/apps-firefox.jpg" alt="Firefox, open to a page." width="744" height="900" loading="lazy">
</div>
```

A picture that matches its slot needs nothing else. `--x`, `--y`, and `--zoom` in a `style` attribute still move in on a point of a picture that doesn't.

Five slots are still blank cards labeled “Screenshot: …”:

| Capture | Fills |
| --- | --- |
| The sign-in screen | Design |
| Touch window buttons, or the on-screen keyboard | Design |
| An app being dragged to the dock | Apps |
| An app being dragged to the Trash | Apps |
| Firefox | Apps |

Three that are filled would be better with a new capture:

| Capture | Why |
| --- | --- |
| Lens with a result, as a whole desktop | The one there now is a small region with no result in it, so it is soft in Highlights. |
| The dock with a stack open | The Dock card shows the dock at rest. |
| The menu bar with an app's menu open | The Menu bar card shows the menus closed. |
