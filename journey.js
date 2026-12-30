import {challenge} from './ideas.js'
import {cases,layers,aside} from './archive.js'
import {pads,optional} from './world.js'
export function fresh(seed=Math.floor(9e6*Math.random())){
 return {version:1,seed,c:0,hub:0,choices:[],notes:[],opt:[],...reset()}
}
export function reset(){
 return {layer:-1,x:0,z:12.45,yaw:0,replay:0,found:false,met:false,seq:[],solved:false,crossed:false,woven:false,passed:false,trial:0}
}
export const restored=s=>s.choices.filter(Boolean).length
export const consent=s=>restored(s)>=3||new Set(s.opt.map(k=>Math.floor(k/3))).size===5
export const near=(s,m)=>Math.hypot(s.x-m.x,s.z-m.z)
export function log(s,name,body){if(!s.notes.some(n=>n.name===name&&n.c===s.c))s.notes.push({c:s.c,name,body})}
export function plan(s,echo){
 const d=cases[s.c],l=s.layer,pt=(id,x,z,name,key='E',height=2.52)=>({id,x,z,name,key,height})
 let goal='',hint='',items=[],extras=[],free=false
 if(l===-1){
  if(!s.hub){goal='Check the incident file';hint='Walk to the gold crane at the left console.';items=[pt('file',-3.3,4.1,'Read incident file')]}
  else if(s.hub===1){goal='Isolate the sixth signal';hint='Find the transmission at the right console.';items=[pt('signal',3.6,-2,'Decode signal')]}
  else{goal='Enter the mind of '+d.name;hint='Approach the LUCIDA ring.';items=[pt('dive',0,-11.2,'Begin subconscious dive')]}
  for(let i=0;i<5;i++)extras.push(pt('bed'+i,i<3?-6.82:6.82,9-(i%3)*9,cases[i].name+' · Vitals','E',2.18))
 }else{
  if(l===0){
   if(!s.found&&!s.replay){
    goal=echo?'Resonate with '+d.object:'Find an emotional trace'
    hint=echo?'Move close, then press F for Memory Resonance.':'Press Q for Echo Vision to reveal hidden objects.'
    if(echo)items=[pt('resonate',-4,4.7,d.relic,'F')]
   }else if(s.replay){
    goal='Follow the memory';hint='Follow the paper crane through the moment.'
    items=s.replay===1?[pt('echoOne',.32,1,'Hold the echo')]:[pt('echoTwo',4,-4,'Recover the fragment','F')]
   }else if(!s.met){
    goal='Speak with '+d.name;hint='Listen for a clue to the dream.';items=[pt('meet',0,-11.65,'Listen to '+d.name)]
   }else{goal='Shift into the dream';hint='Press R to use Lucid Shift.';free=true}
  }else if(l===1){
   if(!s.solved){
    goal=d.verb+'   ·   '+s.seq.length+' / 3'
    hint=s.c===3?'Hold C to sneak past the double. See Tab for the sequence.':s.c===2?'Deep water slows movement. Read the protocol in Tab.':'Use the clue in your journal. Press Tab to review.'
    pads(s.c).forEach(([x,z],i)=>{if(!s.seq.includes(i))items.push(pt('pad'+i,x,z,d.devices[i],'E',s.c===0?1.54:3.47))})
   }else if(!s.crossed){goal='Cross to the far ring';hint=s.c===1?'Stay on the bridge until you reach the far side.':'The path to the Idea world is open.';items=[pt('cross',0,-11.35,'Enter the Idea world','R')]}
   else {goal='Return to the Idea world';hint='Press R for Lucid Shift.';free=true}
  }else{
   if(!s.passed&&!s.woven){[goal,hint,items]=challenge(s,echo)}
   else if(!s.woven){goal='Reconstruct the hidden story';hint='At the ring, connect the three Thought Threads.';items=[pt('threads',0,1,'Connect Thought Threads')]}
   else{goal=s.c===4?'Confront the Curator':'Attune to '+d.name;hint=s.c===4?'Make a choice for the five minds.':'Your decision will follow them back to the ward.';items=[pt('resolve',0,-11.65,s.c===4?'Face the Curator':'Emotional Attunement')]}
  }
  if(echo&&!s.opt.includes(s.c*3+l)){
   const [x,,z]=optional(s);extras.push(pt('extra',x,z,'Hidden recollection','F'))
  }
 }
 if(items.length===1&&items[0].id!=='resonate'&&!(s.layer===2&&s.c===2&&!s.passed))items[0].lead=true
 let close=[...items,...extras].filter(m=>near(s,m)<(m.id.startsWith('pad')?2.54:2.48)).sort((a,b)=>near(s,a)-near(s,b))[0]
 return {goal,hint,items,extras,close,free}
}
export function solid(s,x,z){
 if(Math.abs(x)>10.55||Math.abs(z)>15.8)return true
 const rect=(u,v,w,h)=>Math.abs(x-u)<w&&Math.abs(z-v)<h
 const l=s.layer,c=s.c
 if(l===-1){
  if(rect(-3.3,4.1,1.53,.84)||rect(3.6,-2,1.53,.84))return true
  for(let i=0;i<5;i++)if(rect(i<3?-6.82:6.82,9-i%3*9,1.02,1.69))return true
 }
 if(l===0&&(rect(-4,4.7,1.33,c===0?1.49:.89)||rect(4,-4,1.46,.92)||rect(-6.37,10,1.5,.9)||rect(-6.37,-10,1.5,.9)||c===2&&rect(5.1,-10.65,1.4,2.4)))return true
 if((l===0||l===2)&&rect(0,-11.65,.53,.53))return true
 if(l===1){
  if(c===1&&z< -4.43&&z> -9.57&&(!s.solved||Math.abs(x)>2.38))return true
  if(!s.solved&&z< -6.42)return true
  if(pads(c).some(([a,b])=>rect(a,b,c===0?1.51:.72,c===0?1.68:.72)))return true
 }
 if(l===2&&z< -4.57&&!s.woven)return true
 if((l===-1||l===2||l===1)&&rect(0,l===2?1:-12.25,2.1,.37))return true
 if((l<=0||c>=3||c===2&&l===1)&&Math.abs(Math.abs(x)-8.46)<.53&&Math.abs(z+17.5-Math.round((z+17.5)/5)*5)<.51)return true
 return false
}
export function deviceAction(s,i){
 const d=cases[s.c]
 if(s.solved||s.seq.includes(i))return 'used'
 if(d.order[s.seq.length]!==i){s.seq=[];return 'reset'}
 s.seq.push(i)
 if(s.seq.length===3){s.solved=true;log(s,d.areas[1],d.victory);return 'complete'}
 return 'correct'
}
export function discover(s,extension){
 const j=s.c*3+s.layer
 if(!s.opt.includes(j)){s.opt.push(j);log(s,layers[s.layer]+' · Hidden recollection',aside(s)+(extension?' '+extension:''))}
 return s.notes.at(-1).body
}
