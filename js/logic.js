// Pure rules: no screen, no storage. Everything here is covered by test/logic.test.mjs.
import { EXERCISES, SLED_SWAPS } from './program.js';
import { build, keyOf, programInfo } from './catalog.js';
import { isTarget } from './programs/format.js';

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
  const one = (t) => {
    const clean = t.toLowerCase().replace(/(^|\+)(f|failure|∞)$/, '$1fail');
    if (/^\d+$/.test(clean)) return +clean > 0 && +clean < 1000 ? String(+clean) : null;
    return isTarget(clean) ? clean : null;
  };
  const s = text.trim();
  const m = s.match(/^(\d{1,2})\s*[x×]\s*(\S+)$/i);
  const out = m ? Array.from({ length: +m[1] }, () => one(m[2])) : s.split(/[\s,/]+/).filter(Boolean).map(one);
  return out.length && out.length <= 20 && out.every(Boolean) ? out : null;
}
export function describeTargets(sets, unit) {
  const same = sets.every((s) => s === sets[0]);
  const u = unit === 'sec' ? ' sec' : '';
  if (sets[0] === 'fail' && same) return `${sets.length} × to failure`;
  if (sets[0] === '?' && same) return `${sets.length} sets, reps not known`;
  const show = (t) => t.replace('+', ' + ');
  return same ? `${sets.length} × ${show(sets[0])}${u}` : sets.map(show).join(' / ') + u;
}
/** The reps a target asks for: '12' and '12+fail' → 12, '20s+6' → 6. null when there is no number to reach. */
export function targetReps(t) {
  const m = t.match(/^(?:\d+s\+)?(\d+)(?:\+fail)?$/);
  return m ? Number(m[1]) : null;
}
/** What an empty reps box shows when there is no number that one tap could log. */
export const openTarget = (t) => (t === '?' ? '?' : t.endsWith('+fail') ? `${targetReps(t)}+` : 'max');

/* ---------- state ---------- */
export const STATE_VERSION = 2;
/** Neutral starting targets: this file is public, so the owner's own numbers are entered at setup. */
export const DEFAULT_TARGETS = { cal: 2000, p: 150, c: 200, f: 65 };
export function freshState({ startDate, sled = false, targets = DEFAULT_TARGETS }) {
  const { program, exercises } = build('amplify', 'advanced', sled);
  return {
    app: 'liftbook', v: STATE_VERSION, rev: 0,
    settings: { startDate, sled, run: 1, trapRaise: true, restMain: 90, restOther: 60, sound: true, lastBackup: null,
      targets: { ...targets } },
    program,
    /** Programs that were switched away from, by key. Each keeps its own edits and place. */
    paused: {},
    exercises: clone(exercises),
    sessions: [], activeId: null, timer: null, weighIns: [], foods: [], meals: [],
  };
}

export const dayItems = (blocks) => blocks.flatMap((b) => b.items);
export const setCount = (blocks) => dayItems(blocks).reduce((n, i) => n + i.sets.length, 0);
export const restFor = (settings, item) => item.rest ?? (item.main ? settings.restMain : settings.restOther);

export function setSled(state, sled) {
  state.settings.sled = sled;
  swapSled(state, [state.program, ...Object.values(state.paused).map((p) => p.program)], sled);
}
function swapSled(state, programs, sled) {
  const map = sled ? Object.fromEntries(Object.entries(SLED_SWAPS).map(([a, b]) => [b, a])) : SLED_SWAPS;
  for (const p of programs) for (const w of p.weeks) for (const d of w.days) for (const i of dayItems(d.blocks)) {
    i.ex = map[i.ex] ?? i.ex;
    state.exercises[i.ex] ??= clone(EXERCISES[i.ex]);
  }
}

/* ---------- switching programs ---------- */
export const activeKey = (state) => keyOf(state.program.id, state.program.level);

/** Makes a program active. The old one is set aside with its place; an earlier place in the new one is picked up again. */
export function switchProgram(state, id, level, startDate, today = isoDay()) {
  const key = keyOf(id, level);
  if (key === activeKey(state)) return;
  const { settings } = state;
  state.paused[activeKey(state)] = { program: state.program, startDate: settings.startDate, run: settings.run, pausedOn: today, ahead: doneToday(state, today) };
  const old = state.paused[key];
  if (old) {
    // Nothing in it is changed: it may hold the owner's own edits.
    delete state.paused[key];
    state.program = old.program;
    Object.assign(settings, { startDate: resumeStart(old, today), run: old.run });
  } else {
    const { program, exercises } = build(id, level, settings.sled);
    state.program = clone(program);
    adoptExercises(state, exercises);
    Object.assign(settings, { startDate, run: 1 });
    swapSled(state, [state.program], settings.sled);
  }
}
function doneToday(state, today) {
  const slot = slotFor(state.settings.startDate, today, state.program.weeks.length);
  return slot.phase === 'during' && !!sessionForSlot(state, slot.week, slot.day);
}
/** The start date that puts today on the day where the program was left, or on the next one if that day was done. */
export function resumeStart(old, today) {
  if (old.startDate > old.pausedOn) return old.startDate > today ? old.startDate : today;
  const away = daysBetween(old.pausedOn, today);
  return addDays(old.startDate, away > 0 && old.ahead ? away - 1 : Math.max(0, away));
}
export const placeIn = (old, today = isoDay()) => slotFor(resumeStart(old, today), today, old.program.weeks.length);

/** Adds a program's exercises. One the owner already has, by id or by name, is reused so its history carries over. */
function adoptExercises(state, exercises) {
  const byName = new Map(Object.entries(state.exercises).map(([id, e]) => [e.name.toLowerCase(), id]));
  const map = {};
  for (const [id, e] of Object.entries(exercises)) {
    map[id] = state.exercises[id] ? id : byName.get(e.name.toLowerCase()) ?? id;
    state.exercises[map[id]] ??= clone(e);
  }
  for (const w of state.program.weeks) for (const d of w.days) for (const i of dayItems(d.blocks)) i.ex = map[i.ex];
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
 * Saves an edited day. With later=true the edit also reaches the same workout later in the program (same day id),
 * but there a lift keeps its own exercise, reps and tempo unless that was what this edit changed.
 */
export function saveDay(program, week, day, edited, later) {
  const before = new Map(dayItems(program.weeks[week].days[day].blocks).map((i) => [i.key, i]));
  const { id } = program.weeks[week].days[day];
  const old = clone(program.weeks[week].days[day]);
  program.weeks[week].days[day] = { ...clone(edited), id };
  if (!later) return;
  for (const [w, d] of laterDays(program, week, day)) {
    const next = { ...clone(edited), id };
    const own = program.weeks[w].days[d];
    for (const k of ['name', 'mins']) if (edited[k] === old[k]) next[k] = own[k];
    const theirs = new Map(dayItems(own.blocks).map((i) => [i.key, i]));
    for (const i of dayItems(next.blocks)) {
      const was = before.get(i.key);
      const mine = theirs.get(i.key);
      if (!was || !mine) continue;
      for (const k of ['ex', 'sets', 'tempo', 'unit', 'rest', 'gap']) {
        if (String(was[k]) !== String(i[k])) continue;
        if (mine[k] === undefined) delete i[k];
        else i[k] = clone(mine[k]);
      }
    }
    program.weeks[w].days[d] = next;
  }
}
/** Where the same workout comes back later: [week, day] pairs. */
export function laterDays(program, week, day) {
  const { id } = program.weeks[week].days[day];
  return program.weeks.flatMap((w, wi) => w.days.flatMap((d, di) => (d.id === id && wi * 7 + di > week * 7 + day ? [[wi, di]] : [])));
}

/* ---------- workouts ---------- */
export function newSession(state, week, day, now = Date.now()) {
  const d = state.program.weeks[week].days[day];
  return {
    id: uid(), prog: activeKey(state), run: state.settings.run, week, day, name: d.name, date: isoDay(new Date(now)), startedAt: now, finishedAt: null,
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
/** How long a workout took. One left open for days counts until 15 minutes after its last set. */
export function trainedMs(session) {
  const last = Math.max(0, ...dayItems(session.blocks).flatMap((it) => it.sets.map((x) => (x.done && x.at) || 0)));
  const end = last ? Math.min(session.finishedAt, last + 15 * 60000) : session.finishedAt;
  return Math.max(0, end - session.startedAt);
}
export const sessionVolume = (s) => dayItems(s.blocks).filter((i) => i.unit !== 'sec').flatMap(doneSets)
  .reduce((v, x) => v + (num(x.w) ?? 0) * (num(x.r) ?? 0), 0);
export const sessionForSlot = (state, week, day) =>
  state.sessions.findLast((s) => s.finishedAt && s.prog === activeKey(state) && s.run === state.settings.run && s.week === week && s.day === day);

/** Some workouts have the same exercise twice. 0 for the first one, 1 for the second. */
export const nthOf = (blocks, item) => dayItems(blocks).filter((i) => i.ex === item.ex).indexOf(item);
/** The most recent earlier workout where this exercise was logged. nth: which one, when a workout has it twice. */
export function lastTime(state, exId, before = Infinity, excludeId = null, nth = 0) {
  let best = null;
  for (const s of state.sessions) {
    if (s.id === excludeId || s.startedAt >= before || (best && s.startedAt <= best.startedAt)) continue;
    const same = dayItems(s.blocks).filter((i) => i.ex === exId);
    const logged = (i) => i?.sets.some((x) => x.done);
    const item = logged(same[nth]) ? same[nth] : same.find(logged);
    if (item) best = { startedAt: s.startedAt, date: s.date, sets: item.sets, unit: item.unit };
  }
  return best;
}

/** Decides whether to add weight. Returns null when there is nothing useful to say. */
export function suggest(exercise, last, sets, unit) {
  if (!last || unit === 'sec' || exercise.load === 'none' || !sets.length) return null;
  const done = last.sets.filter((s) => s.done);
  if (last.sets.some((s) => s.t === '?')) return null;
  const toFailure = last.sets[0].t === 'fail';
  if (toFailure) {
    const best = Math.max(...done.map((s) => num(s.r) ?? 0));
    if (best >= 15) return { kind: 'up', inc: exercise.inc, text: `Go up ${exercise.inc} lb` };
    return best ? { kind: 'hold', text: `Beat ${best} reps` } : null;
  }
  if (!done.some((s) => num(s.w))) return null;
  const hitAll = last.sets.every((s) => s.done && (num(s.r) ?? 0) >= (targetReps(s.t) ?? 1));
  if (!hitAll) return { kind: 'hold', text: 'Same weight until you hit every rep' };
  const extra = Math.max(...sets.map((s, i) => (targetReps(s.t) ?? 0) - (targetReps(last.sets[Math.min(i, last.sets.length - 1)].t) ?? Infinity)));
  if (extra > 3) return { kind: 'hold', text: 'Many more reps than last time. Start lighter' };
  const moreReps = extra > 0;
  if (moreReps) return { kind: 'hold', text: 'More reps this time, same weight' };
  return { kind: 'up', inc: exercise.inc, text: `Go up ${exercise.inc} lb` };
}

/** The grey weight and reps shown in an empty row. One tap on the check logs exactly what is shown. */
export function hintFor(item, i, last) {
  const set = item.sets[i];
  const typed = item.sets.slice(0, i).findLast((s) => num(s.w) !== null);
  const old = last?.sets[i]?.done ? last.sets[i] : last?.sets.findLast((s) => s.done);
  return { w: String(typed?.w || old?.w || ''), r: set.t.endsWith('fail') ? '' : String(targetReps(set.t) ?? '') };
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
/** The owner's best at one exercise, for the records sheet: [label, value, date]. */
export function records(state, exId) {
  const all = state.sessions.flatMap((s) => dayItems(s.blocks).filter((i) => i.ex === exId)
    .flatMap((i) => doneSets(i).map((x) => ({ w: num(x.w) ?? 0, r: num(x.r) ?? 0, sec: i.unit === 'sec', date: s.date })))).filter((x) => x.r > 0);
  const top = (list, score) => list.reduce((best, x) => (!best || score(x) > score(best) ? x : best), null);
  const show = (x) => (x.w ? `${fmt(x.w)} lb × ${x.r}` : `${x.r} reps`);
  const reps = all.filter((x) => !x.sec);
  const heavy = top(reps.filter((x) => x.w), (x) => x.w * 1000 + x.r);
  const most = top(reps, (x) => x.r * 10000 + x.w);
  const volume = top(reps.filter((x) => x.w), (x) => x.w * x.r);
  const long = top(all.filter((x) => x.sec), (x) => x.r);
  return [heavy && ['Heaviest set', show(heavy), heavy.date], most && ['Most reps', show(most), most.date],
    volume && ['Most weight moved in a set', `${fmt(volume.w * volume.r)} lb`, volume.date], long && ['Longest set', `${long.r} sec`, long.date]].filter(Boolean);
}
export const sumFood = (entries) => entries.reduce(
  (t, e) => ({ cal: t.cal + e.cal, p: t.p + e.p, c: t.c + e.c, f: t.f + e.f }), { cal: 0, p: 0, c: 0, f: 0 });

/* ---------- backup ---------- */
const must = (ok, what) => { if (!ok) throw new Error(`This backup can't be used: ${what}.`); };
const isObj = (o) => o && typeof o === 'object' && !Array.isArray(o);
const amount = (n) => typeof n === 'number' && Number.isFinite(n) && n >= 0;
const text = (s) => typeof s === 'string';

const AMPLIFY_DAYS = ['push', 'pull', 'rest1', 'legs', 'arms', 'metabolic', 'rest2'];
/** Version 1 had a single program. Everything logged with it belongs to AMPLIFY. */
function fromV1(s) {
  s.program.weeks.forEach((w) => w.days.forEach((d, i) => { d.id = AMPLIFY_DAYS[i]; }));
  Object.assign(s.program, { id: 'amplify', level: 'advanced', name: s.program.name === '6-week program' ? 'AMPLIFY' : s.program.name });
  s.sessions.forEach((x) => { x.prog = 'amplify/advanced'; });
  s.settings.upgraded = true;
  return Object.assign(s, { v: 2, paused: {} });
}
/**
 * AMPLIFY's Metabolic day first had a row where the owner's program has a trap raise (the name was cut off in the notes).
 * Corrects the plan once. Workouts already logged keep what they say.
 */
function fixTrapRaise(s) {
  if (!isObj(s?.settings) || s.settings.trapRaise) return s;
  s.settings.trapRaise = true;
  for (const p of [s.program, ...Object.values(s.paused).map((x) => x.program)]) {
    if (p.id !== 'amplify') continue;
    for (const w of p.weeks) for (const d of w.days) for (const i of dayItems(d.blocks)) {
      if (i.ex !== 'incline-row' || i.key !== 'metabolic-6') continue;
      i.ex = 'trap-raise';
      s.settings.trapRaise = 'fixed';
      s.exercises['trap-raise'] ??= clone(EXERCISES['trap-raise']);
    }
  }
  return s;
}
/** Reads saved text from this version or an older one. Throws when it can't be used. */
export function readState(raw) {
  const s = JSON.parse(raw);
  if (s?.app !== 'liftbook' || s.v !== 1) return fixTrapRaise(checkState(s));
  let next;
  try { next = fromV1(s); } catch { must(false, 'it is damaged'); }
  return fixTrapRaise(checkState(next));
}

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
    && (i.rest === null || amount(i.rest)) && (i.gap === undefined || text(i.gap)) && Array.isArray(i.sets) && i.sets.length > 0 && i.sets.every(setOk)));
  const target = (t) => text(t) && (isTarget(t) || /^\d+$/.test(t));
  const programOk = (p) => isObj(p) && text(p.id) && text(p.level) && !!programInfo(p.id)?.levels[p.level] && text(p.name) && Array.isArray(p.weeks) && p.weeks.length > 0
    && p.weeks.every((w) => isObj(w) && (w.phase === undefined || text(w.phase)) && Array.isArray(w.days) && w.days.length === 7 && w.days.every((d) =>
      isObj(d) && text(d.id) && text(d.name) && text(d.focus) && amount(d.mins) && typeof d.rest === 'boolean' && blocksOk(d.blocks, target)));
  must(programOk(s.program), 'the program is damaged');
  must(isObj(s.paused) && Object.entries(s.paused).every(([key, p]) => isObj(p) && programOk(p.program) && key === keyOf(p.program.id, p.program.level) && key !== activeKey(s)
    && isDay(p.startDate) && isDay(p.pausedOn) && Number.isInteger(p.run) && typeof p.ahead === 'boolean'), 'a paused program is damaged');
  must(Array.isArray(s.sessions) && s.sessions.every((x) => isObj(x) && text(x.id) && text(x.prog) && text(x.name) && isDay(x.date) && amount(x.startedAt)
    && (x.finishedAt === null || amount(x.finishedAt)) && Number.isInteger(x.run) && amount(x.week) && Number.isInteger(x.week) && amount(x.day) && Number.isInteger(x.day)
    && blocksOk(x.blocks, (y) => isObj(y) && target(y.t) && text(y.w) && text(y.r) && typeof y.done === 'boolean')), 'workouts are damaged');
  must(new Set(s.sessions.map((x) => x.id)).size === s.sessions.length, 'workouts are damaged');
  must(s.activeId === null || s.sessions.some((x) => x.id === s.activeId), 'the open workout is missing');
  must(s.timer === null || (isObj(s.timer) && amount(s.timer.end) && amount(s.timer.total) && text(s.timer.label)), 'the timer is damaged');
  must(Array.isArray(s.weighIns) && s.weighIns.every((x) => isObj(x) && isDay(x.date) && amount(x.lb)), 'weigh-ins are damaged');
  const foodOk = (x) => isObj(x) && text(x.id) && text(x.name) && ['cal', 'p', 'c', 'f'].every((k) => amount(x[k]));
  must(Array.isArray(s.meals) && s.meals.every(foodOk) && Array.isArray(s.foods) && s.foods.every((x) => foodOk(x) && isDay(x.date) && (x.hour === undefined || (Number.isInteger(x.hour) && x.hour >= 0 && x.hour < 24))), 'food is damaged');
  return s;
}
export function parseBackup(raw) {
  try { return readState(raw); } catch (e) {
    throw e instanceof SyntaxError ? new Error("This backup can't be used: it is not a Liftbook file.") : e;
  }
}
