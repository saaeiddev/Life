import {playIdea,reward} from './ideas.js'
import * as T from './vendor.js'
import {cases,endings,layers,imagine} from './archive.js'
import {build,waterHeight} from './world.js'
import {fresh,reset,log,plan,near,solid,consent,restored,deviceAction,discover} from './journey.js'
import {unlock,volume,score,cue} from './sound.js'

const $=id=>document.getElementById(id),menu=$('home'),panel=$('overlay'),hud=$('hud'),world=$('world'),veil=$('veil')
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),pi=Math.PI,dist=Math.hypot
const coarse=matchMedia('(pointer:coarse)').matches
const saved=key=>{try{return JSON.parse(localStorage.getItem('life.v1.'+key))}catch{return null}}
const store=(key,data)=>{try{localStorage.setItem('life.v1.'+key,JSON.stringify(data));return true}catch{notice('Storage unavailable. Keep this tab open.');return false}}
let settings={sound:true,music:61,fx:80,subs:true,high:!coarse,sensitivity:50,motion:!matchMedia('(prefers-reduced-motion:reduce)').matches,...saved('settings')}
let renderScale=1,slowFrames=0,lastMotion=0
let state,level,renderer,cam,mode='menu',page='',buttons=[],selection=0,handlers=[],escapeTo,focusOn='',echo=false,captionEnd=0,clock=0,toastTimer,entered=0,foot=0,reach=0,flash=0,move=0,gamepad=null
let pitch=.235,position=new T.Vector3(),aim=new T.Vector3(),keys={},walkX=0,walkY=0,lastSave=0,enemy={x:-3,z:2,r:0},journalFrom,extension,thread=[],camInit=false
const rand=(a,b)=>a+Math.random()*(b-a)
const cursor={x:0,y:0,id:null}
function notice(msg){$('toast').innerText=msg;$('toast').className='show';clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').className='',2800)}
function caption(msg,time=5){$('caption').textContent=settings.subs?msg:'';captionEnd=clock+time}
function configuration(){
 volume(settings,mode==='panel');$('audio').classList.toggle('off',!settings.sound);store('settings',settings)
}
function save(slot='auto'){if(!state)return;lastSave=clock;return store(slot,{...state,time:Date.now()})}
function read(slot){const data=saved(slot);return data?.version===1&&cases[data.c]?data:null}
function fit(){
 let w=innerWidth,h=innerHeight
 if(renderer){renderer.setPixelRatio(Math.min(settings.high?1.55:1,devicePixelRatio)*renderScale*Math.min(1,(settings.high?1900:1100)/w));renderer.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?68:54;cam.updateProjectionMatrix()}
 for(let el of [$('dust'),$('tunnel')]){el.width=w;el.height=h}
}
function select(i,noise=false){
 if(!buttons.length)return
 selection=(i+buttons.length)%buttons.length
 for(let b of buttons)b.classList.toggle('active',b===buttons[selection])
 if(noise&&mode!=='menu')buttons[selection]?.scrollIntoView({block:'nearest'})
 if(noise)cue('hover')
}
function bindButtons(place,idx=0){
 buttons=Array.from(place.querySelectorAll('button:not(:disabled)'))
 for(let b of buttons)b.onpointerenter=e=>{if(e.pointerType==='mouse'&&buttons[selection]!==b)select(buttons.indexOf(b),true)}
 select(idx)
}
function resetInput(){lastMotion=performance.now();keys={};walkX=walkY=0;cursor.id=null;$('stick').firstChild.style.transform=''}
function title(){
 resetInput();mode='menu';page='';panel.hidden=true;menu.hidden=false;hud.hidden=true;$('echo').hidden=$('vignette').hidden=true
 if(level){level.dispose();level=null;renderer.renderLists.dispose()}
 state=null;echo=false;score(null);volume(settings)
 $('continue').disabled=!read('auto');bindButtons($('play'),read('auto')?1:0)
}
function resume(){
 mode='world';panel.hidden=true;page='';focusOn='';hud.hidden=false;resetInput();volume(settings);updateHUD()
}
const para=t=>'<p>'+t+'</p>'
const escText=t=>t.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function modal(kind,label,title,html,options,back,theme='',idx=0){
 mode='panel';page=kind;resetInput();hud.hidden=true;panel.hidden=false;panel.className=theme;escapeTo=back;volume(settings,true)
 handlers=options.map(o=>o[1])
 panel.innerHTML='<section class="panel"><div class="kicker">'+label+'</div>'+(title?'<h2>'+title+'</h2>':'')+html+'<div class="buttons">'+options.map(([txt,f,typ],i)=>'<button data-op="'+i+'" class="'+(typ||'pill')+'" '+(!f?'disabled':'')+'>'+txt+'</button>').join('')+'</div></section>'
 bindButtons(panel,idx)
}
function say(lines,next=resume,focus=''){
 focusOn=focus
 const advance=()=>{if(lines.length>1)say(lines.slice(1),next,focus);else{focusOn='';next()}}
 let [name,msg]=lines[0]
 modal('dialog',name,'',para('“'+msg+'”'),[[lines.length>1?'Next   ›':'Continue   ›',advance]],advance,'dialog')
}
function init(){
 if(renderer)return true
 try{
  renderer=new T.WebGLRenderer({canvas:world,antialias:true,powerPreference:'high-performance'})
  cam=new T.PerspectiveCamera(54,innerWidth/innerHeight,.055,180);fit();return true
 }catch{
  modal('error','Graphics','WebGL 2 unavailable',para('Enable hardware acceleration and reopen Life in a browser with WebGL 2.'),[['Return to title',title]],title)
  return false
 }
}
function begin(){
 if(!init())return
 state=fresh();menu.hidden=true;$('vignette').hidden=false
 loadScene()
 modal('opening','Prologue   /   02:17 AM','The sixth signal',para('Six months ago, five people fell into comas during a LUCIDA trial. My sister Mira disappeared from the laboratory. The Institute declared her dead.')+para('Tonight her voice came through a patient’s monitor.'),[['Enter the ward',()=>{save();resume();caption('Aren Vale   /   Former researcher, LUCIDA Institute',4.5)}]],title,'story')
}
function loadScene(){
 level?.dispose();level=build(state,settings.high&&renderScale>=.6);camInit=false;pitch=.235;move=0;enemy={x:-4,z:3,r:0};echo=false;entered=clock
 $('echo').hidden=true;$('caption').textContent='';score(state);resetInput()
 extension=null
 const key=state.seed+':'+state.c+':'+state.layer
 if(state.layer>=0)imagine(cases[state.c],state.layer,state.choices.at(-1)).then(line=>{if(state&&key===state.seed+':'+state.c+':'+state.layer)extension=line}).catch(()=>{})
 if(state.replay)caption(cases[state.c].first)
 updateHUD();draw(0)
}
function loadSave(slot='auto'){
 const data=read(slot)
 if(!data||!init())return
 state=data;menu.hidden=true;$('vignette').hidden=false;panel.hidden=true;loadScene();resume();save();notice('Checkpoint restored')
}
function pause(){
 save()
 modal('pause',chapterName(),'Paused','',[
 ['Resume',resume],['Memory journal',()=>journal(pause)],['Save game',()=>{if(save('manual'))notice('Saved to manual slot')}],['Load game',loadMenu],['Settings',()=>options(pause)],['Return to title',title]
 ],resume)
}
function loadMenu(){
 const slot=(k,n)=>{let d=read(k);return [n+'   /   '+(d?'Chapter '+(d.c+1)+' · '+(layers[d.layer]||'Ward')+' · '+new Date(d.time).toLocaleTimeString():'Empty'),d?()=>loadSave(k):null]}
 modal('load','Local checkpoints','Load game','',[slot('auto','Autosave'),slot('manual','Manual'),['Back',pause]],pause)
}
function credits(){
 modal('credits','Life   /   Echoes of the Unseen','Credits',para('Concept, creative direction &amp; reference art<br><strong>Amir Saeid Dehghan</strong>')+para('Game design, programming &amp; procedural art<br>Developed with OpenAI Codex')+para('Original instrumental score · OpenAI Sound<br>3D engine · Three.js<br>Typography · Cormorant Garamond &amp; Manrope'),[['Back',title]],title,'portrait')
}
function options(back){
 const range=(id,label)=>'<label class="row">'+label+'<input type="range" min="0" max="100" data-range="'+id+'" value="'+settings[id]+'"></label>'
 const toggle=(label,k,a='On',b='Off',n)=>[label+'  ·  '+(settings[k]?a:b),()=>{
   settings[k]=!settings[k];configuration()
   if(k==='high'){renderScale=1;slowFrames=0;fit();if(state)loadScene()}
   options(back);select(n)
 }]
 modal('settings','Preferences','Settings',range('music','Music')+range('fx','Sound effects')+range('sensitivity','Camera sensitivity'),[
 toggle('Audio','sound','On','Off',0),toggle('Ambient subtitles','subs','On','Off',1),toggle('Graphics','high','High · Reflections','Performance',2),toggle('Cinematic motion','motion','Full','Reduced',3),['Controls',()=>controls(()=>options(back))],['Back',back]],back)
}
function controls(back){
 modal('controls','Field guide','Controls',[
 ['Move / run','W A S D  /  Shift'],['Camera','Drag mouse · ← → ↑ ↓'],['Interact','E'],['Echo Vision / Resonance','Q  /  F'],['Lucid Shift / Sneak','R  /  C'],['Memory journal / Pause','Tab  /  Esc'],['Advance dialogue','Enter · E · Space'],['Gamepad','Sticks · A · X · Y · RB · LB'],['Touch','Drag left stick · swipe to look']
 ].map(([a,b])=>'<div class="row">'+a+'<span>'+b+'</span></div>').join(''),[['Back',back]],back)
}
function chapterName(){return state.layer<0?(state.c?'LUCIDA   /   Recovery ward':'Prologue   /   LUCIDA'):'0'+(state.c+1)+'   /   '+layers[state.layer]+'   ·   '+cases[state.c].name}
function journal(back=resume,idx=state.c){
 journalFrom=back
 const d=cases[idx],notes=state.notes.filter(n=>n.c===idx)
 const entry=(h,t)=>'<div class="entry"><small>'+h+'</small>'+para(escText(t))+'</div>'
 const curr=idx===state.c
 modal('journal','Memory journal   /   '+(idx+1)+' of 5',d.chapter,para(d.name+'   ·   '+d.role)+
 (curr?entry('Current objective',plan(state,echo).goal):'')+
 ((curr&&state.met)||idx<state.c?entry('Dream clue',d.clue):'')+
 '<div class="row">Discovered fragments<span>'+notes.length+' entries · '+state.opt.filter(n=>Math.floor(n/3)===idx).length+' / 3 hidden</span></div>'+
 notes.map(n=>entry(n.name,n.body)).reverse().join(''),
 [['Close journal',back],['Earlier chapter',idx>0?()=>journal(back,idx-1):null],['Next chapter',idx<state.c?()=>journal(back,idx+1):null],['Controls',()=>controls(()=>journal(back,idx))]],back)
}
function act(name){
 unlock()
 if(name==='new'){
  if(read('auto'))modal('confirm','New game','Begin again?',para('Entering the ward replaces the autosave. Your manual save will be kept.'),[['Begin a new story',begin],['Back',title]],title)
  else begin()
 }else if(name==='continue')loadSave()
 else if(name==='credits')credits()
 else if(name==='settings')options(title)
 else if(name==='sound'){settings.sound=!settings.sound;configuration();cue('echo')}
 else if(name==='full'){try{let p=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();p?.catch(()=>notice('Fullscreen unavailable'))}catch{notice('Fullscreen unavailable')}}
 else if(mode==='world'){if(name==='pause')pause();else if(name==='journal')journal();else command(name)}
}
document.addEventListener('click',e=>{
 let b=e.target.closest('button');if(!b||b.disabled)return
 unlock();if(b.dataset.op!=null)handlers[Number(b.dataset.op)]?.();else if(b.dataset.act)act(b.dataset.act)
})
document.addEventListener('input',e=>{let k=e.target.dataset.range;if(k){settings[k]=Number(e.target.value);configuration();unlock()}})
document.addEventListener('pointerdown',unlock,{once:true})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='world')pause()})
window.addEventListener('pagehide',()=>{if(state&&mode==='world')save()})
window.addEventListener('resize',fit)
function enterLayer(layer,returning=false){
 const s=state,d=cases[s.c]
 if(layer===2)s.crossed=true
 let title=layer<0?'Recovery ward':returning?d.areas[layer]:layer===0?d.chapter:d.areas[layer]
 let label=layer<0?'LUCIDA   /   Disconnecting':'0'+(s.c+1)+'   /   '+layers[layer]+'   ·   '+d.name
 travel(label,title,()=>{
  s.layer=layer;s.x=0;s.z=12.45;s.yaw=0
  loadScene();save()
 },()=>{
  resume()
  if(layer===-1){
   const prev=cases[s.c-1],choice=s.choices.at(-1)
   say([['Recovery ward   /   '+prev.name,prev.after[choice?0:1]],['LUCIDA','Next patient. '+d.name+'. '+d.role+'. '+(choice?'A second pulse has joined Mira’s signal.':'The Curator has sealed another channel.')]])
  }else if(!returning){
   caption(layer===0?d.role+'   /   '+d.areas[0]:layer===1?d.clue:'An idea was left unfinished. Bring it to life.',8)
  }
 })
}
function lucid(){
 let s=state;if(!s.met)return notice('Speak to the patient to unlock Lucid Shift.')
 const opts=layers.map((l,i)=>[l+'   ·   '+cases[s.c].areas[i]+(i===s.layer?'   /   Here':''),i!==s.layer&&(i!==2||s.crossed)?()=>enterLayer(i,true):null])
 if(!s.crossed&&s.layer===0)return enterLayer(1)
 modal('shift','Lucid Shift','Choose a layer',!s.crossed?para('Reach the far ring in the dream to open the Idea world.'):'',[...opts,['Stay here',resume]],resume)
}
function weave(seq=[]){
 let s=state,d=cases[s.c];thread=seq
 const order=[[2,0,1],[1,2,0],[2,1,0]][(s.seed+s.c)%3]
 let choices=order.map(i=>['<span>'+(seq.includes(i)?'◆':'◇')+'</span>'+d.threads[i],seq.includes(i)?null:()=>{
  if(i!==seq.length){cue('fail');notice('The thread broke. Start with the earliest event.');return weave()}
  cue('echo')
  if(i<2)weave([...seq,i])
  else{
   s.woven=true;log(s,'Thought Threads',d.truth);save()
   say([['Aren   /   Reconstructed memory',d.truth]],()=>{resume();caption('Emotional Attunement unlocked. The far side is open.')})
  }
 },'choice'])
 modal('thread','Thought Threads   /   '+seq.length+' of 3','What happened first?',para('Connect the fragments in chronological order.')+para(seq.map(i=>d.threads[i]).join('   →   ')),[...choices,['Step away',resume]],resume)
}
function attune(){
 const s=state,d=cases[s.c]
 if(s.c===4)return say([['The Curator',d.fear],['Mira','I chose to stay. No one chose to be saved this way. You can still ask them, Aren.'],['Aren',restored(s)+' voices are still answering me. The rest are behind the partitions.']],finalChoice,'npc')
 const choose=value=>{
  s.choices.push(value);log(s,value?'Entrusted':'Sheltered',d.after[value?0:1])
  s.c++;Object.assign(s,reset());s.hub=2
  enterLayer(-1)
 }
 say([[d.name,d.fear],[d.name,s.c===0?'Can you sit here with me for a minute?':s.choices.at(-1)?'The person before me is still here. I think they trust you.':'I felt the last voice disappear. Will you do that to me?']],()=>{
  modal('attune','Emotional Attunement',d.name,para(d.fear),[[d.yes,()=>choose(true),'choice'],[d.no,()=>choose(false),'choice'],['Step away',resume]],resume)
 },'npc')
}
function finalChoice(){
 const s=state,open=consent(s)
 modal('decision','The Quiet   /   Five minds','What do we keep?',para('Mira is holding the boundaries open. '+restored(s)+' of four patients have entrusted you with their pain.')+(!open?para('A voluntary link needs three trusting voices or one hidden memory from every mind. You can reopen their channels before deciding.'):''),
 [['Restore the boundaries',()=>end(0),'choice'],['Preserve the eternal dream',()=>end(1),'choice'],['A new humanity'+(open?'':'  ·  Link incomplete'),open?()=>end(2):null,'choice'],['Revisit the four channels',revisit],['Step away',resume]],resume)
}
function revisit(){
 const s=state
 modal('revisit','Mira   /   The partitions','Reopen a channel',para('Let them hear what you set aside. Listen to the whole memory before you restore it.'),[...s.choices.map((yes,i)=>[cases[i].name+(yes?'   ·   Open':'   ·   Sealed'),yes?null:()=>say([[cases[i].name,cases[i].fear],['Aren',cases[i].truth]],()=>modal('consent','Restoring memory',cases[i].name,para(cases[i].yes+'?'),[['Open the channel',()=>{s.choices[i]=true;s.notes.push({c:i,name:'Reopened at the cathedral',body:cases[i].after[0]});save();revisit()}],['Keep the partition',revisit]],revisit))]),['Return to the choice',finalChoice]],finalChoice)
}
function end(i){
 const s=state,d=endings[i];save()
 const line=s.choices.map((yes,j)=>yes?cases[j].name.split(' ')[0]:null).filter(Boolean).join(', ')
 travel('Epilogue   /   '+String.fromCharCode(65+i),d[0],()=>{score({layer:2,c:i===0?0:4})},()=>{
  modal('ending','Life   /   Ending '+String.fromCharCode(65+i),d[0],para(d[1])+para(d[2])+para(line?'The last voices on the recording belong to '+line+'.':'Aren is the only voice on the final recording.')+'<small>'+s.opt.length+' hidden recollections   ·   '+s.notes.length+' journal entries</small>',[['Return to title',title],['Revisit the decision',finalChoice]],title,'story')
 })
}

function command(key){
 if(mode!=='world')return
 const s=state,d=cases[s.c],p=plan(s,echo),m=p.close
 if(key==='KeyQ'){
  if(s.layer<0)return notice('Echo Vision requires an active neural link.')
  echo=!echo;cue('scan');updateHUD();$('echo').hidden=!echo;return
 }
 if(key==='KeyC'){keys.toggle=!keys.toggle;notice(keys.toggle?'Sneaking':'Walking');return}
 if(key==='KeyR'&&m?.id!=='cross'){if(s.layer>=0)lucid();return}
 if(!m){
  if(p.free&&key==='KeyE')lucid()
  else if(key==='KeyF'||key==='KeyE')notice(s.layer===0&&!echo&&!s.replay&&!s.found?'Use Q to reveal emotional traces.':'Move closer to a marked object.')
  return
 }
 if(key!=='Key'+m.key&&!(key==='KeyE'&&m.key==='R')){notice('Press '+m.key+'   ·   '+m.name);return}
 reach=1;flash=1;cue('echo')
 if(m.id.startsWith('idea')){
  const result=playIdea(s,Number(m.id.slice(4)))
  if(s.c===0)cue('key',s.passed?2:0)
  if(s.passed){log(s,reward[s.c],result);caption(result);cue('scan')}
  else notice(result)
  updateHUD();save();return
 }
 if(m.id.startsWith('bed')){
  let i=Number(m.id.slice(3)),person=cases[i]
  return say([[person.name+'   /   '+person.role,i<s.c?person.after[s.choices[i]?0:1]:i===s.c?'Deep coma. Neural activity detected. A second signal is buried in the waveform.':'Stable. The signal is locked to the previous patient.']])
 }
 switch(m.id){
 case 'file':
  s.hub=1;log(s,'Incident 06','Five comas. Mira is missing. My authorisation is still active.');save()
  say([['LUCIDA   /   Incident 06','Five volunteers unresponsive. Lead scientist Mira Vale presumed dead. Emergency relief authorised by Aren Vale.'],['Aren','My name is on the form. I don’t remember signing it. Why is her station still broadcasting?']]);break
 case 'signal':
  s.hub=2;log(s,'Sixth signal','Mira is alive in the network. Find her through the five minds.');save()
  say([['Mira   /   Recovered transmission','Aren. I’m still here. The five are slipping into each other. Start with Elias. Follow the crane.'],['Aren','LUCIDA lets me walk through another person’s memories. Until tonight I thought it only worked one way.']]);break
 case 'dive':enterLayer(0);break
 case 'resonate':
  s.replay=1;echo=false;$('echo').hidden=true;save()
  say([[d.voice+'   /   Memory resonance',d.first]],()=>{resume();caption('Follow the crane. The memory is playing back.')});break
 case 'echoOne':s.replay=2;save();caption(d.first);break
 case 'echoTwo':
  s.replay=0;s.found=true;log(s,d.relic,d.replay);save()
  if(!s.c)loadScene()
  say([['Fragment recovered   /   '+d.relic,d.replay]]);break
 case 'meet':
  s.met=true;log(s,d.name,d.meet);save()
  say([[d.name,d.meet],[s.c===4?'Mira':d.name,d.clue]],()=>{resume();notice('Lucid Shift unlocked   /   R')},'npc');break
 case 'extra':{
  const result=discover(s,extension);save()
  say([['Aren   /   Hidden recollection',result]]);break}
 case 'cross':enterLayer(2);break
 case 'threads':weave();break
 case 'resolve':attune();break
 default:{
   let n=Number(m.id.slice(3)),result=deviceAction(s,n)
   cue(s.c===0?'key':s.c===2?'water':'scan',n);save()
   if(result==='complete')say([['Dream resolved',d.victory]])
   else if(result==='reset'){cue('fail');notice('Sequence reset   /   Press Tab to review the clue');caption(d.clue)}
   else notice(d.devices[n]+'   ·   '+s.seq.length+' / 3')
  }
 }
 if(mode==='world')updateHUD()
}
function uiKey(k){
 unlock()
 if(mode==='travel')return
 if(mode==='world'){
  if(k==='Escape'||k==='KeyP')return pause()
  if(k==='Tab')return journal()
  if(['KeyQ','KeyR','KeyE','KeyF'].includes(k))command(k)
  return
 }
 if(mode==='panel'&&(k==='Escape'||(k==='Tab'&&page==='journal'))){escapeTo?.();return}
 if(['ArrowUp','KeyW','ArrowLeft'].includes(k))select(selection-1,true)
 if(['ArrowDown','KeyS','ArrowRight','Tab'].includes(k))select(selection+1,true)
 if(['Enter','Space','KeyE'].includes(k))buttons[selection]?.click()
}
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return
 if(!e.repeat&&mode==='world'&&performance.now()-lastMotion>90)advanceMotion(performance.now())
 if(e.target.type==='range'&&e.code.startsWith('Arrow'))return
 if(['Tab','Space','Enter','ArrowLeft','ArrowUp','ArrowDown','ArrowRight'].includes(e.code))e.preventDefault()
 keys[e.code]=true
 if(!e.repeat)uiKey(e.code)
})
document.addEventListener('keyup',e=>{if(mode==='world'&&performance.now()-lastMotion>35)advanceMotion(performance.now());keys[e.code]=false})
window.addEventListener('blur',resetInput)
world.addEventListener('pointerdown',e=>{if(mode==='world'){world.setPointerCapture(e.pointerId);cursor.id=e.pointerId;cursor.x=e.clientX;cursor.y=e.clientY}})
world.addEventListener('pointermove',e=>{
 if(mode!=='world'||cursor.id!==e.pointerId)return
 const speed=.00165+settings.sensitivity*.000071
 state.yaw-=(e.clientX-cursor.x)*speed;pitch=clamp(pitch+(e.clientY-cursor.y)*speed,-.06,.87)
 cursor.x=e.clientX;cursor.y=e.clientY
})
world.onlostpointercapture=()=>cursor.id=null
const stick=$('stick')
function stickTo(e){
 let r=stick.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*2-1,y=(e.clientY-r.top)/r.height*2-1,n=Math.max(1,dist(x,y))
 walkX=x/n;walkY=y/n;keys.touchRun=dist(x,y)>.82;stick.firstChild.style.transform='translate('+walkX*88+'%,'+walkY*88+'%)'
}
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);stickTo(e)}
stick.onpointermove=e=>{if(stick.hasPointerCapture(e.pointerId))stickTo(e)}
stick.onlostpointercapture=()=>{walkX=walkY=0;keys.touchRun=false;stick.firstChild.style.transform=''}
let lastPad=[]
function poll(dt){
 const g=navigator.getGamepads?.()[0]
 if(!g){gamepad=null;lastPad=[];return}
 const a=g.axes.map(v=>Math.abs(v)>.16?v:0)
 gamepad={x:a[0]||0,y:a[1]||0,run:g.buttons[4]?.pressed,sneak:g.buttons[10]?.pressed}
 if(mode==='world'){state.yaw-=(a[2]||0)*dt*2.7;pitch=clamp(pitch+(a[3]||0)*dt*1.65,-.06,.87)}
 let m=['KeyE','Escape','KeyF','KeyQ',null,'KeyR',null,null,'Tab','Escape',null,null,'ArrowUp','ArrowDown','ArrowLeft','ArrowRight']
 g.buttons.forEach((v,i)=>{if(v.pressed&&!lastPad[i]&&m[i])uiKey(m[i]);lastPad[i]=v.pressed})
}
function moveHero(dt){
 const s=state,val=k=>Number(!!keys[k])
 s.yaw+=dt*2.11*(val('ArrowLeft')-val('ArrowRight'));pitch=clamp(pitch+dt*(val('ArrowDown')-val('ArrowUp')),-.06,.87)
 let x=val('KeyD')-val('KeyA')+walkX+(gamepad?.x||0),z=val('KeyS')-val('KeyW')+walkY+(gamepad?.y||0)
 const n=Math.max(1,dist(x,z)),cs=Math.cos(s.yaw),sn=Math.sin(s.yaw),run=keys.ShiftLeft||keys.ShiftRight||keys.touchRun||gamepad?.run
 const sneaking=!!(keys.KeyC||keys.toggle||gamepad?.sneak)
 let speed=sneaking?1.83:run?6.54:3.71
 if(s.layer===1&&s.c===2&&!s.solved)speed*=1-waterHeight(s,clock)*.65
 let vx=(x*cs+z*sn)*speed/n,vz=(z*cs-x*sn)*speed/n
 const prevX=s.x,prevZ=s.z
 if(!solid(s,s.x+vx*dt,s.z))s.x+=vx*dt
 if(!solid(s,s.x,s.z+vz*dt))s.z+=vz*dt
 move=dist(s.x-prevX,s.z-prevZ)/Math.max(.001,dt)
 if(move>.1){
  const diff=Math.atan2(vx,vz)-level.hero.rotation.y
  level.hero.rotation.y+=Math.atan2(Math.sin(diff),Math.cos(diff))*Math.min(1,dt*17)
  foot+=move*dt;if(foot>1.26){foot=0;cue(s.layer===1&&s.c===2?'water':'step')}
  if(clock-lastSave>9)save()
 }
 if(s.layer===1&&s.c===3&&!s.solved){
  const dx=s.x-enemy.x,dz=s.z-enemy.z,D=dist(dx,dz),chase=!sneaking&&D<6.2&&s.z<8
  const X=chase?dx:Math.sin(clock*.61)*6.5-enemy.x,Z=chase?dz:Math.cos(clock*.82)*3+2-enemy.z
  const f=Math.min(1,(chase?3.13:2.33)*dt/Math.max(.001,dist(X,Z)))
  enemy.x+=X*f;enemy.z+=Z*f;enemy.r=Math.atan2(X,Z)
  if(chase&&D<1.24){s.x=0;s.z=11.6;enemy.z=-2;enemy.x=2;s.yaw=0;camInit=false;cue('fail');notice('Your double heard you. Hold C or use Sneak.');save()}
 }
 return sneaking?1:0
}
const v=new T.Vector3(),look=new T.Vector3(),cameraPoint=new T.Vector3()
function draw(dt,sneak=0){
 const s=state,hero=level.hero
 hero.position.set(s.x,0,s.z)
 if(!camInit)hero.rotation.y=pi+s.yaw
 const talk=focusOn==='npc'&&level.companion
 const cs=Math.cos(s.yaw),sn=Math.sin(s.yaw)
 let rad=innerWidth<innerHeight?4.7:4.08,side=.5
 if(talk){
  cameraPoint.set(1.37,1.52,-8.7);look.set(0,1.17,-11.65)
  if(dist(s.x-1.37,s.z+8.7)<1.17)cameraPoint.x=-1.42
 }else{
  let dx=sn*Math.cos(pitch)*rad+cs*side,dz=cs*Math.cos(pitch)*rad-sn*side
  const wall=(pos,delta,bound)=>delta===0?1:((delta>0?bound:-bound)-pos)/delta
  let k=Math.min(1,wall(s.x,dx,11.02),wall(s.z,dz,16.75))
  let pull=settings.motion&&mode==='world'?Math.max(0,1-(clock-entered)/1.9):0
  cameraPoint.set(s.x+dx*k,1.52+rad*Math.sin(pitch)+(1-k)*1.44+pull*1.52,s.z+dz*k)
  look.set(s.x+.17*cs-sn*.56,1.19-.14*sneak+pull*.25,s.z-.17*sn-cs*.56)
 }
 const smooth=camInit?1-Math.exp(-dt*(talk?5.8:15)):1
 position.lerp(cameraPoint,smooth);aim.lerp(look,smooth);camInit=true
 cam.position.copy(position);cam.lookAt(aim);cam.updateMatrixWorld()
 const p=plan(s,echo)
 level.update(clock,dt,s,move,reach,sneak,!!talk,echo,p.items.find(m=>m.lead),enemy,flash)
 renderer.render(level.scene,cam)
 if(mode==='world')markers(p)
}
let lastHUD=''
function updateHUD(){
 if(!state)return
 const p=plan(state,echo),s=state,hub=s.layer<0
 $('objective').textContent=p.goal;$('task').textContent=coarse?p.hint.replace('Press Q','Tap Echo').replace('press F','tap Recall').replace('Press R','Tap Shift').replace('Hold C','Tap Sneak').replace('Tab','the journal'):p.hint
 $('where').textContent=chapterName()+(echo?'   ·   Echo Vision':'')
 let hint=[['WASD','Move'],['Drag','Look'],['Shift','Run'],['E','Interact']]
 if(!hub){hint.push(['Q','Echo'],['F','Resonate']);if(s.met)hint.push(['R','Shift']);if(s.c===3)hint.push(['C','Sneak'])}
 $('guide').innerHTML=hint.map(([k,a])=>'<span><kbd>'+k+'</kbd>'+a+'</span>').join('')
 $('actions').innerHTML=[['KeyE','Use'],...(!hub?[['KeyQ','Echo'],['KeyF','Recall']]:[]),...(s.met?[['KeyR','Shift']]:[]),...(s.c===3?[['KeyC','Sneak']]:[])].map(([k,a])=>'<button data-act="'+k+'">'+a+'</button>').join('')
 lastHUD='';$('marks').replaceChildren();$('prompt').textContent=''
}
$('prompt').addEventListener('click',()=>{
 if(mode!=='world')return
 const close=plan(state,echo).close
 if(close)command('Key'+close.key)
})
function markers(p){
 let close=p.close,all=[...p.items,...p.extras.filter(m=>echo||near(state,m)<3.6)]
 let id=all.map(m=>m.id).join('-')+'/'+close?.id
 if(id!==lastHUD){
  lastHUD=id
  $('marks').innerHTML=all.map((m,i)=>'<div class="mark '+(i>=p.items.length?'dim':'')+'"><i></i><span></span></div>').join('')
  $('prompt').innerHTML=close?'<kbd>'+(coarse?'Tap':close.key)+'</kbd>'+close.name:''
 }
 if(state.layer===2&&state.c===2&&!state.passed&&!state.woven)$('task').textContent=p.hint
 if(clock>captionEnd&&$('caption').textContent)$('caption').textContent=''
 all.forEach((m,i)=>{
  let el=$('marks').children[i]
  el.hidden=m===close
  if(el.hidden)return
  v.set(m.x,m.height,m.z).project(cam)
  let x=v.x*.5+.5,y=-v.y*.5+.5
  if(v.z>1||v.z< -1){x=x>.5?.034:.966;y=.61}
  x=clamp(x,.043,.957);y=clamp(y,.21,.79)
  el.style.left=(x*100)+'%';el.style.top=(y*100)+'%'
  const label=(m.id.startsWith('pad')?m.name.toUpperCase()+' · ':'')+Math.ceil(near(state,m))+' m'
  if(el.lastChild.textContent!==label)el.lastChild.textContent=label
 })
}
const sparks=Array.from({length:138},()=>[Math.random(),Math.random(),rand(.45,1.9),rand(.21,.98)])
function dust(t){
 const g=$('dust').getContext('2d'),w=innerWidth,h=innerHeight;g.clearRect(0,0,w,h)
 if(menu.hidden||!settings.motion)return
 g.fillStyle='#ffda91'
 for(let [x,y,r,k] of sparks){
  g.globalAlpha=(.39+.32*Math.sin(k*7+t*.96))*k
  g.beginPath();g.arc(x*w+Math.sin(k*20+t*.37)*12,((1+y-t*k*.013)%1+1)%1*h,r,0,2*pi);g.fill()
 }
}
let transit
function travel(label,name,load,done){
 mode='travel';resetInput();cue('dive');hud.hidden=panel.hidden=true;veil.hidden=false;focusOn=''
 $('arrival').innerHTML='<small>'+label+'</small><h2>'+name+'</h2>'
 transit={start:performance.now(),len:settings.motion?2790:490,load,done,loaded:false}
}
function dive(now){
 let tr=transit,u=clamp((now-tr.start)/tr.len,0,1),g=$('tunnel').getContext('2d'),w=innerWidth,h=innerHeight
 if(!tr.loaded&&u>.31){
  let before=performance.now();tr.loaded=true;tr.load();tr.start+=performance.now()-before
 }
 veil.style.opacity=String(Math.min(1,u*7,(1-u)*7))
 $('arrival').style.opacity=String(Math.min(1,(u-.32)*8,(1-u)*6))
 g.clearRect(0,0,w,h)
 if(settings.motion){
  g.save();g.translate(w/2,h/2);g.rotate(u*1.41)
  const f=1-Math.min(1,Math.abs(u-.27)*4)
  g.fillStyle='rgba(62,115,171,'+f*.42+')';g.fillRect(-w,-h,w*2,h*2)
  for(let j=0;j<175;j++){
   let t=(j*.0618+u*1.75)%1,r=(.016+t**3)*Math.max(w,h),a=j*2.399+u*.88
   g.beginPath();g.moveTo(r*Math.cos(a),r*Math.sin(a))
   g.quadraticCurveTo(r*.68*Math.cos(a-.14),r*.68*Math.sin(a-.14),r*.23*Math.cos(a-.43),r*.23*Math.sin(a-.43))
   g.lineWidth=j%5?.72:2.8;g.globalAlpha=(.14+f*.8)*t*.92;g.strokeStyle=j%3?'#7fc5fa':'#ffce82';g.stroke()
  }
  g.globalAlpha=.12+.83*f
  for(let i=0;i<9;i++){g.rotate(.15);g.strokeStyle=i%2?'#ffe4a0':'#75dbff';g.beginPath();g.ellipse(0,0,w*(.16+.027*i+u*.24),h*(.15+.03*i+u*.19),0,0,pi*2);g.stroke()}
  g.restore()
 }
 if(u>=1){veil.hidden=true;transit=null;tr.done()}
}
// Physics uses bounded substeps so that keyboard taps survive a late frame.
function advanceMotion(now){
 let remaining=clamp((now-lastMotion)/1000,0,1.8),sneak=0
 lastMotion=now
 while(remaining>.0001){
  const step=Math.min(remaining,.06)
  sneak=moveHero(step)
  remaining-=step
 }
 return sneak
}
let last=0
function frame(now){
 const elapsed=(now-last)/1000,dt=clamp(elapsed,.001,.12);last=now;poll(dt)
 if(mode==='world'&&elapsed>.068&&clock>entered+.19){
  slowFrames+=elapsed>.23?3:1
  if(slowFrames>=9&&renderScale>.47){
   renderScale=Math.max(.46,renderScale*.74);slowFrames=0;fit()
   if(renderScale<.6)level.lite()
  }
 }else slowFrames=Math.max(0,slowFrames-1)
 if(mode==='travel')dive(now)
 else if(mode==='world'||(mode==='panel'&&page==='dialog')){
  clock+=Math.min(.36,elapsed>0?elapsed:dt);flash=Math.max(0,flash-dt*1.43);reach=Math.max(0,reach-dt*1.63)
  let sneak=0
  if(mode==='world')sneak=advanceMotion(Math.max(now,lastMotion));else move=0
  draw(dt,sneak)
 }else if(!menu.hidden)dust(now/1000)
 requestAnimationFrame(frame)
}
configuration();fit();title();requestAnimationFrame(frame)

