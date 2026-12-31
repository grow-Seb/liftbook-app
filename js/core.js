// The one place that holds the app's state, saves it and redraws the screen.
import * as store from './store.js';
import { activeKey } from './logic.js';

export const app = {
  state: null,
  /** Which tab and which full-screen view is open. Not saved. */
  ui: { tab: 'today', view: null, week: null, day: null, foodDate: null },
};
export const actions = {};
export const inputs = {};
export const views = {};

const app$ = () => document.getElementById('app');
let lastPlace = '';

export function render() {
  const { ui, state } = app;
  // Another window may have removed the workout that is open here.
  if (ui.view?.type === 'workout' && !state.sessions.some((s) => s.id === ui.view.id)) ui.view = null;
  if (ui.view?.type === 'exercise' && !state.exercises[ui.view.id]) ui.view = null;
  // Another window may have switched programs: an open day editor belongs to the old one.
  if (ui.view?.type === 'day' && ui.view.prog !== activeKey(state)) ui.view = null;
  const name = !state ? 'setup' : ui.view?.type ?? ui.tab;
  const place = `${name}:${ui.view?.id ?? ''}`;
  const y = window.scrollY;
  app$().innerHTML = views[name]();
  app$().className = `v-${name}${place === lastPlace ? '' : ' new'}`;
  window.scrollTo(0, place === lastPlace ? y : 0);
  lastPlace = place;
  views.tabs(name);
  views.timer();
}

export function showSaveProblem(ok) {
  const el = document.getElementById('warning');
  el.hidden = ok;
  if (!ok) el.textContent = 'Not saved. This phone is refusing to store data. Free up space, then log one more set to try again.';
}

/** Changes the state and saves at once. Pass draw=false while someone is typing. */
export function commit(change, draw = true) {
  const newer = store.newerCopy(app.state.rev);
  if (newer) app.state = newer;
  change(app.state);
  store.save(app.state, showSaveProblem);
  if (draw) render();
}
/** Replaces everything (first setup, import, undo) while keeping the save counter moving forward. */
export function replaceState(next) {
  next.rev = Math.max(next.rev, app.state?.rev ?? 0, store.savedRev());
  app.state = next;
  store.save(app.state, showSaveProblem);
}
export function go(tab) { Object.assign(app.ui, { tab, view: null }); render(); }
export function openView(view) { app.ui.view = view; render(); }
