// The picture for each exercise: your own photo if you added one, otherwise a drawing, otherwise a plain placeholder.
// Photos have their own database, so nothing here can touch the workout data. They never leave the phone.
import { DRAWINGS } from './drawings.js';
import { html, icon } from './ui.js';

const DB = 'liftbook-photos';
const BIG = 1000;
const SMALL = 200;
/** exercise id → { full, small }, both as data URLs. Read once when the app opens. */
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
  photos.forEach((_, ex) => refreshShots(ex));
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
  refreshShots(ex);
}
export async function removePhoto(ex) {
  await withStore('readwrite', (s) => { s.delete(ex); });
  photos.delete(ex);
  refreshShots(ex);
}
export const hasPhoto = (ex) => photos.has(ex);

/** Swaps only the little pictures on screen. Redrawing the whole screen could wipe a number that is being typed. */
function refreshShots(ex) {
  document.querySelectorAll(`#app .shot[data-shot="${CSS.escape(ex)}"]`).forEach((el) => { el.outerHTML = shot(ex, el.classList.contains('small') ? 'small' : ''); });
}
/** The little picture in lists. */
export function shot(ex, size = '') {
  const photo = photos.get(ex);
  if (photo) return html`<span class="shot photo ${size}" data-shot="${ex}"><img src="${photo.small}" alt=""></span>`;
  const drawing = DRAWINGS.get(ex);
  if (drawing) return html`<span class="shot drawn ${size}" data-shot="${ex}" style="background-image:url(${drawing.file})"></span>`;
  return html`<span class="shot ${size}" data-shot="${ex}">${icon('dumbbell')}</span>`;
}
/** The large picture on the exercise sheet. */
export function bigPicture(ex, name) {
  const photo = photos.get(ex);
  if (photo) return html`<img class="bigphoto" src="${photo.full}" alt="Your photo of ${name}">`;
  const drawing = DRAWINGS.get(ex);
  if (!drawing) return null;
  return html`<figure><img src="${drawing.file}" alt="The two positions of ${name}">${drawing.note && html`<figcaption>Close match: ${drawing.note[0].toLowerCase()}${drawing.note.slice(1)}.</figcaption>`}</figure>`;
}
