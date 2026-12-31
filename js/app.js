// Starts the app: loads saved data, connects taps and typing to actions, keeps the app available offline.
import { app, actions, inputs, views, render, go } from './core.js';
import * as store from './store.js';
import { html, icon, closeSheet, confirmYes, clearToast, toast } from './ui.js';
import { isoDay } from './logic.js';
import { tick } from './timer.js';
import { loadPhotos } from './pictures.js';
import './views/exercise.js';
import './views/today.js';
import './views/workout.js';
import './views/program.js';
import './views/programs.js';
import { showHour } from './views/food.js';
import './views/progress.js';
import './views/logs.js';
import { importFile, importPictures, saveSetting } from './views/settings.js';

const TABS = [['today', 'Training', 'dumbbell'], ['food', 'Nutrition', 'food'], ['progress', 'Progress', 'progress'], ['more', 'More', 'layers']];
views.tabs = (name) => {
  const el = document.getElementById('tabs');
  el.hidden = !TABS.some(([id]) => id === name);
  document.body.classList.toggle('has-tabs', !el.hidden);
  el.innerHTML = html`${TABS.map(([id, label, ic]) => html`<button data-act="tab" data-tab="${id}" aria-label="${label}" ${id === name ? html`aria-current="page"` : ''}>${icon(ic)}</button>`)}`;
};
actions.tab = (el) => {
  // Tapping the open tab again goes back to today's date.
  if (el.dataset.tab === app.ui.tab && !el.dataset.keep && !app.ui.view) Object.assign(app.ui, { week: null, day: null, foodDate: null });
  go(el.dataset.tab);
  if (el.dataset.tab === 'food') showHour();
};
Object.assign(actions, { closeSheet, confirmYes, clearToast });

const finishEdit = (leaving) => {
  const box = document.activeElement;
  if (box?.dataset?.in === 'set') inputs.saveEdit(box, leaving);
  if (box?.dataset?.in === 'setting') box.blur();
};
// Not "change": the browser skips that event when the number ends up the same as when the box was opened.
document.addEventListener('focusout', (ev) => { if (ev.target.dataset?.in === 'set') inputs.saveEdit(ev.target); });
document.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-act]');
  // iPhone can keep the box focused when a button is tapped, so finish the edit before the screen redraws.
  // The timer buttons redraw nothing, so typing can simply go on.
  if (el && !el.closest('#timer')) finishEdit();
  if (el && !el.disabled) actions[el.dataset.act](el, ev);
});
document.addEventListener('input', (ev) => {
  const el = ev.target;
  el.removeAttribute('aria-invalid');
  if (['set', 'note', 'dayName', 'filter', 'findMuscle'].includes(el.dataset.in)) inputs[el.dataset.in](el);
});
document.addEventListener('change', (ev) => {
  const el = ev.target;
  if (el.dataset.in === 'importFile') importFile(el);
  if (el.dataset.in === 'photo') inputs.photo(el);
  if (el.dataset.in === 'pictures') importPictures(el);
  if (el.dataset.in === 'foodDate') inputs.foodDate(el);
  if (['setting', 'startDate'].includes(el.dataset.in)) {
    const problem = saveSetting(el);
    if (problem) { el.setAttribute('aria-invalid', 'true'); toast(problem); }
  }
});
for (const type of ['pointerdown', 'pointermove']) {
  document.addEventListener(type, (ev) => { const c = ev.target.closest?.('.chart'); if (c) inputs.chart(c, ev); });
}
document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape') closeSheet();
  if (ev.key === 'Enter' && ev.target.matches('input')) ev.target.blur();
});

/* ---------- keep the screen on during a workout ---------- */
/** The open workout, also while an exercise page lies on top of it. */
const workoutView = () => { const v = app.ui.view?.back?.view ?? app.ui.view; return v?.type === 'workout' ? v : null; };
let lock = null;
async function keepAwake() {
  const want = document.visibilityState === 'visible' && !!app.state?.activeId && workoutView()?.id === app.state.activeId;
  if (want && (!lock || lock.released)) lock = await navigator.wakeLock?.request('screen').catch(() => null);
  else if (!want && lock) { lock.release(); lock = null; }
}

/* ---------- coming back to the app, or a change from another window ---------- */
let drawnDay = isoDay();
/** True while saved data can't be read: nothing may be opened or saved over it. */
let blocked = false;
function refresh() {
  if (blocked) return;
  const newer = store.newerCopy(app.state?.rev ?? -1);
  if (!app.state && !newer) return;
  if (newer) app.state = newer;
  if (newer || drawnDay !== isoDay()) {
    if (app.ui.view?.type !== 'day') render();
    drawnDay = isoDay();
  }
  tick();
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') refresh(); else finishEdit(false); });
window.addEventListener('storage', (ev) => { if (store.isStateKey(ev.key)) refresh(); });

/* ---------- offline ---------- */
let updating = null;
/** Offers a new version, but never on top of a workout or another message. */
function offerUpdate() {
  if (workoutView() && document.querySelector('#toast [data-act=update]')) clearToast();
  if (!updating || document.getElementById('toast').childElementCount || workoutView()) return;
  toast('A new version is ready', { act: 'update', label: 'Update', stay: true });
}
let asked = false;
actions.update = () => { asked = true; updating?.postMessage('update'); };
async function setUpOffline() {
  if (!('serviceWorker' in navigator)) return;
  const hadOne = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadOne || asked) location.reload(); });
  const reg = await navigator.serviceWorker.register('sw.js');
  const offer = (worker) => {
    if (!worker || !navigator.serviceWorker.controller) return;
    updating = worker;
  };
  offer(reg.waiting);
  reg.addEventListener('updatefound', () => {
    const w = reg.installing;
    w.addEventListener('statechange', () => { if (w.state === 'installed') offer(w); });
  });
}

function showProblem(raw) {
  blocked = true;
  document.getElementById('app').innerHTML = html`<div class="setup"><h1>Your saved data could not be opened</h1>
    <p class="muted">Nothing has been deleted or changed. Close the app fully and open it again.${raw ? ' If this keeps happening, save the copy below before doing anything else.' : ''}</p>
    <button class="btn" data-act="reload">Try again</button>${raw && html`<button class="btn quiet" data-act="saveRaw">Save a copy of the data</button>`}</div>`;
  actions.saveRaw = () => {
    const file = new File([raw], 'liftbook-recovered.json', { type: 'application/json' });
    if (navigator.canShare?.({ files: [file] })) navigator.share({ files: [file] }).catch(() => {});
    else Object.assign(document.createElement('a'), { href: URL.createObjectURL(file), download: file.name }).click();
  };
}
actions.reload = () => location.reload();

const { state, problem, raw } = await store.load();
if (problem) showProblem(raw);
else {
  app.state = state;
  // Closed in the middle of a workout: go straight back to it.
  if (state?.activeId) app.ui.view = { type: 'workout', id: state.activeId };
  render();
  loadPhotos().catch(() => { /* no photos: the drawings still show */ });
  setInterval(() => { tick(); keepAwake(); offerUpdate(); }, 250);
  if (state) store.askToKeep();
}
setUpOffline().catch(() => { /* first open without a connection: the app still runs, it just isn't stored yet */ });
