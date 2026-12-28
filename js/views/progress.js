// Progress: bodyweight chart, best lifts and past workouts.
import { app, actions, commit, inputs, views } from '../core.js';
import { html, icon, openSheet, closeSheet, field, fieldError } from '../ui.js';
import * as L from '../logic.js';
import { programInfo } from '../catalog.js';

const W = 340;
const H = 150;
const PAD = { l: 34, r: 14, t: 12, b: 22 };

/** One line, one scale. Drag or tap to read any point; the list behind "All weigh-ins" has every number. */
function weightChart(points) {
  const lbs = points.map((p) => p.lb);
  const lo = Math.floor(Math.min(...lbs) - 1);
  const hi = Math.ceil(Math.max(...lbs) + 1);
  const span = Math.max(1, L.daysBetween(points[0].date, points.at(-1).date));
  const x = (p) => (points.length === 1 ? (PAD.l + W - PAD.r) / 2 : PAD.l + (L.daysBetween(points[0].date, p.date) / span) * (W - PAD.l - PAD.r));
  const y = (v) => PAD.t + ((hi - v) / (hi - lo)) * (H - PAD.t - PAD.b);
  const xy = points.map((p) => [x(p).toFixed(1), y(p.lb).toFixed(1)]);
  const md = { month: 'short', day: 'numeric' };
  return html`<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Bodyweight from ${L.fmt(points[0].lb)} to ${L.fmt(points.at(-1).lb)} pounds"
      data-points="${JSON.stringify(points.map((p, i) => ({ x: +xy[i][0], y: +xy[i][1], t: `${L.fmt(p.lb)} lb · ${L.formatDay(p.date, md)}` })))}">
    ${[hi, (hi + lo) / 2, lo].map((v) => html`<line class="grid" x1="${PAD.l}" x2="${W - PAD.r}" y1="${y(v)}" y2="${y(v)}"/><text x="${PAD.l - 6}" y="${y(v) + 4}" text-anchor="end">${L.fmt(v)}</text>`)}
    <polyline points="${xy.map((p) => p.join()).join(' ')}"/>
    <line class="cross" y1="${PAD.t}" y2="${H - PAD.b}" x1="${xy.at(-1)[0]}" x2="${xy.at(-1)[0]}" visibility="hidden"/>
    <circle cx="${xy.at(-1)[0]}" cy="${xy.at(-1)[1]}" r="4.5"/>
    ${points.length > 1 && html`<text x="${PAD.l}" y="${H - 5}">${L.formatDay(points[0].date, md)}</text>`}
    <text x="${points.length > 1 ? W - PAD.r : xy[0][0]}" y="${H - 5}" text-anchor="${points.length > 1 ? 'end' : 'middle'}">${L.formatDay(points.at(-1).date, md)}</text></svg>`;
}
/** Moves the marker to the nearest weigh-in under the finger. */
inputs.chart = (svg, ev) => {
  const box = svg.getBoundingClientRect();
  const px = ((ev.clientX - box.left) / box.width) * W;
  const p = JSON.parse(svg.dataset.points).reduce((a, b) => (Math.abs(b.x - px) < Math.abs(a.x - px) ? b : a));
  const c = svg.querySelector('circle');
  const l = svg.querySelector('.cross');
  c.setAttribute('cx', p.x); c.setAttribute('cy', p.y);
  l.setAttribute('x1', p.x); l.setAttribute('x2', p.x); l.setAttribute('visibility', 'visible');
  document.getElementById('picked').textContent = p.t;
};

const weighInRow = (w) => html`<button class="row" data-act="weighSheet" data-date="${w.date}"><span class="grow">${L.formatDay(w.date)}</span><b>${L.fmt(w.lb)} lb</b></button>`;

views.progress = () => {
  const { state } = app;
  const weights = state.weighIns;
  const now = weights.at(-1);
  const change = weights.length > 1 ? now.lb - weights[0].lb : 0;
  const best = L.bestLifts(state);
  const past = state.sessions.filter((s) => s.finishedAt).sort((a, b) => b.startedAt - a.startedAt);
  return html`<header class="top"><div><small>Your numbers</small><h1>Progress</h1></div><button class="round" data-act="settings" aria-label="Settings">${icon('gear')}</button></header>
    <section class="card"><div class="cardhead"><div><small>Bodyweight</small><b class="big">${now ? html`${L.fmt(now.lb)} <span>lb</span>` : '–'}</b>
        <small id="picked">${weights.length > 1 ? `${change > 0 ? '+' : change < 0 ? '−' : ''}${L.fmt(Math.abs(change))} lb since ${L.formatDay(weights[0].date, { month: 'short', day: 'numeric' })}` : now ? L.formatDay(now.date) : 'No weigh-ins yet'}</small></div>
      <button class="pill" data-act="weighSheet">Log weight</button></div>
      ${now && weightChart(weights)}
      ${now && html`<button class="linkbtn" data-act="allWeighIns">All weigh-ins</button>`}</section>
    <div class="tiles card"><div><b>${past.length}</b><small>Workouts</small></div><div><b>${L.fmt(past.reduce((n, s) => n + L.sessionProgress(s).done, 0))}</b><small>Sets</small></div><div><b>${L.fmt(past.reduce((n, s) => n + L.sessionVolume(s), 0))}</b><small>lb lifted</small></div></div>
    <h3>Best lifts</h3>
    ${best.length ? html`<div class="card list">${best.map((b) => html`<button class="row" data-act="exercise" data-ex="${b.ex}"><span class="grow"><b>${state.exercises[b.ex].name}</b><small>${L.formatDay(b.date)}</small></span><b>${b.w ? `${L.fmt(b.w)} × ${b.r}` : `${b.r} reps`}</b></button>`)}</div>`
      : html`<p class="card muted">Your heaviest set for each exercise will show here.</p>`}
    <h3>Workouts</h3>
    ${past.length ? html`<div class="card list">${past.map((s) => html`<button class="row" data-act="openSession" data-id="${s.id}"><span class="grow"><b>${s.name}</b><small>${L.formatDay(s.date)} · ${programInfo(s.prog.split('/')[0])?.name ?? 'Program'}, week ${s.week + 1}</small></span><small>${L.sessionProgress(s).done} sets</small>${icon('next')}</button>`)}</div>`
      : html`<p class="card muted">Finished workouts will show here. You can open and fix them later.</p>`}`;
};
actions.allWeighIns = () => openSheet('Weigh-ins', html`<div class="card list">${app.state.weighIns.toReversed().map(weighInRow)}</div>`);
actions.weighSheet = (el) => {
  const old = app.state.weighIns.find((w) => w.date === el.dataset.date);
  openSheet(old ? 'Edit weigh-in' : 'Log weight', html`<div class="two"><label>Weight (lb)<input name="lb" inputmode="decimal" autocomplete="off" maxlength="6" value="${old?.lb ?? ''}"></label>
      <label>Date<input name="wdate" type="date" max="${L.isoDay()}" value="${old?.date ?? L.isoDay()}"></label></div>
    <button class="btn" data-act="keepWeight" data-old="${old?.date}">Save</button>
    ${old && html`<button class="btn quiet red" data-act="deleteWeight" data-date="${old.date}">Delete</button>`}`);
};
export function putWeight(st, date, lb) {
  st.weighIns = [...st.weighIns.filter((w) => w.date !== date), { date, lb }].sort((a, b) => (a.date < b.date ? -1 : 1));
}
actions.keepWeight = (el) => {
  const lb = L.num(field('lb'));
  const date = field('wdate');
  if (!lb || lb > 1500) return fieldError('lb', 'Enter your weight in lb');
  if (!L.isDay(date) || date > L.isoDay()) return fieldError('wdate', 'Pick today or an earlier date');
  closeSheet();
  commit((st) => { st.weighIns = st.weighIns.filter((w) => w.date !== el.dataset.old); putWeight(st, date, lb); });
};
actions.deleteWeight = (el) => { closeSheet(); commit((st) => { st.weighIns = st.weighIns.filter((w) => w.date !== el.dataset.date); }); };
