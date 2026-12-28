// Pure rules: no screen, no storage. Everything here is covered by test/logic.test.mjs.
import { buildProgram, EXERCISES, SLED_SWAPS } from './program.js';

export const clone = (x) => structuredClone(x);
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

/* ---------- dates: always local calendar days as YYYY-MM-DD ---------- */
const pad = (n) => String(n).padStart(2, '0');
export const isoDay = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dayNumber = (iso) => { const [y, m, d] = iso.split('-').map(Number); return Date.UTC(y, m - 1, d) / 864e5; };
export const addDays = (iso, n) => new Date((dayNumber(iso) + n) * 864e5).toISOString().slice(0, 10);
export const daysBetween = (a, b) => dayNumber(b) - dayNumber(a);
export const formatDay = (iso, opts = { weekday: 'short', month: 'short', day: 'numeric' }) =>
  new Date(dayNumber(iso) * 864e5).toLocaleDateString('en-US', { ...opts, timeZone: 'UTC' });
export const isDay = (s) => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && Number.isFinite(dayNumber(s)) && addDays(s, 0) === s;

/** Where a date falls in the program. phase: 'before' | 'during' | 'after'. */
export function slotFor(startDate, date, weeks) {
  const n = daysBetween(startDate, date);
  if (n < 0) return { phase: 'before', week: 0, day: 0 };
  if (n >= weeks * 7) return { phase: 'after', week: weeks - 1, day: 6 };
  return { phase: 'during', week: Math.floor(n / 7), day: n % 7 };
}
export const dateForSlot = (startDate, week, day) => addDays(startDate, week * 7 + day);

/* ---------- numbers ---------- */
/** Reads what was typed ("82,5" works too). Returns null when it isn't a usable number. */
export function num(v) {
  const s = String(v ?? '').trim().replace(',', '.');
  if (!/^\d*\.?\d+$|^\d+\.$/.test(s)) return null;
  return Number(s);
}
export const fmt = (n) => (Math.round(n * 10) / 10).toLocaleString('en-US');
export const clock = (secs) => {
  const s = Math.max(0, Math.round(secs));
  const h = Math.floor(s / 3600);
  return h ? `${h}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}` : `${Math.floor(s / 60)}:${pad(s % 60)}`;
};

/** "12/10/8", "3x10", "fail/fail" → ['12','10','8']. Returns null when it can't be read. */
export function parseTargets(text) {
  const one = (t) => (/^(f|fail|failure|∞)$/i.test(t) ? 'fail' : /^\d{1,3}$/.test(t) && +t > 0 ? String(+t) : null);
  const s = text.trim();
  const m = s.match(/^(\d{1,2})\s*[x×]\s*(\w+|∞)$/i);
  const out = m ? Array.from({ length: +m[1] }, () => one(m[2])) : s.split(/[\s,/]+/).filter(Boolean).map(one);
  return out.length && out.length <= 20 && out.every(Boolean) ? out : null;
}
export function describeTargets(sets, unit) {
  const same = sets.every((s) => s === sets[0]);
  const u = unit === 'sec' ? ' sec' : '';
  if (sets[0] === 'fail' && same) return `${sets.length} × to failure`;
  return same ? `${sets.length} × ${sets[0]}${u}` : sets.join(' / ') + u;
}

/* ---------- state ---------- */
export const STATE_VERSION = 1;
/** Neutral starting targets: this file is public, so the owner's own numbers are entered at setup. */
export const DEFAULT_TARGETS = { cal: 2000, p: 150, c: 200, f: 65 };
export function freshState({ startDate, sled = false, targets = DEFAULT_TARGETS }) {
  return {
    app: 'liftbook', v: STATE_VERSION, rev: 0,
    settings: { startDate, sled, run: 1, restMain: 90, restOther: 60, sound: true, lastBackup: null,
      targets: { ...targets } },
    program: buildProgram(sled),
    exercises: clone(EXERCISES),
    sessions: [], activeId: null, timer: null, weighIns: [], foods: [], meals: [],
  };
}

export const dayItems = (blocks) => blocks.flatMap((b) => b.items);
export const setCount = (blocks) => dayItems(blocks).reduce((n, i) => n + i.sets.length, 0);
export const restFor = (settings, item) => item.rest ?? (item.main ? settings.restMain : settings.restOther);

export function setSled(state, sled) {
  const map = sled ? Object.fromEntries(Object.entries(SLED_SWAPS).map(([a, b]) => [b, a])) : SLED_SWAPS;
  state.settings.sled = sled;
  for (const w of state.program.weeks) for (const d of w.days) for (const i of dayItems(d.blocks)) i.ex = map[i.ex] ?? i.ex;
}

/** Finds an exercise by name or adds it, and returns its id. */
export function exerciseId(state, name) {
  const clean = name.trim().replace(/\s+/g, ' ').slice(0, 80);
  const found = Object.entries(state.exercises).find(([, e]) => e.name.toLowerCase() === clean.toLowerCase());
  if (found) return found[0];
  const id = `x-${uid()}`;
  const load = /plank|treadmill|dead bug/i.test(clean) ? 'none' : /assisted|push up|swiss ball/i.test(clean) ? 'body' : 'weight';
  state.exercises[id] = { name: clean, load, inc: 5, swaps: [], note: '' };
  return id;
}

/**
 * Saves an edited day. With later=true the edit is copied to the same day in later weeks,
 * but a lift keeps each week's own reps unless its reps were changed in this edit.
 */
export function saveDay(program, week, day, edited, later) {
  const before = new Map(dayItems(program.weeks[week].days[day].blocks).map((i) => [i.key, i]));
  const targetWeeks = later ? program.weeks.slice(week) : [program.weeks[week]];
  targetWeeks.forEach((w, n) => {
    const next = clone(edited);
    if (n > 0) {
      const theirs = new Map(dayItems(w.days[day].blocks).map((i) => [i.key, i]));
      for (const i of dayItems(next.blocks)) {
        const old = before.get(i.key);
        const repsUntouched = old && old.sets.join() === i.sets.join();
        if (repsUntouched && theirs.has(i.key)) i.sets = [...theirs.get(i.key).sets];
      }
    }
    w.days[day] = next;
  });
}

/* ---------- workouts ---------- */
export function newSession(state, week, day, now = Date.now()) {
  const d = state.program.weeks[week].days[day];
  return {
    id: uid(), run: state.settings.run, week, day, name: d.name, date: isoDay(new Date(now)), startedAt: now, finishedAt: null,
    blocks: d.blocks.map((b) => ({
      items: b.items.map((i) => ({ ...clone(i), sets: i.sets.map((t) => ({ t, w: '', r: '', done: false })) })),
    })),
  };
}
export const doneSets = (item) => item.sets.filter((s) => s.done);
export const sessionProgress = (s) => {
  const sets = dayItems(s.blocks).flatMap((i) => i.sets);
  return { done: sets.filter((x) => x.done).length, total: sets.length };
};
export const sessionVolume = (s) => dayItems(s.blocks).filter((i) => i.unit !== 'sec').flatMap(doneSets)
  .reduce((v, x) => v + (num(x.w) ?? 0) * (num(x.r) ?? 0), 0);
export const sessionForSlot = (state, week, day) =>
  state.sessions.findLast((s) => s.finishedAt && s.run === state.settings.run && s.week === week && s.day === day);

/** The most recent earlier workout where this exercise was logged. */
export function lastTime(state, exId, before = Infinity, excludeId = null) {
  let best = null;
  for (const s of state.sessions) {
    if (s.id === excludeId || s.startedAt >= before || (best && s.startedAt <= best.startedAt)) continue;
    const item = dayItems(s.blocks).find((i) => i.ex === exId && i.sets.some((x) => x.done));
    if (item) best = { startedAt: s.startedAt, date: s.date, sets: item.sets, unit: item.unit };
  }
  return best;
}

/** Decides whether to add weight. Returns null when there is nothing useful to say. */
export function suggest(exercise, last, sets, unit) {
  if (!last || unit === 'sec' || exercise.load === 'none' || !sets.length) return null;
  const done = last.sets.filter((s) => s.done);
  const toFailure = last.sets[0].t === 'fail';
  if (toFailure) {
    const best = Math.max(...done.map((s) => num(s.r) ?? 0));
    if (best >= 15) return { kind: 'up', inc: exercise.inc, text: `Go up ${exercise.inc} lb` };
    return best ? { kind: 'hold', text: `Beat ${best} reps` } : null;
  }
  if (!done.some((s) => num(s.w))) return null;
  const hitAll = last.sets.every((s) => s.done && (num(s.r) ?? 0) >= Number(s.t));
  if (!hitAll) return { kind: 'hold', text: 'Same weight until you hit every rep' };
  const moreReps = sets.some((s, i) => s.t !== 'fail' && Number(s.t) > Number(last.sets[Math.min(i, last.sets.length - 1)].t));
  if (moreReps) return { kind: 'hold', text: 'More reps this time, same weight' };
  return { kind: 'up', inc: exercise.inc, text: `Go up ${exercise.inc} lb` };
}

/** The grey weight and reps shown in an empty row. One tap on the check logs exactly what is shown. */
export function hintFor(item, i, last) {
  const set = item.sets[i];
  const typed = item.sets.slice(0, i).findLast((s) => num(s.w) !== null);
  const old = last?.sets[i]?.done ? last.sets[i] : last?.sets.findLast((s) => s.done);
  return { w: String(typed?.w || old?.w || ''), r: set.t === 'fail' ? '' : set.t };
}

/** After logging set i: rest only once every exercise in the superset has done this round. */
export function nextInRound(block, i) {
  return block.items.find((it) => it.sets[i] && !it.sets[i].done) ?? null;
}

/* ---------- progress ---------- */
export function bestLifts(state) {
  const best = new Map();
  for (const s of state.sessions) for (const i of dayItems(s.blocks)) {
    if (i.unit === 'sec') continue;
    for (const x of doneSets(i)) {
      const w = num(x.w) ?? 0;
      const r = num(x.r) ?? 0;
      if (!r) continue;
      const b = best.get(i.ex);
      if (!b || w > b.w || (w === b.w && r > b.r)) best.set(i.ex, { ex: i.ex, w, r, date: s.date });
    }
  }
  return [...best.values()].sort((a, b) => b.w - a.w || b.r - a.r);
}
export const sumFood = (entries) => entries.reduce(
  (t, e) => ({ cal: t.cal + e.cal, p: t.p + e.p, c: t.c + e.c, f: t.f + e.f }), { cal: 0, p: 0, c: 0, f: 0 });

/* ---------- backup ---------- */
const must = (ok, what) => { if (!ok) throw new Error(`This backup can't be used: ${what}.`); };
const isObj = (o) => o && typeof o === 'object' && !Array.isArray(o);
const amount = (n) => typeof n === 'number' && Number.isFinite(n) && n >= 0;
const text = (s) => typeof s === 'string';

/** Checks a whole saved state so a damaged or unrelated file can never replace good data. Returns it. */
export function checkState(s) {
  must(isObj(s) && s.app === 'liftbook', 'it is not a Liftbook file');
  must(s.v === STATE_VERSION, 'it comes from a different app version');
  must(Number.isInteger(s.rev), 'it is damaged');
  const set = s.settings;
  must(isObj(set) && isDay(set.startDate) && amount(set.restMain) && amount(set.restOther) && Number.isInteger(set.run), 'settings are damaged');
  must(isObj(set.targets) && ['cal', 'p', 'c', 'f'].every((k) => amount(set.targets[k])), 'food targets are damaged');
  must(isObj(s.exercises) && Object.values(s.exercises).every((e) => isObj(e) && text(e.name) && text(e.note) && Array.isArray(e.swaps) && e.swaps.every(text) && amount(e.inc)), 'exercises are damaged');
  const blocksOk = (blocks, setOk) => Array.isArray(blocks) && blocks.every((b) => isObj(b) && Array.isArray(b.items) && b.items.length > 0 && b.items.every((i) =>
    isObj(i) && text(i.key) && Object.hasOwn(s.exercises, i.ex) && text(i.tempo) && ['reps', 'sec'].includes(i.unit)
    && (i.rest === null || amount(i.rest)) && Array.isArray(i.sets) && i.sets.length > 0 && i.sets.every(setOk)));
  const target = (t) => t === 'fail' || (text(t) && /^\d+$/.test(t));
  must(isObj(s.program) && text(s.program.name) && Array.isArray(s.program.weeks) && s.program.weeks.length > 0, 'the program is damaged');
  must(s.program.weeks.every((w) => isObj(w) && Array.isArray(w.days) && w.days.length === 7 && w.days.every((d) =>
    isObj(d) && text(d.name) && text(d.focus) && amount(d.mins) && typeof d.rest === 'boolean' && blocksOk(d.blocks, target))), 'the program is damaged');
  must(Array.isArray(s.sessions) && s.sessions.every((x) => isObj(x) && text(x.id) && text(x.name) && isDay(x.date) && amount(x.startedAt)
    && (x.finishedAt === null || amount(x.finishedAt)) && Number.isInteger(x.week) && Number.isInteger(x.day)
    && blocksOk(x.blocks, (y) => isObj(y) && target(y.t) && text(y.w) && text(y.r) && typeof y.done === 'boolean')), 'workouts are damaged');
  must(s.activeId === null || s.sessions.some((x) => x.id === s.activeId), 'the open workout is missing');
  must(s.timer === null || (isObj(s.timer) && amount(s.timer.end) && amount(s.timer.total) && text(s.timer.label)), 'the timer is damaged');
  must(Array.isArray(s.weighIns) && s.weighIns.every((x) => isObj(x) && isDay(x.date) && amount(x.lb)), 'weigh-ins are damaged');
  const foodOk = (x) => isObj(x) && text(x.id) && text(x.name) && ['cal', 'p', 'c', 'f'].every((k) => amount(x[k]));
  must(Array.isArray(s.meals) && s.meals.every(foodOk) && Array.isArray(s.foods) && s.foods.every((x) => foodOk(x) && isDay(x.date)), 'food is damaged');
  return s;
}
export function parseBackup(raw) {
  let data;
  try { data = JSON.parse(raw); } catch { throw new Error("This backup can't be used: it is not a Liftbook file."); }
  return checkState(data);
}
