// The workout screen: log sets, see last time's numbers, supersets and rest timer.
import { app, actions, commit, go, inputs, openView, views } from '../core.js';
import { html, icon, openSheet, closeSheet, confirmSheet, toast, field, fieldError } from '../ui.js';
import * as L from '../logic.js';
import { TIPS } from '../program.js';
import { addPhoto, bigPicture, hasPhoto, removePhoto, shot } from '../pictures.js';
import { unlockSound } from '../timer.js';

const session = (st = app.state) => st.sessions.find((s) => s.id === app.ui.view.id);
const at = (el, st) => {
  const { b, n, i } = el.dataset;
  const block = session(st).blocks[b];
  return { block, item: block.items[n], set: block.items[n].sets[i], i: +i };
};
const lastFor = (s, item) => L.lastTime(app.state, item.ex, s.startedAt, s.id, L.nthOf(s.blocks, item));
const demoUrl = (name) => `https://www.youtube.com/results?search_query=${encodeURIComponent(`${name} exercise form`)}`;

const weightHint = (hint, load) => hint.w || (load === 'body' ? '+0' : 'lb');

function setRow(item, last, pos, i) {
  const set = item.sets[i];
  const hint = L.hintFor(item, i, last);
  const old = last?.sets[i]?.done ? last.sets[i] : null;
  const timed = item.unit === 'sec';
  const load = app.state.exercises[item.ex].load;
  const input = (f, label, ph) => html`<input data-in="set" data-b="${pos.b}" data-n="${pos.n}" data-i="${i}" data-f="${f}" value="${set[f]}" placeholder="${ph}"
    inputmode="${f === 'w' ? 'decimal' : 'numeric'}" enterkeyhint="done" autocomplete="off" maxlength="6" aria-label="Set ${i + 1} ${label}">`;
  return html`<div class="set ${set.done ? 'done' : ''}">
    <span class="n">${i + 1}</span>
    <span class="last">${old ? (old.w ? `${old.w} × ${old.r}` : `${old.r}${timed ? ' s' : ''}`) : '–'}</span>
    ${load === 'none' ? html`<span class="none">–</span>` : input('w', 'weight in pounds', weightHint(hint, load))}
    ${input('r', timed ? 'seconds' : 'reps', hint.r || L.openTarget(set.t))}
    <button class="tick" data-act="tick" data-b="${pos.b}" data-n="${pos.n}" data-i="${i}" aria-pressed="${set.done}" aria-label="Log set ${i + 1}">${icon('check')}</button>
  </div>`;
}

function exerciseBlock(s, item, b, n) {
  const e = app.state.exercises[item.ex];
  const last = lastFor(s, item);
  const tip = s.finishedAt ? null : L.suggest(e, last, item.sets, item.unit);
  const open = item.sets.some((x) => !x.done);
  return html`<div class="ex">
    <div class="exhead"><button data-act="exercise" data-ex="${item.ex}" data-b="${b}" data-n="${n}" aria-label="Picture and details of ${e.name}">${shot(item.ex, 'small')}</button><button class="grow name" data-act="exercise" data-ex="${item.ex}" data-b="${b}" data-n="${n}"><b>${e.name}</b>
        <small>${L.describeTargets(item.sets.map((x) => x.t), item.unit)}${item.tempo && ` · Tempo ${item.tempo}`}</small></button>
      <a class="round" href="${demoUrl(e.name)}" target="_blank" rel="noopener noreferrer" aria-label="Find a demo of ${e.name} on YouTube">${icon('play')}</a>
      <button class="round" data-act="exercise" data-ex="${item.ex}" data-b="${b}" data-n="${n}" aria-label="Notes, history and swap for ${e.name}">${icon('more')}</button></div>
    ${item.gap && html`<p class="gap">${item.gap}</p>`}
    ${TIPS[item.ex] && html`<p class="safety">${TIPS[item.ex]}</p>`}
    ${e.note && html`<p class="usernote">${e.note}</p>`}
    ${tip && open && (tip.kind === 'up'
      ? html`<button class="tip up" data-act="goUp" data-b="${b}" data-n="${n}">${icon('up')} ${tip.text}<span>Tap to fill in</span></button>`
      : html`<p class="tip">${tip.text}</p>`)}
    <div class="set head" aria-hidden="true"><span>Set</span><span>Last time</span><span>${e.load === 'none' ? '' : e.load === 'body' ? '+ lb' : 'lb'}</span><span>${item.unit === 'sec' ? 'Sec' : 'Reps'}</span><span></span></div>
    ${item.sets.map((_, i) => setRow(item, last, { b, n }, i))}
    <div class="setbtns"><button data-act="addSet" data-b="${b}" data-n="${n}">+ Add set</button>
      ${item.sets.length > 1 && !item.sets.at(-1).done && html`<button data-act="dropSet" data-b="${b}" data-n="${n}">Remove last set</button>`}</div>
  </div>`;
}

views.workout = () => {
  const s = session();
  const { done, total } = L.sessionProgress(s);
  return html`<header class="bar"><button class="round" data-act="leaveWorkout" aria-label="Back">${icon(s.finishedAt ? 'back' : 'down')}</button>
      <div class="mid"><b>${s.name}</b><small>${s.finishedAt ? L.formatDay(s.date) : html`<span id="elapsed">${L.clock((Date.now() - s.startedAt) / 1000)}</span>`} · ${done}/${total} sets</small></div>
      ${s.finishedAt ? html`<button class="round" data-act="deleteSession" aria-label="Delete workout">${icon('trash')}</button>` : html`<button class="pill" data-act="finish">Finish</button>`}</header>
    <div class="meter" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${done}" aria-label="Sets logged"><i style="width:${(done / total) * 100}%"></i></div>
    ${s.blocks.map((b, bi) => html`<section class="card ${b.items.length > 1 ? 'super' : ''}">
      ${b.items.length > 1 && html`<div class="ss">${b.items.length > 2 ? 'Tri-set' : 'Superset'}<span>Rest after each round</span></div>`}
      ${b.items.map((item, n) => exerciseBlock(s, item, bi, n))}</section>`)}
    ${s.finishedAt ? html`<p class="note">Changes here save automatically.</p>` : html`<button class="btn" data-act="finish">Finish workout</button><button class="btn quiet" data-act="discard">Discard workout</button>`}`;
};

const usable = (st, item, f, value) => {
  if (f === 'r') return Number.isInteger(L.num(value));
  return L.num(value) !== null || (!value.trim() && st.exercises[item.ex].load !== 'weight');
};
/** The grey weights below follow what was typed, because one tap on the check logs what is shown. */
function refreshHints(el) {
  const { item } = at(el);
  const last = lastFor(session(), item);
  el.closest('.ex').querySelectorAll('input[data-f="w"]').forEach((box, i) => {
    box.placeholder = weightHint(L.hintFor(item, i, last), app.state.exercises[item.ex].load);
  });
}
/** Typing in an open set saves every key. A logged set waits for saveEdit, so half-deleted numbers are never saved. */
inputs.set = (el) => {
  if (at(el).set.done) return;
  commit((st) => { at(el, st).set[el.dataset.f] = el.value; }, false);
  refreshHints(el);
};
let corrected = { set: '', at: 0 };
const setName = ({ dataset: d }) => `${d.b}-${d.n}-${d.i}`;
/**
 * Finishes a correction to a logged set: saves it if it is a usable number, otherwise puts the old one back.
 * defaultValue holds the number from before the edit. leaving=false (app hidden) keeps it, as typing may go on.
 */
inputs.saveEdit = (el, leaving = true) => {
  // The box may belong to a screen that was just closed or a set that was just removed.
  if (!el.isConnected || app.ui.view?.type !== 'workout') return;
  const { item, set } = at(el);
  const { f } = el.dataset;
  if (!set?.done) return;
  const good = usable(app.state, item, f, el.value);
  const value = good ? el.value.trim() : el.defaultValue;
  if (set[f] !== value) {
    commit((st) => { at(el, st).set[f] = value; }, false);
    refreshHints(el);
  }
  if (!leaving) return;
  if (el.value !== el.defaultValue) corrected = { set: setName(el), at: Date.now() };
  if (!good) toast(`Kept ${value || 'no added weight'}. Tap the check to un-log this set.`);
  el.value = value;
  el.defaultValue = value;
};

actions.tick = (el) => {
  unlockSound();
  const s = session();
  const { block, item, set, i } = at(el);
  // Tapping the check to leave a box you just edited only finishes the edit. It should not un-log the set.
  if (set.done && corrected.set === setName(el) && Date.now() - corrected.at < 1000) return;
  if (set.done) return commit((st) => { at(el, st).set.done = false; });
  const hint = L.hintFor(item, i, lastFor(s, item));
  const load = app.state.exercises[item.ex].load;
  const w = load === 'none' ? '' : set.w.trim() || hint.w;
  const r = set.r.trim() || hint.r;
  const focus = (f, msg) => { el.closest('.set').querySelector(`[data-f="${f}"]`).focus(); toast(msg); };
  if ((load === 'weight' && L.num(w) === null) || (w && L.num(w) === null)) return focus('w', 'Enter the weight in lb');
  if (!Number.isInteger(L.num(r))) return focus('r', item.unit === 'sec' ? 'Enter the seconds' : 'Enter the reps you got');
  if (document.activeElement?.matches('input')) document.activeElement.blur();
  commit((st) => {
    const now = at(el, st);
    // Correcting a finished workout must not change how long it took.
    Object.assign(now.set, { w, r, done: true, at: s.finishedAt ? set.at ?? s.startedAt : Date.now() });
    if (s.finishedAt) return;
    const next = L.nextInRound(now.block, i);
    const { done, total } = L.sessionProgress(session(st));
    if (next || done === total) { st.timer = null; return; }
    const secs = Math.max(...block.items.map((it) => L.restFor(st.settings, it)));
    st.timer = secs ? { end: Date.now() + secs * 1000, total: secs, label: 'Rest' } : null;
  });
  const next = L.nextInRound(at(el).block, i);
  if (next && !s.finishedAt) toast(`Next: ${app.state.exercises[next.ex].name}`);
};

actions.goUp = (el) => commit((st) => {
  const { item } = at(el, st);
  const last = L.lastTime(st, item.ex, session(st).startedAt, session(st).id, L.nthOf(session(st).blocks, item));
  const inc = st.exercises[item.ex].inc;
  item.sets.forEach((set, i) => {
    const old = last.sets[i]?.done ? last.sets[i] : last.sets.findLast((x) => x.done);
    if (!set.done) set.w = String((L.num(old.w) ?? 0) + inc);
  });
});
actions.addSet = (el) => commit((st) => { const { item } = at(el, st); item.sets.push({ t: item.sets.at(-1).t, w: '', r: '', done: false }); });
actions.dropSet = (el) => commit((st) => { at(el, st).item.sets.pop(); });

actions.leaveWorkout = () => {
  const from = app.ui.view?.from; // another window may have closed this workout already
  if (!from) return go(app.ui.tab);
  openView(from);
  window.scrollTo(0, from.y);
};
actions.finish = () => {
  const { done, total } = L.sessionProgress(session());
  if (!done) return actions.discard();
  const end = () => {
    commit((st) => { session(st).finishedAt = Date.now(); st.activeId = null; st.timer = null; }, false);
    const s = session();
    go('today');
    openSheet('Workout saved', html`<div class="tiles"><div><b>${L.clock(L.trainedMs(s) / 1000)}</b><small>Time</small></div>
      <div><b>${done}</b><small>Sets</small></div><div><b>${L.fmt(L.sessionVolume(s))}</b><small>lb lifted</small></div></div>
      <button class="btn" data-act="closeSheet">Done</button>`);
  };
  if (done === total) return end();
  confirmSheet({ title: 'Finish now?', body: `You logged ${done} of ${total} sets. The rest will stay empty.`, yes: 'Finish workout' }, end);
};
const remove = (id) => {
  commit((st) => {
    st.sessions = st.sessions.filter((s) => s.id !== id);
    if (st.activeId === id) Object.assign(st, { activeId: null, timer: null });
  }, false);
  actions.leaveWorkout();
};
actions.discard = () => {
  const { done } = L.sessionProgress(session());
  const id = session().id;
  confirmSheet({ title: 'Discard this workout?', body: done ? `This deletes the ${done} sets you logged. It can't be undone.` : 'Nothing has been logged yet.', yes: 'Discard', danger: true }, () => remove(id));
};
actions.deleteSession = () => {
  const s = session();
  confirmSheet({ title: 'Delete this workout?', body: `${s.name}, ${L.formatDay(s.date)}, and every set in it. It can't be undone.`, yes: 'Delete', danger: true }, () => remove(s.id));
};

/* ---------- exercise sheet: demo, note, history, swap ---------- */
actions.exercise = (el) => {
  const { ex, b, n } = el.dataset;
  const e = app.state.exercises[ex];
  const past = app.state.sessions.flatMap((s) => L.dayItems(s.blocks).filter((i) => i.ex === ex && i.sets.some((x) => x.done)).map((i) => ({ s, i })))
    .sort((a, z) => z.s.startedAt - a.s.startedAt).slice(0, 6);
  const place = html`data-ex="${ex}" ${b !== undefined && html`data-b="${b}" data-n="${n}"`}`;
  openSheet(e.name, html`${bigPicture(ex, e.name)}
    <div class="pair"><label class="btn quiet file">${hasPhoto(ex) ? 'Change photo' : 'Add my own photo'}<input type="file" accept="image/*" data-in="photo" ${place}></label>
      ${hasPhoto(ex) && html`<button class="btn quiet" data-act="removePhoto" ${place}>Remove photo</button>`}</div>
    <a class="btn quiet" href="${demoUrl(e.name)}" target="_blank" rel="noopener noreferrer">${icon('play')} Find a demo on YouTube</a>
    <label>Your note<textarea data-in="note" data-ex="${ex}" rows="2" maxlength="500" placeholder="Seat height, grip, how it felt">${e.note}</textarea></label>
    ${b !== undefined && html`<button class="btn quiet" data-act="swapSheet" data-b="${b}" data-n="${n}">Swap exercise</button>`}
    <h3>History</h3>
    ${past.length ? past.map(({ s, i }) => html`<div class="hist"><b>${L.formatDay(s.date)}</b><span>${L.doneSets(i).map((x) => (x.w ? `${x.w}×${x.r}` : x.r)).join(', ')}</span></div>`) : html`<p class="muted">Your sets will show here after you log them.</p>`}`);
};
/** A photo was picked or removed: show it on the open sheet too. */
async function changePhoto(el, work, problem) {
  try { await work(); } catch { return toast(problem); }
  // The sheet may have been closed, or another one opened, while the photo was being saved.
  if (el.isConnected) actions.exercise(el);
}
inputs.photo = (el) => {
  const [file] = el.files;
  el.value = ''; // so the same photo can be picked again after a problem
  if (file) changePhoto(el, () => addPhoto(el.dataset.ex, file), 'That photo could not be saved. Try another one.');
};
actions.removePhoto = (el) => changePhoto(el, () => removePhoto(el.dataset.ex), 'The photo could not be removed. Try again.');
inputs.note = (el) => commit((st) => { st.exercises[el.dataset.ex].note = el.value; }, false);

actions.swapSheet = (el) => {
  const { b, n } = el.dataset;
  const { item } = at(el);
  if (item.sets.some((x) => x.done)) return toast('You already logged sets here. Uncheck them first to swap.');
  const e = app.state.exercises[item.ex];
  openSheet(`Swap ${e.name}`, html`<label>New exercise<input name="swap" list="exnames" maxlength="80" autocomplete="off" placeholder="Type or pick a name"></label>
    <datalist id="exnames">${Object.values(app.state.exercises).map((x) => html`<option value="${x.name}"></option>`)}</datalist>
    <div class="chips">${e.swaps.map((name) => html`<button data-act="useSwap" data-name="${name}">${name}</button>`)}</div>
    <button class="btn" data-act="doSwap" data-b="${b}" data-n="${n}">Swap for this workout</button>
    <button class="btn quiet" data-act="doSwap" data-later="1" data-b="${b}" data-n="${n}">Swap here and in later weeks</button>`);
};
actions.useSwap = (el) => { document.querySelector('#sheet [name=swap]').value = el.dataset.name; };
actions.doSwap = (el) => {
  const name = field('swap').trim();
  if (!name) return fieldError('swap', 'Type or pick an exercise');
  closeSheet();
  commit((st) => {
    const s = session(st);
    const { item } = at(el, st);
    item.ex = L.exerciseId(st, name);
    delete item.gap;
    item.sets.forEach((x) => { x.w = ''; x.r = ''; });
    if (el.dataset.later) {
      // Only when this workout still belongs to the active program.
      const { weeks } = st.program;
      if (s.prog === L.activeKey(st)) for (const [w, d] of [[s.week, s.day], ...L.laterDays(st.program, s.week, s.day)]) for (const i of L.dayItems(weeks[w].days[d].blocks)) if (i.key === item.key) { i.ex = item.ex; delete i.gap; }
    }
  });
};
