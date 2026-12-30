import {ideaModels} from './ideas.js'
import * as T from './vendor.js'
import {PI,ink,gold,iron,ivory,amber,put,group,mesh,mat,box,oval,cyl,ring,path,fold,paper,person,bake} from './sculpt.js'
import {cases,rng} from './archive.js'
const sides=[-1,1],light=c=>mat(c,false),tau=PI*2
const canvas=(w,h,paint)=>{
 const el=document.createElement('canvas');el.width=w;el.height=h;paint(el.getContext('2d'),w,h)
 const tex=new T.CanvasTexture(el);tex.colorSpace=T.SRGBColorSpace;return tex
}
const bloom=canvas(128,128,g=>{let a=g.createRadialGradient(64,64,0,64,64,64);[1,.49,.18,.044,0].forEach((o,i)=>a.addColorStop([0,.09,.24,.62,1][i],'rgba(255,255,255,'+o+')'));g.fillStyle=a;g.fillRect(0,0,128,128)})
const shadow=canvas(128,128,g=>{let a=g.createRadialGradient(64,64,2,64,64,64);a.addColorStop(0,'#000c');a.addColorStop(1,'#0000');g.fillStyle=a;g.fillRect(0,0,128,128)})
const boards=new Map()
function lettering(p,text,x,y,z,width=.9,c='#ffe7bc'){
 if(!boards.has(text))boards.set(text,canvas(512,96,g=>{g.fillStyle=c;g.textAlign='center';g.font='500 53px Space,sans-serif';g.fillText(text,256,66,499)}))
 return mesh(p,new T.PlaneGeometry(width,width*96/512),new T.MeshBasicMaterial({map:boards.get(text),transparent:true,depthWrite:false,side:T.DoubleSide}),x,y,z)
}
function haze(p,c,x,y,z,s,h=s,alpha=.72){
 const o=put(p,new T.Sprite(new T.SpriteMaterial({map:bloom,color:c,depthWrite:false,transparent:true,opacity:alpha,blending:T.AdditiveBlending})),x,y,z)
 o.scale.set(s,h,1);return o
}
function shade(p,x,z,w=1.3,d=1){
 const o=mesh(p,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false}),x,.018,z)
 o.rotation.x=-PI/2;return o
}
function sky(scene,top,horizon,sun,stars,rand){
 const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{top:{value:new T.Color(top)},rim:{value:new T.Color(horizon)},lamp:{value:new T.Color(sun)}},
 vertexShader:'varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 v;uniform vec3 top,rim,lamp;
 float n(vec2 p){return fract(sin(dot(p,vec2(27.1,73.7)))*4375.5);}
 float f(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(n(i),n(i+vec2(1,0)),u.x),mix(n(i+vec2(0,1)),n(i+1.),u.x),u.y);}
 void main(){vec3 d=normalize(v);float h=abs(d.y);vec2 p=d.xz/(h+.09)*1.4;float cloud=.55*f(p)+.28*f(p*2.7)+.17*f(p*6.);float a=distance(d,normalize(vec3(.29,.215,-1.)));
 vec3 c=mix(rim,top,smoothstep(.01,.6,h+.2*(cloud-.5)));c+=lamp*(.4*pow(max(0.,1.-a),5.)+1.25*(1.-smoothstep(.067,.07,a)));
 c+=rim*.27*smoothstep(.43,.73,cloud)*(1.-smoothstep(.11,.64,h));gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`})
 mesh(scene,new T.SphereGeometry(135,36,26),m,0,0,0)
 if(stars){
  const v=[]
  for(let i=0;i<1300;i++){let t=rand()*tau,a=rand()*1.55;v.push(Math.sin(t)*Math.cos(a)*84,Math.sin(a)*84,Math.cos(t)*Math.cos(a)*84)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));put(scene,new T.Points(g,new T.PointsMaterial({color:0xffe6c1,size:.13,fog:false})))
 }
}
function mirror(p,w,d,y,z,water,opacity,hq){
 const opts={textureWidth:hq?720:320,textureHeight:hq?440:196,multisample:0,clipBias:.001,color:water?0x849ab2:0xb8a893}
 const m=new T.Reflector(new T.PlaneGeometry(w,d),opts)
 m.rotation.x=-PI/2;put(p,m,0,y,z)
 const a=m.material;a.transparent=true;a.depthWrite=false;a.uniforms.clock={value:0};a.uniforms.amount={value:opacity}
 a.fragmentShader='uniform float clock; uniform float amount;\n'+a.fragmentShader.replace('vec4 base = texture2DProj( tDiffuse, vUv );',`
 vec2 co=vUv.xy/vUv.w;
 float r=sin(co.y*660.+clock*2.+4.*sin(co.x*48.+clock))*sin(co.y*157.+clock*.34);
 co.y+=r*${water?'.007':'.00076'}; co.x+=sin(273.*co.y+clock)*${water?'.0014':'.00022'};
 vec4 base=texture2D(tDiffuse,co);`).replace('color ), 1.0','color ), amount')
 return m
}
function piano(p,x,z,size=1){
 const q=group(p,x,0,z);q.scale.setScalar(size)
 box(q,0x191120,0,.81,-.19,1.9,.29,1.07)
 oval(q,0x1d1521,.23,.8,-.81,.715,.15,.82)
 for(let i of [-.8,.8,0]){
  let t=i===0?-1.28:.11
  cyl(q,0x241527,i,.38,t,.062,.76);cyl(q,gold,i,.07,t,.08,.105)
 }
 for(let i=0;i<35;i++){
  const u=(i-17)*.049
  box(q,ivory,u,.932,.295,.046,.048,.29)
  if(i<34&&![2,6].includes(i%7))box(q,ink,u+.024,.968,.22,.025,.052,.164)
 }
 box(q,gold,0,.98,.12,1.88,.022,.035)
 const lid=group(q,0,1,.075);box(lid,0x291e2a,0,0,-.619,1.9,.055,1.25);lid.rotation.x=.54
 path(q,gold,[[.8,1,-.77],[.8,1.52,-.9]],.017)
 box(q,0x39211d,0,1.11,.105,.76,.35,.035)
 for(let i of sides){box(q,ivory,i*.142,1.135,.135,.273,.324,.02);for(let j=0;j<7;j++)box(q,ink,i*.144,1.24-j*.035,.148,.221,.004,.004)}
 box(q,0x582e26,0,.5,1.03,1,.11,.46)
 for(let i of sides)for(let j of sides)box(q,0x241823,i*.4,.26,1.03+j*.16,.056,.48,.056)
 shade(q,0,0,3.8,3)
}
function tower(p,x,y,z,h,w,c,glow,up=false){
 const q=group(p,x,y,z);if(up)q.rotation.z=PI
 box(q,c,0,h*.5,0,w,h,w*.81)
 for(let i of sides){
  box(q,iron,i*w*.45,h*.48,0,.11,h*1.1,w)
  box(q,light(glow),i*w*.35,h*.48,w*.42,.036,h*.94,.03)
 }
 for(let j=0;j<8;j++)box(q,j%3?iron:light(glow),0,h*(.12+j*.111),w*.409,w*.89,.057,.09)
 box(q,c,0,h+.25,0,w*.71,.5,w*.56)
 cyl(q,gold,0,h+.99,0,.054,1.7)
}
function lamp(p,x,y,z,c=amber,s=1){
 let g=group(p,x,y,z);g.scale.setScalar(s)
 cyl(g,gold,0,0,0,.12,.58);cyl(g,light(c),0,0,0,.13,.41)
 for(let j of sides)cyl(g,ink,0,j*.27,0,.17,.052)
 haze(g,c,0,0,.12,2.1,2.4,.91)
}
function gate(p,x,z,r,h,c,accent){
 const q=group(p,x,0,z)
 for(let s of sides){
  let a=s*r;cyl(q,c,a,h/2,0,.24,h)
  for(let j of [0,.16,h-.25,h-.08])cyl(q,gold,a,j,0,.32,.083)
  for(let j of [-.153,0,.153])box(q,iron,a+j,h/2,.21,.03,h-.3,.045)
  lamp(q,a,2.66,.35,accent,.91)
 }
 ring(q,c,0,h,0,r,.24,PI);ring(q,gold,0,h,.17,r-.15,.025,PI)
 ring(q,light(accent),0,h,.165,r-.21,.013,PI)
}
function device(p,c,i,x,z,on,d){
 const v=group(p,x,0,z),a=on?0x9ffff4:d.colour
 shade(v,0,0,2.3,1.8)
 if(c===0){
  box(v,ink,0,.19,0,2.72,.38,2.97);box(v,on?light(a):ivory,0,.43,0,2.63,.19,2.98)
  box(v,gold,0,.56,-1.16,2.67,.07,.07)
  for(let k=0;k<=i;k++)box(v,gold,(k-i/2)*.22,.54,0,.075,.05,1)
 }else{
  cyl(v,ink,0,.13,0,.81,.26);cyl(v,gold,0,.3,0,.65,.1);cyl(v,iron,0,.61,0,.36,.67)
  cyl(v,light(a),0,.97,0,.46,.046)
  if(c===1){if(i===0)tower(v,0,1,0,1.18,.57,ink,a)
  else if(i===1){for(let j of sides)for(let k of sides)box(v,light(a),.31*j,1.52,.31*k,.037,1,.037);box(v,gold,0,2.02,0,.7,.044,.7)}
  else gate(v,0,0,.67,1.65,iron,a)}
  if(c===2){ring(v,0xcb4229,0,1.52,0,.46,.063);for(let j=0;j<3;j++)box(v,gold,0,1.52,0,.87,.045,.05).rotation.z=j*PI/3}
  if(c===3){oval(v,ivory,0,1.94,0,.47,.665,.31);for(let s of sides)oval(v,ink,s*.191,2,.286,.091,.045,.038)
   path(v,ink,[[-.17,1.69,.211],[0,1.69+[.09,0,-.09][i],.29],[.17,1.69,.211]],.021)}
  if(c===4){for(let j=0;j<3;j++)ring(v,light(a),0,1.75,0,.54+j*.09,.016).rotation.y=(j-i)*.94;oval(v,light(a),0,1.75,0,.176,.176,.176)}
 }
 haze(v,a,0,1.2,0,2.9)
 lettering(v,d.devices[i].toUpperCase(),0,c===0?.84:2.99,0,2.7)
}
function hall(p,c,accent,rand,hub,station,cathedral){
 const surface=cathedral?0xb7b9b8:hub?0x213553:c===0?0x58312e:c===3?0x571633:0x264459
 for(let s of sides){
  for(let j=0;j<7;j++){
   let z=j*5-15,x=s*11.52
   let w=group(p,x,0,z);w.rotation.y=-s*PI/2
   box(w,surface,0,.77,0,5,1.54,.48)
   box(w,gold,0,1.53,.28,5,.075,.08)
   box(w,surface,0,8.8,0,5,3.66,.5)
   for(let q of sides){
    box(w,surface,q*2.25,4,.02,.57,6.8,.5)
    box(w,gold,q*2.03,4,.31,.06,5.6,.06)
   }
   if((j%2&&c===0&&!hub)||(station&&s===1)||c===3&&!hub&&!cathedral){
    box(w,surface,0,4,.05,4.14,5.58,.33)
    if(c===0&&!hub){
     for(let k=0;k<6;k++){
      box(w,gold,0,1.6+k*.68,.4,4,.073,.51)
      for(let n=0;n<19;n++)box(w,[0x532328,0x987040,0x1d3540,0x5f4631][Math.floor(rand()*4)],n*.2-1.8,1.91+k*.68,.39,.166,.32+rand()*.28,.31)
     }
    }else if(c===3&&!station){
     oval(w,gold,0,3.3,.24,1.75,2.67,.19);oval(w,0x36294d,0,3.3,.33,1.65,2.54,.18)
     for(let k of sides)for(let v=0;v<7;v++)cyl(w,v%2?0x641233:0x852140,k*(1.84+v*.11),4,.72+rand()*.2,.2,8)
    }else{box(w,ink,0,3.51,.27,4.15,1.19,.08);lettering(w,'PLATFORM    07',0,3.53,.34,3.6)}
   }else{
    for(let n=-2;n<=2;n++)box(w,gold,n*.7,4.23,0,.051,5.82,.12)
    for(let k of [3.2,5.49,6.77])box(w,iron,0,k,.07,4,.055,.15)
    haze(w,accent,0,3.2,0,6,9,.24)
   }
   box(w,surface,-2.5,4.55,.18,.45,9.3,.94)
   lamp(w,-2.45,3,.83,accent)
  }
  for(let i=0;i<8;i++){
   const z=-17.5+i*5
   let x=s*8.46
   cyl(p,surface,x,3.35,z,.29,6.7)
   for(let y of [.15,.34,6.38,6.64])cyl(p,gold,x,y,z,.39,.082)
   ring(p,surface,x,6.5,z+2.5,2.5,.245,PI).rotation.y=PI/2
   ring(p,gold,x-s*.17,6.5,z+2.5,2.34,.04,PI).rotation.y=PI/2
   lamp(p,x-s*.31,2.72,z,accent);shade(p,x,z,2.6,2.3)
  }
 }
 for(let z of [-17,17]){
  gate(p,0,z,4.4,5.6,surface,accent)
  for(let s of sides){
   box(p,surface,s*8,5,z,7,10,.61)
   for(let k=0;k<4;k++)box(p,gold,s*(5+k*1.62),4.6,z,.11,9.2,.9)
  }
  if(!cathedral){
   for(let k=-4;k<=4;k++)box(p,iron,k,4.4,z,.058,8.8,.11)
   for(let h of [1.1,3.2,5.3,7.4])box(p,gold,0,h,z,8.8,.07,.11)
  }
 }
 for(let j=-3;j<=3;j++){
  const z=j*5
  if(j%2===0){
   for(let s of sides){
    path(p,surface,[[s*8.46,6.51,z],[s*7,8.6,z],[s*3,10.43,z],[0,10.7,z]],.205)
    path(p,gold,[[s*8.46,6.3,z],[s*7,8.39,z],[s*3,10.22,z],[0,10.49,z]],.042)
   }
   cyl(p,gold,0,8.88,z,.025,3.7)
   for(let h of [6.8,7.25])ring(p,light(accent),0,h,z,h===6.8?1.32:1.75,.039).rotation.x=PI/2
   for(let i=0;i<10;i++)cyl(p,gold,Math.cos(i*.628)*1.32,7.06,z+Math.sin(i*.628)*1.32,.022,.62)
  }
 }
 if(!cathedral)box(p,ink,0,10.94,0,24,.24,36)
}
function deck(p,c,l,accent,rand){
 let lab=l<0,dream=l===1,ideas=l===2,bridge=dream&&c===1
 const base=lab?0x182439:c===0&&l===0?0x4e2f2c:c===3?0x34162b:c===4?0x898381:ideas?0x17334b:0x22334a
 const floor=(z,d,w=23)=>{
  box(p,base,0,-.32,z,w,.62,d)
  const dx=c===0&&l===0?.62:2
  for(let x=-Math.floor(w/2/dx)*dx;x<=w/2;x+=dx)box(p,ink,x,-.003,z,.018,.012,d)
  for(let j=0;j<d;j+=2.52)box(p,ink,0,-.002,z-d/2+j,w,.013,.024)
  for(let s of sides){
   for(const a of [2.77,2.94,7.5,10.8])box(p,a===2.94||a===10.8?light(accent):gold,s*a,.003,z,.029,.012,d)
   for(let j=1;j<d;j+=2)box(p,gold,3.31*s,.005,z-d/2+j,.31,.011,.31,PI*.25)
  }
 }
 if(bridge){floor(6.5,22);floor(-13.5,8)}
 else floor(0,35)
 if(!bridge)for(let z of [-11,0,11]){
  for(let r of [2.14,2.26,2.69])ring(p,gold,0,.007,z,r,.013).rotation.x=PI/2
  for(let j=0;j<24;j++)box(p,gold,Math.sin(j*PI/12)*2.47,.007,z+Math.cos(j*PI/12)*2.47,.025,.011,.22,j*PI/12)
 }
 if(c===0&&l===0){
  for(let s of sides)for(let k=0;k<3;k++){
   let z=k*10-10
   box(p,0x622932,s*5.7,.01,z,4.1,.022,6.8)
   for(let a of sides){
    box(p,gold,s*5.7+a*1.87,.024,z,.04,.027,6.48)
    box(p,gold,s*5.7,.024,z+a*3.23,3.76,.027,.039)
   }
  }
 }
}
function study(p,c,x,z,point=false){
 const q=group(p,x,0,z)
 box(q,c===0?0x37212a:iron,0,.88,0,2.59,.134,1.18)
 for(let s of sides){box(q,ink,s*1.05,.43,0,.18,.86,.98);box(q,gold,s*1.05,.1,0,.25,.08,1.05)}
 if(c===0||c===1){
  for(let k=0;k<4;k++)box(q,ivory,-.6+k*.32,.96+k*.007,0,.68,.009,.73,k*.27)
  for(let s of sides)box(q,gold,s*.87,1.24,-.08,.38,.51,.035)
  if(c===1)for(let j=0;j<3;j++){box(q,0xbdc7cf,.44*j-.44,1.14+.15*j,0,.28,.37+j*.3,.26)}
 }else if(c===3){
  oval(q,gold,0,1.59,-.34,.7,.82,.08);oval(q,0x324359,0,1.59,-.3,.61,.754,.06)
  for(let j=0;j<12;j++)oval(q,light(amber),.66*Math.sin(j*PI/6),1.59+.78*Math.cos(j*PI/6),-.21,.053,.053,.053)
 }else{
  box(q,ink,0,1.43,-.27,1.72,.88,.13)
  box(q,light(0x0d3344),0,1.43,-.197,1.61,.78,.024)
  for(let k=0;k<19;k++)box(q,light(k===9?amber:0x7affff),k*.072-.65,1.36,-.175,.029,.07+.41*Math.pow(Math.sin(k*7.6),6),.015)
  lettering(q,point?'MIRA   /   06':'L U C I D A',0,1.69,-.169,1.13)
  box(q,ink,0,.984,.26,.88,.04,.31)
 }
 lamp(q,-1.08,1.21,.11,amber,.76);shade(q,0,0,4.6,2.2)
}
function laboratory(p,s){
 for(let side of sides)for(let i=0;i<3;i++){
  let x=side*6.82,z=9-i*9,idx=i+(side===1?3:0)
  if(idx===5)continue
  let q=group(p,x,0,z);q.rotation.y=-side*PI/2
  const glow=idx<s.c?s.choices[idx]?amber:0xce83dc:0x62e6ff
  box(q,iron,0,.44,0,2.85,.88,1.26);box(q,ivory,0,.914,0,2.78,.11,1.27)
  oval(q,0xb68765,-.87,1.14,0,.21,.193,.18);oval(q,0x35425e,-.95,1.17,0,.15,.19,.19)
  oval(q,0x96a6b0,.24,1.05,0,.93,.204,.42)
  for(let i of [-1.22,-.69,.85,1.2])ring(q,iron,i,.87,0,.83,.089,PI).rotation.y=PI/2
  for(let i of [-1.17,.92])ring(q,light(glow),i,.87,0,.82,.023,PI).rotation.y=PI/2
  box(q,light(glow),0,.59,.65,2.4,.039,.036)
  lettering(q,cases[idx].name.toUpperCase(),0,.347,.66,1.92)
  haze(q,glow,0,1.09,0,4,2,.6)
 }
 study(p,-1,-3.3,4.1);study(p,-1,3.6,-2,true)
 for(let s of sides){tower(p,s*3.85,0,-13,4.61,.92,iron,0x55cbff);lamp(p,s*3.85,1.7,-12.4,amber)}
 lettering(p,'L U C I D A',0,6.65,-13.6,8.9)
}
function engine(p,z,a,r=2.1){
 const q=group(p,0,0,z)
 cyl(q,iron,0,.12,0,r+.39,.25);cyl(q,ink,0,.264,0,r+.24,.113)
 for(let i=0;i<4;i++)ring(q,i===1||i===3?light(a):gold,0,r+.355,0,r-i*.08,i===0?.082:.023)
 for(let i=0;i<48;i++){
  const b=i*PI/24
  box(q,i%4?gold:light(amber),Math.sin(b)*(r-.37),r+.355+Math.cos(b)*(r-.37),0,.023,i%4?.086:.22,.03).rotation.z=-b
 }
 haze(q,a,0,2,0,6,6,.45)
}
function music(p,rand,idea){
 for(let s of sides){
  for(let i=0;i<48;i++){
   let b=i*.078,z=22-i*1.02,x=s*(13+2*Math.cos(b*2)),y=.85+Math.sin(b*2)*2+i*.22
   const q=group(p,x,y,z);q.rotation.z=s*(.25+b*.71)
   box(q,ivory,0,0,0,5,.36,.96)
   if(![2,6].includes(i%7))box(q,ink,s*.94,.32,-.5,2.8,.47,.51)
  }
  for(let j=0;j<8;j++){
   let h=2+rand()*12
   cyl(p,gold,s*(10+j*.68),h/2,-14-j*.38,.246,h)
   cyl(p,light(amber),s*(10+j*.68),h-.33,-14-j*.38,.25,.134)
  }
 }
 for(let i=0;i<5;i++){
  let pts=[]
  for(let j=0;j<28;j++){let t=j*.19;pts.push([Math.cos(t)*19,9+Math.sin(t*4)*2+i*.34,Math.sin(t)*16-4])}
  path(p,light(amber),pts,.022,88)
 }
 piano(p,0,-13,idea?1.8:3.1)
 if(idea)for(let i=0;i<38;i++){
  const q=group(p,rand()*44-22,rand()*10+3,-rand()*25)
  oval(q,gold,0,0,0,.31,.16,.19).rotation.z=.39
  cyl(q,light(amber),.25,.71,0,.028,1.41)
  path(q,light(amber),[[.25,1.41,0],[.7,1.21,0],[.84,.85,0]],.02)
 }
}
function locomotion(scene,a){
 const tr=group(scene,-12.99,0,0)
 for(let j=-2;j<=2;j++){
  let q=group(tr,0,0,j*7.9)
  box(q,iron,0,1.57,0,2.36,3.18,7.74)
  box(q,0xaa4634,1.19,1,0,.09,.32,7.71)
  for(let i=-2;i<=2;i++){box(q,light(i%3?a:amber),1.19,2.09,1.42*i,.075,1.11,1.19)}
 }
 for(let s of sides)lamp(tr,s*.82,1,19.83,amber)
 return bake(tr)
}
export function build(s,hq){
 const scene=new T.Scene(),p=group(scene),c=s.c,l=s.layer,d=cases[c],hub=l<0,memory=l===0,dream=l===1,ideas=l===2,city=dream&&c===1,station=dream&&c===2,cathedral=c===4&&!hub
 const a=hub?0x74deff:memory&&c!==3?amber:d.colour,rand=rng(s.seed+c*251+l*23)
 const pal=hub?[0x06102a,0x356496,0xffcb80]:[
 [[0x161b40,0xff975a],[0x171745,0xf79163],[0x0d113b,0x735193]],
 [[0x181838,0xfab893],[0x4871bc,0xffd5a5],[0x050e2b,0x227eaa]],
 [[0x071537,0x43829c],[0x06172b,0x147480],[0x011f39,0x2da4a1]],
 [[0x200e2a,0xb85260],[0x240c35,0x952747],[0x160b2c,0x574396]],
 [[0x3e4564,0xffcc98],[0x253052,0xe9a173],[0x8097bf,0xffebc3]]
 ][c][l]
 sky(scene,...pal.slice(0,2),0xffe6bc,!city,rand)
 const indoor=memory||hub||station||cathedral||c===3
 scene.fog=new T.FogExp2(indoor&&!cathedral?(hub?0x18385d:c===3?0x531d46:station?0x115567:0x503847):pal[1],indoor?.027:.016)
 put(scene,new T.HemisphereLight(hub?0xc0e4ff:0xf3eeff,0x71668a,city?2.16:1.32))
 const key=put(scene,new T.DirectionalLight(hub?0xaddbff:0xffe1b3,2.1),5,7,-9)
 const fill=put(scene,new T.DirectionalLight(0x99bfff,.72),-4,4,8)
 const lightAt=(x,y,z,col,i=38,dist=13)=>put(scene,new T.PointLight(col,i,dist),x,y,z)
 lightAt(-5,3,5,a);lightAt(4,4,-7,a);lightAt(0,3,-13,amber,48)
 const rim=lightAt(1,2,1,amber,4,4)
 let mirrors=[],flood,train,moving=[],wheels=[],bridge=[],barrier,guardian,companion,mirrorPeople=[]
 deck(p,c,l,a,rand)
 if(indoor)hall(p,c,a,rand,hub,station,cathedral)
 if(hub)laboratory(p,s)
 else if(memory){
  if(c===0){
   piano(p,-4,4.7);piano(p,5,-11,.92)
   for(let j=0;j<5;j++){
    const q=group(p,(j-2)*1.6,3.54,-15.77);q.rotation.z=(j-2)*.07
    box(q,gold,0,0,0,1.33,1.88,.07);box(q,s.found?0x7d4631:ink,0,0,.068,1.17,1.72,.08)
    if(s.found){oval(q,0x211323,0,.21,.115,.267,.37,.017);oval(q,0x291e29,0,-.52,.115,.45,.32,.022)}
   }
   for(let k=0;k<14;k++){const x=rand()*11-5.5,z=rand()*16-8;box(p,ivory,x,.042,z,.32,.012,.39,rand()*3)}
  }else study(p,c,-4,4.7)
  study(p,c,4,-4);for(let z of [-10,10])study(p,c,-6.37,z)
  if(c===1)for(let k=0;k<9;k++)tower(p,4+rand()*3,0,-12+rand()*3,rand()*3+.6,.62,ivory,a)
  if(c===2){
   const h=group(p,5.1,1.32,-10.65)
   oval(h,iron,0,0,0,1.03,1.16,2.13);oval(h,0x19314b,0,.19,1.09,.98,.85,1.18)
   box(h,0xd86039,0,0,-2.61,.39,.45,4.33);box(h,gold,0,.46,-4.52,.2,1.43,.55)
   cyl(h,ink,0,1.4,0,.15,.87)
   for(let i of sides){box(h,ink,0,1.79,0,8.2,.054,.21,i*.65);box(h,iron,i*.84,-1.23,0,.12,.12,3.41);box(h,ink,i*.65,-.95,0,.087,.61,.087)}
  }
 }
 if((!indoor&&c!==0)||hub||cathedral||c===1){
  for(let i=0;i<70;i++){
   let x=rand()*88-44,z=rand()*83-50
   if(Math.abs(x)<15&&Math.abs(z)<21)continue
   const h=rand()*18+4,w=rand()*4+1.4,inv=city&&i%3===0,y=inv?24+rand()*11:city?-12+rand()*10:-10
   tower(p,x,y,z,h,w,ideas&&c===1?0x143055:city?0x839bb5:0x273650,hub?0xf9ac64:a,inv)
   if(city)box(p,ivory,x,y,z,w*1.49,.62,w*1.23)
  }
 }
 if(!memory&&!hub){
  if(!c)music(p,rand,ideas)
  if(c===1){
   for(let i=0;i<4;i++){const o=group(scene,0,-.14,-5.125-1.25*i)
    box(o,iron,0,0,0,5,.25,1.249);for(let k of sides)box(o,light(a),2.41*k,.15,0,.04,.034,1.25)
    if(city)bridge.push(o);else o.visible=false
   }
   if(ideas)for(let j=-10;j<=10;j++){box(p,light(a),j*2,.056,0,.012,.01,39);box(p,light(a),0,.058,j*2,39,.01,.012)}
  }
  if(station){
   train=locomotion(scene,a)
   for(let i=0;i<10;i++){let z=i*3.1-14;box(p,ink,6.8,1.24,z,.77,.1,2.4);for(let k of sides)box(p,iron,6.8+k*.3,.67,z,.09,1.24,.09)}
   for(let k of sides)box(p,light(amber),k*8.15,.036,0,.071,.04,35)
   lettering(p,'LAST    TRAIN     /     07',0,4.32,-12,7.56)
  }
  if(c===2&&ideas){
   for(let k of sides)for(let j=0;j<90;j++){const h=.6+Math.pow(Math.sin(j*.13),4)*rand()*7;box(p,light(a),k*9.2,2,15-j*.36,.061,h,.086)}
   for(let k=0;k<7;k++)ring(p,light(a),0,1.9,-17-k*2,4.8+k*.3,.04)
  }
  if(c===3){
   for(let i=-2;i<=2;i++){
    const pivot=group(scene,i*3.25,3,-15);oval(pivot,gold,0,0,0,1.66,3.41,.4);oval(pivot,0x261835,0,0,.21,1.51,3.27,.33)
    const m=person(pivot,i%2?3:-1);m.root.position.set(0,-2.05,.51);m.root.scale.setScalar(1.71)
    mirrorPeople.push({pivot,m})
   }
   if(dream&&!s.solved){guardian=person(scene);haze(guardian.root,0xff1552,0,1,0,2.8,3.3)}
  }
  if(dream){
   d.devices.forEach((v,i)=>device(p,c,i,...pads(c)[i],s.seq.includes(i),d))
   if(!city){
    barrier=group(scene,0,0,-6.85)
    for(let i=-18;i<=18;i++){let x=i*.61,y=3.7+.51*Math.sin(i);box(barrier,light(a),x,y/2,0,.033,y,.033)}
    haze(barrier,a,0,1.3,0,15,3,.43);bake(barrier)
   }
  }
  if(ideas){
   for(let i of sides)for(let k=0;k<4;k++){
    const x=i*(4.7+rand()*2),z=9-k*5;let o=group(scene,x,1.4,z)
    ring(o,light(a),0,0,0,.75,.027);ring(o,gold,0,0,0,.92,.037)
    paper(o,0,0,0,1.29);moving.push(o)
   }
   if(c===4){piano(p,-5,-9);device(p,3,2,5,-9,true,cases[3]);tower(p,-6,0,7,5,.91,ivory,a);device(p,2,1,6,7,true,cases[2])}
   if(c===4||c===1||c===3)for(let j=0;j<5;j++)gate(p,0,-19-j*3,5,6+j*.4,ivory,a)
  }
 }
 if(!memory){engine(p,ideas?1:-12.25,a,ideas?1.52:2.55)
  for(let i=0;i<2;i++){
   const w=group(scene,0,ideas?1.84:2.88,ideas?1:-12.25)
   ring(w,light(i?amber:a),0,0,0,(ideas?1.63:2.73)+i*.12,.028,PI*1.62)
   wheels.push(w)
  }
 }
 if(memory||ideas){
  companion=person(scene,ideas&&c===4?6:c);companion.root.position.set(0,0,-11.65)
  shade(scene,0,-11.65)
  haze(scene,a,0,1,-11.92,3.5,4,.63)
  if(c===4){
   const mira=person(scene,5);mira.root.position.set(-1.75,0,-10.8);haze(mira.root,a,0,1,.1,2,3,.67)
  }
 }
 if(!city&&hq&&!station&&!(c===0&&l>0)&&!(cathedral&&!memory))mirrors.push(mirror(scene,22.94,34.96,.014,0,false,c===0&&memory?.137:.269,true))
 if((c===0&&!memory&&!hub)||station||cathedral&&!memory){
  const y=station?.52:-.91
  if(hq){flood=mirror(scene,146,146,y,0,true,.83,hq);mirrors.push(flood)}
  else{flood=mesh(scene,new T.PlaneGeometry(146,146,48,48),new T.MeshPhongMaterial({color:0x18536c,transparent:true,opacity:.59,shininess:83}),0,y,0);flood.rotation.x=-PI/2}
  if(!station)box(p,0x18365b,0,-1.34,0,148,.1,148)
 }
 const pts=[],g=new T.BufferGeometry()
 for(let j=0;j<800;j++)pts.push(rand()*30-15,rand()*12-.8,rand()*42-21)
 g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 const stars=put(scene,new T.Points(g,new T.PointsMaterial({color:amber,size:.16,map:bloom,blending:T.AdditiveBlending,transparent:true,depthWrite:false})))
 for(let j=-2;j<=2;j++){
  const q=mesh(p,new T.CylinderGeometry(.31,2.9,11,16,1,true),new T.MeshBasicMaterial({color:a,transparent:true,opacity:.029,blending:T.AdditiveBlending,depthWrite:false}),j*3.5,4,-6+j*4)
  q.rotation.z=.53
 }
 const challenge=ideas?ideaModels(scene,s):null
 const vision=visions(scene,p,s,rand,a,hq)
 bake(p)
 const hero=person(scene),shadowHero=shade(hero.root,0,0,1.41,.975)
 const crane=paper(scene,0,1.72,0,1.25);haze(crane,amber,0,.1,0,1.5)
 const hidden=group(scene,-4,1.71,4.7),opt=group(scene,...optional(s))
 for(let i=0;i<2;i++){
  const q=i?opt:hidden
  mesh(q,new T.IcosahedronGeometry(.23,0),light(i?0x8aeefe:amber),0,0,0)
  ring(q,light(i?0x8aeefe:amber),0,0,0,.4,.018);haze(q,i?0x8aeefe:amber,0,0,0,1.94)
 }
 const glints=pads(c).map(([x,z])=>haze(scene,0xafffff,x,1.1,z,3.7,3.7,1))
 const aura=haze(scene,a,0,0,0,9,7,.6)
 function update(t,dt,state,v,reach,sneak,talk,echo,target,enemy,flash){
  vision.run(t,dt,state);challenge?.(t,state,echo)
  const pos=hero.root.position;rim.position.set(pos.x+1,2.34,pos.z+1)
  hero.animate(t,dt,v,reach,sneak);companion?.animate(t,dt,0,talk?.24:0,0,talk)
  if(train)train.position.z=((t*6.8+22)%88)-44
  if(guardian){guardian.animate(t,dt,2.9);guardian.root.visible=!state.solved;guardian.root.position.set(enemy.x,0,enemy.z);guardian.root.rotation.y=enemy.r}
  if(barrier)barrier.position.y+=(Number(state.solved)*-6-barrier.position.y)*Math.min(1,dt*4)
  mirrorPeople.forEach(({m,pivot},i)=>{pivot.rotation.y=.56*Math.sin(t*.7+i);m.animate(t,dt,v,reach)})
  bridge.forEach((o,i)=>{o.visible=state.solved||state.seq.length>i;o.rotation.z=o.visible?Math.max(0,o.rotation.z-3*dt):1.57})
  wheels.forEach((o,i)=>{o.rotation.z=(i?1:-1)*t*.26;o.rotation.y=.56*Math.sin(t*.61+i)})
  for(let [i,o] of moving.entries()){o.rotation.y=t*.4+i;o.position.y=1.5+.37*Math.sin(t+i)}
  if(station){flood.position.y=waterHeight(state,t)}
  for(const m of mirrors)m.material.uniforms.clock.value=t
  stars.position.y=Math.sin(t*.29)*.56;stars.rotation.y=t*.016
  if(target){crane.position.set(target.x,1.99+.19*Math.sin(t*2.7),target.z);crane.rotation.y=t*.83;crane.rotation.z=.18*Math.sin(t*2);aura.position.copy(crane.position)}
  crane.visible=!!target;aura.visible=!!target&&state.replay
  hidden.visible=echo&&memory&&!state.replay&&!state.found;opt.visible=!hub&&echo&&!state.opt.includes(c*3+l)
  hidden.rotation.y=opt.rotation.y=t*1.91
  glints.forEach((o,i)=>o.visible=dream&&state.seq.includes(i))
  fill.intensity=echo?1.72:.72;key.color.set(state.replay?0xffbe72:echo?0x5ddcff:hub?0xaddbff:0xffe1b3)
  scene.fog.density=state.replay?.06:indoor?.027:.016
  if(memory&&c===0&&state.found)rim.color.set(0xff975c)
  rim.intensity=4+flash*23
 }
 function dispose(){
  vision.dispose()
  mirrors.forEach(o=>o.dispose())
  scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&!o.material.userData.persistent)o.material.dispose()})
 }
 function lite(){
  for(const mirror of mirrors){
   if(mirror===flood)continue
   mirror.visible=false
  }
  for(const m of mirrors)if(m===flood)m.getRenderTarget().setSize(220,116)
 }
 return {scene,update,dispose,lite,hero:hero.root,companion:companion?.root}
}
export const pads=c=>[[ -5.35,c===2?3:2],[0,c===1?-2:.06],[5.35,c===3?5:2]]
export const optional=s=>[s.layer===0?7.4:-7.35,1.61,s.layer===2?-6.65:9.6]
export const waterHeight=(s,t)=>s.solved?.033:.56+Math.sin(t*.64)*.116+.09*Math.sin(t*.23)-s.seq.length*.14


// Architectural details specific to a mind. All variation is deterministic per save.
function visions(scene,p,s,rand,a,hq){
 const d=cases[s.c],l=s.layer,c=s.c,instances=[],pulses=[],flocks=[],threads=[]
 let door,clockhand,portalGlow
 const cloud=canvas(256,128,g=>{
  for(let i=0;i<34;i++){
   let x=42+rand()*172,y=53+rand()*27,r=rand()*24+19
   const k=g.createRadialGradient(x,y,0,x,y,r);k.addColorStop(0,'#ffefe59a');k.addColorStop(1,'#eee6ff00');g.fillStyle=k;g.fillRect(0,0,256,128)
  }
 })
 if(c===1&&l===1){
  for(let i=0;i<28;i++){
   const phi=i*2.4,r=22+rand()*27
   let o=put(scene,new T.Sprite(new T.SpriteMaterial({map:cloud,opacity:.76,transparent:true,depthWrite:false})),Math.sin(phi)*r,rand()*13-9,Math.cos(phi)*r)
   o.scale.set(23,9.7,1);instances.push(o)
  }
  for(const sign of sides)for(let k=0;k<5;k++){
   const q=group(p,sign*(14+rand()*8),rand()*6-4,k*8-18)
   cyl(q,ivory,0,0,0,3.8,.72);cyl(q,iron,0,-.52,0,3.21,.43)
   ring(q,light(0xffde9d),0,-.74,0,3.13,.052).rotation.x=PI/2
   for(let j=0;j<4;j++)tower(q,rand()*3-1.5,0,rand()*3-1.5,rand()*7+2,.98,0xc0c9d0,amber)
  }
 }
 if(c===2&&l===1){
  for(let j=0;j<16;j++){
   const x=-9.44+rand()*18.88,z=rand()*30-15
   const sheet=box(scene,new T.MeshBasicMaterial({color:0x9fe5ee,transparent:true,opacity:.33,depthWrite:false}),x,rand()*6,z,.014,rand()*.83+.24,.014)
   instances.push(sheet)
  }
  for(let j=0;j<2;j++)box(p,iron,-11.8-j*1.14,.36,0,.1,.28,66)
  const q=group(p,0,6.12,-11.66);ring(q,gold,0,0,0,1.22,.082);cyl(q,ink,0,0,0,1.19,.084).rotation.x=PI/2
  for(let k=0;k<12;k++)box(q,light(amber),Math.sin(k*PI/6),Math.cos(k*PI/6),.062,.056,.18,.015).rotation.z=-k*PI/6
  box(q,light(amber),.21,-.19,.067,.067,.61,.028).rotation.z=.82
  clockhand=group(scene,0,6.12,-11.56)
  box(clockhand,light(amber),0,.46,0,.046,.98,.054)
 }
 if(c===3&&l===1){
  for(const sign of sides)for(let j=0;j<4;j++){
   const t=group(scene,sign*8.46,0,j*6-10)
   box(t,0x561534,0,2.95,0,2.96,5.91,.121)
   for(let k=0;k<10;k++)cyl(t,k%2?0x832747:0x621b3c,.3*k-1.35,2.98,.02,.194,5.92)
   for(let k of sides)box(t,gold,k*1.49,2.98,0,.047,6.1,.42)
   ring(t,light(0xfcdf96),0,4,.27,1.19,.034,PI)
   bake(t);instances.push(t)
  }
 }
 if(c===0&&l===1){
  for(let k=0;k<65;k++){
   let z=rand()*38-18,x=(k%2?1:-1)*(12+rand()*24)
   box(p,light(k%5?0x82b2c9:0xe9aa79),x,-.85+rand()*.22,z,rand()*3+.2,.014,.027)
  }
  for(let i=0;i<31;i++){
   let q=group(p,0,0,-10.65),x=(i-15)*.71
   box(q,ivory,x,.042,0,.68,.054,3.1)
   if(i<30&&![1,4].includes(i%7))box(q,ink,x+.35,.108,-.59,.38,.095,1.91)
  }
 }
 if(l===2||l===1&&c===4){
  for(let j=0;j<3;j++){
   let curve=[]
   const side=j===1?-1:1
   for(let i=0;i<=26;i++){
    let t=i/26,amp=Math.sin(PI*t)
    curve.push([Math.cos(t*7+j)*amp*(5+j*2)*side,.35+amp*(1+j*1.5)+.87*Math.sin(t*7)*amp,10-t*22])
   }
   const q=group(scene)
   path(q,light(j===2?amber:a),curve,.012,70)
   const small=curve.map(([x,y,z])=>[x+.19,y+.13,z+.19])
   path(q,light(amber),small,.005,70);bake(q)
   threads.push(q)
   const curve3=new T.CatmullRomCurve3(curve.map(q=>new T.Vector3(...q)))
   const mote=haze(q,a,0,0,0,1.24,1.24)
   pulses.push({curve3,mote})
  }
 }
 if(l===2){
  door=group(scene,0,0,-4.72)
  for(let j=0;j<16;j++)path(door,light(j%3?a:amber),[[-10.8,j*.33,0],[-4,j*.35+Math.sin(j*.47),0],[0,j*.22+.11,.12],[4,j*.33+.32*Math.cos(j*.46),0],[10.8,j*.27,0]],.013,36)
  bake(door)
 }
 if(l===0&&c===0){
  // When the duet returns the two halves of the house appear together.
  for(let k of sides){
   for(let j=0;j<3;j++){
    const q=group(p,k*8.82,0,-10+j*10)
    oval(q,0x58262a,0,.46,0,.57,.194,.61)
    oval(q,0x883428,k*.39,.89,0,.23,.7,.62)
    for(let i of sides){
     oval(q,0x7b2b23,0,.63,i*.53,.55,.13,.14)
     for(let u of sides)cyl(q,gold,.34*u,.21,i*.36,.042,.41)
    }
   }
   if(s.found)for(let j=0;j<4;j++)lamp(p,k*3.23,.57,j*4-12,amber,1.08)
  }
 }
 if(l>=0){
  // Keep the symbolic flock out of the player's collision paths.
  for(let j=0;j<(hq?8:4);j++){
   const f=paper(scene,0,0,0,.72+rand()*.75)
   flocks.push({f,offset:rand()*6.28,h:rand()*3+3.3})
  }
 }
 if(l===-1){
  for(let s of sides)for(let j=0;j<3;j++){
   if(j===2&&s===1)continue
   const q=group(p,s*9,0,9-9*j);q.rotation.y=-s*PI/2
   for(let i of sides){
    box(q,iron,i*1.12,1.71,0,.18,3.4,.42)
    box(q,light(a),i*1.12,2.17,.23,.062,2.12,.036)
   }
   box(q,ink,0,2.79,0,2.25,1.24,.19)
   for(let i=0;i<28;i++)box(q,light(a),i*.064-.87,2.78,.116,.033,.062+Math.pow(Math.cos(i*.32),16)*.51,.028)
   path(q,iron,[[-1,3.15,0],[-1,3.83,.47],[0,3.57,1.29],[0,1.49,1.66]],.053)
  }
  for(let x of [-2.72,2.72])for(let j=0;j<14;j++)box(p,light(0x9addff),x,.04,-14+j*2,.09,.03,.69)
 }
 if(c===4&&l===2)portalGlow=haze(scene,amber,0,3,-13.1,13,16,.55)
 return {
  run(t,dt,state){
   for(let i=0;i<instances.length;i++){
    const o=instances[i]
    if(c===1)o.position.x+=Math.cos(t*.17+i)*dt*.42
    if(c===2)o.position.y=((15+i*.74-t*5.2)%7+7)%7
    if(c===3)o.rotation.y=Math.sin(i*1.65+t*.71)*1.23
   }
   if(clockhand)clockhand.rotation.z=-t*.39
   if(door)door.position.y+=((state.woven?-7:0)-door.position.y)*Math.min(1,dt*4)
   if(portalGlow)portalGlow.material.opacity=.64+.17*Math.sin(t)
   for(let i=0;i<threads.length;i++){
    let visible=c===4||state.woven||state.replay||state.opt.includes(c*3+l)||c===0
    threads[i].visible=!!visible
    if(visible){let u=(t*.15+.31*i)%1;pulses[i].mote.position.copy(pulses[i].curve3.getPoint(u))}
   }
   flocks.forEach(({f,offset,h},j)=>{
    const swing=t*.37+offset
    f.position.set(Math.sin(swing)*8,h+.63*Math.sin(t*1.13+j),-9+5*Math.cos(swing))
    f.rotation.set(.16*Math.sin(t*3.21+offset),swing,.15*Math.sin(t+j))
    f.visible=l!==0||state.found||state.replay
   })
  },dispose(){cloud.dispose()}
 }
}
