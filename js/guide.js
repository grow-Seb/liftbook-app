// Muscles and short instructions for each exercise. AMPLIFY's muscles come from the owner's notes, except five
// suggestions: Close Grip Smith Bench Press, DB Chest Fly, DB Skull Crusher and both treadmill walks. Every other program's muscles are suggestions too. The instructions are our own words.
// Format: "Primary | Secondary", then the exercise ids, then one "- " line per step. "?" means the name is too unclear.
const LIST = `
Chest | Front Delts, Triceps
incline-press
- Set the seat so the handles line up with your upper chest. Sit tall with your back on the pad.
- Press up and forward until your arms are almost straight.
- Lower slowly until you feel your chest stretch, then press again.

Triceps, Chest | Front Delts
close-grip-smith
- Lie with the bar over your lower chest. Hold it about shoulder width apart, no narrower.
- Unlock the bar and lower it with your elbows close to your sides.
- Press up until your arms are straight. Lock the bar back in when you finish.

Chest | Front Delts
db-fly
- Lie on the bench with the dumbbells over your chest, palms facing each other.
- Open your arms wide with a small bend in the elbows until your chest stretches.
- Squeeze your chest to bring the weights back together on the same path.

Triceps |
db-skull
- Lie back with the dumbbells straight above your shoulders, palms facing each other.
- Bend only your elbows and lower the weights beside your head.
- Keep your upper arms still and straighten your elbows again.

Triceps, Chest | Front Delts
dip
- Hold yourself up on the bars with straight arms and your shoulders down.
- Bend your elbows and lower until your upper arms are about level with the floor.
- Push back up without swinging. Stop if the front of your shoulder hurts.

Lats | Upper Back, Biceps
wide-pulldown
- Lock your thighs under the pad and hold the bar wider than your shoulders.
- Lift your chest and pull the bar down toward your collarbone.
- Let it rise slowly until your arms are straight.

Upper Back, Lats | Rear Delts, Biceps
cable-row
- Sit tall with a slight bend in your knees and start with your palms facing down.
- Row toward your stomach and turn your palms up as you pull.
- Squeeze your shoulder blades, then reach forward slowly and turn your palms back.

Rear Delts |
rear-delt-fly
- Set the cable at shoulder height and reach across your body to hold it.
- Sweep your arm out and back with only a small bend in the elbow.
- Stop when your arm is in line with your shoulder, then return slowly.

Biceps, Forearms |
reverse-curl
- Hold the low cable bar with your palms facing down and your elbows at your sides.
- Curl the bar up without bending your wrists back.
- Lower it slowly until your arms are straight.

Lats | Upper Back, Biceps
chin-up
- Hang from the bar with your palms facing you, hands about shoulder width apart.
- Pull your elbows down until your chin clears the bar.
- Lower all the way to straight arms before the next rep.

Quads, Glutes | Hamstrings, Adductors
hack-squat
- Put your back and hips flat on the pad with your feet about shoulder width apart.
- Release the safety handles and lower until your thighs are at least level with the platform.
- Push through your whole foot to stand up. Don't snap your knees straight.

Hamstrings, Glutes | Lower Back
barbell-rdl
- Stand tall with the bar against your thighs and your knees slightly bent.
- Push your hips back and slide the bar down your legs with a flat back.
- When your hamstrings are tight, drive your hips forward to stand up.

Quads, Glutes | Hamstrings, Adductors, Core
walking-lunge
- Stand tall with a dumbbell in each hand.
- Take a long step and lower until your back knee almost touches the floor.
- Push through your front foot and step straight into the next lunge.

Hamstrings |
leg-curl
- Line your knees up with the machine's pivot and lock the pad over your thighs.
- Pull your heels down and back as far as you can.
- Let the weight come up slowly until your legs are almost straight.

Quads, Glutes | Hamstrings, Adductors, Core
back-squat
- Set the bar on your upper back, stand with feet shoulder width apart and brace your stomach.
- Sit down between your hips, keeping your chest up and your heels on the floor.
- Drive up through your whole foot until you are standing.

Triceps |
overhead-ext
- Sit with your back supported and hold the bar above your head.
- Bend your elbows and lower the bar behind your head, elbows pointing up.
- Straighten your arms without flaring your elbows out.

Biceps | Forearms
preacher-curl
- Set the seat so your upper arms lie flat on the pad.
- Curl the handles up while your arms stay on the pad.
- Lower slowly until your arms are almost straight.

Side Delts, Traps | Biceps
upright-row
- Hold the bar in front of your thighs with a grip wider than your shoulders.
- Lead with your elbows and lift the bar to your lower chest.
- Stop when your elbows reach shoulder height, then lower slowly.

Biceps, Forearms |
rope-curl
- Hold the rope on a low cable with your palms facing each other.
- Keep your elbows at your sides and curl the rope up.
- Lower it slowly until your arms are straight.

Triceps |
rope-pushdown
- Hold the rope on a high cable with your elbows tucked at your sides.
- Push down until your arms are straight and spread the ends of the rope.
- Let your hands come up slowly while your elbows stay still.

Front Delts | Side Delts, Triceps
db-shoulder-press
- Stand tall with the dumbbells at your shoulders, palms facing each other.
- Squeeze your glutes and press straight up until your arms are straight.
- Lower to your shoulders with control. Don't lean back.

Quads, Glutes | Hamstrings, Calves
sled-pull
- Face the sled, hold the straps and sit back slightly with your arms straight.
- Walk backward with short steps, pushing through the balls of your feet.
- Keep your knees bent and your chest up the whole way.

Quads | Glutes, Calves
treadmill-back
- Clip on the safety key, hold the rails and start at a slow speed.
- Walk backward with short steps, landing on your toes first.
- Keep your knees slightly bent. Slow the belt right down before you step off.

Upper Back, Lats | Rear Delts, Biceps
db-row
- Bend at the hips with a flat back and let the dumbbells hang, palms facing your legs.
- Row with your elbows out to the side until they pass your back.
- Lower until your arms are straight, without standing up.

Quads, Glutes | Hamstrings, Calves
sled-push
- Hold the high handles with your arms firm and lean into the sled.
- Drive one knee forward at a time and push the floor behind you.
- Keep your back flat and your steps quick and even.

Glutes, Cardio | Hamstrings, Calves
treadmill-incline
- Set a steep incline and a speed you can walk without holding on.
- Take long steps and push through your heels.
- Stay tall and keep a steady pace until the time is up.

Front Delts | Side Delts, Triceps
arnold-press
- Start with the dumbbells in front of your shoulders, palms facing you.
- Press up while you turn your palms to face forward.
- Turn them back as you lower to the start.

Traps | Rear Delts
trap-raise
- Set a bench to about 35 degrees and lie chest down with light dumbbells hanging.
- Lift your arms up and out into a Y, thumbs up, until they are level with your body.
- Pause, then lower slowly. Keep your neck relaxed.

Core |
plank
- Put your elbows under your shoulders and your legs straight behind you.
- Tighten your stomach and glutes so your body makes one straight line.
- Hold and keep breathing. Stop when your hips start to sag.

Calves |
calf-raise
- Stand with the balls of your feet on the edge and let your heels drop.
- Push up as high as you can and pause at the top.
- Lower slowly until you feel a stretch.

Upper Back, Lats | Rear Delts, Biceps
incline-row chest-supported-neutral-t-bar-row chest-supported-t-bar-row neutral-hammer-strength-row overhand-hammer-strength-row 35-incline-half-kneeling-single-arm-row 35-incline-single-arm-supinating-db-row bottom-1-quarter-35-incline-half-kneeling-single-arm-row top-1-quarter-35-incline-half-kneeling-single-arm-row single-arm-neutral-hammer-strength-row
- Rest your chest on the pad and let your arms reach all the way forward or down.
- Pull your elbows back and squeeze your shoulder blades.
- Lower slowly to straight arms. Your chest stays on the pad.

Upper Back, Lats | Rear Delts, Biceps, Lower Back
barbell-row underhand-barbell-row single-arm-db-row half-kneeling-single-arm-db-row kilo-style-elbow-out-db-row
- Lean forward from the hips with a flat back and a firm stomach.
- Row the weight toward your stomach, leading with the elbow.
- Lower it under control until your arm is straight.

Upper Back, Lats | Rear Delts, Biceps
close-grip-semi-supinated-seated-cable-row semi-pronated-seated-cable-row wide-grip-seated-cable-row wide-grip-semi-supinated-seated-cable-row
- Sit tall with a slight bend in your knees and your arms straight.
- Pull the handle to your stomach and squeeze your shoulder blades.
- Reach forward slowly without rounding your lower back.

Rear Delts, Upper Back | Traps, Biceps
barbell-rear-delt-row cable-face-pull seated-cable-face-pull
- Start with straight arms and your chest up.
- Pull high with your elbows out to the sides, toward your upper chest or face.
- Squeeze the back of your shoulders, then return slowly.

Lats | Upper Back, Biceps
lat-pulldown underhand-lat-pulldown close-grip-lat-pulldown bottom-1-quarter-close-grip-lat-pulldown top-1-quarter-close-grip-lat-pulldown iso-dynamic-lat-pulldown neutral-lean-away-lat-pulldown semi-supinated-lean-away-lat-pulldown neutral-telle-lat-pulldown single-arm-neutral-lat-pulldown single-arm-underhand-lat-pulldown
- Lock your thighs under the pad and start with your arms straight.
- Lift your chest and drive your elbows down toward your ribs.
- Let the handle rise slowly until you feel your lats stretch.

Lats | Upper Back, Biceps
pull-up neutral-chin-up myotatic-1-quarter-neutral-chin-up
- Hang from the bar with straight arms and a tight stomach.
- Pull your elbows down until your chin clears the bar.
- Lower all the way under control. Don't swing.

Lats | Triceps, Chest
cable-rope-pullover db-pullover jc-db-pullover minus-15-decline-db-pullover
- Start with your arms long and only a small bend in the elbows.
- Reach back until you feel your lats stretch, without arching your lower back.
- Pull in a wide arc using your upper arms, not your hands.

Chest | Front Delts, Triceps
45-incline-barbell-bench-press 45-incline-banded-barbell-bench-press incline-barbell-bench-press incline-smith-bench-press decline-fat-barbell-bench-press mid-range-inertia-65-incline-barbell-press mid-range-inertia-decline-barbell-bench-press plate-stack-incline-bench-press
- Set your shoulder blades back and down and plant your feet.
- Lower the bar to your chest with your elbows slightly tucked.
- Press up until your arms are straight. Use a spotter or safety stops for heavy sets.

Chest | Front Delts, Triceps
db-bench-press neutral-db-bench-press 45-incline-db-bench-press 15-incline-neutral-db-bench-press minus-15-decline-neutral-db-bench-press minus-45-decline-db-bench-press mid-range-paused-65-incline-neutral-db-press myotatic-1-quarter-rep-neutral-db-bench-press db-floor-press neutral-db-floor-press
- Lie back with the dumbbells beside your chest and your shoulder blades pulled together.
- Press up until your arms are straight and the weights are over your shoulders.
- Lower slowly to the same spot beside your chest.

Chest | Front Delts, Triceps
hammer-strength-chest-press decline-hammer-strength-chest-press
- Set the seat so the handles line up with the middle of your chest.
- Press forward until your arms are almost straight, back flat on the pad.
- Return slowly until your chest stretches.

Triceps, Chest | Front Delts
close-grip-barbell-bench-press bottom-1-quarter-close-grip-barbell-bench-press top-1-quarter-close-grip-barbell-bench-press barbell-jm-press diamond-push-up
- Keep your hands about shoulder width apart, or closer for push ups, and your shoulders pulled back.
- Lower with your elbows close to your sides.
- Push until your arms are straight, using the back of your arms.

Triceps, Chest | Front Delts
machine-dip close-grip-dip iso-dynamic-dip
- Start with straight arms and your shoulders down, away from your ears.
- Bend your elbows and lower until your upper arms are about level with the floor.
- Push down until your arms are straight again.

Chest | Front Delts, Triceps, Core
push-up drop-push-up-catch non-reactive-plyo-push-up reactive-plyo-push-up
- Set your hands just wider than your shoulders and your body in one straight line.
- Lower or land with bent elbows until your chest is close to the floor.
- Push the floor away without letting your hips sag.

Chest | Front Delts
45-incline-cable-chest-fly cable-chest-fly seated-cable-chest-fly high-to-low-cable-fly 45-incline-pronated-db-fly minus-15-decline-db-fly unrolling-db-chest-fly pec-deck
- Start with your chest up and a small bend in your elbows.
- Open your arms wide until your chest stretches.
- Bring your hands together in a wide arc and squeeze for a moment.

Front Delts | Side Delts, Triceps
barbell-military-press close-grip-barbell-military-press scrape-the-rack-overhead-press seated-barbell-pin-press seated-barbell-shoulder-press seated-smith-shoulder-press hammer-strength-shoulder-press
- Start with the bar or handles at your upper chest and your stomach tight.
- Press straight up until your arms are straight.
- Lower with control to where you started.

Front Delts | Side Delts, Triceps
seated-db-shoulder-press seated-neutral-db-shoulder-press seated-unsupported-neutral-db-shoulder-press seated-db-arnold-press standing-db-shoulder-press bottom-1-quarter-standing-db-shoulder-press top-1-quarter-standing-db-shoulder-press
- Hold the dumbbells at shoulder height with your stomach tight.
- Press up until your arms are straight without leaning back.
- Lower slowly to your shoulders.

Front Delts | Side Delts
45-incline-neutral-db-front-raise
- Lie back on the bench with the dumbbells hanging and palms facing each other.
- Raise your arms in front of you with almost straight elbows.
- Stop around shoulder height and lower slowly.

Side Delts | Traps
db-lateral-raise seated-db-lateral-raise partial-rep-db-lateral-raise banded-single-arm-db-lateral-raise standing-chest-supported-db-lateral-raise 35-incline-chest-supported-db-lateral-raise 45-incline-db-lateral-raise leaning-single-arm-cable-lateral-raise standing-machine-lateral-raise
- Start with your arms at your sides and a small bend in the elbows.
- Raise your arms out to the side, leading with your elbows.
- Stop at shoulder height and lower slowly.

Side Delts, Traps | Biceps
cable-rope-upright-row db-upright-row single-arm-db-upright-row
- Hold the weight in front of your thighs.
- Lead with your elbows and lift it close to your body.
- Stop when your elbows reach shoulder height, then lower slowly.

Front Delts, Side Delts | Rear Delts, Traps
meadows-6-way-shoulder-complex db-cuban-press eccentric-db-muscle-snatch
- Use light dumbbells and stand or sit tall.
- Move through each part of the lift smoothly, without swinging.
- Lower slowly and reset before the next rep.

Rear Delts | Upper Back
db-rear-delt-fly seated-db-rear-delt-fly seated-db-rear-delt-swing chest-supported-db-rear-delt-swing 35-incline-chest-supported-db-rear cross-body-cable-rear-delt-fly pronated-pec-deck band-pull-apart
- Start with your arms in front of you and a small bend in the elbows.
- Sweep your arms out to the sides using the back of your shoulders.
- Return slowly. Keep the weight light enough to feel it there.

Traps | Rear Delts
35-incline-chest-supported-db-tra 35-incline-db-powell-raise floor-single-arm-db-powell-raise low-cable-single-arm-trap-3-raise
- Set up so your body can't swing and use a light weight.
- Raise your arm with your elbow almost straight, pulling your shoulder blade down and back.
- Pause at the top and lower slowly.

Rear Delts | Upper Back
knee-supported-db-external-rotation low-cable-external-rotation side-lying-db-external-rotation supinated-cable-rope-external-rotation
- Bend your elbow to 90 degrees and keep your upper arm still.
- Rotate your forearm outward as far as is comfortable.
- Return slowly. This is a small lift for the shoulder joint, so stay light.

Biceps | Forearms
barbell-curl seated-barbell-curl poliquin-barbell-curl wide-grip-barbell-curl barbell-concentration-curl ez-bar-curl cable-ez-bar-curl close-grip-straight-bar-cable-curl
- Hold the bar with your palms up and your elbows at your sides.
- Curl it up without swinging your body.
- Lower slowly until your arms are straight.

Biceps | Forearms
alternating-db-curl seated-db-curl poliquin-db-curl db-21s 55-incline-db-curl standing-db-concentration-curl 45-incline-db-commerford-curl standing-db-commerford-curl
- Let your arms hang straight with your palms facing up or forward.
- Curl the dumbbells while your upper arms stay still.
- Lower slowly all the way down.

Biceps | Forearms
ez-bar-preacher-curl 35-incline-db-spider-curl 35-incline-ez-bar-spider-curl 45-incline-ez-bar-spider-curl
- Rest your upper arms or chest on the pad so you can't swing.
- Curl up and squeeze your biceps at the top.
- Lower slowly until your arms are almost straight.

Biceps, Forearms |
db-hammer-curl alternating-db-hammer-curl seated-db-hammer-curl 65-incline-db-hammer-curl single-arm-db-hammer-preacher-curl bottom-1-3-paused-db-hammer-preacher-curl
- Hold the dumbbells with your palms facing each other.
- Curl up with your wrists straight and your upper arms still.
- Lower slowly until your arms are straight.

Biceps, Forearms |
reverse-grip-ez-bar-curl reverse-grip-ez-bar-preacher-curl 75-incline-db-zottman-curl seated-db-zottman-curl
- Keep your upper arms still and your wrists straight.
- Curl up: palms down for a reverse grip, palms up for a Zottman.
- Lower slowly with your palms facing down.

Triceps |
ez-bar-skull-crusher floor-ez-bar-skull-crusher incline-ez-bar-skull-crusher floor-db-skull-crusher 15-incline-db-skull-crusher minus-15-decline-db-skull-crusher
- Lie back with the weight above your shoulders and your arms straight.
- Bend only your elbows and lower it toward your forehead or beside your head.
- Straighten your arms while your upper arms stay still.

Triceps |
seated-db-overhead-triceps-extension seated-single-arm-db-overhead-triceps-extension standing-ez-bar-overhead-triceps-extension standing-close-grip-fat-ez-bar-overhead-triceps-extension high-cable-straight-bar-overhead-triceps-extension high-cable-vulken-grip-overhead-triceps-extension mid-cable-rope-overhead-triceps-extension
- Start with your arms overhead and your stomach tight.
- Bend your elbows and let the weight go behind your head.
- Straighten your arms without flaring your elbows out.

Triceps |
straight-bar-cable-pushdown underhand-straight-bar-cable-pushdown single-arm-cable-pushdown single-arm-db-triceps-kickback
- Tuck your upper arm against your side and keep it there.
- Straighten your elbow all the way and squeeze.
- Bend it slowly back to the start.

Quads, Glutes | Hamstrings, Adductors, Core
heel-elevated-barbell-back-squat bottom-1-quarter-heel-elevated-barbell-back-squat mid-range-inertia-barbell-back-squat mid-range-overcoming-iso-barbell-squat myotatic-1-quarter-rep-barbell-back-squat smith-back-squat smith-box-squat
- Set the bar on your upper back, brace your stomach and set the safety bars.
- Sit down between your hips with your chest up.
- Push through your whole foot to stand up.

Quads, Glutes | Core, Upper Back
heel-elevated-barbell-front-squat heel-elevated-banded-barbell-front-squat smith-front-squat heel-elevated-db-goblet-squat
- Hold the weight at the front of your shoulders with your elbows up.
- Squat down with your chest tall and your knees over your toes.
- Drive up through your whole foot.

Quads, Glutes | Hamstrings, Adductors
narrow-stance-hack-squat pendulum-squat leg-press cybex-leg-press low-narrow-leg-press narrow-stance-leg-press single-leg-press
- Put your back and hips flat on the pad and your feet on the platform.
- Release the safeties and lower until your knees are well bent and your hips stay down.
- Push through your whole foot. Don't snap your knees straight.

Glutes, Quads | Hamstrings, Adductors
high-stance-leg-press high-wide-leg-press wide-stance-leg-press duck-stance-leg-press db-sumo-squat
- Set your feet the way the name says, with your toes slightly out.
- Lower slowly with your knees in line with your toes.
- Push through your heels until your legs are almost straight.

Quads, Glutes | Hamstrings, Adductors, Core
barbell-walking-lunge alternating-barbell-reverse-lunge alternating-db-lunge alternating-db-drop-lunge db-bulgarian-split-squat front-foot-elevated-db-split-squat bottom-1-quarter-front-foot-elevated-db-split-squat floating-heel-front-foot-elevated-db-split-squat front-heel-elevated-db-split-squat mid-range-yielding-iso-dynamic-db-split-squat
- Stand in a long stride with your chest up.
- Lower straight down until your back knee is close to the floor.
- Push through your front foot to come up. Use a rail if you lose balance.

Quads, Glutes | Hamstrings, Calves
db-lateral-step-up mid-shin-db-step-up eccentric-accentuated-peterson
- Put your whole working foot on the step.
- Push through that foot to stand up, without jumping off the other leg.
- Lower slowly and keep your knee in line with your toes.

Quads |
leg-extension bodyweight-sissy-squat
- Set up so your knees can bend freely and your body stays still.
- Straighten your knees using the front of your thighs.
- Bend them again slowly.

Hamstrings | Calves
lying-leg-curl toes-in-lying-leg-curl toes-out-lying-leg-curl bottom-1-quarter-toes-in-lying-leg-curl top-1-quarter-toes-in-lying-leg-curl myotatic-1-quarter-lying-leg-curl plantarflexed-lying-leg-curl poliquin-lying-leg-curl single-leg-lying-leg-curl single-leg-toes-in-plantarflexed-lying-leg-curl lying-db-leg-curl
- Lie face down with your knees just off the pad and your hips pressed down.
- Curl your heels toward your glutes, with your feet the way the name says.
- Lower slowly until your legs are almost straight.

Hamstrings, Glutes | Lower Back
db-rdl smith-rdl kickstand-db-rdl barbell-stiff-leg-deadlift
- Stand tall with the weight against your thighs and your knees slightly bent.
- Push your hips back and lower the weight close to your legs with a flat back.
- When your hamstrings are tight, drive your hips forward to stand up.

Glutes, Hamstrings | Lower Back, Quads, Traps
barbell-deadlift clean-grip-barbell-deadlift snatch-grip-barbell-deadlift below-knee-rack-pull high-handle-trap-bar-deadlift low-handle-trap-bar-deadlift
- Stand close to the bar, grip it and flatten your back.
- Brace your stomach and push the floor away until you stand tall.
- Lower it close to your body with control.

Glutes, Hamstrings | Lower Back
45-back-extension 45-db-back-extension horizontal-back-extension horizontal-db-back-extension single-leg-db-hip-extension mid-range-iso-dynamic-ghr
- Lock your feet in and set the pad so your hips can bend freely.
- Lower with a flat back until your hamstrings stretch.
- Squeeze your glutes to come up. Stop when your body is straight.

Glutes | Hamstrings
barbell-hip-thrust machine-hip-thrust smith-hip-thrust
- Rest your upper back on the bench with the weight across your hips.
- Push through your heels and lift your hips until your body is flat.
- Squeeze your glutes, then lower with control.

Abductors | Glutes
hip-abduction
- Sit back with the pads against the outside of your knees.
- Push your knees apart as far as you can.
- Come back slowly without letting the weights touch.

Adductors |
hip-adduction level-1-copenhagen-plank
- Set up with the pad or bench against the inside of your legs.
- Squeeze your inner thighs. In the plank, hold your hips up in a straight line.
- Release slowly.

Adductors |
adductor-myofascial-stretch
- Get into a position where you feel a light stretch in your inner thigh.
- Breathe slowly and ease a little deeper.
- Hold without bouncing. It should never be sharp.

Quads | Core
psoas-myofascial-stretch
- Kneel on one knee and tuck your hips under you.
- Shift forward until you feel a light stretch at the front of your hip.
- Hold and breathe slowly, then change sides.

Abductors |
yoga-block-side-lying-hip-internal-rotation
- Lie on your side with a yoga block between your knees.
- Keep your knees on the block and lift your top foot.
- Lower it slowly. The movement is small.

Calves |
seated-calf-raise leg-press-calf-raise double-barrel-leg-press-calf-raise rotating-calf-raise single-leg-calf-raise 2-1-single-arm-db-calf-raise
- Put the balls of your feet on the edge and let your heels drop.
- Push up as high as you can and pause.
- Lower slowly until you feel a stretch.

Ankles | Calves
level-1-ankle-iso-hold
- Stand on the balls of your feet with your heels off the floor.
- Hold still with your ankles straight. Touch a wall for balance.
- Stop when your heels start to drop.

Core |
long-lever-plank
- Put your elbows on the floor a little in front of your shoulders.
- Tighten your stomach and glutes and hold one straight line.
- Stop when your hips start to sag.

Core |
standing-cable-crunch kneeling-cable-crunch decline-sit-up
- Start tall or lying back with your stomach tight.
- Curl your ribs down toward your hips. Don't pull with your arms or neck.
- Return slowly.

Core | Forearms
hanging-leg-raise eccentric-accentuated-hanging-leg-raise hanging-garhammer-raise decline-garhammer-raise floor-garhammer-raise
- Hold on tight and keep your upper body still.
- Lift your knees or legs and curl your hips up toward your ribs.
- Lower slowly without swinging.

Core | Lats
ab-wheel-rollout dead-bug-with-iso-band-pullover
- Tighten your stomach and keep your lower back from arching.
- Reach away from your body only as far as you can stay flat.
- Pull back in slowly.

Core |
eccentric-pallof-press mid-cable-wood-chop
- Stand side-on to the cable with your feet wide and your stomach tight.
- Move the handle as the name says, keeping your hips still.
- Come back slowly and don't let the cable twist you.

Core, Traps | Front Delts, Forearms
db-overhead-carry
- Hold the weight overhead with a straight arm and your ribs down.
- Walk slowly with short, even steps.
- Put it down before your arm starts to drift.

Quads, Calves | Glutes, Ankles
drop-jump drop-landing pentajump
- Start tall with soft knees and clear space around you.
- Land quietly on your whole foot with your knees over your toes.
- Reset fully before the next one. Quality matters more than speed.

Core, Lats | Front Delts, Cardio
overhead-medball-slam
- Lift the ball overhead and stand tall.
- Slam it down in front of you using your stomach and back.
- Bend your knees to pick it up.

?
gps-y-stretch landmine-sword-draw shortened-overcoming-iso-dynamic overcoming-iso-alternating-swiss mid-range-overcoming-iso-45-incline seated-unsupported-single-arm-db bent-over-single-arm-supinated-db
`;

const names = (text = '') => text.split(',').map((m) => m.trim()).filter(Boolean);
/** exercise id → { primary, secondary, steps } */
export const GUIDE = new Map();
/** Ids whose names were cut off or are too unclear to explain honestly. */
export const UNCLEAR = [];
for (const block of LIST.trim().split(/\n\n+/)) {
  const [head, ...rest] = block.split('\n');
  const ids = rest.filter((l) => !l.startsWith('- ')).join(' ').split(' ');
  if (head === '?') { UNCLEAR.push(...ids); continue; }
  const [primary, secondary] = head.split('|').map(names);
  const steps = rest.filter((l) => l.startsWith('- ')).map((l) => l.slice(2));
  for (const id of ids) GUIDE.set(id, { primary, secondary, steps });
}
