// Today: week strip, the day's workout card and its exercise list.
import { app, actions, commit, openView, render, views } from '../core.js';
import { html, icon, confirmSheet } from '../ui.js';
import * as L from '../logic.js';

/** The day being looked at: whatever was tapped in the week strip, otherwise today. */
export function shownSlot() {
  const { state, ui } = app;
  const now = L.slotFor(state.settings.startDate, L.isoDay(), state.program.weeks.length);
  return { now, week: ui.week ?? now.week, day: ui.day ?? now.day };
}

export function exerciseList(state, blocks) {
  return blocks.map((b) => html`<div class="card list">
    ${b.items.length > 1 && html`<div class="ss">${b.items.length > 2 ? 'Tri-set' : 'Superset'}</div>`}
    ${b.items.map((i) => html`<button class="row" data-act="exercise" data-ex="${i.ex}">
      <span class="thumb">${icon('today')}</span>
      <span class="grow"><b>${state.exercises[i.ex].name}</b><small>${L.describeTargets(i.sets.map((s) => s.t ?? s), i.unit)}${i.tempo && ` · Tempo ${i.tempo}`}</small></span>
      ${icon('next')}</button>`)}
  </div>`);
}

function strip(state, week, day, now) {
  const start = state.settings.startDate;
  return html`<div class="strip" role="group" aria-label="Days in week ${week + 1}">
    ${state.program.weeks[week].days.map((d, i) => {
      const date = L.dateForSlot(start, week, i);
      const done = L.sessionForSlot(state, week, i);
      const isToday = now.phase === 'during' && now.week === week && now.day === i;
      return html`<button data-act="pickDay" data-day="${i}" class="${i === day ? 'on' : ''} ${isToday ? 'today' : ''}" aria-pressed="${i === day}"
        aria-label="${L.formatDay(date)}, ${d.name}${done ? ', completed' : ''}">
        <small>${L.formatDay(date, { weekday: 'narrow' })}</small><b>${+date.slice(8)}</b>
        <span class="mark">${done ? icon('check') : d.rest ? '' : html`<i></i>`}</span></button>`;
    })}</div>`;
}

const isShown = (state, s, week, day) => s.week === week && s.day === day && s.run === state.settings.run && s.prog === L.activeKey(state);

function hero(state, week, day) {
  const d = state.program.weeks[week].days[day];
  const done = L.sessionForSlot(state, week, day);
  const active = state.sessions.find((s) => s.id === state.activeId);
  if (d.rest) {
    return html`<section class="hero rest"><div class="art">${icon('moon')}</div><div class="body"><small>Day ${day + 1}</small><h2>${d.name}</h2>
      <p>No workout planned. Sleep, walk and eat well.</p></div></section>`;
  }
  const mine = active && isShown(state, active, week, day);
  return html`<section class="hero"><div class="art">${icon('today')}</div><div class="body">
    <small>Day ${day + 1}${done ? ' · Completed' : ''}</small><h2>${d.name}</h2>${d.focus && html`<p>${d.focus}</p>`}
    <div class="facts"><span><b>${L.dayItems(d.blocks).length}</b> exercises</span><span><b>${L.setCount(d.blocks)}</b> sets</span>${d.mins > 0 && html`<span><b>${d.mins}</b> min</span>`}</div>
    ${done && !mine
      ? html`<button class="btn" data-act="openSession" data-id="${done.id}">View workout</button><button class="btn quiet" data-act="start">Do it again</button>`
      : html`<button class="btn" data-act="${mine ? 'resume' : 'start'}">${mine ? 'Resume workout' : 'Start workout'}</button>`}
  </div></section>`;
}

views.today = () => {
  const { state } = app;
  const { now, week, day } = shownSlot();
  const weeks = state.program.weeks.length;
  const active = state.sessions.find((s) => s.id === state.activeId);
  const elsewhere = active && !isShown(state, active, week, day);
  return html`<header class="top"><div><small>${state.program.name}</small><h1>${now.phase === 'during' && now.week === week && now.day === day ? 'Today' : L.formatDay(L.dateForSlot(state.settings.startDate, week, day))}</h1></div>
      <button class="round" data-act="settings" aria-label="Settings">${icon('gear')}</button></header>
    <div class="weeknav"><button class="round" data-act="moveWeek" data-by="-1" aria-label="Previous week" ${week === 0 ? 'disabled' : ''}>${icon('back')}</button>
      <b>Week ${week + 1} <span class="muted">of ${weeks}${state.program.weeks[week].phase ? ` · ${state.program.weeks[week].phase}` : ''}</span></b>
      <button class="round" data-act="moveWeek" data-by="1" aria-label="Next week" ${week === weeks - 1 ? 'disabled' : ''}>${icon('next')}</button></div>
    ${strip(state, week, day, now)}
    ${elsewhere && html`<button class="card notice" data-act="resume"><span class="grow"><b>${active.name} is in progress</b><small>Tap to continue</small></span>${icon('next')}</button>`}
    ${now.phase === 'before' && html`<p class="note">Your program starts ${L.formatDay(state.settings.startDate)}. You can start a workout early if you like.</p>`}
    ${now.phase === 'after' && html`<div class="card"><b>You finished ${state.program.name}</b><p class="muted">Start it again with a new date, or pick another program. Your logged weights carry over.</p><button class="btn" data-act="restart">Start again</button><button class="btn quiet" data-act="programs">See all programs</button></div>`}
    ${hero(state, week, day)}
    ${exerciseList(state, state.program.weeks[week].days[day].blocks)}`;
};

actions.pickDay = (el) => { app.ui.week = shownSlot().week; app.ui.day = +el.dataset.day; render(); };
actions.moveWeek = (el) => {
  const { week, day } = shownSlot();
  app.ui.week = Math.min(app.state.program.weeks.length - 1, Math.max(0, week + +el.dataset.by));
  app.ui.day = day;
  render();
};
actions.resume = () => openView({ type: 'workout', id: app.state.activeId });
actions.openSession = (el) => openView({ type: 'workout', id: el.dataset.id });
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
