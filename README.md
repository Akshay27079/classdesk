# ClassDesk

White-label operating system for coaching classes and tuition centres. Manage students, teachers, attendance, marks, fees, salary slips, and WhatsApp parent alerts from a mobile-first PWA.

This folder is a **standalone product copy**. The original Dnyansidhu institute website remains unchanged in its own folder.

## Why this can be sold

| Capability | Commercial use |
|---|---|
| First-run setup | Each institute creates its own admin. No shared default password. |
| Institute profile | Name, location, contact, and logo on login, slips, and reports. |
| Empty tenant | No demo students or teachers unless `app.html?demo=1`. |
| Cloud optional | Google Sheets webhook is blank until the buyer pastes their own Apps Script URL. |
| Plans | 14-day trial, then Starter / Pro / Campus license key. |
| Offline PWA | Works on cheap Android phones in areas with weak internet. |

## Quick start

```bash
npm test
npx serve .
```

Open `http://localhost:3000`. Complete setup, then log in as Admin.

Self-registration: `registration.html`  
Control panel: `app.html`

## Deploy for a paying institute

1. Copy this folder (or host one URL per tenant).
2. Put their logo in `Logo.jpg` or set it in Settings after login.
3. Deploy `Code.gs` to **their** Google Sheet as a Web App (Anyone can access, execute as you).
4. Paste the Web App URL in Settings → Google Sheets.
5. For Pro: deploy `WhatsApp_Webhook_Updated.gs` and store tokens in Script Properties only.
6. Send them the admin username they chose during setup — never a shared password.

See `GOOGLE_SHEETS_SETUP.md` and `WHATSAPP_SETUP_GUIDE.md`.

## Security notes

- Passwords are stored as SHA-256 hashes with a per-user salt in the browser / sheet. This is **not** a substitute for a real backend. Treat the Apps Script URL as a secret and restrict sheet sharing.
- Do not commit access tokens. WhatsApp tokens stay in `sessionStorage` and Script Properties.
- Client-side license keys are a commercial UX gate, not DRM. Enforce billing in your sales process.

## Demo data

Add `?demo=1` to `app.html` only on sales laptops. Production tenants should stay empty until they import their own students.
