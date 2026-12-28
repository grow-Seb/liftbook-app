// How a program is written down, and how that text becomes weeks, days and sets.
//
//   Exercise Name: sets @tempo ?? what is unclear
//   + Exercise Name: ...        done as a superset with the line above
//
// Sets: 12/10/8, 4x10 (4 sets of 10), F (to failure), 12+F (12, then on to failure), 30s (seconds),
// 20s+6 (hold 20 seconds, then 6 reps), ? (not in the notes).

export const NAME = '?? The end of this name was cut off on screen. It was completed from the part that was visible.';
export const CUT = '?? The end of this name was cut off on screen, and the rest is unknown.';

export function sets(text) {
  return text.split('/').flatMap((part) => {
    const [, n, one] = part.match(/^(?:(\d+)x)?(.+)$/);
    const target = one.replace('F', 'fail');
    if (!isTarget(target.replace(/s$/, ''))) throw new Error(`Unknown set "${part}" in "${text}"`);
    return Array.from({ length: +(n ?? 1) }, () => target);
  });
}
/** Every kind of target a set can have. Seconds are marked on the exercise, not on the set. */
export const isTarget = (t) => /^(fail|\?|\d{1,3}|\d{1,3}\+fail|\d{1,3}s\+\d{1,3})$/.test(t);

function exercise(line) {
  const m = line.match(/^(\+ )?(.+): (\S+)(?: @(\S{4}))?(?: \?\? (.+))?$/);
  if (!m) throw new Error(`Can't read "${line}"`);
  const [, joined, name, list, tempo, gap] = m;
  const targets = sets(list);
  const timed = targets.every((t) => /^\d+s$/.test(t));
  return { joined: !!joined, name, tempo: tempo ? [...tempo].join('/') : '', gap: gap ?? '', unit: timed ? 'sec' : 'reps',
    sets: timed ? targets.map((t) => t.slice(0, -1)) : targets };
}

/** listed: the exercise and set totals the notes give for this day, kept so a test can compare them. */
export const day = (name, mins, listed, text) => ({ name, mins, listed, lines: text.trim().split('\n').map(exercise) });
export const REST = { name: 'Rest', mins: 0, lines: [] };
