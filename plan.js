// A repeatable introductory week. Budgeted minutes include transitions and rest.
export const guides = {
  march:['March in place','Stand tall and alternate lifting your feet a few inches. Let your arms swing naturally.','Keep a relaxed pace and land softly.'],
  cat:['Cat–cow','Start on hands and knees, wrists under shoulders. Exhale and round your back. Inhale and gently reverse the curve.','Let your head follow your spine. Stay well inside a comfortable range.'],
  ankle:['Ankle rocks','Face a wall in a short staggered stance. With hands on the wall, guide your front knee toward it. Rock back and repeat, then switch.','Keep the heel down and track the knee over the middle toes.'],
  hip:['Supported 90/90 switches','Sit with bent knees, feet apart and hands behind you. Slowly tip both knees to one side. Come back through center and change sides.','Keep your hands down for support. Use a smaller arc if needed and let the angles vary.'],
  ham:['Active hamstring mobilization','Lie on your back. Hold behind one thigh with both hands. Slowly extend and bend that knee, then switch legs.','Support the thigh throughout. Stop before strong tension or tingling.'],
  squatHold:['Supported shallow squat','Hold a stable counter. Bend at the knees and hips as if sitting down a little, then press through both feet to stand.','Keep your heels down. Go only as low as you can control.'],
  arms:['March & arm swings','March in place at an easy pace. Let your arms swing forward and back in a small, loose arc.','Keep your hands soft and your shoulders away from your ears.'],
  chin:['Gentle chin retractions','Look straight ahead. Glide your chin directly back a small distance, pause briefly, then release.','Keep your eyes level. Avoid tipping or forcing your head back.'],
  book:['Side-lying open book','Lie on your side with knees bent, arms reaching forward and palms together. Open your top arm toward the other side as your chest turns. Return slowly. Repeat on the other side.','Keep your knees together. Let the arm stop wherever your chest stops turning.'],
  slide:['Wall slides','Face a wall and rest your forearms against it. Slowly slide them up, pause and return.','Keep your shoulders relaxed and your lower back quiet.'],
  chest:['Doorway chest stretch','Rest one forearm against a door frame at a comfortable height. Take a small step forward until you feel a mild chest stretch. Release and switch.','Keep the shoulder low. Ease out if the front of the shoulder pinches.'],
  walk:['Easy treadmill walk','Start the treadmill slowly. Let your arms swing as you settle into short, even strides.','Choose a level, comfortable pace that lets you talk freely.'],
  hinge:['Bodyweight hip hinge','Stand with soft knees and feet about hip width. Push your hips back as your torso tips forward. Press through your feet to stand.','Keep your back long. Let the motion come from your hips.'],
  squat:['Bodyweight squat','Stand with feet at a comfortable width. Sit your hips back and bend your knees. Pause at a controlled depth, then stand.','Keep the whole foot grounded. Hold a stable support if needed.'],
  bridge:['Glute bridge','Lie on your back, knees bent, feet flat. Gently press through your feet to lift your hips. Pause and lower slowly.','Keep your ribs relaxed and avoid arching at the top.'],
  calf:['Supported calf raises','Stand behind a steady chair and hold the back. Rise onto the balls of both feet, then lower your heels slowly.','Stay tall and keep weight even across both feet.'],
  heel:['Supine heel slides','Lie on your back with knees bent. Slide one heel away along the mat, bring it back, then alternate legs.','Keep your pelvis still and shorten the slide if your back starts to arch.'],
  bird:['Modified bird dog','On hands and knees, slowly slide one foot back along the floor and return. Alternate legs, keeping both hands planted.','Keep your hips level and toes down. Skip this movement if it brings on shoulder-blade pain.'],
  balance:['Supported single-leg balance','Stand at a counter with one hand resting on it. Shift weight onto one foot and lift the other just clear of the floor. Set it down and switch.','Keep support within reach throughout. Use as much hand support as you need.'],
  slow:['Slow walk','Gradually shorten your steps and let your breathing settle as you walk.','Keep your shoulders loose and cool down at an easy pace.'],
  breathe:['Relaxed breathing','Stand or sit comfortably. Let your ribs move gently as you breathe in, then breathe out slowly.','Breathe naturally without forcing the breath or holding it.'],
  circles:['Shoulder circles & swings','Make small shoulder circles in both directions, then let your arms swing gently by your sides.','Start small and keep your neck relaxed.'],
  push:['Wall push-up','Face a wall at arm’s length, palms on it at chest height. Bend the elbows to bring your chest closer, then press away.','Keep your body in one line. Step closer for an easier angle.'],
  row:['Supported dumbbell row','Brace one hand on a stable bench and hinge at the hips. Pull a light dumbbell toward your side, then slowly lower. Switch arms.','Use the lightest easy weight. Keep your chest steady and avoid shrugging.'],
  hold:['Dumbbell suitcase hold','Stand tall with a light dumbbell at one side. Hold still, set it down with control and switch hands.','Keep shoulders level and breathe normally. Use a weight you can hold without leaning.'],
  plank:['Wall plank','Place your forearms against a wall. Walk your feet back slightly so your body leans forward in a straight line. Hold, then step back in.','Keep breathing and avoid letting your lower back sag.'],
  loosen:['Chest & shoulder release','Gently draw your shoulders back, then let your arms wrap loosely around your chest. Alternate at an easy rhythm.','Stay in a comfortable range and keep your neck soft.'],
  dynamic:['Hip & shoulder mobility','Hold a steady support for small hip circles in both directions. Stand tall and finish with relaxed shoulder rolls.','Use slow movements and avoid forcing the range.'],
  steady:['Steady treadmill walk','Walk continuously at a pace a little faster than your warm-up. Let your arms move with your stride.','You should still be able to speak in sentences. Ease off if you need to.'],
  hipStretch:['Hip flexor stretch','Kneel on a padded surface with the other foot in front. Gently tuck your pelvis and shift slightly forward. Switch sides halfway.','Use support for balance and avoid arching your back.'],
  legStretch:['Hamstring stretch','Sit near the edge of a steady chair. Extend one leg with the heel down and gently tip forward from the hips. Repeat on the other side.','Keep your back long. Stop at a mild stretch.'],
  easy:['Easy walk','Walk on level ground or a treadmill. Start slowly, then settle into a natural rhythm.','Use short steps and relax your arms.'],
  brisk:['Brisk walk','Pick up your pace a little and keep your steps even. Walk outdoors or on a level treadmill.','Keep enough breath to speak in sentences. Slow down whenever needed.'],
  stretch:['Gentle flexibility','Choose a few comfortable movements. Try a seated hamstring stretch, a supported calf stretch, an open book or a doorway chest stretch. Change sides and take breaks as needed.','Move slowly with gentle tension. Avoid bouncing or pushing through pain.'],
}
const move=(id,dose,seconds,holds=0)=>({id,dose,seconds,holds})
const timed=(id,minutes,dose='')=>move(id,dose,minutes*60)
const reps=(id,count,seconds=60)=>move(id,'1 set × '+count,seconds)
const sides=(id,seconds=60)=>move(id,'1 set × 20 sec each side',seconds,2)
const warm=timed('walk',3), hinge=reps('hinge','8 reps'), squat=reps('squat','8 reps'), bridge=reps('bridge','10 reps'), heel=reps('heel','6 each side',90), push=reps('push','8 reps'), row=reps('row','8 each side',90)
const rest={title:'Rest',groups:[],minutes:0}
function session(title,focus,groups,mini=[],extra={}){
 const minutes=groups.flatMap(g=>g[1]).reduce((s,m)=>s+m.seconds,0)/60
 return {title,focus,groups,minutes,mini,...extra}
}
const mobilityA=session('Mobility A','Hips & lower body',[
 ['', [timed('march',2,'Easy pace'),timed('cat',2,'8–10 slow reps'),timed('hip',2,'6–8 total'),timed('ham',3,'8 each side'),timed('squatHold',1,'5 slow reps')]]
],[timed('march',2),timed('cat',1,'Gentle pace')])
const mobilityB=session('Mobility B','Shoulders & spine',[
 ['', [timed('arms',2,'Easy pace'),timed('chin',1,'8 reps'),timed('book',3,'6 each side'),timed('slide',2,'8 slow reps'),move('chest','2 × 20 sec each side',120,4)]]
],[timed('arms',2),timed('chin',1,'8 reps')])
const strengthA=session('Strength A','Lower body & core',[
 ['Warm-up',[warm,timed('hinge',1),timed('squatHold',1)]],
 ['Strength',[squat,bridge,reps('calf','10 reps')]],
 ['Core & balance',[heel,reps('bird','5 each side',90),sides('balance')]],
 ['Cool down',[timed('slow',2),timed('breathe',1)]]
],[reps('squat','5 reps'),reps('bridge','5 reps'),reps('heel','5 each side',60)])
const strengthB=session('Strength B','Upper body & trunk',[
 ['Warm-up',[warm,timed('circles',1),timed('slide',1)]],
 ['Strength',[push,row,hinge,sides('hold')]],
 ['Core',[heel,move('plank','1 set × 20 sec',60,1)]],
 ['Cool down',[timed('slow',2),timed('loosen',1)]]
],[reps('push','5 reps'),reps('hinge','5 reps')])
const full=session('Full body','Strength & balance',[
 ['Warm-up',[timed('walk',5),timed('dynamic',2)]],
 ['Strength',[squat,row,bridge,push,heel,sides('balance')]],
 ['Aerobic',[timed('steady',2)]],
 ['Cool down',[timed('slow',1),timed('hipStretch',1,'Both sides'),timed('legStretch',1,'Both sides'),timed('breathe',1)]]
],[timed('easy',10)])
const cardio=session('Walk & stretch','Endurance & flexibility',[
 ['', [timed('easy',5,'Warm-up'),timed('brisk',8,'Steady pace'),timed('slow',3,'Cool down'),timed('stretch',4,'Choose your stretches')]]
],[timed('easy',10)])
const optional=session('Easy walk','Optional',[['',[timed('easy',15,'Comfortable pace')]]],[],{optional:true})
export const week=[[mobilityA,rest],[mobilityB,strengthA],[rest,optional],[mobilityA,strengthB],[mobilityB,rest],[full],[cardio]]
export function dayIndex(date){return (date.getDay()+6)%7}
export function key(date){return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-')}
export function shift(date,n){return new Date(date.getFullYear(),date.getMonth(),date.getDate()+n,12)}
export function period(date){return date.getHours()>=16?1:0}
export function getPlan(day,slot,mini){
 const plan=week[day][slot]||week[day][0]
 return mini&&plan.mini?.length ? session(plan.title,plan.focus,[['',plan.mini]],plan.mini):plan
}
