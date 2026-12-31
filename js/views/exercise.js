// The exercise page: large picture, muscles, instructions, records, past logs, note, own photo and swap.
import { app, actions, commit, inputs, openView, render, views } from '../core.js';
import { html, icon, openSheet, toast } from '../ui.js';
import * as L from '../logic.js';
import { TIPS } from '../program.js';
import { GUIDE } from '../guide.js';
import { muscleIcon } from '../muscles.js';
import { addPhoto, art, photoButtons, removePhoto } from '../pictures.js';

export const demoUrl = (name) => `https://www.youtube.com/results?search_query=${encodeURIComponent(`${name} exercise form`)}`;

/** Opens the page on top of whatever is on screen, and remembers the exact place to come back to. */
actions.exercise = (el) => {
  const { ex, b, n } = el.dataset;
  openView({ type: 'exercise', id: ex, b, n, back: { view: app.ui.view, y: window.scrollY } });
};
actions.leaveExercise = () => {
  const { view, y } = app.ui.view.back;
  app.ui.view = view;
  render();
  window.scrollTo(0, y);
};

const tile = (kind) => (name) => html`<div>${muscleIcon(name)}<b>${name}</b><small>${kind}</small></div>`;
const muscles = ({ primary, secondary }) => html`<h3>Muscle Groups</h3>
  <div class="muscles">${primary.map(tile('Primary'))}${secondary.length > 0 && html`<i></i>`}${secondary.map(tile('Secondary'))}</div>`;

/** Note, own photo and swap: at the end of the page, and behind the "…" button of a workout. */
const extras = (ex, b, n) => html`${photoButtons(ex)}
  <label>Your note<textarea data-in="note" data-ex="${ex}" rows="2" maxlength="500" placeholder="Seat height, grip, how it felt">${app.state.exercises[ex].note}</textarea></label>
  ${b !== undefined && html`<button class="btn quiet" data-act="swapHere" data-b="${b}" data-n="${n}">Swap exercise</button>`}`;

views.exercise = () => {
  const { id, b, n } = app.ui.view;
  const e = app.state.exercises[id];
  const guide = GUIDE.get(id);
  return html`${art(id, e.name)}
    <header class="xbar"><button class="round" data-act="leaveExercise" aria-label="Back">${icon('back')}</button><span></span>
      <button class="glass" data-act="records" data-ex="${id}">${icon('chart')}PRs</button><button class="glass" data-act="pastLogs" data-ex="${id}">${icon('book')}Logs</button>
      <a class="round" href="${demoUrl(e.name)}" target="_blank" rel="noopener noreferrer" aria-label="Find a demo of ${e.name} on YouTube">${icon('play')}</a></header>
    <div class="xbody"><h1>${e.name}</h1>
      ${guide && muscles(guide)}
      <p class="rule"><span>Instructions</span></p>
      ${TIPS[id] && html`<p class="safety">${TIPS[id]}</p>`}
      ${guide ? html`<ol class="how">${guide.steps.map((s) => html`<li>${s}</li>`)}</ol>` : html`<p class="muted">No instructions for this one yet. The play button at the top searches YouTube for a demo.</p>`}
      ${extras(id, b, n)}</div>`;
};
actions.exerciseMore = (el) => { const { ex, b, n } = el.dataset; openSheet(app.state.exercises[ex].name, extras(ex, b, n)); };
/** The swap sheet belongs to the workout, so go back there first. */
actions.swapHere = (el) => {
  if (app.ui.view.type === 'exercise') actions.leaveExercise();
  actions.swapSheet(el);
};

actions.records = (el) => {
  const list = L.records(app.state, el.dataset.ex);
  openSheet('Personal records', list.length ? html`<div class="card list">${list.map(([label, value, date]) => html`<div class="row"><span class="grow"><b>${label}</b><small>${L.formatDay(date)}</small></span><b>${value}</b></div>`)}</div>`
    : html`<p class="muted">Your best sets will show here after you log them.</p>`);
};
actions.pastLogs = (el) => {
  const { ex } = el.dataset;
  const past = app.state.sessions.flatMap((s) => L.dayItems(s.blocks).filter((i) => i.ex === ex && i.sets.some((x) => x.done)).map((i) => ({ s, i })))
    .sort((a, z) => z.s.startedAt - a.s.startedAt);
  openSheet('Past logs', past.length ? past.map(({ s, i }) => html`<div class="hist"><b>${L.formatDay(s.date)}</b><span>${L.doneSets(i).map((x) => `${x.w ? `${x.w}×` : ''}${x.r}${i.unit === 'sec' ? ' s' : ''}`).join(', ')}</span></div>`)
    : html`<p class="muted">Your sets will show here after you log them.</p>`);
};

inputs.photo = (el) => {
  const [file] = el.files;
  el.value = ''; // so the same photo can be picked again after a problem
  if (file) addPhoto(el.dataset.ex, file).catch(() => toast('That photo could not be saved. Try another one.'));
};
actions.removePhoto = (el) => removePhoto(el.dataset.ex).catch(() => toast('The photo could not be removed. Try again.'));
inputs.note = (el) => commit((st) => { st.exercises[el.dataset.ex].note = el.value; }, false);
