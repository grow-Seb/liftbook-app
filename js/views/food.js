// Food: what is left today, one-tap meals and quick add.
import { app, actions, commit, render, views } from '../core.js';
import { html, icon, openSheet, closeSheet, field, fieldError, toast } from '../ui.js';
import * as L from '../logic.js';

const MACROS = [['p', 'Protein'], ['c', 'Carbs'], ['f', 'Fat']];
const shownDate = () => app.ui.foodDate ?? L.isoDay();
const macroLine = (x) => `${L.fmt(x.p)}P · ${L.fmt(x.c)}C · ${L.fmt(x.f)}F`;

views.food = () => {
  const { state } = app;
  const date = shownDate();
  const entries = state.foods.filter((f) => f.date === date);
  const eaten = L.sumFood(entries);
  const goal = state.settings.targets;
  const left = goal.cal - eaten.cal;
  const pct = goal.cal ? Math.min(1, eaten.cal / goal.cal) : 0;
  const isToday = date === L.isoDay();
  return html`<header class="top"><div><small>Food</small><h1>${isToday ? 'Today' : L.formatDay(date)}</h1></div>
      <div class="pair"><button class="round" data-act="foodDay" data-by="-1" aria-label="Previous day">${icon('back')}</button>
      <button class="round" data-act="foodDay" data-by="1" aria-label="Next day" ${isToday ? 'disabled' : ''}>${icon('next')}</button></div></header>
    <section class="card kcal"><div class="ring" role="img" aria-label="${L.fmt(eaten.cal)} of ${L.fmt(goal.cal)} calories eaten">
        <svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52"/><circle class="v" cx="60" cy="60" r="52" pathLength="100" stroke-dasharray="${pct * 100} 100"/></svg>
        <div><b>${L.fmt(Math.abs(left))}</b><small>${left >= 0 ? 'calories left' : 'calories over'}</small></div></div>
      <div class="macros">${MACROS.map(([k, label]) => {
        const rest = goal[k] - eaten[k];
        return html`<div><span><b>${label}</b><small>${L.fmt(Math.abs(rest))} g ${rest >= 0 ? 'left' : 'over'}</small></span>
          <div class="meter"><i style="width:${goal[k] ? Math.min(100, (eaten[k] / goal[k]) * 100) : 0}%"></i></div></div>`;
      })}</div></section>
    <button class="btn" data-act="foodSheet">${icon('plus')} Quick add</button>
    <h3>Saved meals</h3>
    ${state.meals.length ? html`<div class="card list">${state.meals.map((m) => html`<div class="row split"><button class="grow" data-act="addMeal" data-id="${m.id}" aria-label="Add ${m.name}"><b>${m.name}</b><small>${L.fmt(m.cal)} cal · ${macroLine(m)}</small></button>
        <button class="round" data-act="foodSheet" data-meal="${m.id}" aria-label="Edit ${m.name}">${icon('more')}</button>
        <button class="round solid" data-act="addMeal" data-id="${m.id}" aria-label="Add ${m.name} to this day">${icon('plus')}</button></div>`)}</div>`
      : html`<p class="card muted">Turn on “Save as a meal” in Quick add. After that, one tap logs it.</p>`}
    <h3>Eaten</h3>
    ${entries.length ? html`<div class="card list">${entries.map((f) => html`<button class="row" data-act="foodSheet" data-food="${f.id}"><span class="grow"><b>${f.name}</b><small>${macroLine(f)}</small></span><b>${L.fmt(f.cal)}</b></button>`)}</div>`
      : html`<p class="card muted">Nothing logged for this day.</p>`}`;
};
actions.foodDay = (el) => {
  const next = L.addDays(shownDate(), +el.dataset.by);
  app.ui.foodDate = next >= L.isoDay() ? null : next;
  render();
};
actions.addMeal = (el) => {
  const m = app.state.meals.find((x) => x.id === el.dataset.id);
  commit((st) => { st.foods.push({ ...m, id: L.uid(), date: shownDate() }); });
  toast(`${m.name} added`);
};
actions.foodSheet = (el) => {
  const { meal, food } = el.dataset;
  const x = app.state.meals.find((m) => m.id === meal) ?? app.state.foods.find((f) => f.id === food);
  const input = (k, label) => html`<label>${label}<input name="${k}" inputmode="decimal" autocomplete="off" maxlength="6" value="${x ? x[k] : ''}" placeholder="0"></label>`;
  openSheet(meal ? 'Edit meal' : food ? 'Edit food' : 'Quick add', html`<label>Name<input name="fname" autocomplete="off" maxlength="60" value="${x?.name ?? ''}" placeholder="Optional"></label>
    <div class="two">${input('cal', 'Calories')}${input('p', 'Protein (g)')}${input('c', 'Carbs (g)')}${input('f', 'Fat (g)')}</div>
    ${!x && html`<label class="switch"><span>Save as a meal</span><input type="checkbox" name="asmeal"></label>`}
    <button class="btn" data-act="keepFood" data-meal="${meal}" data-food="${food}">${x ? 'Save' : 'Add'}</button>
    ${x && html`<button class="btn quiet red" data-act="deleteFood" data-meal="${meal}" data-food="${food}">Delete</button>`}`);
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
  const asMeal = document.querySelector('#sheet [name=asmeal]')?.checked;
  if (asMeal && out.name === 'Quick add') return fieldError('fname', 'Name the meal so you can find it');
  closeSheet();
  commit((st) => {
    const list = meal ? st.meals : st.foods;
    const old = list.find((x) => x.id === (meal || food));
    if (old) return Object.assign(old, out);
    st.foods.push({ ...out, id: L.uid(), date: shownDate() });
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
