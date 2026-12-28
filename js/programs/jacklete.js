import { day, REST, NAME, CUT } from './format.js';

/* ---------- Beginner ---------- */
const beginner1 = (w) => {
  const a = `6/4/4x${12 - w}`;
  const curl = `6/4/4x${10 - w}`;
  const n = w === 2 ? 4 : 3;
  const b = `6/${n}x12`;
  const total = (x, y) => (w === 2 ? y : x);
  return [
    day('Upper', 60, total('6/20', '6/22'), `
Seated Unsupported Neutral DB Shoulder Press: ${a} @4010 ${NAME}
+ Single Arm Underhand Lat Pulldown: ${a} @4010
Neutral DB Bench Press: ${b} @4010
+ 35° Incline Chest Supported DB Row: ${b} @4010
Supinated Cable Rope External Rotation: 6/3x12 @3010 ${NAME}
+ Bent Over Single Arm Supinated DB …: 6/3x12 ${CUT}`),
    day('Lower', 60, total('6/20', '6/22'), `
Front Foot Elevated DB Split Squat: ${a} @4010
+ Single Leg Lying Leg Curl: ${curl} @40X0
Mid Shin DB Step Up: 6/${n}x20 @1010
+ Horizontal DB Back Extension: ${b} @4010
Standing Calf Raise: 6/3x12 @3010
+ Cybex Leg Press: 6/3x20`),
    REST,
    day('Upper', 60, total('6/20', '6/22'), `
Neutral DB Bench Press: ${a} @4010
+ Single Arm Neutral Lat Pulldown: ${a} @4010
Standing Neutral DB Shoulder Press: ${b} @4010
+ Semi-Pronated Seated Cable Row: ${b} @4010
65° Incline DB Hammer Curl: 6/3x12 @3010
+ Seated Single Arm DB Overhead Triceps Extension: 6/3x12 ${NAME}`),
    day('Lower', 60, total('4/13', '4/14'), `
Heel Elevated Barbell Back Squat: ${a} @4010
Kickstand DB RDL: ${b} @4010
Seated Calf Raise: 6/3x12 @3010
+ Floor Garhammer Raise: 6/3x12 @3010`),
    REST, REST,
  ];
};
const beginner2 = (w) => {
  const a = `6/4/5x${8 - w}`;
  const n = w === 2 ? 4 : 3;
  const b = `6/${n}x10`;
  const total = (x, y) => (w === 2 ? y : x);
  return [
    day('Upper', 75, total('6/22', '6/24'), `
15° Incline Neutral DB Bench Press: ${a} @4010
+ Neutral Chin Up: ${a} @4010
-15° Decline Neutral DB Bench Press: ${b}
+ 35° Incline Single Arm Supinating DB Row: ${b} ${NAME}
Knee Supported DB External Rotation: 6/3x10 @4010
+ 35° Incline DB Powell Raise: 6/3x10 @4010`),
    day('Lower', 75, total('5/17', '5/19'), `
Heel Elevated Barbell Back Squat: ${a} @4010
Front Heel Elevated DB Split Squat: ${b} @4010
+ Lying Leg Curl: 6/${n}x6 @4010
45° Back Extension: 6/3x10 @4010
+ Mid Cable Wood Chop: 6/3x10 @2010`),
    REST,
    day('Upper', 75, total('6/22', '6/24'), `
-15° Decline Neutral DB Bench Press: ${a} @4010
+ Neutral Chin Up: ${a} @4010
15° Incline Neutral DB Bench Press: ${b} @4010
+ Wide Grip Seated Cable Row: ${b} @4010
Reverse Grip EZ-Bar Curl: 6/3x10 @4010
+ -15° Decline DB Skull Crusher: 6/3x10`),
    day('Lower', 75, total('5/17', '5/19'), `
High Handle Trap Bar Deadlift: ${a} @4010
Alternating DB Lunge: ${b} @2010
+ Plantarflexed Lying Leg Curl: ${w === 2 ? '6/10/6/6/6 @4010 ?? The app shows 10 for the second set. It is probably a typo for 6.' : '6/3x6 @4010'}
Backward Sled Pull: 4x60s
+ Decline Garhammer Raise: 6/3x10 @4010`),
    REST, REST,
  ];
};

/* ---------- Intermediate ---------- */
const intermediate1 = (w) => {
  const full = ['Bottom 1¼ ', 'Top 1¼ ', ''][w];
  const low = ['Bottom 1¼ ', 'Bottom 1¼ ', ''][w];
  const a = '6/4/10/8/6/12 @30X0';
  const b = ['6/8/8/F', '6/8/8/8/F', '6/8/8/F/F'][w];
  const total = (x) => `${x[0]}/${x[1] + (w ? 1 : 0)}`;
  return [
    day('Upper', 60, total([5, 17]), `
${full}Standing DB Shoulder Press: ${a} ${NAME}
+ ${full}Close Grip Lat Pulldown: ${a}
15° Incline Neutral DB Bench Press: ${b} @4010
Seated Cable Face Pull: 6/3x12 @3010
+ Side Lying DB External Rotation: 6/3x12 @3010`),
    day('Lower', 60, total([5, 17]), `
${low}Front Foot Elevated DB Split Squat: ${a}
+ ${full}Toes In Lying Leg Curl: 6/4/4x6 @40X0
Heel Elevated Barbell Back Squat: ${b} @4010
Standing Calf Raise: 6/3x12 @3010
+ DB RDL: 6/3x15 @3010`),
    REST,
    day('Upper', 60, total([5, 17]), `
${full}Close Grip Barbell Bench Press: ${a} ${NAME}
+ ${full}35° Incline Half Kneeling Single Arm Row: ${a} ${NAME}
Single Arm Neutral Lat Pulldown: ${b} @4010
75° Incline DB Zottman Curl: 6/3x12 @3010
+ DB Skull Crusher: 6/3x12 @3010`),
    day('Lower', 45, total([4, 13]), `
${low}Heel Elevated Barbell Back Squat: ${a}
Low Handle Trap Bar Deadlift: ${b} @4010
Hack Squat: 6/3x12 @3010
+ Floor Garhammer Raise: 6/3x15 @3010`),
    REST, REST,
  ];
};
const intermediate2 = (w) => {
  const last = w === 2;
  const band = last ? '' : 'Banded ';
  const five = w === 0 ? '' : ` ?? ${w === 1 ? 'The notes list four sets of 5 this week.' : 'The notes say the same reps as week 2, which was written with four sets of 5.'} Five are used because the set total and week 1 both say five.`;
  const a = `6/4/5x5 @30X0${five}`;
  const b = last ? '6/4/4x6' : '6/4/3x8';
  const row = last ? '6/4/4x8' : w ? '6/4/4x10' : '6/4/3x10';
  return [
    day('Upper', 75, last ? '6/24' : '6/22', `
45° Incline ${band}Barbell Bench Press: ${a}
+ Neutral Chin Up: ${a}
Mid Range Inertia Decline Barbell Bench Press: ${b} @22X0 ${NAME}
+ 35° Incline Chest Supported DB Row: ${b} @22X0
Landmine Sword Draw: 6/3x10 @4010
+ Floor Single Arm DB Powell Raise: 6/3x10 @4010`),
    day('Lower', 60, last ? '4/15' : '4/14', `
Heel Elevated ${band}Barbell Front Squat: ${a}
Mid Range Inertia Barbell Back Squat: ${b} @22X0
Seated Leg Curl: 4x6 @31X1
+ Single Leg Calf Raise: 6/3x10 @4010`),
    REST,
    day('Upper', 60, last ? '6/24' : w ? '6/23' : '6/22', `
${last ? 'Close Grip Dip' : 'Dip'}: ${a}
+ Pull Up: ${a}
Mid Range Inertia 65° Incline Barbell Press: ${b} @22X0 ${NAME}
+ Kilo Style Elbow Out DB Row: ${row} @21X0
Cable EZ-Bar Curl: 6/3x10 @4010
+ Standing Close Grip Fat EZ-Bar Overhead Triceps Extension: 6/3x10 @4010 ${NAME}`),
    day('Lower', 60, last ? '4/15' : '4/14', `
Snatch Grip Barbell Deadlift: ${a}
Below Knee Rack Pull: ${b} @22X0
Alternating DB Drop Lunge: 6/3x10 @20X0
+ Decline Garhammer Raise: 6/3x10 @4010`),
    REST, REST,
  ];
};

/* ---------- Advanced ---------- */
const advanced1 = (w) => {
  const clusters = [4, 5, 3][w];
  const cut = `?? A cluster lift (short breaks inside one heavy set). The rep list was cut off on screen. The day's set total points to ${clusters} clusters.`;
  const a = `${w === 2 ? '8/6/10/8/8/10/8/8/10/8/?' : '8/6/8/6/6/8/6/6/8/6/6/?'} @20X0 ${cut}`;
  const curl = `8/6/6/6/? @20X0 ${cut}`;
  const four = `5/${[16, 17, 15][w]}`;
  return [
    day('Chest and Shoulders', 60, four, `
Plate Stack Incline Bench Press: ${a}
Seated Neutral DB Shoulder Press: 6/3x10 @31X0
+ Unrolling DB Chest Fly: 6/3x10 @31X0
Decline Hammer Strength Chest Press: 6/3x10 @3010
+ DB Cuban Press: 6/3x10 @3010`),
    day('Lower', 60, four, `
Hack Squat: ${a}
Floating Heel Front Foot Elevated DB Split Squat: 6/3x10 @31X0 ${NAME}
+ Single Leg Toes In Plantarflexed Lying Leg Curl: 6/3x7 @41X1 ${NAME}
Rotating Calf Raise: 6/3xF @2010
+ Horizontal Back Extension: 6/3x12 @3011`),
    REST,
    day('Back and Remedial', 60, four, `
Single Arm Underhand Lat Pulldown: ${a}
Chest Supported Neutral T-Bar Row: 6/3x10 @31X0
+ Banded Single Arm DB Lateral Raise: 6/3x15 @2010
Bent Over Single Arm Supinated DB …: 6/3x15 @2011 ${CUT}
+ Low Cable External Rotation: 6/3x10 @3010`),
    day('Lower', 60, four, `
Lying Leg Curl: ${curl}
45° DB Back Extension: 6/3x10 @31X0
+ DB Lateral Step Up: 6/3x20 @1010
Seated Calf Raise: 6/3x20 @2121
+ Single Leg DB Hip Extension: 6/3x10 @3010`),
    day('Arms and Remedial', 60, `6/${[20, 22, 18][w]}`, `
Reverse Grip Cable EZ-Bar Curl: ${a}
+ Standing EZ-Bar Overhead Triceps Extension: ${a}
Standing DB Commerford Curl: 6/3x10 @31X0
+ -15° Decline DB Skull Crusher: 6/3x10 @31X0
Dead Bug with Iso Band Pullover: 6/10/12/12 @2020
+ Yoga Block Side Lying Hip Internal Rotation: 6/3x50 ${NAME}`),
    REST,
  ];
};
const advanced2 = (w) => {
  const hold = `${[20, 15, 10][w]}s+6`;
  const go = `4x${[60, 50, 40][w]}s`;
  const iso = `8/6/${hold}/? @20X0 ?? Hold, then reps. The set list was cut off on screen. The day's set total points to four of these sets.`;
  return [
    day('Upper Eccentric', 75, '6/20', `
15° Incline Neutral DB Bench Press: 8/6/4x4 @80X0
+ Neutral Telle Lat Pulldown: 8/6/4x5 @41X1
Decline Fat Barbell Bench Press: 8/6/3x7 @50X0
+ Half Kneeling Single Arm DB Row: 8/6/3x7 @50X0
Eccentric DB Muscle Snatch: 6/3x10 @4010
+ Cable Rope Pullover: 6/3x10`),
    day('Lower Eccentric', 75, '5/16', `
Heel Elevated Barbell Front Squat: 8/6/4x4 @80X0
Poliquin Lying Leg Curl: 8/6/3x4 @61X1
+ Eccentric Accentuated Peterson …: 8/6/3x10 @3111 ${CUT}
Eccentric Accentuated Hanging Leg Raise: 6/3x8 @3111 ${NAME}
+ 2/1 Single Arm DB Calf Raise: 4x6 @3111`),
    REST,
    day('Upper Isometric', 75, '6/20', `
Iso Dynamic Dip: ${iso}
+ Iso Dynamic Lat Pulldown: ${iso}
Mid Range Paused 65° Incline Neutral DB Press: 8/6/3x7 @23X0 ${NAME}
+ Supinating Seated Cable Row: 8/6/3x7 @23X0
Bottom 1/3 Paused DB Hammer Preacher Curl: 6/3x10 @2210 ${NAME}
+ Floor DB Skull Crusher: 6/3x10`),
    day('Lower Isometric', 60, '5/14', `
Mid Range Yielding Iso Dynamic DB Split Squat: 8/6/3x${hold} @20X0 ?? Hold, then reps. The end of the name was cut off, and the full set list was only visible in week 2.
Mid Range Iso Dynamic GHR: 8/6/3x${hold} @20X0 ?? Hold, then reps. The full set list was only visible in week 2.
Level 1 Copenhagen Plank: 3x45s
+ Long Lever Plank: 3x60s
Level 1 Ankle Iso Hold: 2x60s`),
    day('Conditioning and Remedial', 60, '6/15', `
High Handle Sled Push: ${go}
+ Backward Sled Pull: ${go}
+ DB Overhead Carry: ${go}
Psoas Myofascial Stretch: 60s
Adductor Myofascial Stretch: 120s
GPS Y Stretch: 90s`),
    REST,
  ];
};
const advanced3 = [
  day('Full Body Eccentric', 45, '7/22', `
Drop Jump: 5/5
+ Non-Reactive Plyo Push Up: 5/5
Myotatic 1¼ Rep Barbell Back Squat: 4x5 @22X0
+ Myotatic 1¼ Rep Neutral DB Bench Press: 4x5 @22X0
Myotatic 1¼ Lying Leg Curl: 4x5 @22X0
+ Myotatic 1¼ Neutral Chin Up: 4x5 @22X0
Eccentric Pallof Press: 2x6 @4111`),
  REST,
  day('Full Body Isometric', 45, '8/22', `
Drop Landing: 5/5
+ Drop Push Up Catch: 5/5
Mid Range Overcoming Iso Barbell Squat: 3x8s ${NAME}
+ Barbell Back Squat: 3x6 @20X0
Mid Range Overcoming Iso 45° Incline …: 3x8s ${CUT}
+ 15° Incline Neutral DB Bench Press: 3x6 @20X0
Shortened Overcoming Iso Dynamic …: 3x8s+5 ${CUT}
+ Overcoming Iso Alternating Swiss …: 3x3 ${CUT}`),
  REST,
  day('Full Body Concentric', 45, '8/22', `
Pentajump: 5/5
+ Reactive Plyo Push Up: 5/5
+ Overhead Medball Slam: 5/5
Barbell RDL: 4x5
Seated Barbell Shoulder Press: 4x5 @20X0
+ Chin Up: 4x5 @20X0
35° Incline Chest Supported DB Tra…: 2x8 @2010 ${CUT}
+ Knee Supported DB External Rotation: 2x8 @2010`),
  day('Hypertrophy Gap', 60, '9/21', `
Leg Press: 8/6
Low Narrow Leg Press: 30
+ Leg Press: 30
+ High Wide Leg Press: 30
55° Incline DB Curl: 6/8/10/12/15 @2010
+ DB Skull Crusher: 6/8/10/12/15 @2010
+ 35° Incline Chest Supported DB Lateral Raise: 6/10/12/15/20 @2010 ${NAME}
Cable Face Pull: 6/3x15 @2010
+ Kneeling Cable Crunch: 6/3x12 @2010`),
  REST,
];
const LEAD = 'The first one or two sets of most lifts (6/4, 8/6 or a single 6) look like lead-in sets. The notes do not explain them.';
export default {
  id: 'jacklete', name: 'Jacklete', goal: 'strength', split: 'Upper / Lower / Rest / Upper / Lower / Rest / Rest',
  about: 'Muscle, strength and explosive power. Advanced adds a third phase with jumps and throws.',
  progress: 'Technique, reps or sets change every week within a phase, and each phase brings new exercises.',
  levels: {
    beginner: { perWeek: '4', phases: [{ name: 'Phase 1', weeks: 3, days: beginner1 }, { name: 'Phase 2', weeks: 3, days: beginner2 }], gaps: [LEAD] },
    intermediate: { perWeek: '4', phases: [{ name: 'Phase 1', weeks: 3, days: intermediate1 }, { name: 'Phase 2', weeks: 3, days: intermediate2 }],
      gaps: [LEAD, 'The phase 2 overview lists a different split (Chest, Back, Legs, Arms, Shoulders) from its schedule. The schedule is used here.',
        'The program card says 60 to 90 minutes and 2 to 5 days a week. The schedule lists 45 to 75 minutes and 4 days.', 'Where the notes give one tempo after a superset, it is used for both exercises.'] },
    advanced: { perWeek: '4 to 5', split: 'Changes with each phase', phases: [{ name: 'Phase 1', weeks: 3, days: advanced1 }, { name: 'Phase 2', weeks: 3, days: advanced2 }, { name: 'Phase 3', weeks: 3, days: () => advanced3 }],
      gaps: [LEAD, 'Phase 1 cluster lifts and phase 2 Upper holds: the full set lists were cut off, so each ends in a set marked “?”.', 'Phase 3 is described as 2 to 5 days a week; the schedule gives 4.', 'Where the notes give one tempo after a superset, it is used for both exercises.', 'Phase 3 showed no change from week to week.'] },
  },
};
