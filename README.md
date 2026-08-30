# ClassDesk

White-label operating system for coaching classes and tuition centres. Manage students, teachers, attendance, marks, fees, salary slips, and WhatsApp parent alerts from a mobile-first PWA.

This folder is a **standalone product copy**. The original Dnyansidhu institute website remains unchanged in its own folder.

## Why this can be sold

| Capability | Commercial use |
|---|---|
| First-run setup | Each institute creates its own admin. No shared default password. |
| Institute profile | Name, location, contact, and logo on login, slips, and reports. |
| Empty tenant | No demo students or teachers unless `app.html?demo=1`. |
| Cloud sync | Clever Cloud PostgreSQL only. HTML + a free Netlify/Vercel function; DB password is never in the browser. |
| Plans | 14-day trial, then Starter / Pro / Campus license key. |
| Offline PWA | Works on cheap Android phones in areas with weak internet. |

## Quick start

```bash
npm install
npm test
npm start
```

Open `http://localhost:3000/app.html`. Complete setup, then log in as Admin.

The same URL works on **any OS** (Android, iPhone, Windows, macOS, Linux) in the browser. On a phone, use **Add to Home Screen** to install ClassDesk as an app. Play Store packaging is documented in `PLAY_STORE.md`.

Self-registration: `registration.html`  
Control panel: `app.html`

Copy `.env.example` to `.env` for **local** preview only.

**Production:** host the database on Clever Cloud. Deploy the website to Netlify or Vercel (see `GOOGLE_SHEETS_SETUP.md`). Do not run a 24/7 Node backend.

## Deploy for a paying institute

1. Copy this folder (or host one URL per tenant).
2. Put their logo in `Logo.jpg` or set it in Settings after login.
3. Keep PostgreSQL on Clever Cloud. Put `DATABASE_URL` in **Netlify/Vercel env vars**.
4. Deploy the static site to Netlify or Vercel. Confirm Settings → API URL is `/api`.
5. For Pro: deploy `WhatsApp_Webhook_Updated.gs` and store tokens in Script Properties only.
6. Send them the admin username they chose during setup — never a shared password.

See `GOOGLE_SHEETS_SETUP.md` (PostgreSQL) and `WHATSAPP_SETUP_GUIDE.md`.

## Security notes

- Passwords are stored as SHA-256 hashes with a per-user salt in the browser / database. This is **not** a substitute for a hardened auth service. Keep `.env` private and never commit it.
- Do not commit access tokens. WhatsApp tokens stay in `sessionStorage` and Script Properties. Database passwords stay in Netlify/Vercel environment variables (and local `.env` only).
- Client-side license keys are a commercial UX gate, not DRM. Enforce billing in your sales process.

## Demo data

Add `?demo=1` to `app.html` only on sales laptops. Production tenants should stay empty until they import their own students.
