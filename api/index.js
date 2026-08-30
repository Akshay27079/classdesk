const { handleRawBody, healthPayload, fail } = require('../lib/classdesk-api');

function send(res, payload, status = 200) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.status(status).json(payload);
}

module.exports = async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    return res.status(204).end();
  }

  if (req.method === 'GET') {
    return send(res, healthPayload());
  }

  if (req.method !== 'POST') {
    return send(res, fail(new Error('Method not allowed')), 405);
  }

  try {
    const raw = typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {});
    return send(res, await handleRawBody(raw));
  } catch (error) {
    console.error(error);
    return send(res, fail(error));
  }
};
