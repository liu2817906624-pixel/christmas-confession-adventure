# The Gift of the Magi — Y2K Pixel Theatre (MCCA104 A2 Remediation)

A zero-backend, single-path interactive webpage remediating O. Henry's *"The Gift of the Magi"* (1905/2005) inside a retro Y2K / GeoCities personal-homepage shell. Built for **MCCA104 *Engaging Media* Assessment 2 (Remediation Project)**.

## Highlights

- **Double-layer framework**: A nostalgic Y2K personal-homepage shell (`YOU ARE VISITOR NO. 00001`, `✧ HANDMADE WITH LOVE ✧`, `800 × 600 · FOREVER IN MY HEART`, device-local wish board, and Web Audio synthesis) framing a five-act **1905 New York Christmas Eve** pixel theatre.
- **Default cast & client-side link builder**: Opens with **Della** and **Jim**, while allowing anyone to craft a custom gift link via **♡ Craft Your Own Magi Gift Link**:
  - **Compact Base64URL (default)**: `?c=<Base64URL-UTF8-JSON>`
  - **Plain query parameters**: `?to=Name&from=Sender&msg=Letter&contact=https://...`
- **Five-act single-path structure**: `home` (*The $1.87 Christmas Eve*) → `memories` (*Treasures of Dillingham Flat*) → `maze` (*Snowfall Over Broadway* with *Gift Case*, *Broadway Rush*, *Music Box*, and *Magi's Dilemma*) → `ending` (*The Wisest Gifts*).
- **Public-domain audio & original SVGs**: Synthesizes James Pierpont's public-domain *Jingle Bells* (1857) in real time via the Web Audio API; custom vector SVGs depict Della, Jim, the Broadway Watchmaker, 1905 keepsakes, and the 5×5 BINGO card. Glitter stickers are credited to [Glitter Graphics](https://www.glitter-graphics.com/seasonal/christmas).

## Query Parameters

| Parameter | Description | Default |
| --- | --- | --- |
| `c` | Base64URL-encoded UTF-8 JSON payload (lower precedence than explicit params) | None |
| `to` | Recipient name (max 24 chars) | `Della` |
| `from` | Sender signature (max 24 chars) | `Jim` |
| `msg` | Custom wax-sealed letter body (max 1,800 chars, blank line for paragraphs) | Default Magi letter |
| `contact` | Optional reply link (`http://` or `https://` only) | Hidden |

## Local Preview

```bash
python3 -m http.server 8765
```

Open `http://127.0.0.1:8765/` in a modern browser.

## GitHub Pages Deployment

Push to the `main` branch of a public repository (root contains `.nojekyll`), then enable **Settings → Pages → Deploy from a branch → `main` / `(root)`**.
