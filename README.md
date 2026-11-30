# Creative Canvas

Next.js website with a server-backed Cash on Delivery checkout, Google Sheets order storage, and separate business/customer email notifications.

## Local development

Use Node.js 20 or newer. Copy `.env.example` to `.env.local`, fill in the server settings, then run:

```sh
npm ci
npm run dev
```

Production: `npm run build` then `npm start`. This app requires a Node.js server; a static export or cPanel HTML upload cannot run the order API.

## Vercel setup

1. Import `kastnisha051/creative-canvas-landing-page` using the **Next.js** framework preset, root directory `./`, and production branch `main`.
2. Use `npm run build`; leave Output Directory at the framework default. Remove any old `out` directory override.
3. In Project → Settings → Environment Variables, add the settings below for Production (and Preview if needed). Redeploy after changes.

| Variable | Value |
| --- | --- |
| `GOOGLE_SHEET_ID` | Spreadsheet ID between `/d/` and `/edit` in the Google Sheet URL |
| `GOOGLE_SHEET_TAB_NAME` | A new dedicated tab, such as `Website Orders` (default) |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | Service account email from Google Cloud |
| `GOOGLE_PRIVATE_KEY` | Replacement private key; actual line breaks or literal `\n` are supported |
| `SMTP_HOST` | Your email provider's SMTP server |
| `SMTP_PORT` | Usually 587 (STARTTLS) or 465 (TLS), as specified by your provider |
| `SMTP_USER` | SMTP login |
| `SMTP_PASS` | SMTP password or provider app password |
| `EMAIL_FROM` | Sender address authorized by your email provider |
| `BUSINESS_EMAIL` | New business inbox that receives order notifications |
| `BRAND_NAME` | `Creative Canvas` |
| `NEXT_PUBLIC_SITE_URL` | Your public HTTPS website URL |

Keep all credentials server-only. Never prefix credentials with `NEXT_PUBLIC_`, commit them, or paste them in chat. Replace any key previously shared in chat and revoke the old key in Google Cloud. This repository contains no private key.

Enable Google Sheets API for the service account's project. Share the target spreadsheet with the service account as **Editor**. The app creates a dedicated tab; existing tabs are preserved. If the chosen tab already has different headers, it refuses to overwrite them: use a new tab name.

The order table includes a dark header, alternating warm rows, frozen header and order ID column, filters, wrapped addresses, NPR currency formatting, and separate business/customer email delivery columns. Dates use Nepal time. Customer input is written as RAW text to preserve phone numbers and prevent spreadsheet formula execution.

## Order behavior

The server validates customer details and quantity, checks the product, and calculates prices from its own catalog. It saves the order before sending either email. Emails include the order reference, product, quantity, and total; the business notification also contains customer delivery/contact details.

The browser retains a request ID for retrying failed submissions. The server checks stored IDs to avoid repeating a completed order, and coalesces identical concurrent requests within one instance. Google Sheets does not offer a transaction/unique constraint: simultaneous requests across separate server instances can still race. Use a transactional database/outbox if strict exactly-once orders and automatic reliable email retries are required at higher volume.

If email sending fails, the saved order remains successful, the confirmation page reports that confirmation may be delayed, and sheet columns show `Needs retry`. An identical retry of `/api/order` with the original customer details and request ID retries only unsent emails. There is no scheduled retry worker in this version. SMTP acceptance does not guarantee inbox delivery; configure your provider's SPF/DKIM/DMARC and check spam folders.

The API includes request-size limits, input validation, same-origin checks, and a per-instance request throttle. Configure Vercel Firewall rate limiting/bot protection before public advertising; the in-memory throttle is not shared across instances.

The `.openai/hosting.json` records the original static Sites deployment. The functional backend targets Vercel; the original ChatGPT Sites URL does not gain this Node backend automatically.

## Verify

```sh
node --test tests/order-api.test.cjs
npm run build
```

Tests mock Google Sheets and SMTP and do not send messages or write live customer data. After Vercel settings are configured, place one real test order using an email address you control. Verify exactly one sheet row, correct total, business notification, customer confirmation, and both delivery status columns. Live delivery has not been verified from this repository alone.
