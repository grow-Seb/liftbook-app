// Rest timer. Only the end time is saved, so it is still right after the app is closed and reopened.
import { app, actions, commit, views } from './core.js';
import { html, icon } from './ui.js';
import { clock } from './logic.js';

let audio = null;
let rung = null;

/** iPhone only allows sound after a tap, so this runs each time a set is checked. */
export function unlockSound() {
  try {
    if (navigator.audioSession) navigator.audioSession.type = 'transient';
    audio ??= new AudioContext();
    if (audio.state !== 'running') audio.resume();
  } catch { /* no sound on this device: the timer still shows */ }
}
function beep() {
  if (!audio || !app.state.settings.sound) return;
  [0, 0.25, 0.5].forEach((t) => {
    const o = audio.createOscillator();
    const g = audio.createGain();
    o.frequency.value = 880;
    g.gain.setValueAtTime(0.3, audio.currentTime + t);
    g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + t + 0.2);
    o.connect(g).connect(audio.destination);
    o.start(audio.currentTime + t);
    o.stop(audio.currentTime + t + 0.2);
  });
}

views.timer = () => {
  const el = document.getElementById('timer');
  const t = app.state?.timer;
  el.hidden = !t;
  document.body.classList.toggle('has-timer', !!t);
  el.innerHTML = t ? html`<div class="fill"></div><button data-act="restBy" data-by="-15" aria-label="15 seconds less">−15</button>
    <div class="count" role="timer"><small></small><b></b></div>
    <button data-act="restBy" data-by="15" aria-label="15 seconds more">+15</button>
    <button data-act="skipRest" aria-label="Stop rest timer">${icon('close')}</button>` : '';
  if (t) tick();
};
export function tick() {
  const s = app.state?.sessions.find((x) => x.id === app.ui.view?.id);
  const elapsed = document.getElementById('elapsed');
  if (elapsed && s) elapsed.textContent = clock((Date.now() - s.startedAt) / 1000);
  const t = app.state?.timer;
  if (!t) return;
  const left = (t.end - Date.now()) / 1000;
  const el = document.getElementById('timer');
  el.classList.toggle('over', left <= 0);
  el.querySelector('small').textContent = left > 0 ? t.label : 'Rest is over';
  el.querySelector('b').textContent = left > 0 ? clock(Math.ceil(left)) : 'Go';
  el.querySelector('.fill').style.transform = `scaleX(${Math.min(1, Math.max(0, left / t.total))})`;
  if (left <= 0 && rung !== t.end) { rung = t.end; if (left > -2) beep(); }
  if (left < -60) commit((st) => { st.timer = null; }, false), views.timer();
}
actions.restBy = (el) => {
  unlockSound();
  commit((st) => {
    if (!st.timer) return;
    const left = Math.max(0, st.timer.end - Date.now()) + +el.dataset.by * 1000;
    if (left <= 0) { st.timer = null; return; }
    st.timer.end = Date.now() + left;
    st.timer.total = Math.max(st.timer.total, left / 1000);
  }, false);
  views.timer();
};
actions.skipRest = () => { commit((st) => { st.timer = null; }, false); views.timer(); };
