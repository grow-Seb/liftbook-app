import { day, REST, NAME } from './format.js';

const week = (w) => {
  const a = `4x${8 + w}`;
  const fails = '/F'.repeat(w);
  const b = `3x10${fails}`;
  return [
    day('Back and Biceps', 60, '8/25', `
Barbell Row: ${a}
Chest Supported T-Bar Row: ${b}
Neutral Lean Away Lat Pulldown: 3x12 @21X1
DB Pullover: 10/12/15 @3110
+ Reverse Grip EZ-Bar Curl: 12/10/8 @40X0
45° Incline DB Commerford Curl: 3x8 @3110
+ DB Hammer Curl: 3x10 @3010
+ 35° Incline DB Spider Curl: 3x12 @2011`),
    day('Lower Quad and Calf', 60, '8/25', `
Pendulum Squat: ${a}
Smith Back Squat: ${b}
Hack Squat: 3x15 @3010
Leg Extension: 10/12/15 @3110
+ Lying Leg Curl: 12/10/8 @40X1
Narrow Stance Leg Press: 2x8 @3030
+ Wide Stance Leg Press: 2xF @2010
Standing Calf Raise: 5x10 @3111`),
    day('Chest and Triceps', 60, '8/25', `
Incline Smith Bench Press: ${a}
DB Bench Press: 3x10
Decline Hammer Strength Chest Press: 3x12${fails} @2110
Cable Chest Fly: 10/12/15 @2111
+ EZ-Bar Skull Crusher: 12/10/8 @40X0
High Cable Straight Bar Overhead Triceps Extension: 3x8 @3110 ${NAME}
+ Straight Bar Cable Pushdown: 3x12 @3010
+ Standing EZ-Bar Overhead Triceps Extension: 3x15 @2011 ${NAME}`),
    REST,
    day('Back and Shoulders', 60, '8/25', `
Lat Pulldown: ${a}
Single Arm DB Row: ${b}
Wide Grip Semi-Supinated Seated Cable Row: 3x12 @21X1 ${NAME}
Cable Rope Pullover: 10/12/15 @3110
+ DB Lateral Raise: 20/15/12 @2011
Hammer Strength Shoulder Press: 3x8 @3030
+ Wide Grip Barbell Upright Row: 3x12 @2011
+ DB Rear Delt Fly: 3x15 @2010`),
    day('Lower Posterior and Abs', 60, '7/21', `
Clean Grip Barbell Deadlift: ${[8, 7, 6, 5].map((r) => r + w).join('/')}
Lying Leg Curl: ${b}
45° Back Extension: 3x12 @3010
Barbell Walking Lunge: 2x20
Pendulum Squat: 2x8 @3030
+ Pendulum Squat: 2xF @2010
Hanging Leg Raise: 5xF`),
    REST,
  ];
};
export default {
  id: 'open', name: '4 Weeks to Open', goal: 'build', split: 'Back / Quads / Chest / Rest / Back / Posterior / Rest',
  about: 'A short, high-volume block for an experienced lifter who wants size.',
  progress: 'The first lift adds one rep per set every week. The second lift adds one set to failure every week (on Chest day, the third lift).',
  levels: { advanced: { perWeek: '5', phases: [{ weeks: 4, days: week }], gaps: ['The first two lifts of each day have no tempo in the notes.'] } },
};
