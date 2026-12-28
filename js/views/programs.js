// Programs: pick a goal, compare the programs for it, read the whole schedule, then start or continue one.
import { app, actions, commit, go, openView, render, views } from '../core.js';
import { html, icon, openSheet, closeSheet, confirmSheet, field, fieldError, toast } from '../ui.js';
import * as L from '../logic.js';
import { GOALS, LEVELS, PROGRAMS, build, keyOf, levelName, programInfo, weekCount } from '../catalog.js';

const letters = 'ABCDEFGHIJ';
/** The level shown first: the active one, then one that was paused, then Intermediate. */
function firstLevel(info) {
  const { program, paused } = app.state;
  if (program.id === info.id) return program.level;
  const levels = Object.keys(info.levels);
  return levels.find((l) => paused[keyOf(info.id, l)]) ?? (levels.includes('intermediate') ? 'intermediate' : levels[0]);
}
/** The owner's own copy when there is one, so edits show. Otherwise the program as written. */
function copyOf(id, level) {
  const { program, paused, exercises, settings } = app.state;
  const key = keyOf(id, level);
  if (key === L.activeKey(app.state)) return { program, exercises, status: 'active' };
  if (paused[key]) return { program: paused[key].program, exercises, status: 'paused', place: L.placeIn(paused[key]) };
  return { ...build(id, level, settings.sled), status: 'new' };
}
function minutes(program) {
  const all = program.weeks.flatMap((w) => w.days).filter((d) => !d.rest && d.mins).map((d) => d.mins);
  if (!all.length) return '–';
  const [lo, hi] = [Math.min(...all), Math.max(...all)];
  return lo === hi ? `${lo}` : `${lo}–${hi}`;
}
const facts = (info, level, program) => ({ level: levelName(level), weeks: weekCount(info, level), per: info.levels[level].perWeek, mins: minutes(program) });
const placeText = (place) => (place.phase === 'after' ? 'Finished' : place.phase === 'before' ? 'Not started' : `Week ${place.week + 1}, day ${place.day + 1}`);

/* ---------- goals and cards ---------- */
actions.programs = () => openView({ type: 'programs', goal: null });
actions.pickGoal = (el) => openView({ type: 'programs', goal: el.dataset.goal });
actions.leavePrograms = () => (app.ui.view.goal ? openView({ type: 'programs', goal: null }) : go(app.ui.tab));

function card(info) {
  const level = firstLevel(info);
  const { program, status, place } = copyOf(info.id, level);
  const f = facts(info, level, program);
  const many = Object.keys(info.levels).length > 1;
  return html`<section class="pcard"><button class="open" data-act="openProgram" data-id="${info.id}" aria-label="${info.name}, see the full schedule">
      <div class="art">${icon('today')}</div>
      <h2>${info.name}</h2>
      <div class="tags"><span class="aim">${GOALS.find((g) => g.id === info.goal).name}</span><span>${f.level}</span><span>${f.weeks} weeks</span><span>${f.per}x / week</span><span>${f.mins} min</span></div>
      <p>${info.about}</p>${many && html`<p class="small">Beginner, Intermediate and Advanced versions</p>`}
      ${status === 'active' && html`<p class="state">Your active program</p>`}${status === 'paused' && html`<p class="state">Paused · ${placeText(place)}</p>`}</button>
    <div class="pair wide"><button class="btn quiet" data-act="openProgram" data-id="${info.id}">Full schedule</button>
      ${status === 'active' ? html`<button class="btn" data-act="tab" data-tab="today">Go to today</button>` : html`<button class="btn" data-act="startProgram" data-id="${info.id}" data-level="${level}">${status === 'paused' ? 'Continue' : 'Start program'}</button>`}</div></section>`;
}
views.programs = () => {
  const { goal } = app.ui.view;
  const head = html`<header class="bar"><button class="round" data-act="leavePrograms" aria-label="Back">${icon('back')}</button><div class="mid"><b>Programs</b></div><span class="round ghost"></span></header>`;
  if (!goal) {
    return html`${head}<h1>What is your goal?</h1>
      ${GOALS.map((g) => html`<button class="card goal" data-act="pickGoal" data-goal="${g.id}"><span class="grow"><b>${g.name}</b><small>${g.about}</small>
        <small>${PROGRAMS.filter((p) => p.goal === g.id).map((p) => p.name).join(', ')}</small></span>${icon('next')}</button>`)}`;
  }
  return html`${head}<div class="seg small" role="group" aria-label="Goal">${GOALS.map((g) => html`<button data-act="pickGoal" data-goal="${g.id}" class="${g.id === goal ? 'on' : ''}" aria-pressed="${g.id === goal}">${g.name}</button>`)}</div>
    <p class="note">${GOALS.find((g) => g.id === goal).about}.</p>
    ${PROGRAMS.filter((p) => p.goal === goal).map(card)}`;
};

/* ---------- one program ---------- */
actions.openProgram = (el) => {
  const info = programInfo(el.dataset.id);
  openView({ type: 'programPage', id: info.id, level: firstLevel(info), week: 0, part: 'schedule', open: null, goal: info.goal });
};
actions.leaveProgram = () => openView({ type: 'programs', goal: app.ui.view.goal });
const change = (fields) => { Object.assign(app.ui.view, fields); render(); };
actions.programPart = (el) => change({ part: el.dataset.part });
actions.pageWeek = (el) => change({ week: +el.dataset.week, open: null });
actions.openDay = (el) => change({ open: app.ui.view.open === +el.dataset.day ? null : +el.dataset.day });
actions.levelSheet = () => {
  const info = programInfo(app.ui.view.id);
  openSheet('Difficulty', html`<div class="card list">${LEVELS.filter((l) => info.levels[l.id]).map((l) => html`<button class="row" data-act="setLevel" data-level="${l.id}">
    <span class="bars ${l.id}"><i></i><i></i><i></i></span><span class="grow"><b>${l.name}</b><small>${l.about}</small></span>${l.id === app.ui.view.level && icon('check')}</button>`)}</div>`);
};
actions.setLevel = (el) => { closeSheet(); change({ level: el.dataset.level, week: 0, open: null }); };

const seriesList = (day, exercises) => html`<div class="series">${day.blocks.map((b, bi) => html`<div class="${b.items.length > 1 ? 'joined' : ''}">
  ${b.items.length > 1 && html`<div class="ss">${b.items.length > 2 ? 'Tri-set' : 'Superset'}</div>`}
  ${b.items.map((i, n) => html`<div class="line"><span>${letters[bi]}${b.items.length > 1 ? n + 1 : ''}</span><div class="grow"><b>${exercises[i.ex].name}</b>
    <small>${L.describeTargets(i.sets, i.unit)}${i.tempo && ` · Tempo ${i.tempo}`}</small>${i.gap && html`<small class="gap">${i.gap}</small>`}</div></div>`)}</div>`)}</div>`;

function schedule(program, exercises, { week, open }) {
  const w = program.weeks[week];
  return html`<div class="weeks" role="group" aria-label="Week">${program.weeks.map((_, i) => html`<button data-act="pageWeek" data-week="${i}" class="${i === week ? 'on' : ''}" aria-pressed="${i === week}" aria-label="Week ${i + 1}">${i + 1}</button>`)}</div>
    <p class="note">Week ${week + 1}${w.phase ? ` · ${w.phase}` : ''}. Tap a day to see every exercise.</p>
    <div class="card list">${w.days.map((d, i) => (d.rest
      ? html`<div class="row"><span class="thumb">${icon('moon')}</span><span class="grow"><b>Rest day</b><small>Day ${week * 7 + i + 1}</small></span></div>`
      : html`<div><button class="row" data-act="openDay" data-day="${i}" aria-expanded="${open === i}"><span class="thumb">${icon('today')}</span><span class="grow"><b>${d.name}</b>
          <small>Day ${week * 7 + i + 1} · ${d.mins} min · ${L.dayItems(d.blocks).length} exercises · ${L.setCount(d.blocks)} sets</small></span>${icon(open === i ? 'down' : 'next')}</button>
        ${open === i && seriesList(d, exercises)}</div>`))}</div>`;
}
const overview = (info, level) => {
  const l = info.levels[level];
  return html`<h3>How it progresses</h3><p class="muted">${info.progress}</p>
    <h3>Workout split</h3><p class="muted">${l.split ?? info.split}</p>
    <h3>Missing or unclear in the notes</h3><ul class="muted">${l.gaps.map((g) => html`<li>${g}</li>`)}</ul>
    <p class="note">Single exercises with something unclear are marked in the schedule.</p>`;
};

views.programPage = () => {
  const v = app.ui.view;
  const info = programInfo(v.id);
  const { program, exercises, status, place } = copyOf(v.id, v.level);
  const f = facts(info, v.level, program);
  const many = Object.keys(info.levels).length > 1;
  return html`<header class="bar"><button class="round" data-act="leaveProgram" aria-label="Back">${icon('back')}</button><div class="mid"></div><span class="round ghost"></span></header>
    <div class="phero"><div class="art">${icon('today')}</div>
      ${many ? html`<button class="level ${v.level}" data-act="levelSheet" aria-label="Difficulty: ${f.level}. Change">${f.level} ${icon('next')}</button>` : html`<span class="level ${v.level}">${f.level}</span>`}
      <h1>${info.name}</h1><p>${info.about}</p></div>
    <div class="stats"><div><b>${f.per}x</b><small>Per week</small></div><div><b>${f.weeks}</b><small>Weeks</small></div><div><b>${f.mins}</b><small>Minutes</small></div></div>
    <div class="seg" role="group" aria-label="Show">${[['schedule', 'Program'], ['overview', 'Overview']].map(([id, label]) => html`<button data-act="programPart" data-part="${id}" class="${v.part === id ? 'on' : ''}" aria-pressed="${v.part === id}">${label}</button>`)}</div>
    ${v.part === 'schedule' ? schedule(program, exercises, v) : overview(info, v.level)}
    <div class="savebar">${status === 'active' ? html`<button class="btn quiet" data-act="tab" data-tab="today">This is your active program</button>`
      : html`<button class="btn" data-act="startProgram" data-id="${v.id}" data-level="${v.level}">${status === 'paused' ? `Continue · ${placeText(place)}` : 'Start program'}</button>`}</div>`;
};

/* ---------- switching ---------- */
actions.startProgram = (el) => {
  const { id, level } = el.dataset;
  if (app.state.activeId) return toast('Finish or discard your open workout first');
  const info = programInfo(id);
  const title = `${Object.keys(info.levels).length > 1 ? `${info.name} ${levelName(level)}` : info.name}`;
  const paused = app.state.paused[keyOf(id, level)];
  const from = app.state.program.name;
  const keeps = `Your workouts, weights and food stay. ${from} is paused where you are, and you can continue it any time.`;
  if (paused) {
    const place = L.placeIn(paused);
    const startsLater = place.phase === 'before' && `It still starts on ${L.formatDay(L.resumeStart(paused, L.isoDay()))}.`;
    return confirmSheet({ title: `Continue ${title}?`, yes: 'Continue this program',
      body: `${place.phase === 'after' ? 'You had finished it, so you can start it again from Today.' : startsLater || `You left off at ${placeText(place).toLowerCase()}, and that becomes today.`} ${keeps}` }, () => switchTo(id, level, null));
  }
  openSheet(`Switch to ${title}?`, html`<label>Day 1 is on<input type="date" name="day1" value="${L.isoDay()}"></label><p class="muted">${keeps}</p>
    <button class="btn" data-act="doSwitch" data-id="${id}" data-level="${level}">Switch program</button><button class="btn quiet" data-act="closeSheet">Cancel</button>`);
};
actions.doSwitch = (el) => {
  const start = field('day1');
  if (!L.isDay(start)) return fieldError('day1', 'Pick a start date');
  closeSheet();
  switchTo(el.dataset.id, el.dataset.level, start);
};
function switchTo(id, level, start) {
  Object.assign(app.ui, { week: null, day: null });
  commit((st) => {
    // Another window may have started a workout or already switched.
    if (!st.activeId) L.switchProgram(st, id, level, start ?? L.isoDay());
  }, false);
  const now = app.state;
  go('today');
  toast(L.activeKey(now) === keyOf(id, level) ? `${now.program.name} is now your program` : 'Finish your open workout first');
}
