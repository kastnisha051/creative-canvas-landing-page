# Creative Canvas

Source exported from the Creative Canvas gallery Site. Built with Next.js 15, React 19, and Tailwind CSS.

## Run locally

Install Node.js 20 or newer, then run in this folder:

```sh
npm ci
npm run dev -- --hostname 0.0.0.0 --port 3000
```

Open http://localhost:3000.

## Build

```sh
npm run build
```

This project exports static files into `out/`. Serve that folder with a static web server, for example:

```sh
python3 -m http.server 3000 --directory out
```

## Checkout limitation

The exported source has no `/api/order` endpoint. Real order submission, Google Sheets storage, and email delivery are not operational in this static export. The helpers in `lib/` are not connected to a server route. Do not treat this as a working order-processing backend.

For a local demonstration only, set `NEXT_PUBLIC_PREVIEW_MODE=true` when running the dev server. Demo orders stay in browser session storage and are not sent to the business.

## Save to GitHub

Create an empty private GitHub repository, then from this source directory run:

```sh
git init
git add .
git commit -m "Import Creative Canvas source"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/creative-canvas.git
git push -u origin main
```

Never commit real credentials or `.env.local`. The `.openai/hosting.json` file records the original Sites hosting identity; it does not contain a password.
