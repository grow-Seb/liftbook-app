// First setup, settings, and backup export / import.
import { app, actions, commit, go, openView, render, replaceState, views } from '../core.js';
import { html, icon, confirmSheet, openSheet, closeSheet, field, fieldError, toast } from '../ui.js';
import * as L from '../logic.js';
import * as store from '../store.js';
import { putWeight } from './progress.js';
import { addTemporary, removeTemporary, temporaryCount } from '../pictures.js';

const installed = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const isPhone = () => /iPhone|iPad|iPod/.test(navigator.userAgent);
let skipInstall = false;
const TARGETS = [['cal', 'Calories'], ['p', 'Protein (g)'], ['c', 'Carbs (g)'], ['f', 'Fat (g)']];

const targetField = (k, label, value) => html`<label>${label}<input name="${k}" inputmode="numeric" autocomplete="off" maxlength="5" value="${value}"></label>`;
/** The four targets on screen, or null after pointing at the one that is not a whole number. */
function readTargets() {
  const targets = {};
  for (const [k] of TARGETS) {
    targets[k] = L.num(field(k));
    if (!Number.isInteger(targets[k])) { fieldError(k, 'Use a whole number'); return null; }
  }
  return targets;
}

const importButton = html`<label class="btn quiet file">Import a backup<input type="file" accept=".json,application/json" data-in="importFile"></label>`;

views.setup = () => (isPhone() && !installed() && !skipInstall
  ? html`<div class="setup"><div class="logo">${icon('dumbbell')}</div><h1>Put Liftbook on your Home Screen</h1>
      <p class="muted">Do this before you set it up. The Home Screen app keeps its own data, separate from Safari.</p>
      <ol class="card steps"><li>Tap the menu button at the left of Safari's address bar, then <b>Share</b>.</li><li>Tap <b>View More</b>, then <b>Add to Home Screen</b>.</li><li>Keep <b>Open as Web App</b> on, then tap <b>Add</b>.</li><li>Open <b>Liftbook</b> from your Home Screen.</li></ol>
      <button class="btn quiet" data-act="skipInstall">Use it in Safari anyway</button></div>`
  : html`<div class="setup"><div class="logo">${icon('dumbbell')}</div><h1>Set up AMPLIFY</h1>
      <p class="muted">6 weeks, 5 workouts a week. You can switch to another program or change this later.</p>
      <div class="card"><label>Day 1 (Push) is on<input type="date" name="start" value="${L.isoDay()}"></label>
        <label class="switch"><span>My gym has a sled<small>If not, Day 6 uses treadmill walks</small></span><input type="checkbox" name="sled"></label></div>
      <div class="card two"><label>Bodyweight (lb)<input name="lb" inputmode="decimal" autocomplete="off" maxlength="6" placeholder="Optional"></label>
        <label>Weighed on<input type="date" name="wdate" max="${L.isoDay()}" value="${L.isoDay()}"></label></div>
      <h3>Daily food targets</h3>
      <div class="card two">${TARGETS.map(([k, label]) => targetField(k, label, L.DEFAULT_TARGETS[k]))}</div>
      <button class="btn" data-act="finishSetup">Load the program</button>${importButton}</div>`);

actions.skipInstall = () => { skipInstall = true; render(); };
/** Another window may have finished setup already. Opens that data instead of replacing it. */
async function openExisting() {
  const { state, problem } = await store.load();
  if (problem) toast('Saved data could not be read. Close the app fully and open it again.');
  if (state) {
    app.state = state;
    go('today');
    toast('Your saved data was already here, so it was opened');
  }
  return !!(state || problem);
}
actions.finishSetup = async () => {
  const startDate = field('start');
  const lbText = field('lb').trim();
  const lb = L.num(lbText);
  const date = field('wdate');
  if (!L.isDay(startDate)) return fieldError('start', 'Pick a start date');
  if (lbText && (!lb || lb > 1500)) return fieldError('lb', 'Enter your weight in lb');
  if (lbText && (!L.isDay(date) || date > L.isoDay())) return fieldError('wdate', 'Pick today or an earlier date');
  const targets = readTargets();
  if (!targets) return;
  const st = L.freshState({ startDate, targets, sled: document.querySelector('[name=sled]').checked });
  if (lb) putWeight(st, date, lb);
  if (await openExisting()) return;
  replaceState(st);
  store.askToKeep();
  go('today');
};

/* ---------- More, and the pages behind it ---------- */
const moreRow = (act, ic, title, note = '', part = '') => html`<button class="row" data-act="${act}" data-part="${part}"><span class="tile">${icon(ic)}</span><span class="grow">${title}</span><small>${note}</small>${icon('next')}</button>`;
views.more = () => {
  const { settings: s, program } = app.state;
  return html`<h1 class="moretitle">More</h1>
    <div class="who"><span class="logo">${icon('dumbbell')}</span><div class="grow"><small>Everything stays on this phone</small><b>Liftbook</b></div></div>
    <h4>Training</h4><div class="card list tight">${moreRow('programs', 'list', 'All programs')}${moreRow('settings', 'schedule', 'Program settings', program.name, 'program')}${moreRow('settings', 'bell', 'Rest timer', `${s.restMain} / ${s.restOther} sec`, 'timer')}${moreRow('calendar', 'calendar', 'Calendar')}</div>
    <h4>Nutrition</h4><div class="card list tight">${moreRow('nutrition', 'target', 'Daily targets', `${L.fmt(s.targets.cal)} cal`)}</div>
    <h4>Your data</h4><div class="card list tight">${moreRow('settings', 'save', 'Backup', s.lastBackup ? L.formatDay(s.lastBackup, { month: 'short', day: 'numeric' }) : 'No backup yet', 'backup')}${moreRow('settings', 'dumbbell', 'Exercise pictures', temporaryCount() ? `${temporaryCount()} temporary` : '', 'pictures')}</div>
    <p class="credit"><span>Exercise drawings by <a href="https://github.com/everkinetic/data" target="_blank" rel="noopener noreferrer">Everkinetic</a>, changed to white lines</span><a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a></p>`;
};
actions.settings = (el) => openView({ type: 'settings', id: el.dataset.part, part: el.dataset.part });

const numField = (name, label, value) => html`<label>${label}<input name="${name}" data-in="setting" inputmode="numeric" maxlength="5" autocomplete="off" value="${value}"></label>`;
const PARTS = {
  program: ['Program settings', () => {
    const { settings: s, exercises, program } = app.state;
    const hasSled = JSON.stringify(program).match(/"(sled-pull|sled-push|treadmill-back|treadmill-incline)"/);
    return html`<div class="card"><label>Start date (day 1)<input type="date" name="startDate" data-in="startDate" value="${s.startDate}"></label>
      <label class="switch"><span>My gym has a sled<small>Off: ${exercises['treadmill-back'].name} and ${exercises['treadmill-incline'].name}${!hasSled && '. Your current program has no sled work'}</small></span><input type="checkbox" data-act="toggleSled" ${s.sled ? 'checked' : ''}></label></div>
      <button class="btn quiet" data-act="restart">Start again from week 1</button>`;
  }],
  timer: ['Rest timer', () => {
    const { settings: s } = app.state;
    return html`<div class="card"><div class="two">${numField('restMain', 'Main lifts (sec)', s.restMain)}${numField('restOther', 'Everything else (sec)', s.restOther)}</div>
      <label class="switch"><span>Sound when rest ends<small>Only while Liftbook is open on screen</small></span><input type="checkbox" data-act="toggleSound" ${s.sound ? 'checked' : ''}></label></div>`;
  }],
  pictures: ['Exercise pictures', () => {
    const n = temporaryCount();
    return html`<p class="muted">Temporary pictures stay on this phone only. They are not in the app’s public files or in your backup. Your own photo always replaces one.</p>
      <div class="card"><div class="row"><span class="grow"><b>Temporary pictures</b><small>${n ? 'On this phone' : 'None on this phone'}</small></span><b>${n}</b></div></div>
      <label class="btn ${n ? 'quiet' : ''} file">Add from a file<input type="file" accept=".json,application/json" data-in="pictures"></label>
      ${n > 0 && html`<button class="btn danger" data-act="removePictures">Remove all temporary pictures</button>`}`;
  }],
  backup: ['Backup', () => {
    const { settings: s } = app.state;
    return html`<p class="muted">Your data is only on this phone. Deleting the app deletes it, so save a copy to Files or iCloud Drive every week. Exercise pictures are not in the backup. ${s.lastBackup ? `Last backup: ${L.formatDay(s.lastBackup)}.` : 'No backup yet.'}</p>
      <button class="btn" data-act="exportBackup">Export a backup</button>${importButton}
      ${store.readUndo() && html`<button class="btn quiet" data-act="undoImport">Undo last import</button>`}
      ${s.trapRaise === 'fixed' && html`<button class="btn quiet" data-act="exportBeforeFix">Save the copy from before the Day 6 correction</button>`}
      ${s.upgraded && html`<button class="btn quiet" data-act="exportBefore">Save the copy from before the programs update</button>`}`;
  }],
};
views.settings = () => {
  const [title, body] = PARTS[app.ui.view.part];
  return html`<header class="bar"><button class="round" data-act="leaveList" aria-label="Back">${icon('back')}</button></header><h2>${title}</h2>${body()}`;
};
/** Daily targets: Done checks and saves all four, closing the sheet any other way changes nothing. */
actions.targetSheet = () => openSheet('Custom macros', html`<div class="two">${TARGETS.map(([k, label]) => targetField(k, label, app.state.settings.targets[k]))}</div><button class="btn" data-act="doneTargets">Done</button>`);
actions.doneTargets = () => {
  const targets = readTargets();
  if (!targets) return;
  closeSheet();
  commit((st) => { st.settings.targets = targets; });
};
actions.toggleSled = () => commit((st) => L.setSled(st, !st.settings.sled));
actions.toggleSound = () => commit((st) => { st.settings.sound = !st.settings.sound; });
/** Saves a settings field once it is valid. Returns a message when it is not. */
export function saveSetting(el) {
  if (el.name === 'startDate') {
    if (!L.isDay(el.value)) return 'Pick a start date';
    Object.assign(app.ui, { week: null, day: null });
    commit((st) => { st.settings.startDate = el.value; }, false);
    return null;
  }
  const n = L.num(el.value);
  if (!Number.isInteger(n) || n > 900) return 'Use 0 to 900 seconds';
  commit((st) => { st.settings[el.name] = n; }, false);
  return null;
}
actions.restart = () => openSheet('Start again from week 1', html`<label>New day 1<input type="date" name="newstart" value="${L.isoDay()}"></label>
  <p class="muted">The check marks reset. Your logged workouts, weights and program changes stay.</p><button class="btn" data-act="doRestart">Start again</button>`);
actions.doRestart = () => {
  const d = field('newstart');
  if (!L.isDay(d)) return fieldError('newstart', 'Pick a start date');
  closeSheet();
  Object.assign(app.ui, { week: null, day: null });
  commit((st) => { st.settings.startDate = d; st.settings.run += 1; }, false);
  go('today');
};

/* ---------- temporary pictures ---------- */
const onPictures = () => app.ui.view?.type === 'settings' && app.ui.view.part === 'pictures';
export async function importPictures(input) {
  const [file] = input.files;
  if (!file) return;
  try {
    const n = await addTemporary(await file.text());
    toast(`${n} pictures added`);
  } catch { toast('Those pictures could not be added. Nothing was changed.'); }
  if (onPictures()) render();
}
actions.removePictures = () => confirmSheet({ title: 'Remove temporary pictures?', body: `This removes all ${temporaryCount()} from this phone. Your own photos and your workouts stay.`, yes: 'Remove them', danger: true }, async () => {
  try { await removeTemporary(); toast('Temporary pictures removed'); } catch { toast('They could not be removed. Try again.'); }
  if (onPictures()) render();
});

/* ---------- backup ---------- */
/** Hands a file to the share sheet, or downloads it. → false if it was not saved. */
async function saveFile(name, text) {
  const file = new File([text], name, { type: 'application/json' });
  try {
    if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file] });
    else {
      const url = URL.createObjectURL(file);
      Object.assign(document.createElement('a'), { href: url, download: name }).click();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    }
  } catch (e) {
    toast(e.name === 'AbortError' ? 'Backup cancelled' : 'The backup could not be saved. Try again.');
    return false;
  }
  return true;
}
actions.exportBeforeFix = async () => {
  const raw = await store.readBeforeFix();
  if (!raw) return toast('That copy is no longer on this phone');
  if (await saveFile('liftbook-before-day-6-correction.json', raw)) toast('Copy exported');
};
actions.exportBefore = async () => {
  const raw = await store.readBefore();
  if (!raw) return toast('That copy is no longer on this phone');
  if (await saveFile('liftbook-before-programs.json', raw)) toast('Copy exported');
};
actions.exportBackup = async () => {
  const day = L.isoDay();
  if (!(await saveFile(`liftbook-backup-${day}.json`, JSON.stringify(app.state)))) return;
  commit((st) => { st.settings.lastBackup = day; });
  toast('Backup exported');
};
export async function importFile(input) {
  const file = input.files[0];
  input.value = '';
  if (!file) return;
  let next;
  try { next = L.parseBackup(await file.text()); } catch (e) { return toast(e.message, { act: 'clearToast', label: 'OK' }); }
  const put = () => {
    if (app.state && !store.keepUndo(app.state)) return toast('Not enough free space to import safely. Nothing was changed.');
    replaceState(next);
    Object.assign(app.ui, { week: null, day: null });
    go('today');
    toast('Backup imported');
  };
  if (!app.state) return (await openExisting()) ? undefined : put();
  confirmSheet({ title: 'Replace what is on this phone?', yes: 'Replace with backup',
    body: `The backup has ${next.sessions.length} workouts and ${next.weighIns.length} weigh-ins. This phone has ${app.state.sessions.length} workouts and ${app.state.weighIns.length} weigh-ins. You can undo this under More, Backup.` }, put);
}
actions.undoImport = () => {
  const old = store.readUndo();
  if (!old) return;
  confirmSheet({ title: 'Undo the last import?', body: 'This brings back what was on this phone before the import. Anything logged since then is replaced.', yes: 'Undo import' }, () => {
    if (!store.keepUndo(app.state)) return toast('Not enough free space to undo safely. Nothing was changed.');
    replaceState(old);
    go('today');
    toast('Import undone');
  });
};
