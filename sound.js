// Crossfaded sections of the original score, with realtime Foley and scanner cues.
let ctx,music,fx,buffer,source,active,wind,air,cfg,idx=0,layer=-1
const ranges=[[0,23.9],[24,47.9],[48,61.8],[61.8,72],[72,95.85]]
export function volume(settings,quiet=false){
 cfg=settings
 if(!ctx)return
 music.gain.setTargetAtTime(cfg.sound?cfg.music*.008*(quiet?.46:1):0,ctx.currentTime,.25)
 fx.gain.setTargetAtTime(cfg.sound?cfg.fx*.007:0,ctx.currentTime,.05)
}
export async function unlock(){
 if(ctx){if(ctx.state==='suspended')ctx.resume().catch(()=>{});return}
 try{
  ctx=new AudioContext()
  music=ctx.createGain();music.connect(ctx.destination)
  fx=ctx.createGain();fx.connect(ctx.destination);volume(cfg)
  air=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
  let a=air.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
  const breeze=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
  breeze.buffer=air;breeze.loop=true;wind=ctx.createGain()
  filter.type='lowpass';filter.frequency.value=370;wind.gain.value=.028
  breeze.connect(filter).connect(wind).connect(fx);breeze.start()
  buffer=await ctx.decodeAudioData(await (await fetch('./assets/life.mp3')).arrayBuffer())
  play(idx)
 }catch(e){console.warn('Audio unavailable',e.message)}
}
function play(i){
 if(!buffer)return
 const t=ctx.currentTime
 if(source){active.gain.cancelScheduledValues(t);active.gain.setTargetAtTime(0,t,.34);source.stop(t+1.6)}
 const [lo,hi]=ranges[i],len=hi-lo
 source=ctx.createBufferSource();source.buffer=buffer
 active=ctx.createGain();source.connect(active).connect(music)
 active.gain.setValueAtTime(0,t);active.gain.linearRampToValueAtTime(1,t+1.15)
 active.gain.setValueAtTime(1,t+len-1.6);active.gain.linearRampToValueAtTime(0,t+len)
 source.start(t,lo,len)
 let ref=source;source.onended=()=>{if(ref===source){source=null;play(i)}}
}
export function score(s){
 const i=s&&s.layer!==-1?s.c:0
 layer=s?.layer??-1
 if(wind)wind.gain.setTargetAtTime(s?.layer===1?[.08,.12,.19,.05,.09][i]:.024,ctx.currentTime,.6)
 if(i!==idx){idx=i;play(i)}
}
export function cue(event,n=0){
 if(!ctx||!cfg.sound)return
 const t=ctx.currentTime
 function sound(freq,end,len,gain,delay=0,noise=false){
  const at=t+delay,b=noise?ctx.createBufferSource():ctx.createOscillator(),g=ctx.createGain(),f=ctx.createBiquadFilter()
  if(noise){b.buffer=air;f.type='bandpass';f.Q.value=1.5;b.connect(f).connect(g)}
  else{b.type='sine';b.connect(g)}
  const hz=noise?f.frequency:b.frequency
  hz.setValueAtTime(freq,at);hz.exponentialRampToValueAtTime(end,at+len)
  g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(gain,at+Math.min(len/6,.066))
  g.gain.exponentialRampToValueAtTime(.0001,at+len);g.connect(fx);b.start(at);b.stop(at+len+.01)
 }
 if(event==='step'){sound(155,48,.129,.072);sound(1034+Math.random()*250,120,.15,.117,0,true)}
 if(event==='hover')sound(780,450,.057,.032)
 if(event==='scan'){sound(280,1240,.62,.086);sound(3600,270,.78,.087,0,true)}
 if(event==='dive'){sound(74,31,2.52,.38);sound(95,4600,2.22,.42,0,true);sound(900,94,1.97,.28,.84,true);sound(1280,227,1.77,.27,.68)}
 if(event==='echo'){
  const f=[586,741,392,493,659][idx]
  sound(f,f*.996,layer===2?2.45:1.35,.12);sound(2*f,f*1.995,2.07,.043,.045)
  if(layer===1)sound(2*f,f*.98,2.11,.037,.27)
 }
 if(event==='key'){let f=[196,293.66,392][n];sound(f,f,1.7,.21);sound(f*2,f*2,1.1,.07);sound(f*3,f*3,.9,.026)}
 if(event==='fail'){sound(190,54,.68,.18);sound(530,115,.56,.27,0,true)}
 if(event==='water')sound(360,900,.92,.35,0,true)
}
