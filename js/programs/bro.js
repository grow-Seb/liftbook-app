import { day, REST, NAME, CUT } from './format.js';

const TEN = '?? The set list was cut off on screen. Ten sets comes from the set total for the day.';
const beginner = [[
  day('Chest', 45, '5/15', `
45° Incline DB Bench Press: 3x8
DB Bench Press: 3x10
Decline Hammer Strength Chest Press: 3x15
Pec Deck: 3x20
Push Up: 3xF`),
  day('Back', 45, '5/15', `
Underhand Lat Pulldown: 3x8
Single Arm DB Row: 3x10
Chest Supported T-Bar Row: 3x15
Cable Rope Pullover: 3x20
Seated DB Rear Delt Fly: 3x30`),
  REST,
  day('Legs', 45, '5/14', `
Heel Elevated Barbell Back Squat: 3x8
Cybex Leg Press: 3x20
Lying Leg Curl: 3x10
DB Walking Lunge: 2x30
Standing Calf Raise: 3x30`),
  day('Arms', 45, '6/18', `
DB Skull Crusher: 3x8
+ 55° Incline DB Curl: 3x8
Cable Rope Pushdown: 3x12
+ Cable Rope Hammer Curl: 3x12
Diamond Push Up: 3xF
Standing DB Concentration Curl: 3x20`),
  day('Shoulders', 45, '6/16', `
Seated DB Shoulder Press: 3x8
DB Upright Row: 3x10
Standing Chest Supported DB Lateral Raise: 3x15 ${NAME}
Cable Face Pull: 2x20
Band Pull Apart: 2xF
Decline Sit Up: 3x12`),
  REST,
], [
  day('Chest', 45, '5/16', `
DB Bench Press: 4x6 @3010
Incline Hammer Strength Chest Press: 3x8
-45° Decline DB Bench Press: 3x10
+ -15° Decline DB Fly: 3x15
Pec Deck: 15/15/15/F`),
  day('Back', 45, '5/16', `
Underhand Barbell Row: 4x6 @3010
Single Arm Neutral Hammer Strength Row: 3x8
Lat Pulldown: 3x10
+ Cable Rope Pullover: 3x15
Barbell Rear Delt Row: 15/15/15/F`),
  REST,
  day('Legs', 45, '7/26', `
Barbell Back Squat: 3x6 @3010
Lying Leg Curl: 3x8 @3010
Wide Stance Leg Press: 3x12
+ DB Walking Lunge: 3x15
Barbell Rear Delt Row: 15/15/F ?? The notes show this upper-body lift on Leg day. It is probably a mistake in the original program.
+ DB RDL: 15/15/F
Standing Calf Raise: 10x10 ${TEN}`),
  day('Arms', 45, '6/19', `
Close Grip Barbell Bench Press: 4x6 @3010
Single Arm DB Hammer Preacher Curl: 3x8
Mid Cable Rope Overhead Triceps Extension: 3x10
+ Cable Rope Pushdown: 3x20
55° Incline DB Curl: 3x10
+ 35° Incline EZ-Bar Spider Curl: 3x20`),
  day('Shoulders', 45, '6/19', `
Hammer Strength Shoulder Press: 4x6 @3010
DB Upright Row: 3x8
45° Incline DB Lateral Raise: 3x12
+ DB Lateral Raise: 3x20
Cross Body Cable Rear Delt Fly: 20/20/20/F
Standing Cable Crunch: 3x15`),
  REST,
]];
const intermediate = [[
  day('Chest', 45, '5/16', `
45° Incline DB Bench Press: 10/8/6/12 @3010
DB Bench Press: 3x10 @3110
Decline Hammer Strength Chest Press: 3x15 @3010
Pec Deck: 3x20
+ Push Up: 3xF`),
  day('Back', 45, '5/16', `
Neutral Lean Away Lat Pulldown: 10/8/6/12 @3010
Overhand Hammer Strength Row: 3x10 @3110
35° Incline Chest Supported DB Row: 3x10
+ DB Pullover: 3x20
Seated DB Rear Delt Fly: 3x30`),
  REST,
  day('Legs', 45, '6/26', `
Barbell Deadlift: 10/8/6/12 @3010
Cybex Leg Press: 3x15 @3010
+ DB Walking Lunge: 3x20
Lying Leg Curl: 3x10 @3010
+ DB RDL: 3x30
Standing Calf Raise: 10x10 ${TEN}`),
  day('Arms', 45, '7/23', `
DB Skull Crusher: 10/8/6/12 @3010
+ 55° Incline DB Curl: 10/8/6/12 @3010
Mid Cable Rope Overhead Triceps Extension: 3x10 @3010
+ Cable Rope Pushdown: 3x20
DB Hammer Curl: 3x10 @3010
+ Cable Rope Hammer Curl: 3x20
Standing Cable Crunch: 3x30`),
  day('Shoulders', 45, '5/15', `
Seated DB Shoulder Press: 10/8/6/12 @3010
Cable Rope Upright Row: 3x10 @3010
+ DB Lateral Raise: 3x20
Cable Face Pull: 3x20
Band Pull Apart: 2xF`),
  REST,
], [
  day('Chest', 45, '5/18', `
DB Bench Press: 8/7/6/5 @4010
45° Incline Pronated DB Fly: 4x12 @3110
+ 45° Incline DB Bench Press: 4x12 @3110
Decline Hammer Strength Chest Press: 3x12 @3010
Pec Deck: 15/15/15/F`),
  day('Back', 45, '5/18', `
Barbell Row: 8/7/6/5 @4010
Lat Pulldown: 4x12 @3110
+ Semi-Supinated Lean Away Lat Pulldown: 4x12 @3110
Cable Rope Pullover: 3x12 @3010
Barbell Rear Delt Row: 15/15/15/F`),
  REST,
  day('Legs', 45, '7/25', `
Pendulum Squat: 8/7/6/5 @4010
Lying Leg Curl: 8/7/6/5 @4010
Narrow Stance Leg Press: 4x15 @3110
+ High Stance Leg Press: 4x15 @3110
45° Back Extension: 3x15
+ Hanging Garhammer Raise: 3x12
Standing Calf Raise: 3x50`),
  day('Arms', 45, '8/24', `
Close Grip Barbell Bench Press: 8/7/6/5 @4010
+ Seated DB Zottman Curl: 8/7/6/5 @4010
Standing EZ-Bar Overhead Triceps Extension: 3x12 @3010
+ EZ-Bar Skull Crusher: 3x12 @3010
35° Incline EZ-Bar Spider Curl: 3x12 @3010
+ EZ-Bar Curl: 3x12 @3010
Straight Bar Cable Pushdown: 2x30
+ Machine Preacher Curl: 2x30`),
  day('Shoulders', 45, '5/18', `
Standing DB Shoulder Press: 8/7/6/5 @4010
45° Incline DB Lateral Raise: 4x15 @2011
+ DB Lateral Raise: 4x20 @3010
Seated DB Rear Delt Fly: 3x15
+ 45° Incline Neutral DB Front Raise: 3x15`),
  REST,
]];
const advanced = [[
  day('Chest', 60, '6/17', `
45° Incline DB Bench Press: 12/10/8/6 @4110
DB Bench Press: 3x10 @30X0
Pec Deck: 3x10 @3030
+ Pec Deck: 3x10 @1010
Decline Hammer Strength Chest Press: 3x12 @5210
Push Up: F`),
  day('Back', 60, '6/17', `
Pronated DB Row: 12/10/8/6 @4110
Underhand Lat Pulldown: 3x10 @30X0
Overhand Hammer Strength Row: 3x10 @3030
+ Overhand Hammer Strength Row: 3x10 @1010
Chest Supported T-Bar Row: 3x12 @5210
Chin Up: F`),
  REST,
  day('Legs', 60, '7/19', `
Hack Squat: 12/10/8/6 @4110
+ Lying Leg Curl: 10/8/6/4 @5011
Pendulum Squat: 10/10/10/F @30X0
Wide Stance Leg Press: 2x10 @3030
+ Wide Stance Leg Press: 2x10 @1010
Leg Extension: 2x15 @3030
+ 45° Back Extension: 2x15 @3030`),
  day('Arms and Calf', 60, '9/31', `
Single Arm DB Hammer Preacher Curl: 12/10/8/6 @4110
+ DB Skull Crusher: 10/8/6/4 @5011
Machine Dip: 3x10 @30X0
+ 55° Incline DB Curl: 3x10 @30X0
Seated DB Overhead Triceps Extension: 3x10 @3030
+ Seated DB Overhead Triceps Extension: 3x10 @1010
Poliquin Barbell Curl: 3x10 @3030
+ Poliquin Barbell Curl: 3x10 @1010
Leg Press Calf Raise: 5x8 @4110`),
  day('Shoulders, Calf and Abs', 60, '8/25', `
Hammer Strength Shoulder Press: 12/10/8/6 @4110
Standing Machine Lateral Raise: 3x10 @30X0
35° Incline Chest Supported DB Lateral Raise: 3x10 @3030 ${NAME}
+ 35° Incline Chest Supported DB Lateral Raise: 3x10 @1010 ${NAME}
Band Pull Apart: F
Seated Calf Raise: 5x30 @2010
Hanging Leg Raise: 3xF
+ Standing Cable Crunch: 3x12 @3010`),
  REST,
], [
  day('Chest', 60, '6/18', `
Incline Barbell Bench Press: 8/6/4/4/12 @40X0
45° Incline DB Bench Press: 3x8 @40X0
+ DB Bench Press: 3x10 @40X0
+ DB Chest Fly: 3x15 @3110
Seated Cable Chest Fly: 3x10 @3311
Push Up: 100`),
  day('Back', 60, '6/18', `
Overhand Hammer Strength Row: 8/6/4/4/12 @40X0
Lat Pulldown: 3x8 @40X0
+ Neutral Lean Away Lat Pulldown: 3x10 @40X0
+ Barbell Row: 3x15 @3110
Cable Rope Pullover: 3x10 @3311
35° Incline Chest Supported DB Rear …: 100 ${CUT}`),
  day('Anterior Lower', 60, '7/19', `
Pendulum Squat: 8/6/4/4/12 @40X0
Hack Squat: 3x8 @40X0
+ Alternating Barbell Reverse Lunge: 3x12 @20X0
+ Bodyweight Sissy Squat: 3x15 @3110
Front Foot Elevated DB Split Squat: 2x10 @3311
+ Standing Calf Raise: 2x30 @3010
Heel Elevated DB Goblet Squat: 100`),
  REST,
  day('Arms and Shoulders', 60, '10/32', `
Close Grip Barbell Military Press: 8/6/4/12 @40X0
+ 65° Incline DB Hammer Curl: 8/6/4/12 @40X0
Close Grip Barbell Bench Press: 3x8 @40X0
+ DB Skull Crusher: 3x10 @40X0
+ Seated EZ-Bar Overhead Triceps Extension: 3x15 @3110
Reverse Grip EZ-Bar Curl: 3x8 @40X0
+ EZ-Bar Curl: 3x10 @40X0
+ Cable Rope Hammer Curl: 3x15 @3011
Wide Grip Barbell Upright Row: 3x12 @3011
+ 45° Incline DB Lateral Raise: 3x20 @2010`),
  day('Posterior Lower and Back', 60, '7/19', `
Below Knee Rack Pull: 8/6/4/4/12 @40X0
Lying Leg Curl: 3x8 @40X0
+ DB RDL: 3x12 @30X0
+ DB Walking Lunge: 3x15 @2010
Horizontal Back Extension: 2x10 @3013
+ Seated Calf Raise: 2x50 @2010
Standing Calf Raise: 100`),
  REST,
]];
const phases = (list) => list.map((cycle, i) => ({ name: `Phase ${i + 1}`, weeks: 3, days: () => cycle }));
const REPEATS = 'Weeks 2 and 3 of each phase were not opened. They are assumed to repeat week 1, as they do at Intermediate.';
export default {
  id: 'bro', name: 'Bro Split', goal: 'build', split: 'Chest / Back / Rest / Legs / Arms / Shoulders / Rest',
  about: 'One muscle group a day, five days a week, in two phases of three weeks.',
  progress: 'Workouts repeat within a phase, so progress comes from adding weight. Phase 2 changes the exercises.',
  levels: {
    beginner: { perWeek: '5', phases: phases(beginner), gaps: [REPEATS] },
    intermediate: { perWeek: '5', phases: phases(intermediate), gaps: ['The program card says 60 to 80 minutes; every day lists 45.',
      'Phase 1, week 2: Legs, Arms and Shoulders were not opened. Week 3: the end of Leg day was only seen as a set total. Both are assumed to repeat week 1.',
      'Where the notes give one tempo after a superset, it is used for both exercises.',
      'Phase 2, week 2 was not opened, and the end of Leg and Arm day was not scrolled to in week 3. The set totals matched week 1.'] },
    advanced: { perWeek: '5', split: 'Phase 1: Chest / Back / Rest / Legs / Arms / Shoulders / Rest. Phase 2: Chest / Back / Quads / Rest / Arms and Shoulders / Posterior / Rest', phases: phases(advanced), gaps: [REPEATS] },
  },
};
