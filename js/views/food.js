// Nutrition: the day by the hour, calories and macros against the targets, quick add and saved meals.
import { app, actions, commit, inputs, openView, render, views } from '../core.js';
import { html, icon, openSheet, closeSheet, field, fieldError, toast } from '../ui.js';
import * as L from '../logic.js';

const MACROS = [['p', 'Protein'], ['c', 'Carbs'], ['f', 'Fat']];
const shownDate = () => app.ui.foodDate ?? L.isoDay();
const macroLine = (x) => `${L.fmt(x.p)}P · ${L.fmt(x.c)}C · ${L.fmt(x.f)}F`;

const hourName = (h) => `${h % 12 || 12} ${h < 12 ? 'AM' : 'PM'}`;
/** Days in a row with food logged, counting back from today, or from yesterday when today is still empty. */
function streak(state) {
  const days = new Set(state.foods.map((f) => f.date));
  let d = L.isoDay();
  if (!days.has(d)) d = L.addDays(d, -1);
  let n = 0;
  for (; days.has(d); d = L.addDays(d, -1)) n += 1;
  return n;
}
const foodChip = (f) => html`<button class="food" data-act="foodSheet" data-food="${f.id}"><b>${f.name}</b><small>${L.fmt(f.cal)} cal · ${macroLine(f)}</small></button>`;

views.food = () => {
  const { state } = app;
  const date = shownDate();
  const today = L.isoDay();
  const entries = state.foods.filter((f) => f.date === date);
  const eaten = L.sumFood(entries);
  const goal = state.settings.targets;
  const left = goal.cal - eaten.cal;
  const monday = L.addDays(date, -((new Date(`${date}T12:00`).getDay() + 6) % 7));
  const noTime = entries.filter((f) => f.hour === undefined);
  const bars = [['cal', icon('flame'), 'Calories'], ['p', 'P', 'Protein'], ['c', 'C', 'Carbs'], ['f', 'F', 'Fat']];
  return html`<div class="fixed"><header class="foodtop"><button class="round" data-act="nutrition" aria-label="My nutrition targets">${icon('food')}</button>
      <label class="datepill">${icon('calendar')}<span>${L.formatDay(date, { month: 'long', day: 'numeric' })}</span><input type="date" data-in="foodDate" max="${today}" value="${date}" aria-label="Choose a day"></label>
      <span class="streak" role="img" aria-label="${streak(state)} days in a row with food logged">${icon('bolt')}${streak(state)}</span></header>
    <div class="fweek" role="group" aria-label="Days">${Array.from({ length: 7 }, (_, i) => L.addDays(monday, i)).map((d) => html`<button data-act="foodDay" data-date="${d}" class="${d === date ? 'on' : ''}" aria-pressed="${d === date}" ${d > today ? 'disabled' : ''}><small>${L.formatDay(d, { weekday: 'short' })}</small><b>${+d.slice(8)}</b></button>`)}</div>
    <div class="fbars">${bars.map(([k, mark, label]) => html`<div role="img" aria-label="${label}: ${L.fmt(eaten[k])} of ${L.fmt(goal[k])}"><span><b>${mark}</b><small><b>${L.fmt(eaten[k])}</b>/${goal[k]}</small></span><div class="meter"><i style="width:${goal[k] ? Math.min(100, (eaten[k] / goal[k]) * 100) : 0}%"></i></div></div>`)}</div>
    <p class="note left"><b>${L.fmt(Math.abs(left))}</b> calories ${left >= 0 ? 'left' : 'over'} · ${MACROS.map(([k, label]) => `${L.fmt(Math.abs(goal[k] - eaten[k]))} g ${label.toLowerCase()}${goal[k] < eaten[k] ? ' over' : ''}`).join(', ')}</p></div>
    <div class="hours">${noTime.length > 0 && html`<div class="hour"><span>Any time</span><i></i><div>${noTime.map(foodChip)}</div></div>`}
      ${Array.from({ length: 24 }, (_, h) => html`<div class="hour" id="hour${h}"><span>${hourName(h)}</span><button data-act="addAt" data-hour="${h}" aria-label="Add food at ${hourName(h)}">${icon('plus')}</button><div>${entries.filter((f) => f.hour === h).map(foodChip)}</div></div>`)}</div>
    <div class="quick"><button data-act="foodSheet">${icon('builder')}Quick Cals</button><button data-act="savedMeals">${icon('save')}Saved</button><button data-act="nutrition">${icon('target')}Targets</button></div>`;
};
/** Opens the day at its first food, or at the hour it is now. */
export function showHour() {
  const first = Math.min(new Date().getHours() - 1, ...app.state.foods.filter((f) => f.date === shownDate()).map((f) => f.hour ?? 0));
  if (first > 0) document.getElementById(`hour${first}`)?.scrollIntoView({ block: 'start' });
}
let atHour = null;
const hourNow = () => atHour ?? new Date().getHours();
actions.addAt = (el) => { atHour = +el.dataset.hour; if (app.state.meals.length) actions.savedMeals(el); else actions.foodSheet(el); };
inputs.foodDate = (el) => {
  if (!L.isDay(el.value) || el.value > L.isoDay()) return;
  app.ui.foodDate = el.value === L.isoDay() ? null : el.value;
  // The iPhone date picker is attached to this box, so redraw only once it has closed.
  if (document.activeElement !== el) return render();
  el.onblur = () => { el.onblur = null; if (el.isConnected) render(); };
};

actions.savedMeals = (el) => {
  if (el.dataset.hour === undefined) atHour = null;
  const { meals } = app.state;
  openSheet(atHour === null ? 'Saved meals' : `Add at ${hourName(atHour)}`, html`${meals.length ? html`<div class="card list">${meals.map((m) => html`<div class="row split"><button class="grow" data-act="addMeal" data-id="${m.id}" aria-label="Add ${m.name}"><b>${m.name}</b><small>${L.fmt(m.cal)} cal · ${macroLine(m)}</small></button>
        <button class="round" data-act="foodSheet" data-meal="${m.id}" aria-label="Edit ${m.name}">${icon('more')}</button>
        <button class="round solid" data-act="addMeal" data-id="${m.id}" aria-label="Add ${m.name} to this day">${icon('plus')}</button></div>`)}</div>`
      : html`<p class="muted">Turn on “Save as a meal” in Quick Cals. After that, one tap logs it.</p>`}
    <button class="btn quiet" data-act="foodSheet" data-keep="1">Quick Cals</button>`);
};

/* ---------- targets ---------- */
actions.nutrition = () => openView({ type: 'nutrition' });
views.nutrition = () => {
  const { settings: { targets: t }, weighIns } = app.state;
  const total = t.p * 4 + t.c * 4 + t.f * 9;
  const share = (n) => (total ? `${Math.round((n / total) * 100)}%` : '–');
  return html`<header class="bar"><button class="round" data-act="leaveList" aria-label="Back">${icon('back')}</button></header>
    <div class="title"><h2>My Nutrition</h2></div>
    <div><small>Daily calories</small><p class="num huge">${L.fmt(t.cal)} <span>cals / day</span></p></div>
    <div class="split3">${[['p', 'Protein', 4], ['c', 'Carbs', 4], ['f', 'Fat', 9]].map(([k, label, per]) => html`<div><small>${label}</small><b class="num">${L.fmt(t[k])}<span>g</span></b><em>${share(t[k] * per)}</em></div>`)}</div>
    <div class="links"><div class="row"><span class="grow muted">Weight</span><b>${weighIns.length ? `${L.fmt(weighIns.at(-1).lb)} lbs` : '–'}</b></div></div>
    <div class="savebar"><button class="btn" data-act="targetSheet">Set custom macros</button></div>`;
};
actions.foodDay = (el) => { app.ui.foodDate = el.dataset.date >= L.isoDay() ? null : el.dataset.date; render(); };
actions.addMeal = (el) => {
  const m = app.state.meals.find((x) => x.id === el.dataset.id);
  closeSheet();
  commit((st) => { st.foods.push({ ...m, id: L.uid(), date: shownDate(), hour: hourNow() }); });
  toast(`${m.name} added`);
};
actions.foodSheet = (el) => {
  const { meal, food, hour, keep } = el.dataset;
  if (hour === undefined && !keep) atHour = null;
  const x = app.state.meals.find((m) => m.id === meal) ?? app.state.foods.find((f) => f.id === food);
  const input = (k, label) => html`<label>${label}<span class="unit"><input name="${k}" inputmode="decimal" autocomplete="off" maxlength="6" value="${x ? x[k] : ''}" placeholder="0"><i>g</i></span></label>`;
  openSheet(meal ? 'Edit meal' : food ? 'Edit food' : 'Quick Cals', html`<label class="bigcal"><input name="cal" inputmode="decimal" autocomplete="off" maxlength="6" value="${x ? x.cal : ''}" placeholder="0" aria-label="Calories"><span>cal</span></label>
    <p class="note mid">Leave calories empty to work them out from the macros</p>
    ${!meal && html`<label class="line"><span>Time</span><select name="hour">${food && x.hour === undefined && html`<option value="">Any time</option>`}${Array.from({ length: 24 }, (_, h) => html`<option value="${h}" ${h === (food ? x.hour : hourNow()) ? 'selected' : ''}>${hourName(h)}</option>`)}</select></label>`}
    <div class="three">${input('p', 'Protein')}${input('c', 'Carbs')}${input('f', 'Fat')}</div>
    <label>Name<input name="fname" autocomplete="off" maxlength="60" value="${x?.name ?? ''}" placeholder="Food name (optional)"></label>
    ${!x && html`<label class="switch"><span>Save as a meal</span><input type="checkbox" name="asmeal"></label>`}
    ${x && html`<button class="btn quiet red" data-act="deleteFood" data-meal="${meal}" data-food="${food}">Delete</button>`}`,
  html`<button class="round solid" data-act="keepFood" data-meal="${meal}" data-food="${food}" aria-label="${x ? 'Save' : 'Add'}">${icon('check')}</button>`);
};
actions.keepFood = (el) => {
  const { meal, food } = el.dataset;
  const out = {};
  for (const k of ['cal', 'p', 'c', 'f']) {
    const raw = field(k).trim();
    out[k] = raw ? L.num(raw) : 0;
    if (out[k] === null) return fieldError(k, 'Use numbers only');
  }
  if (!out.cal && !out.p && !out.c && !out.f) return fieldError('cal', 'Enter calories or a macro');
  // Calories left empty: work them out from the macros.
  if (!field('cal').trim()) out.cal = Math.round(out.p * 4 + out.c * 4 + out.f * 9);
  out.name = field('fname').trim() || 'Quick add';
  const hour = field('hour') === '' ? undefined : +field('hour');
  const asMeal = document.querySelector('#sheet [name=asmeal]')?.checked;
  if (asMeal && out.name === 'Quick add') return fieldError('fname', 'Name the meal so you can find it');
  closeSheet();
  commit((st) => {
    const list = meal ? st.meals : st.foods;
    const old = list.find((x) => x.id === (meal || food));
    if (old) return Object.assign(old, out, meal ? {} : { hour });
    st.foods.push({ ...out, id: L.uid(), date: shownDate(), hour });
    if (asMeal) st.meals.push({ ...out, id: L.uid() });
  });
};
let deleted = null;
actions.deleteFood = (el) => {
  const list = el.dataset.meal ? 'meals' : 'foods';
  const id = el.dataset.meal || el.dataset.food;
  closeSheet();
  commit((st) => {
    const at = st[list].findIndex((x) => x.id === id);
    if (at < 0) return;
    deleted = { list, at, x: st[list][at] };
    st[list].splice(at, 1);
  });
  toast('Deleted', { act: 'undoFood', label: 'Undo' });
};
actions.undoFood = () => {
  if (deleted) { const { list, at, x } = deleted; deleted = null; commit((st) => { st[list].splice(at, 0, x); }); }
  toast('Restored');
};
