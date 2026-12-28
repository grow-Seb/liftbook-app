// Progress: this week, bodyweight, 30-day habits, lifetime stats, best lifts and past workouts.
import { app, actions, commit, go, inputs, render, views } from '../core.js';
import { html, icon, openSheet, closeSheet, field, fieldError } from '../ui.js';
import * as L from '../logic.js';
import { finished, sessionRow } from './logs.js';
import { shownSlot } from './today.js';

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
const lastDays = (n) => Array.from({ length: n }, (_, i) => L.addDays(L.isoDay(), i - n + 1));
const signed = (n) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${L.fmt(Math.abs(n))}`;
const SHORT = { month: 'short', day: 'numeric' };

/** 30 small squares, oldest first, lit on the days in the set. */
function dotCard(act, title, days, note = '') {
  const week = lastDays(7).filter((d) => days.has(d)).length;
  return html`<button class="card mini" data-act="${act}"><span><b>${title}</b><small>Last 30 days</small></span>
    <span class="dots" role="img" aria-label="${lastDays(30).filter((d) => days.has(d)).length} of the last 30 days">${lastDays(30).map((d) => html`<i class="${days.has(d) ? 'on' : ''}"></i>`)}</span>
    <span class="foot"><b>${week}/7</b><small>${note || 'last 7 days'}</small>${icon('next')}</span></button>`;
}
/** The last seven weigh-ins as a small line. */
function sparkCard(weights) {
  const pts = weights.slice(-7).map((w) => w.lb);
  const lo = Math.min(...pts);
  const hi = Math.max(...pts);
  const at = pts.map((v, i) => [pts.length === 1 ? 126 : 6 + (i / (pts.length - 1)) * 120, hi === lo ? 24 : 6 + ((hi - v) / (hi - lo)) * 30]);
  const line = pts.length === 1 ? [[104, 24], ...at] : at;
  return html`<button class="card mini" data-act="allWeighIns"><span><b>Scale weight</b><small>Last 7 entries</small></span>
    <svg class="spark" viewBox="0 0 132 48" aria-hidden="true"><defs><linearGradient id="fall" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".32"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>${pts.length > 0 && html`<polygon points="${line[0][0]},48 ${line.map((p) => p.join()).join(' ')} ${line.at(-1)[0]},48"/><polyline points="${line.map((p) => p.join()).join(' ')}"/><circle cx="${line.at(-1)[0]}" cy="${line.at(-1)[1]}" r="2.5"/>`}</svg>
    <span class="foot"><b>${pts.length ? L.fmt(pts.at(-1)) : '--'}</b><small>lbs</small>${icon('next')}</span></button>`;
}
const stat = (value, unit, title, note) => html`<div class="card stat"><b class="num">${value}${unit && html` <span>${unit}</span>`}</b><b>${title}</b><small>${note}</small></div>`;

views.progress = () => {
  const { state } = app;
  const { now } = shownSlot();
  const weights = state.weighIns;
  const latest = weights.at(-1);
  const month = L.isoDay().slice(0, 7);
  const past = finished(state);
  const inMonth = (list) => list.filter((d) => d.startsWith(month)).length;
  const workoutDays = new Set(past.map((s) => s.date));
  const foodDays = new Set(state.foods.map((f) => f.date));
  const volume = (list) => list.reduce((n, s) => n + L.sessionVolume(s), 0);
  const sets = (list) => list.reduce((n, s) => n + L.sessionProgress(s).done, 0);
  const mine = past.filter((s) => s.prog === L.activeKey(state) && s.run === state.settings.run);
  const monthWeights = weights.filter((w) => w.date.startsWith(month));
  const monthChange = monthWeights.length ? latest.lb - (weights.findLast((w) => w.date < `${month}-01`) ?? monthWeights[0]).lb : 0;
  const hours = past.reduce((n, s) => n + L.trainedMs(s), 0) / 3600000;
  const recent = past.filter((s) => L.daysBetween(s.date, L.isoDay()) < 30).length;
  const best = L.bestLifts(state);
  return html`<header class="active"><small>Active Program · Week ${now.week + 1}</small><button class="progname big" data-act="program"><h1>${state.program.name}</h1>${icon('next')}</button></header>
    <div class="wrow" role="group" aria-label="Days in week ${now.week + 1}"><small>W${now.week + 1}</small>${state.program.weeks[now.week].days.map((d, i) => {
      const done = L.sessionForSlot(state, now.week, i);
      return html`<button data-act="goDay" data-week="${now.week}" data-day="${i}" class="${now.day === i ? 'on' : ''} ${done ? 'done' : ''}" aria-label="Day ${i + 1}, ${d.name}${done ? ', completed' : ''}">${done ? icon('check') : d.rest ? icon('moon') : i + 1}</button>`;
    })}</div>
    <div class="stats two"><div><b>${mine.length ? L.fmt(volume(mine)) : '--'}</b><small>Total weight lifted</small></div><div><b>${mine.length ? L.fmt(sets(mine)) : '--'}</b><small>Total sets logged</small></div></div>
    <div class="title"><h2>Bodyweight</h2><button class="textbtn" data-act="allWeighIns">See all ${icon('next')}</button></div>
    <section class="card weight"><div class="cardhead"><div><b class="num">${latest ? L.fmt(latest.lb) : '--'} <span>lbs</span></b><small>${latest ? `Last weigh-in · ${L.formatDay(latest.date, SHORT)}` : 'No weigh-ins yet'}</small></div>
      <button class="chip" data-act="weighSheet">Weigh in ${icon('plus')}</button></div><p class="foot"><b>${signed(monthChange)} lbs</b> <small>this month</small></p></section>
    <div class="grid2">${dotCard('allWeighIns', 'Weigh-ins', new Set(weights.map((w) => w.date)))}${sparkCard(weights)}</div>
    <h2>Habits</h2>
    <div class="grid2">${dotCard('openFood', 'Food logged', foodDays)}${dotCard('logs', 'Workouts completed', workoutDays)}</div>
    <h2>Lifetime stats</h2>
    <div class="grid2">${stat(past.length, '', 'Workouts completed', `${inMonth(past.map((s) => s.date))} this month`)}${stat(foodDays.size, foodDays.size === 1 ? 'day' : 'days', 'Days with food logged', `${inMonth([...foodDays])} this month`)}
      ${stat(recent ? L.fmt(Math.round((recent / 30) * 70) / 10) : '--', recent ? 'a week' : '', 'Avg workouts', 'Last 30 days')}${stat(L.fmt(Math.round(hours * 10) / 10), 'hrs', 'Time trained', `≈ ${L.fmt(Math.round(hours / 2.4) / 10)} days total`)}
      ${stat(sets(past) ? L.fmt(sets(past)) : 0, 'sets', 'Sets logged', 'Across all workouts')}${stat(L.fmt(volume(past)), 'lbs', 'Total volume', 'Across all workouts')}</div>
    <h2>Best lifts</h2>
    ${best.length ? html`<div class="card list">${best.map((b) => html`<button class="row" data-act="exercise" data-ex="${b.ex}"><span class="grow"><b>${state.exercises[b.ex].name}</b><small>${L.formatDay(b.date)}</small></span><b>${b.w ? `${L.fmt(b.w)} × ${b.r}` : `${b.r} reps`}</b></button>`)}</div>`
      : html`<p class="card muted">Your heaviest set for each exercise will show here.</p>`}
    <div class="title"><h2>Workouts</h2><button class="textbtn" data-act="logs">See all ${icon('next')}</button></div>
    ${past.length ? html`<div class="card list">${past.slice(0, 5).map(sessionRow)}</div>` : html`<p class="card muted">Finished workouts will show here. You can open and fix them later.</p>`}`;
};
actions.goDay = (el) => { go('today'); Object.assign(app.ui, { week: +el.dataset.week, day: +el.dataset.day }); render(); };
actions.openFood = () => actions.tab({ dataset: { tab: 'food' } });
actions.allWeighIns = () => {
  const weights = app.state.weighIns;
  const change = weights.length > 1 ? weights.at(-1).lb - weights[0].lb : 0;
  openSheet('Bodyweight', html`${weights.length ? html`<small id="picked">${weights.length > 1 ? `${signed(change)} lb since ${L.formatDay(weights[0].date, SHORT)}` : L.formatDay(weights[0].date)}</small>${weightChart(weights)}
    <div class="card list">${weights.toReversed().map(weighInRow)}</div>` : html`<p class="muted">No weigh-ins yet.</p>`}<button class="btn" data-act="weighSheet">Weigh in</button>`);
};
actions.weighSheet = (el) => {
  const old = app.state.weighIns.find((w) => w.date === el.dataset.date);
  openSheet(old ? 'Edit weigh-in' : 'Weigh in', html`<div class="two"><label>Weight (lb)<input name="lb" inputmode="decimal" autocomplete="off" maxlength="6" value="${old?.lb ?? ''}"></label>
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
