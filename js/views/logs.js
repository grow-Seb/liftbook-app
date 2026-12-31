// Workout logs, the calendar and the exercise library.
import { app, actions, inputs, openView, render, views } from '../core.js';
import { html, icon, openSheet } from '../ui.js';
import * as L from '../logic.js';
import { programInfo } from '../catalog.js';
import { shot } from '../pictures.js';
import { GUIDE } from '../guide.js';
import { MUSCLES, muscleIcon } from '../muscles.js';

const bar = html`<header class="bar"><button class="round" data-act="leaveList" aria-label="Back">${icon('back')}</button></header>`;
actions.leaveList = () => { app.ui.view = null; actions.tab({ dataset: { tab: app.ui.tab, keep: '1' } }); };
const search = (placeholder) => html`<label class="search">${icon('search')}<input data-in="filter" type="search" placeholder="${placeholder}" aria-label="${placeholder}" autocomplete="off" enterkeyhint="search" value="${app.ui.view.q ?? ''}"></label>`;
const matches = (text) => (app.ui.view?.q ?? '').toLowerCase().split(/\s+/).filter(Boolean).every((w) => text.includes(w));
/** Hides the rows that don't contain what was typed. The view remembers it, so coming back shows the same list. */
inputs.filter = (el) => {
  app.ui.view.q = el.value;
  document.querySelectorAll('#app [data-find]').forEach((row) => { row.hidden = !matches(row.dataset.find); });
};
const findable = (text) => html`data-find="${text}" ${matches(text) ? '' : 'hidden'}`;
const empty = (ic, title, body) => html`<div class="empty">${icon(ic)}<b>${title}</b><p class="muted">${body}</p></div>`;

export const finished = (state) => state.sessions.filter((s) => s.finishedAt).sort((a, b) => b.startedAt - a.startedAt);
export const sessionRow = (s) => {
  const program = programInfo(s.prog.split('/')[0])?.name ?? 'Program';
  return html`<button class="row" data-act="openSession" data-id="${s.id}" ${findable(`${s.name} ${program} ${L.formatDay(s.date)}`.toLowerCase())}><span class="grow"><b>${s.name}</b><small>${L.formatDay(s.date)} · ${program}, week ${s.week + 1}</small></span><small>${L.sessionProgress(s).done} sets</small>${icon('next')}</button>`;
};
actions.logs = () => openView({ type: 'logs' });
views.logs = () => {
  const past = finished(app.state);
  return html`${bar}<h2>Workout logs</h2>${search('Search')}
    ${past.length ? html`<div class="card list">${past.map(sessionRow)}</div>` : empty('calendar', 'No history yet', 'Your workouts will show here once you finish one.')}`;
};

actions.library = () => openView({ type: 'library', muscles: [] });
/** The library's exercises that train any of the picked muscles. */
function picked() {
  const { muscles } = app.ui.view;
  const trains = (id) => { const g = GUIDE.get(id); return !!g && [...g.primary, ...g.secondary].some((m) => muscles.includes(m)); };
  return Object.entries(app.state.exercises).filter(([id]) => !muscles.length || trains(id)).sort(([, a], [, b]) => a.name.localeCompare(b.name));
}
views.library = () => {
  const { muscles } = app.ui.view;
  return html`${bar}<h2>Exercise library</h2><div class="finder">${search('Search exercises')}<button class="round ${muscles.length ? 'solid' : ''}" data-act="muscleFilter" aria-label="Filter by muscle">${icon('filter')}</button></div>
    ${muscles.length > 0 && html`<div class="title"><small>${muscles.join(', ')}</small><button class="textbtn" data-act="clearMuscles">Clear</button></div>`}
    <div class="links">${picked().map(([id, e]) => html`<button class="row" data-act="exercise" data-ex="${id}" ${findable(e.name.toLowerCase())}>${shot(id, 'small')}<span class="grow"><b>${e.name}</b></span>${icon('next')}</button>`)}</div>`;
};
const results = () => { const n = picked().filter(([, e]) => matches(e.name.toLowerCase())).length; return `Show ${n} exercise${n === 1 ? '' : 's'}`; };
actions.muscleFilter = () => {
  const { muscles } = app.ui.view;
  openSheet('Filter by muscle', html`<label class="search">${icon('search')}<input data-in="findMuscle" type="search" placeholder="Search muscles" aria-label="Search muscles" autocomplete="off" enterkeyhint="search"></label>
    <div class="title"><small id="pickedCount">${muscles.length} selected</small><button class="textbtn" data-act="clearMuscles">Clear all</button></div>
    <div class="card list mlist">${MUSCLES.map((m) => html`<button class="row" data-act="pickMuscle" data-muscle="${m}" aria-pressed="${muscles.includes(m)}">${muscleIcon(m)}<span class="grow">${m}</span>${icon('check')}</button>`)}</div>
    <div class="savebar"><button class="btn" data-act="closeSheet" id="showResults">${results()}</button></div>`);
};
inputs.findMuscle = (el) => document.querySelectorAll('.mlist .row').forEach((r) => { r.hidden = !r.dataset.muscle.toLowerCase().includes(el.value.trim().toLowerCase()); });
/** Applies at once: the list behind the sheet changes with every tap. */
function setMuscles(list) {
  app.ui.view.muscles = list;
  render();
  if (!document.querySelector('.mlist')) return;
  document.querySelectorAll('.mlist .row').forEach((r) => r.setAttribute('aria-pressed', list.includes(r.dataset.muscle)));
  document.getElementById('pickedCount').textContent = `${list.length} selected`;
  document.getElementById('showResults').textContent = results();
}
actions.pickMuscle = (el) => {
  const { muscles } = app.ui.view;
  const m = el.dataset.muscle;
  setMuscles(muscles.includes(m) ? muscles.filter((x) => x !== m) : [...muscles, m]);
};
actions.clearMuscles = () => setMuscles([]);

/** Every month the active program touches. Green: done. White: planned. Orange: missed. */
actions.calendar = () => openView({ type: 'calendar' });
views.calendar = () => {
  const { state } = app;
  const today = L.isoDay();
  const marks = new Map();
  state.program.weeks.forEach((w, wi) => w.days.forEach((d, di) => {
    const date = L.dateForSlot(state.settings.startDate, wi, di);
    if (!d.rest && !L.sessionForSlot(state, wi, di)) marks.set(date, date < today ? 'missed' : 'planned');
  }));
  finished(state).forEach((s) => marks.set(s.date, 'done'));
  const last = L.dateForSlot(state.settings.startDate, state.program.weeks.length - 1, 6);
  const months = [];
  for (let m = `${(state.settings.startDate < today ? state.settings.startDate : today).slice(0, 7)}-01`; m <= (last > today ? last : today); m = `${L.addDays(m, 32).slice(0, 7)}-01`) months.push(m);
  return html`${bar}<h2>Calendar</h2>${months.map((m) => {
    const first = L.addDays(m, -((new Date(`${m}T12:00`).getDay() + 6) % 7));
    const length = Math.ceil((L.daysBetween(first, L.addDays(m, 27)) + 1) / 7);
    const cells = Array.from({ length: 6 * 7 }, (_, i) => L.addDays(first, i)).slice(0, (length + 2) * 7).filter((d, i, a) => a.slice(i - (i % 7), i - (i % 7) + 7).some((x) => x.startsWith(m.slice(0, 7))));
    return html`<section class="month"><h3>${L.formatDay(m, { month: 'long', year: 'numeric' })}</h3><div class="grid7">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => html`<small>${d}</small>`)}
      ${cells.map((d) => { const mine = d.startsWith(m.slice(0, 7)); const mark = mine && marks.get(d); return html`<span class="${mine ? '' : 'out'} ${mine && d === today ? 'today' : ''} ${mark || ''}" ${mark && html`aria-label="${L.formatDay(d)}, ${mark}"`}>${+d.slice(8)}<i></i></span>`; })}</div></section>`;
  })}<p class="legend"><span class="done"><i></i>Completed</span><span class="planned"><i></i>Scheduled</span><span class="missed"><i></i>Missed</span></p>`;
};
