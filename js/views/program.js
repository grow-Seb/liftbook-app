// Program: every week and day, and the day editor.
import { app, actions, commit, inputs, openView, render, views } from '../core.js';
import { html, icon, openSheet, closeSheet, confirmSheet, field, fieldError, toast } from '../ui.js';
import * as L from '../logic.js';
import { levelName } from '../catalog.js';

let shownWeek = null;
let shownProgram = null;

views.program = () => {
  const { state } = app;
  const weeks = state.program.weeks;
  const now = L.slotFor(state.settings.startDate, L.isoDay(), weeks.length);
  // A week picked in one program means nothing in the next.
  if (shownProgram !== L.activeKey(state)) { shownWeek = null; shownProgram = L.activeKey(state); }
  const week = shownWeek ?? now.week;
  return html`<header class="bar"><button class="round" data-act="leaveList" aria-label="Back">${icon('back')}</button><div class="mid"></div><button class="textbtn" data-act="programs">All programs ${icon('next')}</button></header>
    <div><h1>${state.program.name}</h1><small>${weeks.length} weeks · ${levelName(state.program.level)}</small></div>
    <div class="weeks" role="group" aria-label="Week">${weeks.map((_, i) => html`<button data-act="programWeek" data-week="${i}" class="${i === week ? 'on' : ''}" aria-pressed="${i === week}" aria-label="Week ${i + 1}">${i + 1}</button>`)}</div>
    <p class="note">Week ${week + 1}${weeks[week].phase ? ` (${weeks[week].phase})` : ''} starts ${L.formatDay(L.dateForSlot(state.settings.startDate, week, 0))}. Tap a day to see or change it.</p>
    <div class="links tall">${weeks[week].days.map((d, i) => {
      const done = L.sessionForSlot(state, week, i);
      const isToday = now.phase === 'during' && now.week === week && now.day === i;
      return html`<button class="row" data-act="editDay" data-week="${week}" data-day="${i}">
        <span class="shot ${done ? 'ok' : ''}">${icon(done ? 'check' : d.rest ? 'moon' : 'dumbbell')}</span>
        <span class="grow"><b>${d.name}</b><small>Day ${i + 1} • ${isToday ? 'Today' : L.formatDay(L.dateForSlot(state.settings.startDate, week, i))}</small>${!d.rest && html`<small>${L.dayItems(d.blocks).length} exercises · ${L.setCount(d.blocks)} sets</small>`}</span>
        ${icon('next')}</button>`;
    })}</div>`;
};
actions.program = () => openView({ type: 'program' });
actions.programWeek = (el) => { shownWeek = +el.dataset.week; render(); };

/* ---------- day editor: works on a draft, saved only by the Save buttons ---------- */
actions.editDay = (el) => {
  const week = +el.dataset.week;
  const day = +el.dataset.day;
  const d = app.state.program.weeks[week].days[day];
  openView({ type: 'day', from: app.ui.view?.type, prog: L.activeKey(app.state), id: `${week}-${day}`, week, day, dirty: false, name: d.name, focus: d.focus, mins: d.mins, rest: d.rest,
    // A flat list is easier to reorder; "joined" means superset with the exercise above.
    items: d.blocks.flatMap((b) => b.items.map((i, n) => ({ ...L.clone(i), joined: n > 0 }))) });
};
const draft = () => app.ui.view;
const touch = (fn) => { fn(draft()); draft().dirty = true; if (draft().items[0]) draft().items[0].joined = false; render(); };

views.day = () => {
  const v = draft();
  const last = !L.laterDays(app.state.program, v.week, v.day).length;
  return html`<header class="bar"><button class="round" data-act="leaveDay" aria-label="Back">${icon('back')}</button><div class="mid"><b>Week ${v.week + 1}, day ${v.day + 1}</b><small>${L.formatDay(L.dateForSlot(app.state.settings.startDate, v.week, v.day))}</small></div><span class="round ghost"></span></header>
    <div class="card"><label>Day name<input name="dayname" data-in="dayName" value="${v.name}" maxlength="40"></label>
      <label class="switch"><span>Rest day</span><input type="checkbox" data-act="toggleRest" ${v.rest ? 'checked' : ''}></label></div>
    ${!v.rest && html`<div class="card list">${v.items.map((i, n) => html`<div class="edit ${i.joined ? 'joined' : ''}">
        ${i.joined && html`<div class="ss">Superset with above</div>`}
        <button class="row" data-act="editItem" data-n="${n}"><span class="grow"><b>${app.state.exercises[i.ex]?.name ?? i.exName}</b><small>${L.describeTargets(i.sets, i.unit)}${i.tempo && ` · Tempo ${i.tempo}`}</small>${i.gap && html`<small class="gap">${i.gap}</small>`}</span><span class="muted">Edit</span></button>
        <div class="tools"><button data-act="moveItem" data-n="${n}" data-by="-1" aria-label="Move up" ${n === 0 ? 'disabled' : ''}>${icon('up')}</button>
          <button data-act="moveItem" data-n="${n}" data-by="1" aria-label="Move down" ${n === v.items.length - 1 ? 'disabled' : ''}>${icon('drop')}</button>
          <button data-act="joinItem" data-n="${n}" aria-pressed="${i.joined}" aria-label="Superset with the exercise above" ${n === 0 ? 'disabled' : ''}>${icon('link')}</button>
          <button data-act="removeItem" data-n="${n}" aria-label="Remove">${icon('trash')}</button></div></div>`)}
      <button class="row add" data-act="editItem" data-n="-1">${icon('plus')} Add exercise</button></div>`}
    ${v.dirty && html`<div class="savebar"><button class="btn" data-act="saveDay" data-later="${last ? '' : '1'}">${last ? 'Save' : 'Save for this and later weeks'}</button>
      ${!last && html`<button class="btn quiet" data-act="saveDay" data-later="">Save for this week only</button>`}</div>`}`;
};
inputs.dayName = (el) => {
  const first = !draft().dirty;
  Object.assign(draft(), { name: el.value, dirty: true });
  if (first) { render(); const f = document.querySelector('#app [name=dayname]'); f.focus(); f.setSelectionRange(f.value.length, f.value.length); }
};
/** Back to wherever the editor was opened from. */
const leaveEditor = () => { app.ui.view = draft().from === 'program' ? { type: 'program' } : null; render(); };
actions.leaveDay = () => {
  const leave = () => leaveEditor();
  if (!draft().dirty) return leave();
  confirmSheet({ title: 'Leave without saving?', body: 'Your changes to this day will be lost.', yes: 'Leave', danger: true }, leave);
};
actions.toggleRest = () => touch((v) => { v.rest = !v.rest; });
actions.moveItem = (el) => touch((v) => {
  const a = +el.dataset.n;
  const b = a + +el.dataset.by;
  const joins = v.items.map((i) => i.joined);
  [v.items[a], v.items[b]] = [v.items[b], v.items[a]];
  v.items.forEach((i, n) => { i.joined = joins[n]; });
});
actions.joinItem = (el) => touch((v) => { v.items[el.dataset.n].joined = !v.items[el.dataset.n].joined; });
actions.removeItem = (el) => touch((v) => {
  const [gone] = v.items.splice(+el.dataset.n, 1);
  // If the first of a superset goes, the next one takes its place.
  if (!gone.joined && v.items[el.dataset.n]) v.items[el.dataset.n].joined = false;
});

actions.editItem = (el) => {
  const n = +el.dataset.n;
  const st = app.state;
  const i = n >= 0 ? draft().items[n] : { ex: null, sets: ['12', '12', '12'], unit: 'reps', tempo: '', rest: null, main: false };
  const name = i.ex ? st.exercises[i.ex].name : i.exName ?? '';
  openSheet(n >= 0 ? 'Edit exercise' : 'Add exercise', html`<label>Exercise<input name="exname" list="exnames" value="${name}" maxlength="80" autocomplete="off"></label>
    <datalist id="exnames">${Object.values(st.exercises).map((x) => html`<option value="${x.name}"></option>`)}</datalist>
    <label>Target for each set<input name="sets" value="${i.sets.join('/')}" autocomplete="off" autocapitalize="none"><small>For example 12/10/8, 3x10, fail/fail or 12+fail</small></label>
    <div class="two"><label>Counted in<select name="unit"><option value="reps">Reps</option><option value="sec" ${i.unit === 'sec' ? 'selected' : ''}>Seconds</option></select></label>
      <label>Rest (seconds)<input name="rest" inputmode="numeric" value="${i.rest ?? ''}" placeholder="${L.restFor(st.settings, i)}"></label></div>
    <label>Tempo<input name="tempo" value="${i.tempo}" maxlength="12" placeholder="3/0/1/0" autocomplete="off"><small>Lower / pause / lift / pause, in seconds</small></label>
    <button class="btn" data-act="keepItem" data-n="${n}">${n >= 0 ? 'Update' : 'Add'}</button>`);
};
actions.keepItem = (el) => {
  const n = +el.dataset.n;
  const name = field('exname').trim();
  const sets = L.parseTargets(field('sets'));
  const restText = field('rest').trim();
  const rest = restText ? L.num(restText) : null;
  if (!name) return fieldError('exname', 'Type or pick an exercise');
  if (!sets) return fieldError('sets', 'Use a form like 12/10/8, 3x10 or fail/fail');
  if (restText && (!Number.isInteger(rest) || rest > 900)) return fieldError('rest', 'Use 0 to 900 seconds');
  // Editing an exercise settles whatever was unclear about it.
  const next = { sets, rest, gap: undefined, unit: field('unit'), tempo: field('tempo').trim() };
  // A new name is only added to the exercise list when the day is saved.
  const known = Object.entries(app.state.exercises).find(([, e]) => e.name.toLowerCase() === name.toLowerCase());
  Object.assign(next, known ? { ex: known[0], exName: undefined } : { ex: null, exName: name });
  closeSheet();
  touch((v) => {
    if (n >= 0) Object.assign(v.items[n], next);
    else v.items.push({ key: `x-${L.uid()}`, main: false, joined: false, ...next });
  });
};
actions.saveDay = (el) => {
  const v = draft();
  if (!v.name.trim()) return fieldError('dayname', 'Give the day a name');
  if (!v.rest && !v.items.length) return toast('Add an exercise, or make it a rest day');
  let saved = false;
  commit((st) => {
    // Another window may have switched programs: this draft belongs to the old one.
    if (v.prog !== L.activeKey(st)) return;
    saved = true;
    const blocks = [];
    for (const { joined, exName, ...i } of v.rest ? [] : v.items) {
      if (exName) i.ex = L.exerciseId(st, exName);
      if (joined && blocks.length) blocks.at(-1).items.push(i);
      else blocks.push({ items: [i] });
    }
    L.saveDay(st.program, v.week, v.day, { name: v.name.trim(), focus: v.focus, mins: v.mins, rest: v.rest, blocks }, !!el.dataset.later);
  }, false);
  leaveEditor();
  toast(saved ? 'Program saved' : 'Not saved: your program was switched in another window');
};
