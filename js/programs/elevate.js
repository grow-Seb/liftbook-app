import { day, REST, NAME } from './format.js';

// Exercises alternate between odd and even weeks. Reps step down every two weeks.
const A = ['4x10', '4x8', '4x6'];
const B = ['4x12', '4x10/F', '4x8/F/F'];
const C = ['3x15', '3x12', '3x10'];
const odd = (a, b, c) => [
  day('Lower Anterior', 60, '4/12', `
Smith Back Squat: ${a} @40X0
DB Bulgarian Split Squat: ${b} @3010
Narrow Stance Leg Press: ${c} @3020
DB Walking Lunge: F`),
  day('Back', 60, '4/12', `
Lat Pulldown: ${a} @40X0
Chest Supported T-Bar Row: ${b} @31X0
Cable Rope Pullover: ${c} @2111
Chin Up: F`),
  day('Chest', 60, '4/12', `
Hammer Strength Chest Press: ${a} @40X0
45° Incline DB Bench Press: ${b} @31X0
Cable Chest Fly: ${c} @2111
Incline Hammer Strength Chest Press: 36`),
  REST,
  day('Arms and Shoulders', 60, '7/25', `
15° Incline DB Skull Crusher: ${a} @40X0
+ EZ-Bar Curl: ${a} @40X0
Barbell Military Press: ${b} @31X0
+ Single Arm DB Hammer Preacher Curl: ${b} @3110
Machine Dip: ${c} @30X0
+ 55° Incline DB Curl: ${c} @3010
Standing Machine Lateral Raise: ${c} @3010`),
  day('Posterior Lower', 60, '4/12', `
Barbell RDL: ${a} @40X0
Lying Leg Curl: ${b} @3010
Pendulum Squat: ${c} @3020
45° Back Extension: F`),
  REST,
];
const even = (a, b, c) => [
  day('Lower Anterior', 60, '4/13', `
Smith Front Squat: ${a} @40X0
Front Foot Elevated DB Split Squat: ${b} @3010
Wide Stance Leg Press: ${c} @3020
Leg Extension: 15/F/F/15/F/F`),
  day('Back', 60, '4/13', `
Close Grip Semi-Supinated Seated Cable Row: ${a} @40X0 ${NAME}
Underhand Lat Pulldown: ${b} @30X1
Single Arm Neutral Hammer Strength Row: ${c} @2111
Cross Body Cable Rear Delt Fly: 15/F/F/15/F/F`),
  day('Chest', 60, '4/13', `
Incline Smith Bench Press: ${a} @40X0
-45° Decline DB Bench Press: ${b} @31X0
Pec Deck: ${c} @3011
DB Bench Press: 12/F/F/12/F/F`),
  REST,
  day('Arms and Shoulders', 60, '7/25', `
-15° Decline DB Skull Crusher: ${a} @40X0
+ Underhand Lat Pulldown: ${a} @21X1
Mid Cable Rope Overhead Triceps Extension: ${b} @30X0
+ Cable Rope Hammer Curl: ${b} @4010
Straight Bar Cable Pushdown: ${c} @2011
+ 65° Incline DB Hammer Curl: ${c} @3010
DB Lateral Raise: ${c} @3010`),
  day('Posterior Lower', 60, '4/12', `
Lying Leg Curl: ${a} @40X0
Barbell Walking Lunge: ${b} @3010
Machine Hip Thrust: ${c} @3020
Wide Stance Leg Press: 36`),
  REST,
];
export default {
  id: 'elevate', name: 'Elevate', goal: 'lose', split: 'Lower / Back / Chest / Rest / Arms / Posterior / Rest',
  about: 'Supports a cut while building muscle. Each day goes from a slow heavy lift to a high-rep finisher.',
  progress: 'Two sets of workouts alternate week by week. Reps drop every two weeks, and sets to failure are added from week 3.',
  levels: { advanced: { perWeek: '5', phases: [{ weeks: 6, template: (w) => w % 2, days: (w) => { const s = w >> 1; return (w % 2 ? even : odd)(A[s], B[s], C[s]); } }],
    gaps: ['The program card says 45 minutes, but its schedule lists 60 for each day. The schedule is used here.',
      'Finishers written as 15/∞/∞ twice are shown as six sets. The app counts each group as one drop set.'] } },
};
