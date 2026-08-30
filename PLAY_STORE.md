# Publish ClassDesk on Google Play (and every OS)

ClassDesk is one web app. It is **OS-independent**: the same files run in Chrome, Safari, Edge, Firefox, and as an installed PWA on Android, iOS, Windows, and macOS. Play Store wrappers still need a **public HTTPS** site. Host PostgreSQL on Clever Cloud; host the HTML on Netlify/Vercel (free function). Do not run a 24/7 Node backend.

## 1. Host the site on HTTPS (not a custom backend)

1. Keep `DATABASE_URL` in Netlify or Vercel environment variables (never in the APK or in `app.html`).
2. Deploy this repo to Netlify or Vercel. See `GOOGLE_SHEETS_SETUP.md`.
3. Confirm:
   - `https://YOUR-DOMAIN/app.html` loads
   - Settings → Test Connection succeeds
   - `https://YOUR-DOMAIN/manifest.json` is reachable

Until this URL is live, you cannot ship a Play listing that works for real institutes.

## 2. Use it as a mobile app without a store (all OS)

On a phone or tablet, open the HTTPS URL:

| Device | Install |
|---|---|
| Android Chrome | Menu → **Add to Home screen** / **Install app** |
| iPhone / iPad Safari | Share → **Add to Home Screen** |
| Windows / macOS | Browser install icon in the address bar (Chrome/Edge) |

That installed icon is a standalone PWA. No Play Console fee. Updates go live when you deploy the website.

## 3. Google Play Store (recommended: Trusted Web Activity)

This ships the PWA inside a Chrome custom tab so Play treats it as an Android app.

### One-time Play Console setup

1. Create a [Google Play Console](https://play.google.com/console) account (one-time developer fee).
2. Create an app: name **ClassDesk**, default language, **App** (not game), **Free** or **Paid**.
3. Complete **Store listing**: short/full description, icon 512×512 PNG (export from `Logo.jpg`), feature graphic 1024×500, phone screenshots (at least 2), tablet screenshots if you support tablets.
4. **Privacy policy** URL (required if you store student names/phones).
5. **App content**: target age, data safety form (students, attendance — declare collection).
6. Choose a package name and keep it forever, e.g. `app.classdesk.institute` (must match `capacitor.config.json` and Digital Asset Links).

### Build the Android App Bundle with PWA Builder (easiest)

1. Go to [https://www.pwabuilder.com](https://www.pwabuilder.com).
2. Enter `https://YOUR-DOMAIN/app.html` (or the site root).
3. Open **Package for stores** → **Google Play**.
4. Set package ID `app.classdesk.institute`, app name ClassDesk, version `1.0.0` / version code `1`.
5. Download the `.aab` (Android App Bundle).
6. In Play Console → **Production** (or Internal testing first) → **Create release** → upload the `.aab`.
7. Roll out to **Internal testing**, install from the opt-in link, then promote to production.

### Digital Asset Links (required for TWA)

Play will open your site in-app only if Android can prove you own both the APK and the domain.

1. After the first upload, Play Console → **Setup** → **App integrity** / **App signing** → copy the **SHA-256 certificate fingerprint**.
2. Edit `.well-known/assetlinks.json` in this repo: put that SHA-256 in `sha256_cert_fingerprints` and keep `package_name` as `app.classdesk.institute`.
3. Deploy so this URL works: `https://YOUR-DOMAIN/.well-known/assetlinks.json`
4. Check with: `https://digitalassetlinks.googleapis.com/v1/statements:list?source.web.site=https://YOUR-DOMAIN&relation=delegate_permission/common.handle_all_urls`

### Alternative: Capacitor (Play + later iOS from one project)

Use this if you also want an App Store build later.

```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap add android
```

In `capacitor.config.json`, point the wrapper at your live site so the APK is OS-independent of local files:

```json
{
  "appId": "app.classdesk.institute",
  "appName": "ClassDesk",
  "webDir": ".",
  "server": { "url": "https://YOUR-DOMAIN", "androidScheme": "https", "cleartext": false }
}
```

Then:

```bash
npx cap sync android
npx cap open android
```

In Android Studio: **Build → Generate Signed Bundle / APK** → Android App Bundle → upload that `.aab` to Play Console.

macOS + Xcode are required only if you add iOS (`npx cap add ios`). Android builds work on Windows, macOS, or Linux with Android Studio.

## 4. What Play will reject if you skip it

- HTTP-only site (must be HTTPS)
- Missing privacy policy
- Icon that is just a screenshot or has rounded corners baked in (use a full-bleed 512 PNG)
- Data safety form that does not mention student contact data
- Asset Links mismatch (TWA shows a browser bar instead of a real app)

## 5. Versioning

Bump the store version on every Play upload (`1.0.1`, version code `2`, then `3`…). The PWA itself updates when you deploy `server.js` / HTML; testers may need to close and reopen the installed app.
