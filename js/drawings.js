// Which drawing shows which exercise. Checked by eye, one by one. See drawings/LICENSE.txt for the source.
// Each line: exercise id, drawing number, and what is different when the drawing is only a close match.
// An exercise that is not here has no drawing that would help: it keeps the plain placeholder.
const LIST = `
arnold-press 0006 Shown seated
back-squat 0122
barbell-rdl 0118
cable-row 0025 Your palms turn up as you pull
calf-raise 0282
chin-up 0089
close-grip-smith 0195
db-fly 0056
db-row 0024 Shown one arm at a time with the palm facing in. Yours faces back
db-shoulder-press 0012 Shown seated with palms forward. Yours face each other
db-skull 0184
dip 0054
hack-squat 0123
incline-press 0084
leg-curl 0119
overhead-ext 0193 Shown with a straight bar
preacher-curl 0236
rear-delt-fly 0017 Shown bent over
reverse-curl 0212 Shown palms up. Yours face down
rope-curl 0216
rope-pushdown 0206
upright-row 0014 Shown with a narrower grip
walking-lunge 0121
wide-pulldown 0097

15-incline-db-skull-crusher 0209 Shown on a steeper bench
15-incline-neutral-db-bench-press 0059 Shown on a steeper bench
35-incline-chest-supported-db-rear 0032 Shown with only the head on the bench
35-incline-db-spider-curl 0225
35-incline-ez-bar-spider-curl 0215 Shown with a straight bar
45-back-extension 0103
45-db-back-extension 0103 Shown without a dumbbell
45-incline-banded-barbell-bench-press 0043 Shown without bands
45-incline-barbell-bench-press 0043
45-incline-cable-chest-fly 0060
45-incline-db-bench-press 0061
45-incline-ez-bar-spider-curl 0215 Shown with a straight bar
45-incline-pronated-db-fly 0062 Your palms face forward
55-incline-db-curl 0231
65-incline-db-hammer-curl 0231 Yours keep the thumbs up
75-incline-db-zottman-curl 0251 Shown standing
ab-wheel-rollout 0286 Shown with a barbell
alternating-barbell-reverse-lunge 0128
alternating-db-curl 0223
alternating-db-hammer-curl 0213
alternating-db-lunge 0115
barbell-concentration-curl 0242
barbell-curl 0211
barbell-deadlift 0099
barbell-jm-press 0175
barbell-military-press 0011 Shown seated
barbell-rear-delt-row 0028 Pull higher with your elbows out
barbell-row 0028
barbell-stiff-leg-deadlift 0118 Keep your legs straighter
barbell-walking-lunge 0114 Step forward each rep
bodyweight-sissy-squat 0158 Shown holding a plate
bottom-1-3-paused-db-hammer-preacher-curl 0240 Pause near the bottom
bottom-1-quarter-close-grip-barbell-bench-press 0049 Add a quarter rep at the bottom
bottom-1-quarter-close-grip-lat-pulldown 0096 Add a quarter rep at the bottom
bottom-1-quarter-heel-elevated-barbell-back-squat 0122 Raise your heels and add a quarter rep at the bottom
bottom-1-quarter-standing-db-shoulder-press 0012 Shown seated. Add a quarter rep at the bottom
bottom-1-quarter-toes-in-lying-leg-curl 0117 Turn your toes in and add a quarter rep at the bottom
cable-chest-fly 0048
cable-ez-bar-curl 0212
cable-rope-pullover 0092 Shown with a bar
chest-supported-t-bar-row 0029 Shown without the chest pad
chest-supported-neutral-t-bar-row 0029 Shown without the chest pad
clean-grip-barbell-deadlift 0099
close-grip-barbell-bench-press 0049
close-grip-barbell-military-press 0011 Shown seated with a wider grip
close-grip-dip 0054 Keep your hands closer
close-grip-lat-pulldown 0096
close-grip-semi-supinated-seated-cable-row 0025 Your grip is turned slightly up
close-grip-straight-bar-cable-curl 0212 Shown with a wider grip
cybex-leg-press 0127
db-bench-press 0055
db-floor-press 0055 Shown on a bench. Yours is on the floor
db-hammer-curl 0227
db-lateral-raise 0018
db-pullover 0079
db-rdl 0107 Keep your knees only slightly bent
db-rear-delt-fly 0032 Shown with the head on a bench
db-sumo-squat 0152
db-upright-row 0016
decline-fat-barbell-bench-press 0051 Shown with a normal bar
decline-hammer-strength-chest-press 0085
decline-sit-up 0292
diamond-push-up 0188
ez-bar-curl 0226
ez-bar-preacher-curl 0239 Shown with a straight bar
ez-bar-skull-crusher 0183 Shown with a straight bar
floor-db-skull-crusher 0184 Shown on a bench. Yours is on the floor
floor-ez-bar-skull-crusher 0183 Shown on a bench. Yours is on the floor
hammer-strength-chest-press 0066
hammer-strength-shoulder-press 0003
heel-elevated-banded-barbell-front-squat 0138 Raise your heels. Shown without bands
heel-elevated-barbell-back-squat 0122 Raise your heels
heel-elevated-barbell-front-squat 0138 Raise your heels
high-cable-straight-bar-overhead-triceps-extension 0164 Shown on a bench. Yours is standing
high-stance-leg-press 0127 Put your feet higher
high-to-low-cable-fly 0048
high-wide-leg-press 0127 Put your feet higher and wider
hip-abduction 0156
hip-adduction 0157
horizontal-back-extension 0103 Shown on an angled bench
horizontal-db-back-extension 0103 Shown on an angled bench without a dumbbell
incline-barbell-bench-press 0043
incline-ez-bar-skull-crusher 0174 Shown with a straight bar
incline-smith-bench-press 0081
iso-dynamic-dip 0054 Add the hold from your plan
iso-dynamic-lat-pulldown 0097 Add the hold from your plan
kneeling-cable-crunch 0288 Shown seated
lat-pulldown 0097
leg-extension 0142
leg-press 0127
leg-press-calf-raise 0273
low-narrow-leg-press 0143 Put your feet lower
lying-leg-curl 0117
machine-dip 0171
mid-cable-rope-overhead-triceps-extension 0167
mid-range-inertia-barbell-back-squat 0122 Start from the middle of the lift
mid-range-inertia-decline-barbell-bench-press 0051 Start from the middle of the lift
mid-shin-db-step-up 0137 Use a lower step
minus-15-decline-db-fly 0053
minus-15-decline-db-pullover 0079 Shown on a flat bench
minus-15-decline-db-skull-crusher 0169
minus-15-decline-neutral-db-bench-press 0052 Your palms face each other
minus-45-decline-db-bench-press 0052 Yours is on a steeper bench
myotatic-1-quarter-lying-leg-curl 0117 Add the quarter rep from your plan
myotatic-1-quarter-neutral-chin-up 0090 Add the quarter rep from your plan
myotatic-1-quarter-rep-barbell-back-squat 0122 Add the quarter rep from your plan
myotatic-1-quarter-rep-neutral-db-bench-press 0055 Palms face each other. Add the quarter rep from your plan
narrow-stance-hack-squat 0145
narrow-stance-leg-press 0143
neutral-chin-up 0090
neutral-db-bench-press 0055 Your palms face each other
neutral-db-floor-press 0055 Shown on a bench. Yours is on the floor, palms facing each other
partial-rep-db-lateral-raise 0018 Do only part of the range
pec-deck 0047
plantarflexed-lying-leg-curl 0117 Point your toes
poliquin-lying-leg-curl 0117 Shown as a plain lying leg curl
pull-up 0087
push-up 0077
reverse-grip-ez-bar-curl 0226 Shown palms up. Yours face down
reverse-grip-ez-bar-preacher-curl 0239 Shown palms up. Yours face down
seated-barbell-curl 0211 Shown standing
seated-barbell-pin-press 0011 Start each rep from the pins
seated-barbell-shoulder-press 0011
seated-cable-chest-fly 0048 Shown standing
seated-calf-raise 0279
seated-db-arnold-press 0006
seated-db-curl 0243
seated-db-hammer-curl 0227 Shown standing
seated-db-lateral-raise 0018 Shown standing
seated-db-overhead-triceps-extension 0198 Shown standing
seated-db-rear-delt-fly 0032 Shown with the head on a bench
seated-db-shoulder-press 0012
seated-db-zottman-curl 0251 Shown standing
seated-neutral-db-shoulder-press 0012 Your palms face each other
seated-single-arm-db-overhead-triceps-extension 0173
seated-smith-shoulder-press 0011 Shown with a free bar
seated-unsupported-neutral-db-shoulder-press 0012 Your palms face each other, with no back support
semi-pronated-seated-cable-row 0025 Your grip is turned slightly down
single-arm-cable-pushdown 0166 Shown with both hands close together
single-arm-db-hammer-preacher-curl 0240 Shown with both arms
single-arm-db-row 0024 Keep your elbow closer to your side
single-arm-db-triceps-kickback 0204
single-arm-db-upright-row 0039
single-leg-lying-leg-curl 0117 One leg at a time
single-leg-press 0127 One leg at a time
single-leg-toes-in-plantarflexed-lying-leg-curl 0117 One leg at a time, toes in and pointed
smith-back-squat 0124
smith-box-squat 0124 Shown without a box
smith-front-squat 0124 Shown with the bar behind. Yours is in front
smith-rdl 0100 Keep your knees only slightly bent
snatch-grip-barbell-deadlift 0099 Use a much wider grip
standing-cable-crunch 0288 Shown seated
standing-close-grip-fat-ez-bar-overhead-triceps-extension 0201 Shown with a straight bar
standing-db-shoulder-press 0012 Shown seated
standing-ez-bar-overhead-triceps-extension 0201 Shown with a straight bar
straight-bar-cable-pushdown 0205
toes-in-lying-leg-curl 0117 Turn your toes in
toes-out-lying-leg-curl 0117 Turn your toes out
top-1-quarter-close-grip-barbell-bench-press 0049 Add a quarter rep at the top
top-1-quarter-close-grip-lat-pulldown 0096 Add a quarter rep at the top
top-1-quarter-standing-db-shoulder-press 0012 Shown seated. Add a quarter rep at the top
top-1-quarter-toes-in-lying-leg-curl 0117 Turn your toes in and add a quarter rep at the top
underhand-barbell-row 0026
underhand-lat-pulldown 0093
underhand-straight-bar-cable-pushdown 0189
unrolling-db-chest-fly 0056 Your wrists turn as you lift
wide-grip-barbell-curl 0250
wide-grip-seated-cable-row 0025 Shown with a close grip
wide-grip-semi-supinated-seated-cable-row 0025 Shown with a close grip
wide-stance-leg-press 0127 Put your feet wider
`;

/** exercise id → { file, note }. note is empty when the drawing shows the same lift. */
export const DRAWINGS = new Map(LIST.trim().split('\n').filter(Boolean).map((line) => {
  const [, ex, number, note] = line.match(/^(\S+) (\d{4}) ?(.*)$/);
  return [ex, { file: `drawings/${number}.webp`, note }];
}));
