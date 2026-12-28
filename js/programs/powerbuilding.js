import { day, REST } from './format.js';

const weeks = [[
  day('Full Body', 60, '9/35', `
Hack Squat: 12/12/8/8/6
45° Incline DB Bench Press: 12/12/5/5/5/F
DB RDL: 10/8/8
Underhand Barbell Row: 8/8/6/6
Seated Barbell Pin Press: 8/8/6/6/F
Hip Abduction: 15/12/10
+ Hip Adduction: 15/12/10
+ Lying DB Leg Curl: 8/8/6
Hanging Leg Raise: 20/18/15`),
  day('Arms', 60, '10/37', `
Cable Rope Pushdown: 15/12/12/F/F
Barbell Curl: 12/12/10/F/F
Seated DB Overhead Triceps Extension: 10/10/8/F/F
Alternating DB Curl: 10/10/8
+ DB Hammer Curl: 10/10/8
Close Grip Smith Bench Press: 6/6/4/4
Barbell Concentration Curl: 10/10/8
+ Seated DB Hammer Curl: 8/8/8
Single Arm DB Triceps Kickback: 15/15/12
+ Machine Preacher Curl: 12/12/10`),
  day('Full Body', 60, '7/27', `
Smith Front Squat: 8/8/6/6
Seated Smith Shoulder Press: 5/5/5/5/F/F
Below Knee Rack Pull: 5/5/5/5
Incline Hammer Strength Chest Press: 12/10/8/F
Single Arm DB Row: 10/8/6
DB Bulgarian Split Squat: 12/12/20 ?? The notes question this rep list: 20 may be a typo or a high-rep finisher.
Plank: 3x90s`),
  REST,
  day('Lower', 60, '10/33', `
Hip Adduction: 15/12/10
+ DB Walking Lunge: 15/12/10
Barbell Back Squat: 12/12/8/6
Smith Hip Thrust: 12/10/18 ?? The notes question this rep list: 18 may be a typo or a high-rep finisher.
DB Sumo Squat: 8/8/6
+ Horizontal Back Extension: 8/8/6
Leg Extension: 12/12/10/F/F
Standing Calf Raise: 12/12/10
+ Seated Calf Raise: 20/20/15
Ab Wheel Rollout: 12/12/12`),
  day('Upper', 60, '10/34', `
Incline Smith Bench Press: 8/8/5/5
Underhand Barbell Row: 8/8/6/6
Seated DB Arnold Press: 12/12/10/8
Chest Supported DB Rear Delt Swing: 4x30s
Straight Bar Cable Pushdown: 12/12/10
+ Underhand Straight Bar Cable Pushdown: 10/10/8
45° Incline EZ-Bar Spider Curl: 10/10/8
High to Low Cable Fly: 15/12/12
DB Lateral Raise: 15/12/10
+ Partial Rep DB Lateral Raise: 10/15/12`),
  REST,
], [
  day('Full Body', 60, '9/36', `
Barbell Back Squat: 12/12/8/8/6
Incline Smith Bench Press: 12/12/5/5/5/F
Barbell Hip Thrust: 10/8/8
Underhand Barbell Row: 8/8/6/6
Hammer Strength Shoulder Press: 12/12/5/5/5/F
Hip Abduction: 15/12/10
+ Hip Adduction: 15/12/12
+ DB Walking Lunge: 8/8/8
Hanging Leg Raise: 20/18/15`),
  day('Arms', 60, '10/37', `
Straight Bar Cable Pushdown: 15/12/12/F/F
EZ-Bar Preacher Curl: 12/12/10/F/F
Incline EZ-Bar Skull Crusher: 10/10/8/F/F
Reverse Grip EZ-Bar Curl: 12/12/10
+ Alternating DB Hammer Curl: 10/10/8
Machine Dip: 6/6/4/4
Seated Barbell Curl: 10/10/8
+ Barbell Curl: 8/8/8
Seated DB Overhead Triceps Extension: 15/15/12
+ DB 21s: 21/21/21`),
  day('Full Body', 60, '7/27', `
Smith Box Squat: 8/8/6/6
Scrape the Rack Overhead Press: 5/5/5/5/F/F
Barbell Deadlift: 5/5/5/5
Decline Hammer Strength Chest Press: 12/10/8/F
Single Arm Neutral Hammer Strength Row: 10/8/6
Single Leg Press: 20/15/12
Plank: 3x90s`),
  REST,
  day('Lower', 60, '10/35', `
DB Walking Lunge: 15/12/10
+ DB Sumo Squat: 15/12/10
Hack Squat: 12/12/8/6
Smith RDL: 12/10/8
Leg Extension: 12/12/10/F/F
+ Single Leg Press: 12/12/10
DB Bulgarian Split Squat: 12/12/10/F/F
Standing Calf Raise: 12/12/10
+ Seated Calf Raise: 20/20/15
Ab Wheel Rollout: 15/12/12`),
  day('Upper', 60, '10/33', `
Neutral DB Floor Press: 8/8/5/5
Barbell Row: 8/8/6/6
Seated Smith Shoulder Press: 12/12/10/8
Chest Supported DB Rear Delt Swing: ?/?/? ?? The app showed 0 reps for all three sets here, so the target is unknown. Week 1 uses 30-second sets.
Seated DB Overhead Triceps Extension: 12/12/10
+ Cable Rope Pushdown: 10/10/8
35° Incline EZ-Bar Spider Curl: 10/10/8
Standing Cable Crunch: 15/12/12
DB Lateral Raise: 15/12/10
+ Partial Rep DB Lateral Raise: 20/15/12`),
  REST,
]];
export default {
  id: 'powerbuilding', name: 'Power-building', goal: 'strength', split: 'Full Body / Arms / Full Body / Rest / Lower / Upper / Rest',
  about: 'Heavy compound lifts with a lot of arm work. Two weeks long and made to be repeated.',
  progress: 'Week 2 keeps the structure of week 1 and swaps the exercises. Start it again when you finish.',
  levels: { advanced: { perWeek: '5', phases: [{ weeks: 2, template: (w) => w, days: (w) => weeks[w] }], gaps: [
    'Tagged Advanced, although its description says it is built for intermediate lifters.',
    'The program card says 60 to 80 minutes; every day lists 60.', 'No tempos are given for this program.'] } },
};
