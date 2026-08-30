/**
 * Optional local preview only. Production should use Netlify/Vercel functions
 * so you do not host a 24/7 Node backend — only the Clever Cloud database.
 */
require('dotenv').config();

const path = require('path');
const express = require('express');
const cors = require('cors');
const { handleApi, parseBody, healthPayload, fail, getPool, ensureCollections } = require('./lib/classdesk-api');

const PORT = Number(process.env.PORT) || 3000;

function json(res, payload, status = 200) {
  res.status(status).json(payload);
}

const app = express();
app.use(cors());
app.use(express.json({ limit: '8mb' }));
app.use(express.text({ type: ['text/plain', 'text/*'], limit: '8mb' }));

app.get('/api', (_req, res) => {
  json(res, healthPayload());
});

app.post('/api', async (req, res) => {
  try {
    json(res, await handleApi(parseBody(req.body)));
  } catch (error) {
    console.error(error);
    json(res, fail(error), 200);
  }
});

app.use(express.static(path.join(__dirname), {
  setHeaders(res, filePath) {
    if (filePath.endsWith(`${path.sep}sw.js`) || filePath.endsWith('/sw.js')) {
      res.setHeader('Service-Worker-Allowed', '/');
      res.setHeader('Cache-Control', 'no-cache');
    }
  }
}));

async function start() {
  const client = await getPool().connect();
  try {
    await ensureCollections(client);
  } finally {
    client.release();
  }

  app.listen(PORT, () => {
    console.log(`Local preview on http://localhost:${PORT}/app.html`);
    console.log('For production, deploy the static site + Netlify/Vercel function. Host only the database on Clever Cloud.');
  });
}

start().catch((error) => {
  console.error('Failed to start local preview:', error);
  process.exit(1);
});
