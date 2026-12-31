// Small screen helpers: safe HTML, icons, bottom sheets, toasts.

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
class Safe { constructor(s) { this.s = s; } toString() { return this.s; } }
const part = (v) => (v instanceof Safe ? v.s : Array.isArray(v) ? v.map(part).join('') : v === null || v === undefined || v === false ? '' : String(v).replace(/[&<>"']/g, (c) => ESC[c]));
/** Tagged template: every value is escaped unless it came from html`` itself. */
export const html = (strings, ...values) => new Safe(strings.reduce((out, s, i) => out + part(values[i - 1]) + s));

const PATHS = {
  list: 'M4 7.500l1.500 1.500L8 6M4 16l1.500 1.500L8 14.500M12 7.500h8M12 16h8', logs: 'M9 3h10a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM4 8v11a2 2 0 0 0 2 2h10M12 8h4M12 12h4', target: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  menu: 'M10 6.500h11M4 12h17M13 17.500h8', search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16.200 16.200L21 21', restart: 'M5 12a7.500 7.500 0 1 0 2.500-5.500L5 8.500M5 4v4.500h4.500',
  swap: 'M8 19V5M4 9l4-4 4 4M16 5v14M12 15l4 4 4-4', calendar: 'M5 6h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zM8 3v4M16 3v4M4 11h16',
  schedule: 'M20 12V7a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h7M8 3v4M16 3v4M4 11h16M15 18l2.500 2.500L22 16', food: 'M4 4l16 16M20 4L4 20M20 4c-4 .5-6 3-7 6l1.500 1.500C17.500 10.500 19.500 8 20 4zM3 7.500c1 3 3.500 4 6 3.500M7.500 3c2.500 1 4 3 3.500 6',
  check: 'M5 12.5l4.5 4.5L19 7.5', back: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', down: 'M5 9l7 7 7-7', plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14', up: 'M12 19V5M6 11l6-6 6 6', drop: 'M12 5v14M6 13l6 6 6-6', play: 'M8 5.5v13l10.5-6.5z',
  more: 'M5 12h.01M12 12h.01M19 12h.01', close: 'M6 6l12 12M18 6L6 18', trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',
  chart: 'M4 4v16h16M8 14l3.500-4 3 2.500L20 6', filter: 'M4 7h16M7 12h10M10 17h4',
  link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.700l1-1', moon: 'M19 14.500A8 8 0 0 1 9.500 5a7.500 7.500 0 1 0 9.500 9.500z',
};
/** Filled icons, drawn with a thin outline in the same colour so the corners stay round. */
const SOLID = {
  dumbbell: 'M2.800 10.300v3.400M7.200 6.800v10.400M16.800 6.800v10.400M21.200 10.300v3.400M10.800 12h2.400',
  progress: 'M4 4h6v8H4zM14 4h6v4h-6zM4 16h6v4H4zM14 12h6v8h-6z', layers: 'M12 3l9 4.700-9 4.700-9-4.700zM4 12l8 4.200 8-4.200M4 16l8 4.200 8-4.200',
  book: 'M6 3h12v18H6zM3.500 7h1M3.500 12h1M3.500 17h1', kettlebell: 'M8 9V6a4 4 0 0 1 8 0v3M6 11h12l1 9H5z', builder: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM17 14v6M14 17h6',
  bell: 'M6 17V11a6 6 0 0 1 12 0v6zM10.500 20.500h3', save: 'M12 3v11M7.500 10l4.500 4.500L16.500 10M4 17v3.500h16V17',
  flame: 'M12 3c1 4 5.500 6 5.500 11a5.500 5.500 0 0 1-11 0c0-2 1-3.500 2-4.500.5 1.500 1 2 2 2.500C10.500 9 10.500 6 12 3z', bolt: 'M13 3L5 14h6l-1 7 8-11h-6z',
};
export const icon = (name) => (SOLID[name]
  ? html`<svg class="i solid i-${name}" viewBox="0 0 24 24" aria-hidden="true"><path d="${SOLID[name]}"/></svg>`
  : html`<svg class="i i-${name}" viewBox="0 0 24 24" aria-hidden="true"><path d="${PATHS[name]}"/></svg>`);

const $ = (id) => document.getElementById(id);
let returnFocus = null;

/** corner: what goes top right, such as a round check button. */
export function openSheet(title, body, corner = null) {
  const el = $('sheet');
  if (el.hidden) returnFocus = document.activeElement;
  el.innerHTML = html`<div class="scrim" data-act="closeSheet"></div>
    <section class="panel" role="dialog" aria-modal="true" aria-label="${title}" tabindex="-1">
      <span class="grab"></span><header><button class="round" data-act="closeSheet" aria-label="Close">${icon('close')}</button><h2>${title}</h2>${corner ?? html`<span class="round ghost"></span>`}</header>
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

/** The round buttons that drop down from the top right. items: [action, icon, label]. */
export function openMenu(items) {
  openSheet('Training menu', '');
  $('sheet').innerHTML = html`<div class="scrim blur" data-act="closeSheet"></div><div class="menu" role="dialog" aria-modal="true" aria-label="Training menu" tabindex="-1">
    <button class="icon" data-act="closeSheet" aria-label="Close menu">${icon('close')}</button>
    ${items.map(([act, ic, label], n) => html`<button class="item" style="animation-delay:${n * 25}ms" data-act="pickMenu" data-go="${act}"><b>${label}</b><span>${icon(ic)}</span></button>`)}</div>`;
  $('sheet').querySelector('.menu').focus({ preventScroll: true });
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
