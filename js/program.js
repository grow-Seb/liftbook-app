// AMPLIFY, the starting program (6 weeks, 7 days), and its exercises. The other programs are in programs/.
// Everything here is only a starting point: the app copies it into the saved state, where it can be edited.

/** load: 'weight' needs a weight, 'body' weight is optional, 'none' has no weight. inc: lb to add when going up. */
const ex = (name, load = 'weight', inc = 5, swaps = []) => ({ name, load, inc, swaps, note: '' });

export const EXERCISES = {
  'incline-press': ex('Incline Hammer Strength Chest Press', 'weight', 5, ['Incline Dumbbell Press', 'Incline Smith Press']),
  'close-grip-smith': ex('Close Grip Smith Bench Press', 'weight', 5, ['Close Grip Barbell Bench Press', 'Machine Chest Press']),
  'db-fly': ex('DB Chest Fly', 'weight', 5, ['Cable Fly', 'Pec Deck']),
  'db-skull': ex('DB Skull Crusher', 'weight', 5, ['EZ-Bar Skull Crusher', 'Cable Overhead Extension']),
  dip: ex('Dip', 'body', 5, ['Assisted Dip', 'Push Up']),
  'wide-pulldown': ex('Wide Grip Lat Pulldown', 'weight', 5, ['Assisted Pull Up', 'Machine Pulldown']),
  'cable-row': ex('Supinating Seated Cable Row', 'weight', 5, ['Machine Row', 'Single Arm DB Row']),
  'rear-delt-fly': ex('Single Arm Cable Rear Delt Fly', 'weight', 5, ['Reverse Pec Deck', 'DB Rear Delt Fly']),
  'reverse-curl': ex('Reverse Grip Cable EZ-Bar Curl', 'weight', 5, ['Reverse Grip EZ-Bar Curl', 'DB Hammer Curl']),
  'chin-up': ex('Chin Up', 'body', 5, ['Assisted Chin Up', 'Close Grip Pulldown']),
  'hack-squat': ex('Hack Squat', 'weight', 10, ['Leg Press', 'Smith Squat']),
  'barbell-rdl': ex('Barbell RDL', 'weight', 10, ['DB RDL', 'Smith RDL']),
  'walking-lunge': ex('DB Walking Lunge', 'weight', 5, ['DB Split Squat', 'DB Step Up']),
  'leg-curl': ex('Seated Leg Curl', 'weight', 5, ['Lying Leg Curl', 'Swiss Ball Leg Curl']),
  'back-squat': ex('Barbell Back Squat', 'weight', 10, ['Hack Squat', 'Leg Press']),
  'overhead-ext': ex('Seated EZ-Bar Overhead Triceps Extension', 'weight', 5, ['Cable Overhead Extension', 'DB Overhead Extension']),
  'preacher-curl': ex('Machine Preacher Curl', 'weight', 5, ['EZ-Bar Preacher Curl', 'DB Preacher Curl']),
  'upright-row': ex('Wide Grip Barbell Upright Row', 'weight', 5, ['Cable Upright Row', 'DB Lateral Raise']),
  'rope-curl': ex('Cable Rope Hammer Curl', 'weight', 5, ['DB Hammer Curl']),
  'rope-pushdown': ex('Cable Rope Pushdown', 'weight', 5, ['Straight Bar Pushdown']),
  'db-shoulder-press': ex('Standing Neutral DB Shoulder Press', 'weight', 5, ['Machine Shoulder Press']),
  'sled-pull': ex('Backward Sled Pull', 'body', 10, ['Backward Treadmill Walk']),
  'treadmill-back': ex('Backward Treadmill Walk', 'none', 0, ['Backward Sled Pull']),
  'db-row': ex('Pronated DB Row', 'weight', 5, ['Machine Row']),
  'sled-push': ex('High Handle Sled Push', 'body', 10, ['Incline Treadmill Walk']),
  'treadmill-incline': ex('Incline Treadmill Walk', 'none', 0, ['High Handle Sled Push']),
  'arnold-press': ex('Standing DB Arnold Press', 'weight', 5, ['Seated DB Shoulder Press']),
  'incline-row': ex('35° Incline Chest Supported DB Row', 'weight', 5, ['Machine Chest Supported Row']),
  'trap-raise': ex('35° Incline Chest Supported DB Trap Raise', 'weight', 5, ['DB Rear Delt Fly']),
  plank: ex('Plank', 'none', 0, ['Dead Bug']),
  'calf-raise': ex('Standing Calf Raise', 'weight', 10, ['Leg Press Calf Raise', 'Seated Calf Raise']),
};

/** Sled exercise → the swap used when the gym has no sled. */
export const SLED_SWAPS = { 'sled-pull': 'treadmill-back', 'sled-push': 'treadmill-incline' };

export const TIPS = {
  'back-squat': 'Squat inside a rack and set the safety bars before you start this set.',
  'treadmill-back': 'Use a slow speed, hold the rails and clip on the safety key.',
};

const MAIN_REPS = [[12, 10, 8], [10, 8, 6], [8, 8, 8], [10, 10, 10], [11, 11, 11], [12, 12, 12]];
const times = (n, target) => Array.from({ length: n }, () => String(target));

function buildWeek(w, sled) {
  let n = 0;
  let prefix = '';
  const item = (exId, sets, extra = {}) => ({ key: `${prefix}-${++n}`, ex: exId, sets, unit: 'reps', tempo: '', main: false, rest: null, ...extra });
  const main = (exId) => ({ items: [item(exId, MAIN_REPS[w].map(String), { main: true, tempo: '3/0/1/0' })] });
  const group = (...items) => ({ items });
  const day = (id, name, focus, mins, make) => {
    prefix = id;
    n = 0;
    return { id, name, focus, mins, rest: !make, blocks: make ? make() : [] };
  };
  const pull = sled ? 'sled-pull' : SLED_SWAPS['sled-pull'];
  const push = sled ? 'sled-push' : SLED_SWAPS['sled-push'];
  const rounds = w < 2 ? 3 : 4;
  const triRounds = w < 4 ? 3 : 4;
  const sec = { unit: 'sec' };

  return {
    days: [
      day('push', 'Push', 'Chest and triceps', 30, () => [
        main('incline-press'), main('close-grip-smith'),
        group(item('db-fly', times(2, 12)), item('db-skull', times(2, 12))),
        group(item('dip', times(2, 'fail'))),
      ]),
      day('pull', 'Pull', 'Back and biceps', 30, () => [
        main('wide-pulldown'), main('cable-row'),
        group(item('rear-delt-fly', times(2, 12)), item('reverse-curl', times(2, 12))),
        group(item('chin-up', times(2, 'fail'))),
      ]),
      day('rest1', 'Rest', 'Recover', 0),
      day('legs', 'Legs', 'Quads, hamstrings, glutes', 45, () => [
        main('hack-squat'), main('barbell-rdl'),
        group(item('walking-lunge', times(2, 12)), item('leg-curl', times(2, 12))),
        group(item('back-squat', times(1, 'fail'))),
      ]),
      day('arms', 'Arms', 'Arms and shoulders', 45, () => [
        main('overhead-ext'), main('preacher-curl'), main('upright-row'),
        group(item('rope-curl', times(1, 100)), item('rope-pushdown', times(1, 100))),
      ]),
      day('metabolic', 'Metabolic', 'Full body conditioning', 45, () => [
        group(item('db-shoulder-press', times(rounds, 15)), item(pull, times(rounds, 30), sec)),
        group(item('db-row', times(rounds, 15)), item(push, times(rounds, 30), sec)),
        group(item('arnold-press', times(triRounds, 15)), item('trap-raise', times(triRounds, 15)), item('plank', times(triRounds, 30), sec)),
        group(item('calf-raise', times(10, 10))),
      ]),
      day('rest2', 'Rest', 'Recover', 0),
    ],
  };
}

export const buildProgram = (sled = false) => ({
  id: 'amplify',
  level: 'advanced',
  name: 'AMPLIFY',
  weeks: Array.from({ length: 6 }, (_, w) => buildWeek(w, sled)),
});
