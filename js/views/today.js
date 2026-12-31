// Training: program name, week strip, the day's workout card, and the page that shows the whole workout.
import { app, actions, commit, openView, render, views } from '../core.js';
import { html, icon, confirmSheet, openMenu, closeSheet } from '../ui.js';
import * as L from '../logic.js';
import { levelName } from '../catalog.js';
import { shot } from '../pictures.js';

/** The day being looked at: whatever was tapped in the week strip, otherwise today. */
export function shownSlot() {
  const { state, ui } = app;
  const now = L.slotFor(state.settings.startDate, L.isoDay(), state.program.weeks.length);
  return { now, week: ui.week ?? now.week, day: ui.day ?? now.day };
}

/** The slanted bars beside a program's name: one lit for beginner, two for intermediate, three for advanced. */
export const levelBars = (level) => html`<span class="bars ${level}" role="img" aria-label="${levelName(level)}"><i></i><i></i><i></i></span>`;
export const statRow = (list) => html`<div class="stats">${list.map(([value, label]) => html`<div><b>${value}</b><small>${label}</small></div>`)}</div>`;
const dayStats = (d) => statRow([[L.dayItems(d.blocks).length, 'Exercises'], [L.setCount(d.blocks), 'Sets'], [d.mins || '–', 'Minutes']]);

const shortTarget = (t, unit) => t.replace('fail', '∞') + (unit === 'sec' && /^\d+$/.test(t) ? 's' : '');
/** A, B, C series the way the workout page and the program schedule show them. more(item) adds the button on the right. */
export function seriesList(blocks, exercises, more = null) {
  return blocks.map((b, bi) => {
    const letter = String.fromCharCode(65 + bi);
    const many = b.items.length > 1;
    const kind = b.items.length > 2 ? 'triset' : 'superset';
    return html`<section class="series ${many ? kind : ''}"><header><span>${many ? b.items.map((_, n) => `${letter}${n + 1}`).join('/') : letter} series</span>${many && html`<b>${kind}</b>`}</header>
      ${b.items.map((i, n) => {
        const name = html`<b>${many && html`<i>${letter}${n + 1}</i>`}${exercises[i.ex].name}</b>`;
        return html`<div class="exrow">${more ? html`<button data-act="exercise" data-ex="${i.ex}" aria-label="Picture and details of ${exercises[i.ex].name}">${shot(i.ex)}</button>` : shot(i.ex)}
        <div class="grow">${more ? html`<button data-act="exercise" data-ex="${i.ex}">${name}</button>` : name}
          <span class="reps">${i.unit === 'sec' ? 'Time' : 'Reps'}: ${i.sets.map((t) => html`<span>${shortTarget(t, i.unit)}</span>`)}</span>
          ${i.tempo && html`<span class="tempo">Tempo: ${i.tempo}</span>`}${i.gap && html`<small class="gap">${i.gap}</small>`}</div>${more?.(i)}</div>`;
      })}</section>`;
  });
}

function weekCard(state, week) {
  const days = state.program.weeks[week].days.map((d, i) => ({ rest: d.rest, done: !!L.sessionForSlot(state, week, i) })).filter((d) => !d.rest);
  const done = days.filter((d) => d.done).length;
  return html`<section class="weekcard"><b>${done === days.length ? 'Week complete' : 'Your week'}</b><small>${done} of ${days.length} workouts done</small>
    <div class="segs">${days.map((_, i) => html`<i class="${i < done ? 'on' : ''}"></i>`)}</div></section>`;
}
function strip(state, week, day, now) {
  const start = state.settings.startDate;
  return html`<div class="strip" role="group" aria-label="Days in week ${week + 1}">
    ${state.program.weeks[week].days.map((d, i) => {
      const done = L.sessionForSlot(state, week, i);
      const isToday = now.phase === 'during' && now.week === week && now.day === i;
      return html`<button data-act="pickDay" data-day="${i}" class="${i === day ? 'on' : ''} ${isToday ? 'today' : ''} ${done ? 'done' : ''}" aria-pressed="${i === day}"
        aria-label="Day ${i + 1}, ${L.formatDay(L.dateForSlot(start, week, i))}, ${d.name}${done ? ', completed' : ''}"><i></i><span>Day</span><b>${d.rest ? icon('moon') : i + 1}</b></button>`;
    })}</div>`;
}

const isShown = (state, s, week, day) => s.week === week && s.day === day && s.run === state.settings.run && s.prog === L.activeKey(state);
const openSession = (state) => state.sessions.find((s) => s.id === state.activeId);
/** The white button for a day: start it, go on with it, or do it again. */
function startButton(state, week, day, label) {
  const active = openSession(state);
  if (active && isShown(state, active, week, day)) return html`<button class="btn" data-act="resume">Resume</button>`;
  return html`<button class="btn" data-act="start">${L.sessionForSlot(state, week, day) ? 'Do it again' : label}</button>`;
}

function hero(state, week, day) {
  const d = state.program.weeks[week].days[day];
  const done = L.sessionForSlot(state, week, day);
  const date = L.dateForSlot(state.settings.startDate, week, day);
  const when = `${date === L.isoDay() ? 'Today' : L.formatDay(date)}${done ? ' · Completed' : ''}`;
  if (d.rest) return html`<section class="hero rest"><div class="art">${icon('moon')}</div><div class="body"><small>${when}</small><h2>${d.name}</h2><p>No workout planned. Sleep, walk and eat well.</p></div></section>`;
  const tags = d.focus.split(/,| and /).map((t) => t.trim()).filter(Boolean);
  return html`<section class="hero"><div class="art">${icon('dumbbell')}</div><div class="body">
    <small>${when}</small><h2>${d.name}</h2>
    ${tags.length > 0 && html`<div class="tags">${tags.map((t) => html`<span>${t[0].toUpperCase()}${t.slice(1)}</span>`)}</div>`}
    ${dayStats(d)}
    <div class="pair"><button class="btn quiet" data-act="viewWorkout">View workout</button>${startButton(state, week, day, `Start Day ${day + 1}`)}</div></div></section>`;
}
const link = (act, ic, title, note) => html`<button class="row" data-act="${act}">${icon(ic)}<span class="grow"><b>${title}</b><small>${note}</small></span>${icon('next')}</button>`;

views.today = () => {
  const { state } = app;
  const { now, week, day } = shownSlot();
  const weeks = state.program.weeks.length;
  const active = openSession(state);
  const { phase } = state.program.weeks[week];
  return html`<header class="home"><button class="progname" data-act="program">${levelBars(state.program.level)}<b>${state.program.name}</b>${icon('next')}</button>
      <button class="icon" data-act="menu" aria-label="Training menu">${icon('menu')}</button></header>
    ${active && !isShown(state, active, week, day) && html`<button class="card notice" data-act="resume"><span class="grow"><b>${active.name} is in progress</b><small>Tap to continue</small></span>${icon('next')}</button>`}
    ${now.phase === 'before' && html`<p class="note">Your program starts ${L.formatDay(state.settings.startDate)}. You can start a workout early if you like.</p>`}
    ${now.phase === 'after' ? html`<div class="card"><b>You finished ${state.program.name}</b><p class="muted">Start it again with a new date, or pick another program. Your logged weights carry over.</p><button class="btn" data-act="restart">Start again</button><button class="btn quiet" data-act="programs">See all programs</button></div>` : weekCard(state, week)}
    <div class="weeknav"><button class="icon" data-act="moveWeek" data-by="-1" aria-label="Previous week" ${week === 0 ? 'disabled' : ''}>${icon('back')}</button>
      <b>Week ${week + 1}${phase && html` <small>${phase}</small>`}</b>
      <button class="icon" data-act="moveWeek" data-by="1" aria-label="Next week" ${week === weeks - 1 ? 'disabled' : ''}>${icon('next')}</button></div>
    ${strip(state, week, day, now)}
    ${hero(state, week, day)}
    <div class="links">${link('logs', 'book', 'Workout logs', 'Your past workouts')}${link('library', 'kettlebell', 'Exercise library', `${Object.keys(state.exercises).length} exercises`)}${link('editShown', 'builder', 'Workout builder', 'Change this day')}</div>`;
};

/* ---------- the whole workout, before starting it ---------- */
views.overview = () => {
  const { state } = app;
  const { week, day } = shownSlot();
  const d = state.program.weeks[week].days[day];
  const done = L.sessionForSlot(state, week, day);
  const bar = html`<header class="bar"><button class="round" data-act="tab" data-tab="today" aria-label="Back">${icon('back')}</button></header>`;
  // Left open overnight, today can turn into a rest day.
  if (d.rest) return html`${bar}${hero(state, week, day)}`;
  return html`${bar}
    <div class="cardhead"><h2>Workout Overview</h2><small>${d.name}</small></div>
    ${dayStats(d)}
    ${seriesList(d.blocks, state.exercises, (i) => html`<button class="icon" data-act="exerciseMore" data-ex="${i.ex}" aria-label="Note and photo for ${state.exercises[i.ex].name}">${icon('more')}</button>`)}
    <div class="savebar">${done && html`<button class="btn quiet" data-act="openSession" data-id="${done.id}">See what you logged</button>`}${startButton(state, week, day, 'Start Workout')}</div>`;
};
actions.viewWorkout = () => openView({ type: 'overview', id: 'shown' });
actions.editShown = () => { const { week, day } = shownSlot(); actions.editDay({ dataset: { week, day } }); };

/* ---------- menu ---------- */
actions.menu = () => openMenu([['programs', 'list', 'All programs'], ['logs', 'logs', 'Workout logs'], ['calendar', 'calendar', 'Calendar'], ['program', 'schedule', 'Workout schedule'], ['editShown', 'swap', 'Edit this day'], ['restart', 'restart', 'Restart program']]);
actions.pickMenu = (el) => { closeSheet(); actions[el.dataset.go](el); };

actions.pickDay = (el) => { app.ui.week = shownSlot().week; app.ui.day = +el.dataset.day; render(); };
actions.moveWeek = (el) => {
  const { week, day } = shownSlot();
  app.ui.week = Math.min(app.state.program.weeks.length - 1, Math.max(0, week + +el.dataset.by));
  app.ui.day = day;
  render();
};
actions.resume = () => openView({ type: 'workout', id: app.state.activeId });
/** Back from a past workout returns to the page it was opened from. */
actions.openSession = (el) => openView({ type: 'workout', id: el.dataset.id, from: app.ui.view && { ...app.ui.view, y: window.scrollY } });
actions.start = () => {
  const { week, day } = shownSlot();
  const begin = () => {
    const s = L.newSession(app.state, week, day);
    app.ui.view = { type: 'workout', id: s.id };
    commit((st) => {
      const open = st.sessions.find((x) => x.id === st.activeId);
      if (open) {
        if (L.sessionProgress(open).done) open.finishedAt = Date.now();
        else st.sessions = st.sessions.filter((x) => x !== open);
      }
      st.sessions.push(s);
      st.activeId = s.id;
      st.timer = null;
    });
  };
  const open = app.state.sessions.find((s) => s.id === app.state.activeId);
  if (!open) return begin();
  if (L.sessionProgress(open).done) confirmSheet({ title: `Finish ${open.name} first?`, body: 'It is still open. Every set you checked in it will be kept.', yes: 'Finish it and start this one' }, begin);
  else confirmSheet({ title: `Replace ${open.name}?`, body: 'It is still open but no sets are checked. Any numbers typed in it will be deleted.', yes: 'Delete it and start this one', danger: true }, begin);
};
