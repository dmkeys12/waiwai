/**
 * Test doubles for the app's data layer, so sync can be tested in plain Node with no network:
 * an in-memory AsyncStorage (the device) and a tiny in-memory Supabase (the account's database).
 * Load this before requiring anything from src/data.
 */
require('../scripts/lib/load-ts.js');
const Module = require('module');
const path = require('path');

// ── The device ─────────────────────────────────────────────────────────────────────────────────────
const device = new Map();
const AsyncStorage = {
  getItem: async (k) => (device.has(k) ? device.get(k) : null),
  setItem: async (k, v) => void device.set(k, String(v)),
  removeItem: async (k) => void device.delete(k),
  multiRemove: async (ks) => ks.forEach((k) => device.delete(k)),
  getAllKeys: async () => [...device.keys()],
  clear: async () => device.clear(),
};

// ── The database: tables of rows, with just the query shapes the app uses ───────────────────────────
const tables = { progress_docs: [], achievements: [] };
const KEYS = { progress_docs: ['user_id', 'language', 'kind'], achievements: ['user_id', 'language', 'kind', 'item'] };
/** Set to make the next matching call fail, e.g. failNext.upsert = 'progress_docs' */
const failNext = {};

class Query {
  constructor(table) {
    this.table = table;
    this.filters = [];
    this.op = 'select';
  }
  select() {
    return this;
  }
  eq(col, val) {
    this.filters.push((r) => r[col] === val);
    return this;
  }
  in(col, vals) {
    this.filters.push((r) => vals.includes(r[col]));
    return this;
  }
  delete() {
    this.op = 'delete';
    return this;
  }
  upsert(rows, opts = {}) {
    this.op = 'upsert';
    this.rows = Array.isArray(rows) ? rows : [rows];
    this.ignoreDuplicates = !!opts.ignoreDuplicates;
    return this;
  }
  run() {
    if (failNext[this.op] === this.table) {
      delete failNext[this.op];
      return { data: null, error: new Error(`network down (${this.op} ${this.table})`) };
    }
    const rows = tables[this.table];
    const match = (r) => this.filters.every((f) => f(r));
    if (this.op === 'select') return { data: rows.filter(match).map((r) => JSON.parse(JSON.stringify(r))), error: null };
    if (this.op === 'delete') {
      tables[this.table] = rows.filter((r) => !match(r));
      return { data: null, error: null };
    }
    const key = (r) => KEYS[this.table].map((k) => r[k]).join('|');
    for (const row of this.rows) {
      const i = rows.findIndex((r) => key(r) === key(row));
      if (i < 0) rows.push(JSON.parse(JSON.stringify(row)));
      else if (!this.ignoreDuplicates) rows[i] = JSON.parse(JSON.stringify(row));
    }
    return { data: null, error: null };
  }
  then(resolve, reject) {
    return Promise.resolve(this.run()).then(resolve, reject);
  }
}
const supabase = { from: (table) => new Query(table), rpc: async () => ({ data: null, error: null }) };

// ── Swap them in for the real modules ──────────────────────────────────────────────────────────────
const SRC = path.join(__dirname, '..', 'src');
const fake = (file, exports) => {
  const m = new Module(file);
  m.filename = file;
  m.loaded = true;
  m.exports = exports;
  require.cache[file] = m;
};
fake(require.resolve('@react-native-async-storage/async-storage'), { __esModule: true, default: AsyncStorage });
fake(path.join(SRC, 'data', 'cloud.ts'), { __esModule: true, supabase });

/** Start each test from an empty device and an empty database */
function resetAll() {
  device.clear();
  tables.progress_docs = [];
  tables.achievements = [];
  for (const k of Object.keys(failNext)) delete failNext[k];
}

module.exports = { device, tables, failNext, resetAll };
