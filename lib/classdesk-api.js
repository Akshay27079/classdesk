/**
 * Shared ClassDesk Postgres access.
 * Used by Netlify/Vercel functions (production) and server.js (optional local preview).
 * DATABASE_URL must never be sent to the browser.
 */
const { Pool } = require('pg');

const API_VERSION = 3;

const COLLECTION_NAMES = [
  'Admin',
  'Students',
  'Teachers',
  'Attendance',
  'TeacherAttendance',
  'Marks',
  'Activity',
  'PendingRegistrations'
];

const COLLECTION_KEYS = {
  Admin: 'admin',
  Students: 'students',
  Teachers: 'teachers',
  Attendance: 'attendance',
  TeacherAttendance: 'teacherAttendance',
  Marks: 'marks',
  Activity: 'activity',
  PendingRegistrations: 'pendingRegistrations'
};

let pool;

function getPool() {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is not set. Store it in Netlify/Vercel environment variables, not in the website.');
  }
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.DATABASE_SSL === 'false' ? false : { rejectUnauthorized: false },
      max: 1,
      idleTimeoutMillis: 10000,
      connectionTimeoutMillis: 15000
    });
  }
  return pool;
}

function ok(data) {
  return {
    success: true,
    apiVersion: API_VERSION,
    data,
    timestamp: new Date().toISOString()
  };
}

function fail(error) {
  return {
    success: false,
    apiVersion: API_VERSION,
    error: error.message || String(error),
    timestamp: new Date().toISOString()
  };
}

function healthPayload() {
  return {
    success: true,
    apiVersion: API_VERSION,
    message: 'ClassDesk PostgreSQL API is running',
    timestamp: new Date().toISOString()
  };
}

function recordKey(record) {
  return String(
    (record && (record.id || record.username)) ||
    `${(record && record.action) || ''}|${(record && record.time) || ''}`
  );
}

async function ensureCollections(client) {
  await client.query(`
    CREATE TABLE IF NOT EXISTS classdesk_collections (
      name TEXT PRIMARY KEY,
      records JSONB NOT NULL DEFAULT '[]'::jsonb,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  for (const name of COLLECTION_NAMES) {
    await client.query(
      `INSERT INTO classdesk_collections (name, records)
       VALUES ($1, '[]'::jsonb)
       ON CONFLICT (name) DO NOTHING`,
      [name]
    );
  }
}

async function readCollection(client, sheetName, { forUpdate = false } = {}) {
  const sql = forUpdate
    ? 'SELECT records FROM classdesk_collections WHERE name = $1 FOR UPDATE'
    : 'SELECT records FROM classdesk_collections WHERE name = $1';
  const result = await client.query(sql, [sheetName]);
  if (!result.rows[0]) return [];
  return result.rows[0].records || [];
}

async function writeCollection(client, sheetName, records) {
  await client.query(
    `UPDATE classdesk_collections
     SET records = $2::jsonb, updated_at = NOW()
     WHERE name = $1`,
    [sheetName, JSON.stringify(records || [])]
  );
}

async function readAllCollections(client) {
  await ensureCollections(client);
  const data = {};
  for (const name of COLLECTION_NAMES) {
    data[COLLECTION_KEYS[name]] = await readCollection(client, name);
  }
  return data;
}

function mutateRecords(existing, changedRecords, deletedIds) {
  const byId = {};
  const order = [];

  existing.forEach((record) => {
    const key = recordKey(record);
    byId[key] = record;
    order.push(key);
  });

  const deleted = {};
  (deletedIds || []).map(String).forEach((id) => {
    deleted[id] = true;
    delete byId[id];
  });

  (changedRecords || []).forEach((record) => {
    const key = recordKey(record);
    if (!Object.prototype.hasOwnProperty.call(byId, key) && !deleted[key]) {
      order.push(key);
    }
    byId[key] = record;
  });

  return order
    .filter((key) => !deleted[key] && Object.prototype.hasOwnProperty.call(byId, key))
    .map((key) => byId[key]);
}

function parseBody(raw) {
  if (raw && typeof raw === 'object' && !Buffer.isBuffer(raw)) return raw;
  const text = Buffer.isBuffer(raw) ? raw.toString('utf8') : String(raw || '{}');
  return JSON.parse(text || '{}');
}

function validateAction(request) {
  const actions = ['read', 'readAll', 'replace', 'mutate', 'savePendingRegistration'];
  if (actions.indexOf(request.action) === -1) {
    throw new Error('Invalid action');
  }

  if (request.action === 'savePendingRegistration') {
    if (!request.registration || !request.registration.id) {
      throw new Error('Missing registration');
    }
    return;
  }

  if (request.action !== 'readAll' && COLLECTION_NAMES.indexOf(request.sheetName) === -1) {
    throw new Error('Invalid sheet name: ' + request.sheetName);
  }
}

async function handleApi(request) {
  validateAction(request);
  const client = await getPool().connect();
  try {
    await ensureCollections(client);

    if (request.action === 'read') {
      return ok(await readCollection(client, request.sheetName));
    }

    if (request.action === 'readAll') {
      return ok(await readAllCollections(client));
    }

    await client.query('BEGIN');
    try {
      const sheetName = request.sheetName || 'PendingRegistrations';

      if (request.action === 'replace') {
        await client.query('SELECT records FROM classdesk_collections WHERE name = $1 FOR UPDATE', [sheetName]);
        await writeCollection(client, sheetName, request.records || []);
      } else if (request.action === 'mutate') {
        const existing = await readCollection(client, sheetName, { forUpdate: true });
        const merged = mutateRecords(existing, request.records || [], request.deletedIds || []);
        await writeCollection(client, sheetName, merged);
      } else if (request.action === 'savePendingRegistration') {
        const registration = Object.assign({}, request.registration);
        if (!registration.status) registration.status = 'pending';
        if (!registration.submittedAt) registration.submittedAt = new Date().toISOString();
        const existing = await readCollection(client, 'PendingRegistrations', { forUpdate: true });
        await writeCollection(client, 'PendingRegistrations', mutateRecords(existing, [registration], []));
      }

      await client.query('COMMIT');
      return ok(await readCollection(client, sheetName || 'PendingRegistrations'));
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    }
  } finally {
    client.release();
  }
}

async function handleRawBody(raw) {
  return handleApi(parseBody(raw));
}

module.exports = {
  API_VERSION,
  COLLECTION_NAMES,
  parseBody,
  handleApi,
  handleRawBody,
  healthPayload,
  fail,
  getPool,
  ensureCollections
};
