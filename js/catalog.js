// Every program the app offers. Turns the written programs into the weeks, days and sets that are saved.
import { buildProgram, EXERCISES } from './program.js';
import shift from './programs/shift.js';
import elevate from './programs/elevate.js';
import open from './programs/open.js';
import ppl from './programs/ppl.js';
import bro from './programs/bro.js';
import powerbuilding from './programs/powerbuilding.js';
import jacklete from './programs/jacklete.js';

export const GOALS = [
  { id: 'lose', name: 'Lose weight', about: 'Keep muscle while you eat less' },
  { id: 'build', name: 'Build muscle', about: 'More volume and more size' },
  { id: 'strength', name: 'Strength and power', about: 'Heavy lifts and explosive work' },
];
export const LEVELS = [
  { id: 'beginner', name: 'Beginner', about: 'Lower volume, longer rest' },
  { id: 'intermediate', name: 'Intermediate', about: 'Standard volume' },
  { id: 'advanced', name: 'Advanced', about: 'More sets and intensifiers' },
];

const amplify = {
  id: 'amplify', name: 'AMPLIFY', goal: 'lose', split: 'Push / Pull / Rest / Legs / Arms / Metabolic / Rest',
  about: 'Short sessions that support a cut: heavy lifts first, then a conditioning day at the end of the week.',
  progress: 'Main lifts go 12/10/8, 10/8/6, then 3 sets of 8, 10, 11 and 12. The Metabolic day grows from 31 to 38 sets.',
  levels: { advanced: { perWeek: '5', phases: [{ weeks: 6 }], gaps: [
    'Metabolic day uses a sled pull and push in the notes. The treadmill walks are this app’s swap for a gym without one.',
    'Week 2, Push, Pull and Legs: the last exercise was not opened. It is assumed to match weeks 1 and 3.',
    'Sled and plank sets say 30 with no unit. Seconds are used here.',
    'Calf raises on Metabolic day: the set list was cut off. Ten sets comes from the set total for the day.',
    'The ends of four long names were cut off and filled in, such as “35° Incline Chest Supported DB Trap Raise”.'] } },
};
export const PROGRAMS = [amplify, shift, elevate, open, ppl, bro, powerbuilding, jacklete];

export const programInfo = (id) => PROGRAMS.find((p) => p.id === id);
export const levelName = (id) => LEVELS.find((l) => l.id === id)?.name ?? '';
export const keyOf = (id, level) => `${id}/${level}`;
export const weekCount = (info, level) => info.levels[level].phases.reduce((n, p) => n + p.weeks, 0);

/* ---------- exercises ---------- */
const slug = (name) => name.toLowerCase().replace(/¼/g, '-quarter').replace(/°/g, '').replace(/^-(?=\d)/, 'minus-').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const known = new Map(Object.entries(EXERCISES).map(([id, e]) => [e.name.toLowerCase(), id]));
export const exerciseKey = (name) => known.get(name.toLowerCase()) ?? slug(name);

const NO_WEIGHT = /plank|stretch|treadmill|iso hold|jump|landing|push up catch|plyo|band pull apart|iso band|hip internal/i;
const BODY = /push up|pull up|chin up|^(iso dynamic |close grip )?dip$|leg raise|garhammer|ab wheel|back extension|sissy|ghr|sled|sit up/i;
const BIG = /squat|deadlift|leg press|rdl|calf raise|rack pull|hip thrust/i;
const newExercise = (name) => ({ name, load: NO_WEIGHT.test(name) ? 'none' : BODY.test(name) ? 'body' : 'weight',
  inc: BIG.test(name) && !/\bDB\b|single/i.test(name) ? 10 : 5, swaps: [], note: '' });

/* ---------- building ---------- */
/** Each A, B, C series is a block. The first series, and a second one done on its own, are the main lifts. */
function toBlocks(lines, exercises) {
  const blocks = [];
  lines.forEach((line, n) => {
    const ex = exerciseKey(line.name);
    exercises[ex] ??= EXERCISES[ex] ?? newExercise(line.name);
    const item = { key: `i${n + 1}`, ex, sets: [...line.sets], unit: line.unit, tempo: line.tempo, main: false, rest: null };
    if (line.gap) item.gap = line.gap;
    if (line.joined && blocks.length) blocks.at(-1).items.push(item);
    else blocks.push({ items: [item] });
  });
  blocks.forEach((b, i) => { if (i === 0 || (i === 1 && b.items.length === 1)) b.items.forEach((x) => { x.main = x.unit === 'reps'; }); });
  return blocks;
}

/** The written days of one phase, always in whole weeks. id: the same workout in another week has the same id. */
function phaseWeeks(phase, p) {
  return Array.from({ length: phase.weeks }, (_, w) => Array.from({ length: 7 }, (_d, d) => {
    if (!phase.cycle) return { source: phase.days(w)[d], id: `p${p + 1}-${phase.template?.(w) ?? 0}-${d}` };
    const n = w * 7 + d;
    // After the last round that was seen, the remaining days are rest days.
    const slot = n % phase.cycle.length;
    return n < (phase.lastRound ?? Infinity) ? { source: phase.cycle[slot], id: `p${p + 1}-c${slot}` } : { source: { name: 'Rest', mins: 0, lines: [] }, id: `p${p + 1}-end${n}` };
  }));
}

/** → { program, exercises }: a program ready to save, and the exercises it uses. */
export function build(id, level, sled = false) {
  if (id === 'amplify') return { program: buildProgram(sled), exercises: EXERCISES };
  const info = programInfo(id);
  const exercises = {};
  const weeks = info.levels[level].phases.flatMap((phase, p) => phaseWeeks(phase, p).map((days) => ({
    ...(phase.name && { phase: phase.name }),
    days: days.map(({ source, id: dayId }) => ({ id: dayId, name: source.name, focus: '', mins: source.mins, rest: !source.lines.length, blocks: toBlocks(source.lines, exercises) })),
  })));
  return { program: { id, level, name: info.name, weeks }, exercises };
}
