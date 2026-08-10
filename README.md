# Digital Card — João Guilherme Queiroz de Faria

A single-page digital business card, built to be hosted for free on GitHub Pages and linked from a QR code on a printed card.

## What's in here

```
index.html    → page structure/content
style.css     → visual design
script.js     → the one animation (the trace line drawing in)
contact.vcf   → tap "Save contact" downloads this straight to a phone's contacts app
README.md     → this file
```

No build step, no dependencies. It's plain HTML/CSS/JS, so it works as-is on GitHub Pages.

## 1. Put it on GitHub

1. Create a new **public** repository (Pages needs public on the free tier), e.g. `joao-card`.
2. Upload these files to the repo root (drag-and-drop on GitHub, or via git):
   ```bash
   git init
   git remote add origin https://github.com/<your-username>/joao-card.git
   git add .
   git commit -m "Digital card"
   git branch -M main
   git push -u origin main
   ```

## 2. Turn on GitHub Pages

1. In the repo, go to **Settings → Pages**.
2. Under "Build and deployment", set **Source** to `Deploy from a branch`.
3. Branch: `main`, folder: `/ (root)`. Save.
4. Wait ~1 minute. Your card will be live at:
   ```
   https://<your-username>.github.io/joao-card/
   ```

## 3. Generate the QR code

Point any QR generator at your live URL from step 2. A few free options:
- https://www.qr-code-generator.com
- https://qr.io
- Or from the command line: `pip install qrcode[pil]` then
  ```bash
  python3 -c "import qrcode; qrcode.make('https://<your-username>.github.io/joao-card/').save('card-qr.png')"
  ```

Export at high resolution (at least 600×600 px) so it scans cleanly when printed small on a card.

## 4. Print

Drop the QR PNG onto your physical card design at whatever size fits — 2×2 cm is usually enough for a phone to read at close range. Test-scan the printed version before ordering a full batch (ink spread and lamination glare can sometimes affect scannability).

## Editing content later

- **Text/links/contact info** → edit the relevant section in `index.html`.
- **Colors/fonts/spacing** → edit `style.css` (all colors are CSS variables at the top of the file, under `:root`).
- **vCard details** → edit `contact.vcf` directly (it's plain text, standard vCard 3.0 format).

Any push to `main` updates the live page automatically within a minute or two — no redeploy step, no new QR code needed, since the URL never changes.
