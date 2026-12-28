// Saves the whole state in two places on every change: localStorage (written instantly) and IndexedDB.
// On open, the newest readable copy wins. If data exists but can't be read, it is never overwritten.
import { checkState } from './logic.js';

const KEY = 'liftbook.state';
const REV = 'liftbook.rev';
const UNDO = 'liftbook.before-import';
const DB = 'liftbook';
let dbPromise = null;

function openDb() {
  dbPromise ??= new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('Storage took too long to open')), 4000);
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore('kv');
    req.onsuccess = () => {
      clearTimeout(timeout);
      req.result.onclose = () => { dbPromise = null; };
      req.result.onversionchange = () => { req.result.close(); dbPromise = null; };
      resolve(req.result);
    };
    req.onerror = () => { clearTimeout(timeout); reject(req.error); };
  }).catch((e) => { dbPromise = null; throw e; });
  return dbPromise;
}
async function dbGet() {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const req = db.transaction('kv').objectStore('kv').get(KEY);
    req.onsuccess = () => resolve(req.result ?? null);
    req.onerror = () => reject(req.error);
  });
}
async function dbPut(raw) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('kv', 'readwrite', { durability: 'strict' });
    tx.objectStore('kv').put(raw, KEY);
    tx.oncomplete = resolve;
    tx.onerror = tx.onabort = () => reject(tx.error);
  });
}

/** Picks the newest copy that passes the checks. */
export function pickNewest(copies) {
  const good = [];
  for (const raw of copies) {
    if (!raw) continue;
    try { good.push(checkState(JSON.parse(raw))); } catch { /* the other copy may still be fine */ }
  }
  return good.sort((a, b) => b.rev - a.rev)[0] ?? null;
}

/** → { state } | { state: null } on first use | { problem, raw } when saved data can't be read. */
export async function load() {
  let local = null;
  let fromDb = null;
  let failed = false;
  try { local = localStorage.getItem(KEY); } catch { failed = true; }
  try { fromDb = await dbGet(); } catch { failed = true; }
  const state = pickNewest([local, fromDb]);
  const stale = state && failed && savedRev() > state.rev;
  if (state && !stale) return { state };
  if (local || fromDb || failed) return { problem: true, raw: local || fromDb };
  return { state: null };
}

/** The save counter of the latest save made on this phone. */
export const savedRev = () => { try { return Number(localStorage.getItem(REV) ?? 0); } catch { return 0; } };

/** What another window saved, if it is newer than what this one holds. */
export function newerCopy(rev) {
  try {
    if (savedRev() <= rev) return null;
    const copy = pickNewest([localStorage.getItem(KEY)]);
    return copy && copy.rev > rev && copy.rev >= savedRev() ? copy : null;
  } catch { return null; }
}

/** Saves now. Calls onResult(false) only if neither copy could be written. */
export function save(state, onResult) {
  state.rev += 1;
  const raw = JSON.stringify(state);
  let localOk = false;
  try {
    // The small number goes first: if the big one no longer fits, load() can tell this copy is old.
    localStorage.setItem(REV, String(state.rev));
    localStorage.setItem(KEY, raw);
    localOk = true;
  } catch { /* storage full or blocked: IndexedDB below is the second chance */ }
  dbPut(raw).catch(() => dbPut(raw)).then(() => onResult(true), () => onResult(localOk));
}

export const keepUndo = (state) => { try { localStorage.setItem(UNDO, JSON.stringify(state)); return true; } catch { return false; } };
export const readUndo = () => { try { return pickNewest([localStorage.getItem(UNDO)]); } catch { return null; } };
/** The state itself is written last, so its change is the one other windows wait for. */
export const isStateKey = (key) => key === KEY;
export const askToKeep = () => navigator.storage?.persist?.().catch(() => false);
