// Small screen helpers: safe HTML, icons, bottom sheets, toasts.

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
class Safe { constructor(s) { this.s = s; } toString() { return this.s; } }
const part = (v) => (v instanceof Safe ? v.s : Array.isArray(v) ? v.map(part).join('') : v === null || v === undefined || v === false ? '' : String(v).replace(/[&<>"']/g, (c) => ESC[c]));
/** Tagged template: every value is escaped unless it came from html`` itself. */
export const html = (strings, ...values) => new Safe(strings.reduce((out, s, i) => out + part(values[i - 1]) + s));

const PATHS = {
  today: 'M6.5 6v12M17.5 6v12M3 9v6M21 9v6M6.5 12h11',
  program: 'M4 6h16M4 12h16M4 18h10',
  food: 'M7 3v7a2 2 0 0 0 4 0V3M9 12v9M17 3c-2 1.5-3 4-3 7 0 2 1 3 3 3zM17 13v8',
  progress: 'M4 19V5M4 19h16M8 15l3.5-4 3 2.5L20 7',
  gear: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4',
  check: 'M5 12.5l4.5 4.5L19 7.5', back: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', down: 'M5 9l7 7 7-7', plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14', up: 'M12 19V5M6 11l6-6 6 6', drop: 'M12 5v14M6 13l6 6 6-6', play: 'M8 5.5v13l10.5-6.5z',
  more: 'M5 12h.01M12 12h.01M19 12h.01', close: 'M6 6l12 12M18 6L6 18', trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',
  link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.700l1-1', moon: 'M19 14.500A8 8 0 0 1 9.500 5a7.500 7.500 0 1 0 9.500 9.500z',
};
export const icon = (name) => html`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${PATHS[name]}"/></svg>`;

const $ = (id) => document.getElementById(id);
let returnFocus = null;

export function openSheet(title, body) {
  const el = $('sheet');
  if (el.hidden) returnFocus = document.activeElement;
  el.innerHTML = html`<div class="scrim" data-act="closeSheet"></div>
    <section class="panel" role="dialog" aria-modal="true" aria-label="${title}" tabindex="-1">
      <header><h2>${title}</h2><button class="round" data-act="closeSheet" aria-label="Close">${icon('close')}</button></header>
      ${body}
    </section>`;
  el.hidden = false;
  document.body.classList.add('locked');
  el.querySelector('.panel').focus({ preventScroll: true });
}
export function closeSheet() {
  const el = $('sheet');
  if (el.hidden) return;
  el.hidden = true;
  el.innerHTML = '';
  document.body.classList.remove('locked');
  if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
  returnFocus = null;
}

let onYes = null;
export function confirmSheet({ title, body, yes, danger = false }, fn) {
  onYes = fn;
  openSheet(title, html`<p class="muted">${body}</p>
    <button class="btn ${danger ? 'danger' : ''}" data-act="confirmYes">${yes}</button>
    <button class="btn quiet" data-act="closeSheet">Cancel</button>`);
}
export function confirmYes() { const fn = onYes; onYes = null; closeSheet(); fn?.(); }

let toastTimer = null;
export function toast(message, action = null) {
  const el = $('toast');
  el.innerHTML = html`<div><span>${message}</span>${action && html`<button data-act="${action.act}">${action.label}</button>`}</div>`;
  clearTimeout(toastTimer);
  if (!action?.stay) toastTimer = setTimeout(() => { el.innerHTML = ''; }, action ? 6000 : 3000);
}
export const clearToast = () => { $('toast').innerHTML = ''; };
export const field = (name) => $('sheet').querySelector(`[name="${name}"]`)?.value ?? document.querySelector(`#app [name="${name}"]`)?.value ?? '';
/** Marks a sheet field as wrong and explains why. */
export function fieldError(name, message) {
  const el = document.querySelector(`[name="${name}"]`);
  el?.setAttribute('aria-invalid', 'true');
  el?.focus();
  toast(message);
}
