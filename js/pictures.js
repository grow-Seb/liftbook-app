// The picture for each exercise: your own photo, otherwise a temporary private picture, otherwise a drawing, otherwise a plain placeholder.
// Temporary pictures come from a file the owner opens on the phone (scripts/picture-pack.mjs). They are never part of the app's files.
// Photos have their own database, so nothing here can touch the workout data. They never leave the phone.
import { DRAWINGS } from './drawings.js';
import { html, icon } from './ui.js';

const DB = 'liftbook-photos';
const BIG = 1000;
const SMALL = 200;
/** Temporary pictures sit beside the photos, under "temp:" and the exercise id. */
const TEMP = 'temp:';
/** exercise id, or temp:id → { full, small }, both as data URLs. Read once when the app opens. */
const photos = new Map();

function withStore(mode, work) {
  return new Promise((resolve, reject) => {
    let late = false;
    const timeout = setTimeout(() => { late = true; reject(new Error('Photo storage took too long')); }, 8000);
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore('photos');
    req.onerror = () => { clearTimeout(timeout); reject(req.error); };
    req.onsuccess = () => {
      const db = req.result;
      // Already reported as failed, so it must not go through after all.
      if (late) return db.close();
      clearTimeout(timeout);
      try {
        const tx = db.transaction('photos', mode);
        work(tx.objectStore('photos'));
        tx.oncomplete = () => { db.close(); resolve(); };
        tx.onerror = tx.onabort = () => { db.close(); reject(tx.error); };
      } catch (e) { db.close(); reject(e); }
    };
  });
}
export async function loadPhotos() {
  await withStore('readonly', (s) => {
    s.openCursor().onsuccess = (ev) => {
      const at = ev.target.result;
      if (!at) return;
      photos.set(at.key, at.value);
      at.continue();
    };
  });
  photos.forEach((_, key) => refresh(key));
}

function shrink(image, longest) {
  const scale = Math.min(1, longest / Math.max(image.width, image.height));
  const canvas = Object.assign(document.createElement('canvas'), { width: Math.round(image.width * scale), height: Math.round(image.height * scale) });
  canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.8);
}
/** Keeps a small copy of the picked photo. Throws if it can't be read or saved. */
export async function addPhoto(ex, file) {
  const image = await createImageBitmap(file);
  const photo = { full: shrink(image, BIG), small: shrink(image, SMALL) };
  image.close();
  await withStore('readwrite', (s) => { s.put(photo, ex); });
  photos.set(ex, photo);
  refresh(ex);
}
export async function removePhoto(ex) {
  await withStore('readwrite', (s) => { s.delete(ex); });
  photos.delete(ex);
  refresh(ex);
}

/** Opens a file of temporary pictures: all of them are saved, or none. → how many. */
export async function addTemporary(text) {
  const pack = JSON.parse(text);
  if (pack?.app !== 'liftbook-pictures' || !pack.pictures) throw new Error('not a picture file');
  const ready = [];
  for (const [ex, data] of Object.entries(pack.pictures)) {
    const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
    const image = await createImageBitmap(new Blob([bytes], { type: 'image/jpeg' }));
    ready.push([TEMP + ex, { full: shrink(image, BIG), small: shrink(image, SMALL) }]);
    image.close();
  }
  await withStore('readwrite', (s) => { ready.forEach(([key, picture]) => s.put(picture, key)); });
  ready.forEach(([key, picture]) => { photos.set(key, picture); refresh(key); });
  return ready.length;
}
const temporary = () => [...photos.keys()].filter((k) => k.startsWith(TEMP));
export const temporaryCount = () => temporary().length;
/** Removes every temporary picture. Own photos stay. */
export async function removeTemporary() {
  const keys = temporary();
  await withStore('readwrite', (s) => { keys.forEach((k) => s.delete(k)); });
  keys.forEach((k) => { photos.delete(k); refresh(k); });
}

const pictureOf = (ex) => photos.get(ex) ?? photos.get(TEMP + ex);
/** Swaps only the pictures on screen. Redrawing the whole screen could wipe a number that is being typed. */
function refresh(key) {
  const ex = key.replace(TEMP, '');
  const id = CSS.escape(ex);
  document.querySelectorAll(`#app .shot[data-shot="${id}"]`).forEach((el) => { el.outerHTML = shot(ex, el.classList.contains('small') ? 'small' : ''); });
  document.querySelectorAll(`#app .xart[data-art="${id}"]`).forEach((el) => { el.outerHTML = art(ex, el.dataset.name); });
  document.querySelectorAll(`[data-photo="${id}"]`).forEach((el) => { el.outerHTML = photoButtons(ex); });
}
/** The little picture in lists. */
export function shot(ex, size = '') {
  const photo = pictureOf(ex);
  if (photo) return html`<span class="shot photo ${size}" data-shot="${ex}"><img src="${photo.small}" alt=""></span>`;
  const drawing = DRAWINGS.get(ex);
  if (drawing) return html`<span class="shot drawn ${size}" data-shot="${ex}" style="background-image:url(${drawing.file})"></span>`;
  return html`<span class="shot ${size}" data-shot="${ex}">${icon('dumbbell')}</span>`;
}
/** The large picture at the top of the exercise page. */
export function art(ex, name) {
  const photo = pictureOf(ex);
  const drawing = DRAWINGS.get(ex);
  const frame = (kind, body) => html`<div class="xart ${kind}" data-art="${ex}" data-name="${name}">${body}</div>`;
  if (photo) return frame('photo', html`<img src="${photo.full}" alt="${name}">${!photos.has(ex) && html`<small>Temporary picture</small>`}`);
  if (!drawing) return frame('', icon('dumbbell'));
  return frame('drawn', html`<img src="${drawing.file}" alt="The two positions of ${name}">${drawing.note && html`<small>Close match: ${drawing.note[0].toLowerCase()}${drawing.note.slice(1)}</small>`}`);
}
export function photoButtons(ex) {
  const own = photos.has(ex);
  return html`<div class="pair" data-photo="${ex}"><label class="btn quiet file">${own ? 'Change photo' : photos.has(TEMP + ex) ? 'Replace with my photo' : 'Add my own photo'}<input type="file" accept="image/*" data-in="photo" data-ex="${ex}"></label>
    ${own && html`<button class="btn quiet" data-act="removePhoto" data-ex="${ex}">Remove photo</button>`}</div>`;
}
