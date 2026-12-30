import * as T from './vendor.js'
import {group,ring,cyl,box,mat,PI,gold,ink,amber,paper,oval,bake} from './sculpt.js'
import {rng} from './archive.js'
const at=(i,x,z,name,key='E')=>({id:'idea'+i,x,z,name,key,height:2.55})
const spot=seed=>[[5,5],[-5,8],[6,10],[-5,4]][seed%4]
const mirrorIndex=s=>s.seed%3
const left=s=>s.seed%2===0?-1:1
export function challenge(s,echo){
 const step=s.trial||0
 switch(s.c){
 case 0:
  return step?['Finish Nell’s duet','The first pedal is held by your echo. Reach the other pedal.',[at(1,5,6,'Play the other part')]]:['Play a duet with your echo','Stand on the left pedal and use Memory Resonance.',[at(0,-5,6,'Leave an echo','F')]]
 case 1:
  return ['Protect the courtyard','Rotate the tower until its shadow falls north, toward the ring.',[at(0,0,7,'Rotate the model')]]
 case 2:{
  const [x,z]=spot(s.seed),r=Math.hypot(s.x-x,s.z-z)
  return ['Find the missing transmission','Signal strength  '+Math.max(1,Math.round(100-r*7))+'%   ·   Search south of the ring. '+(echo?'Follow the blue light.':'Press Q to scan.'),echo||r<2.5?[at(0,x,z,'Tune the recorder','F')]:[]]}
 case 3:
  return ['Find the face that refuses to imitate you',echo?'Look for the mask without a red reflection.':'Use Echo Vision at the three masks.',[-5,0,5].map((x,i)=>at(i,x,7,'Touch the mask'))]
 case 4:
  return ['Separate the five pulses','Attune to the solitary pulse. The paired signals belong to the Curator.',[at(0,-5,6,'Attune to the left pulse','F'),at(1,5,6,'Attune to the right pulse','F')]]
 }
}
export function playIdea(s,n){
 const finish=text=>{s.passed=true;return text}
 switch(s.c){
 case 0:
  if(!s.trial){s.trial=1;return 'Your echo holds the pedal.'}
  return finish('Nell and Elias play together.')
 case 1:
  s.trial=(s.trial||0)+1
  if(s.trial===(s.seed%3)+1)return finish('The light reaches the courtyard.')
  return 'The courtyard is still in shadow. Turn it again.'
 case 2:return finish('“All twelve aboard. We have them.”')
 case 3:return n===mirrorIndex(s)?finish('The mask falls. A name remains.'):'Your reflection moves first. Try another face.'
 case 4:return n===(left(s)>0?1:0)?finish('Iona’s voice breaks free.'):'Two voices answered. Try the other signal.'
 }
}
export const reward=['Nell’s duet','The courtyard','A live frequency','An unmasked face','The fifth pulse']
export function ideaModels(scene,s){
 const c=s.c,items=[],marks=[],pulses=[],blue=mat(0x9feaff,false),lit=mat(amber,false)
 const random=rng(s.seed)
 const g=group(scene)
 let dial,needle,crane
 for(let [i,m] of challenge({...s,trial:0},true)[2].concat(c===0?[at(1,5,6,'')]:[]).entries()){
  const q=group(g,m.x,.031,m.z);items.push(q)
  cyl(q,ink,0,.026,0,1.05,.05)
  ring(q,lit,0,.059,0,1.06,.025).rotation.x=PI/2
  ring(q,gold,0,.058,0,.85,.042).rotation.x=PI/2
  if(c===0){
   for(let j=0;j<5;j++)box(q,j===i+1?gold:0xeee7d9,(j-2)*.21,.094,0,.191,.072,1)
   if(!i)crane=paper(q,0,1,0,1.77)
  }
  if(c===1){
   cyl(q,ink,0,.34,0,.69,.66)
   box(q,0xacc7db,0,1.14,0,.36,1.08,.38)
   for(let j=0;j<6;j++)box(q,lit,0,.82+j*.13,0,.4,.03,.43)
   dial=group(q);box(dial,blue,0,.093,-1.13,.14,.08,2.24)
   for(let side of [-1,1])box(dial,blue,.19*side,.1,-2,.077,.07,.63,side*.73)
  }
  if(c===2){
   needle=group(q,0,1,0)
   for(let j=-5;j<=5;j++)box(needle,blue,j*.1,0,0,.04,.22+random()*.83,.04)
  }
  if(c===3){
   ring(q,gold,0,1.37,0,.88,.032)
   oval(q,0xeccdb2,0,1.34,0,.51,.73,.312)
   for(let side of [-1,1])oval(q,ink,.2*side,1.44,.285,.123,.062,.043)
   const z=group(q);marks.push(z)
   ring(z,mat(0xff3f46,false),0,1.36,0,1.02,.079);ring(z,mat(0xff7559,false),0,1.36,0,1.13,.023)
  }
  if(c===4){
   let single=i===(left(s)>0?1:0)
   for(let j of single?[0]:[-.43,.43]){
    let z=group(q,j,1.41,0);oval(z,lit,0,0,0,.23,.23,.23);ring(z,blue,0,0,0,.382,.018)
    pulses.push(z)
   }
  }
 }
 return (t,s,echo)=>{
  g.visible=!s.woven
  if(crane){crane.visible=!!s.trial;crane.rotation.y=t*1.1}
  if(dial)dial.rotation.y=((s.trial||0)-1-s.seed%3)*PI/2
  if(needle){items[0].visible=echo||s.passed;needle.rotation.y=t}
  marks.forEach((v,i)=>v.visible=echo&&i!==mirrorIndex(s))
  pulses.forEach(v=>v.scale.setScalar(1+.22*Math.sin(5*t)))
  for(let o of items)o.position.y=s.passed?-.022:.031
 }
}
