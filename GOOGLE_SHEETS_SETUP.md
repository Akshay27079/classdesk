# ClassDesk PostgreSQL (host the database only)

A browser cannot open a Postgres connection. Putting the Clever Cloud password in `app.html` would publish it to every user.

**What you host**
- **Clever Cloud:** the PostgreSQL database only
- **Netlify or Vercel (free):** static HTML plus one tiny function that uses `DATABASE_URL`

You do not run a 24/7 Node server.

## 1. Keep the database on Clever Cloud

In Netlify or Vercel (not in git, not in Settings in the browser):

```
DATABASE_URL=postgresql://USER:PASSWORD@HOST:PORT/DATABASE
DATABASE_SSL=true
```

## 2. Deploy the website (recommended: Netlify)

1. Push this folder to GitHub.
2. [Netlify](https://www.netlify.com) → Add new site → Import the repo.
3. Publish directory: `.`  Functions directory: `netlify/functions` (from `netlify.toml`).
4. Site settings → Environment variables → add `DATABASE_URL` and `DATABASE_SSL=true`.
5. Deploy. Open `https://YOUR-SITE.netlify.app/app.html`.

Same-origin `/api` is rewritten to the function. Leave `config.js` `apiUrl` empty.

### GitHub Pages instead

GitHub Pages has no functions. Deploy the function on Netlify, then in `config.js` set:

```js
apiUrl: 'https://YOUR-SITE.netlify.app/api'
```

## 3. Vercel alternative

Import the same repo. Vercel uses `api/index.js` for `/api`. Add the same environment variables.

## 4. Local preview (optional)

`npm start` is only for your PC. Production should be Netlify/Vercel + Clever Cloud Postgres.
