import { day, REST, NAME, CUT } from './format.js';

const CALF_10 = '?? The set list was cut off on screen. Ten sets comes from the set total for the day.';
const beginner = [[
  day('Push', 45, '6/17', `
DB Bench Press: 3x8
45° Incline DB Bench Press: 3x10
Seated DB Shoulder Press: 3x15
Pec Deck: 3x20
Mid Cable Rope Overhead Triceps Extension: 3x15
Push Up: 2xF`),
  REST,
  day('Pull', 45, '6/17', `
Underhand Lat Pulldown: 3x8
Chest Supported T-Bar Row: 3x10
Cross Body Cable Rear Delt Fly: 3x15
Cable Rope Pullover: 3x20
55° Incline DB Curl: 3x15
Pull Up: 2xF`),
  REST,
  day('Legs', 45, '6/16', `
Smith Back Squat: 3x8
Lying Leg Curl: 3x10
DB Walking Lunge: 3x12
Wide Stance Leg Press: 2x25
DB RDL: 2x25
Standing Calf Raise: 15/F/F`),
  REST,
], [
  day('Push', 45, '6/21', `
45° Incline DB Bench Press: 4x6
Hammer Strength Chest Press: 3x10
Machine Dip: 12/15/20
DB Chest Fly: 3x15
-15° Decline DB Skull Crusher: 3x12
DB Lateral Raise: 5x15`),
  REST,
  day('Pull', 45, '6/21', `
Single Arm DB Row: 4x6
Lat Pulldown: 3x10
Close Grip Semi-Supinated Seated Cable Row: 12/15/20 ${NAME}
35° Incline Chest Supported DB Rear …: 3x15 ${CUT}
Machine Preacher Curl: 3x12
Cable Rope Pullover: 5x15`),
  REST,
  day('Legs', 45, '6/21', `
High Handle Trap Bar Deadlift: 4x6
Lying Leg Curl: 3x10
DB Bulgarian Split Squat: 12/15/20
Hack Squat: 3x15
Leg Press Calf Raise: 5x12
Standing Cable Crunch: 3x15`),
  REST,
]];
const intermediate = [[
  day('Push', 45, '6/19', `
Incline Smith Bench Press: 10/8/6/15 @3010
Close Grip Barbell Bench Press: 12/12/12/F @3010
-15° Decline DB Pullover: 3x10
Seated DB Arnold Press: 3x12
Seated DB Overhead Triceps Extension: 2x25
Single Arm Cable Pushdown: 25/20/15/12`),
  day('Pull', 45, '6/19', `
Neutral Lean Away Lat Pulldown: 10/8/6/15 @3010
Underhand Barbell Row: 12/12/12/F @3010
Cable Rope Pullover: 3x10
Reverse Grip EZ-Bar Curl: 3x12
Close Grip Straight Bar Cable Curl: 2x25
Leaning Single Arm Cable Lateral Raise: 25/20/15/12`),
  REST,
  day('Legs', 60, '6/22', `
Heel Elevated Barbell Back Squat: 10/8/6/15 @3010
+ Lying Leg Curl: 9/7/5/12 @4010
DB Bulgarian Split Squat: 12/12/12/F @3010
+ 45° Back Extension: 15/15/15/F @3110
Cybex Leg Press: 3x15
Standing Calf Raise: 30/25/20/15/12`),
  REST,
], [
  day('Push', 60, '8/26', `
DB Bench Press: 6/6/6/10/15 @4010
45° Incline DB Bench Press: 3x8 @4010
+ 45° Incline Pronated DB Fly: 3x20
Seated EZ-Bar Overhead Triceps Extension: 3x8 @4010
+ DB Skull Crusher: 3x20 @3010
Seated DB Arnold Press: 3x10 @4010
+ Seated DB Lateral Raise: 3x20 @3010
Hanging Leg Raise: 3xF`),
  day('Pull', 60, '8/26', `
Underhand Lat Pulldown: 6/6/6/10/15 @4010
Barbell Row: 3x8 @4010
+ DB Pullover: 3x20
55° Incline DB Curl: 3x8 @4010
+ 45° Incline EZ-Bar Spider Curl: 3x20 @3010
Cable Face Pull: 3x10 @4010
+ 35° Incline Chest Supported DB Lateral Raise: 3x20 @3010 ${NAME}
Low Cable Single Arm Trap 3 Raise: 3x15`),
  REST,
  day('Legs', 60, '8/27', `
Barbell Deadlift: 6/6/6/10/15 @4010
Pendulum Squat: 3x8 @4010
+ Heel Elevated DB Goblet Squat: 3x20
Lying Leg Curl: 3x8 @4010
+ Barbell Stiff Leg Deadlift: 3x20 @3010
Wide Stance Leg Press: 4x30
Leg Press Calf Raise: 3x12 @3310
+ Seated Calf Raise: 3x30`),
  REST,
]];
const advanced = [[
  day('Push', 75, '9/34', `
Incline Smith Bench Press: 10x10 @3010 ${CALF_10}
Neutral DB Bench Press: 3x8 @3310
+ Pec Deck: 3x12
Barbell JM Press: 3x8 @3310
+ DB Skull Crusher: 3x12 @3010
+ Seated DB Overhead Triceps Extension: 3x15 @2120
Hammer Strength Shoulder Press: 3x8 @3030
+ DB Lateral Raise: 3x12 @2012
+ Partial Rep DB Lateral Raise: 3x30`),
  day('Pull', 75, '9/34', `
Overhand Hammer Strength Row: 10x10 @3010
Wide Grip Seated Cable Row: 3x8 @3013
+ Close Grip Semi-Supinated Seated Cable Row: 3x12 ${NAME}
Underhand Lat Pulldown: 3x8 @3310
+ Reverse Grip EZ-Bar Curl: 3x12 @3010
+ Poliquin DB Curl: 3x15 @2021
Cable Rope Pullover: 3x8 @3030
+ Barbell Rear Delt Row: 3x12 @2011
+ Cable Face Pull: 3x20`),
  day('Legs', 75, '8/32', `
Hack Squat: 10x10 @3010
Plantarflexed Lying Leg Curl: 3x8 @4011
+ Toes Out Lying Leg Curl: 3x15
Narrow Stance Leg Press: 3x15 @3030
+ High Stance Leg Press: 3xF @2010
Horizontal Back Extension: 2xF @3010
Standing Calf Raise: 12/10/15/20
+ Ab Wheel Rollout: 4xF @3020`),
  REST,
], [
  day('Push', 60, '9/30', `
Neutral DB Bench Press: 5x5 @61X0
Hammer Strength Shoulder Press: 8/12/15/20 @3010
45° Incline Cable Chest Fly: 3x10 @3030
+ 45° Incline DB Bench Press: 3x12
+ DB Floor Press: 3x20
Floor EZ-Bar Skull Crusher: 3x10 @3110
+ High Cable Vulken Grip Overhead Triceps Extension: 3x12+F ${NAME}
Single Arm DB Upright Row: 3x12 @2011
+ Leaning Single Arm Cable Lateral Raise: 3x15 @2010`),
  day('Pull', 60, '9/30', `
Neutral Lean Away Lat Pulldown: 5x5 @61X0
Chest Supported T-Bar Row: 8/12/15/20 @3010
Underhand Barbell Row: 3x10 @2121
+ 35° Incline Chest Supported DB Row: 3x12
+ DB Pullover: 3x20
75° Incline DB Zottman Curl: 3x12 @3110
+ Seated DB Curl: 3x12+F
Barbell Rear Delt Row: 3x12 @2011
+ Chest Supported DB Rear Delt Swing: 3x30`),
  day('Legs', 60, '9/32', `
High Handle Trap Bar Deadlift: 5x5 @61X0
Pendulum Squat: 8/12/15/20 @3010
Hack Squat: 3x10 @3030
+ DB Walking Lunge: 3x12
+ Leg Extension: 3x30
Hip Adduction: 3x10 @2121
Standing Calf Raise: 4x8 @3010
+ Seated Calf Raise: 4x15 @1111
Hanging Leg Raise: 3xF`),
  REST,
]];
const phases = (list, lastRound) => list.map((cycle, i) => ({ name: `Phase ${i + 1}`, weeks: 3, cycle, lastRound }));
const REPEATS = 'Only the first round of each phase was opened. The rest are assumed to repeat it, as they do at Intermediate.';
const LENGTH = 'How the last round of each phase ends was not checked. The rotation is repeated until the 3 weeks are full.';
export default {
  id: 'ppl', name: 'Push Pull Legs', goal: 'build', split: 'Push / Pull / Legs with rest days between',
  about: 'Two phases of three weeks. Phase 1 is mostly straight sets, and phase 2 pairs heavy sets with light ones.',
  progress: 'Workouts repeat within a phase, so progress comes from adding weight. Phase 2 changes the exercises.',
  levels: {
    beginner: { perWeek: '3 to 4', phases: phases(beginner), gaps: [REPEATS, LENGTH, 'The page says 60 to 80 minutes; every day lists 45.', 'The page says 3 to 5 days a week; the schedule gives 3 or 4.', 'Beginner has no tempos.'] },
    intermediate: { perWeek: '3 to 5', phases: phases(intermediate, 20), gaps: ['The middle rounds of each phase were not opened. The first and last rounds matched as far as visible (first screen and set totals).',
      'The last round starts on day 16, so day 21 of each phase is left as a rest day.', 'The program card says 60 to 80 minutes; the days list 45 to 60.'] },
    advanced: { perWeek: '5 to 6', phases: phases(advanced), gaps: [REPEATS, LENGTH, 'The page says 4 to 6 days a week; the schedule gives 5 or 6.'] },
  },
};
