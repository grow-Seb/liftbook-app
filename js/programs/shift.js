import { day, REST, NAME, CUT } from './format.js';

const FIRST = ['6/3/4x10', '6/3/12/10/8/8', '6/3/8/6/6/10'];
const week = (w) => {
  const a = FIRST[w % 3];
  return [
    day('Quads and Calves', 60, '4/16', `
Narrow Stance Hack Squat: ${a} @30X0
Heel Elevated Barbell Back Squat: 4x12 @31X0
Leg Extension: 30/20/15/30 @1010
Double Barrel Leg Press Calf Raise: 4x20 @1010`),
    day('Chest, Triceps and Shoulders', 75, '5/20', `
Incline Barbell Bench Press: ${a} @30X0
Hammer Strength Chest Press: 4x12 @31X0
Pronated Pec Deck: 4x10 @2222
Mid Cable Rope Overhead Triceps Extension: 4x20/F @2010
+ Meadows 6 Way Shoulder Complex: 4x10`),
    day('Back, Biceps and Shoulders', 75, '5/20', `
Underhand Lat Pulldown: ${a} @30X0
Neutral Hammer Strength Row: 4x12 @31X0
JC DB Pullover: 4x10 @3310
Reverse Grip EZ-Bar Preacher Curl: 4x12/F @2010
+ Seated DB Rear Delt Swing: 4x20 @2010`),
    REST,
    day('Posterior Lower and Abs', 60, '4/16', `
Barbell RDL: ${a} @30X0
Seated Leg Curl: 4x8 @31X1
Duck Stance Leg Press: 4x30 @1010
Ab Wheel Rollout: 4x20 @1010`),
    day('Arms and Shoulders', 60, '7/28', `
Wide Grip Barbell Curl: ${a} @30X0
+ -15° Decline DB Skull Crusher: ${a} @30X0
55° Incline DB Curl: 4x12 @31X0
+ Seated Unsupported Single Arm DB …: 4x12 @31X0 ${CUT}
45° Incline DB Lateral Raise: 4x15 @2010
+ DB Lateral Raise: 4xF
+ Standing DB Arnold Press: 4xF`),
    REST,
  ];
};
export default {
  id: 'shift', name: 'SHIFT', goal: 'lose', split: 'Quads / Chest / Back / Rest / Posterior / Arms / Rest',
  about: 'Keeps muscle while you cut. One fixed week of workouts with tempo on almost every lift.',
  progress: 'Only the first lift changes: 10/10/10/10, then 12/10/8/8, then 8/6/6/10 after two lead-in sets. The three-week pattern runs twice.',
  levels: { advanced: { perWeek: '5', phases: [{ weeks: 6, days: week }], gaps: ['Weeks 5 and 6, Arms day: the last exercises were not scrolled to. The set total matched, so they are assumed to be the same.',
    'Where the notes give one tempo after a superset, it is used for both exercises.',
    'Two supersets list a set to failure after four sets. It could also mean to failure at the end of every set.'] } },
};
