import * as T from './vendor.js'
export const PI=Math.PI, gold=0xcb9052, ink=0x152338, ivory=0xeee3d1, amber=0xffd790, iron=0x34445b
const materials=new Map(),unit=new T.BoxGeometry(),ball=new T.SphereGeometry(1,16,12),rod=new T.CylinderGeometry(1,1,1,20)
export function mat(c,lit=true){
 if(c?.isMaterial)return c
 const k=c+'-'+lit
 if(!materials.has(k)){
  const m=lit?new T.MeshPhongMaterial({color:c,specular:c===gold?0xffdda2:0x242e41,shininess:30}):new T.MeshBasicMaterial({color:c})
  m.userData.persistent=true;materials.set(k,m)
 }
 return materials.get(k)
}
export function put(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
export function group(p,...xyz){return put(p,new T.Group(),...xyz)}
export function mesh(p,g,c,x,y,z){return put(p,new T.Mesh(g,mat(c)),x,y,z)}
export function box(p,c,x,y,z,w,h,d,ry=0){let o=mesh(p,unit,c,x,y,z);o.scale.set(w,h,d);o.rotation.y=ry;return o}
export function oval(p,c,x,y,z,w,h,d){let o=mesh(p,ball,c,x,y,z);o.scale.set(w,h,d);return o}
export function cyl(p,c,x,y,z,r,h){let o=mesh(p,rod,c,x,y,z);o.scale.set(r,h,r);return o}
export function ring(p,c,x,y,z,r,t=.025,arc=2*PI){return mesh(p,new T.TorusGeometry(r,t,6,64,arc),c,x,y,z)}
export function path(p,c,v,r=.02,n=20){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(v.map(a=>new T.Vector3(...a))),n,r,6,false),c)}
export function fold(p,c,...coords){
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(coords.flat(),3));geo.setIndex([0,1,2,2,1,0]);geo.computeVertexNormals()
 return mesh(p,geo,c,0,0,0)
}
// Combine the static part of each sculpture into one draw call per surface.
export function bake(root){
 root.updateWorldMatrix(true,true)
 const inverse=root.matrixWorld.clone().invert(),groups=new Map(),plain=()=>new T.MeshPhongMaterial({vertexColors:true,shininess:26,specular:0x313442}),bright=()=>new T.MeshBasicMaterial({vertexColors:true})
 root.traverse(o=>{
  if(!o.isMesh||o.isInstancedMesh||o.material.transparent||o.material.map||!o.material.userData.persistent)return
  const k=o.material.isMeshBasicMaterial?'light':'surface',m=o.material
  let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
  g.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld))
  const pos=g.attributes.position,col=new Float32Array(pos.count*3)
  for(let i=0;i<pos.count;i++){
   let l=k==='light'?1:.86+.14*Math.min(1,Math.max(0,pos.getY(i)))+.025*Math.sin(pos.getX(i)*18+pos.getZ(i)*3)
   col[3*i]=m.color.r*l;col[3*i+1]=m.color.g*l;col[3*i+2]=m.color.b*l
  }
  g.setAttribute('color',new T.BufferAttribute(col,3));g.deleteAttribute('uv')
  if(!groups.has(k))groups.set(k,[])
  groups.get(k).push([o,g])
 })
 for(const [k,list] of groups){
  let g=T.mergeGeometries(list.map(e=>e[1]))
  for(const [o,a] of list){o.removeFromParent();a.dispose()}
  mesh(root,g,k==='light'?bright():plain(),0,0,0)
 }
 return root
}
export function paper(p,x,y,z,s=1){
 const g=group(p,x,y,z);g.scale.setScalar(s)
 let a=[0,.03,0],b=[.15,.1,0],c=[-.13,.06,0],d=[.07,-.04,0]
 for(let i of [-1,1]){
  let tip=[-.14,.26,.38*i],t=[.015,.035,.075*i]
  fold(g,mat(0xffcb58,false),c,tip,t);fold(g,mat(0xfff0a2,false),tip,b,t)
  fold(g,mat(0xe89534,false),d,t,[-.43,.2,0]);fold(g,amber,a,t,d)
 }
 fold(g,amber,[.04,0,0],[.19,.25,0],b);fold(g,mat(0xffca59,false),[.19,.25,0],[.19,.18,0],[.3,.16,0])
 return bake(g)
}
function tailor(root,c,profile){
 const v=[],idx=[],N=18
 profile.forEach(([y,x,z,d=0,h=0],j)=>{
  for(let i=0;i<N;i++){
   let a=i*PI*2/N,k=j*N+i,b=j*N+(i+1)%N
   v.push(Math.sin(a)*x+h,y,Math.cos(a)*z+d)
   if(j)idx.push(k-N,b-N,k,k,b-N,b)
  }
 })
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();return mesh(root,g,c,0,0,0)
}
export function person(scene,id=-1){
 const main=id<0,female=id===2||id===4||id===5,old=id===0||id===4
 const white=main?0xeee7db:[0x5c4a4b,0x366274,0x345053,0x822346,0xe6d6c1,0x73c6da,0x161b2d][id],shade=main?0xa9aac1:ink,skin=id===6?ink:[0xd49875,0x985139,0xd78e62,0xbf7857,0xba795a,0xd68c61][id]||0xbf7853,hair=old?0x9da1ab:id===3?0x4b221a:0x101324
 const root=group(scene),body=group(root),chest=group(body,0,1.04,0),coat=group(chest),head=group(chest,0,.53,0),face=group(head),limbs=[]
 tailor(coat,white,[[-.18,.18,.112,-.017],[-.165,.196,.134,-.015],[-.06,.186,.126], [.05,.162,.116],[.16,.172,.12],[.32,.219,.139],[.405,.234,.121],[.48,.112,.096],[.488,.082,.08]])
 cyl(coat,skin,0,.509,0,.069,.17)
 cyl(coat,white,0,.478,0,.095,.065)
 fold(coat,0xfffcf4,[-.11,.45,.108],[0,.16,.135],[.11,.45,.108])
 path(coat,shade,[[0,-.165,-.151],[0,.07,-.118],[0,.29,-.142],[0,.42,-.117]],.002)
 for(let i=0;i<3;i++)oval(coat,gold,-.021,.12-i*.066,.127,.009,.009,.004)
 for(let side of [-1,1]){
  let s=side
  fold(coat,shade,[s*.18,.36,.078],[s*.078,.47,.108],[-s*.018,.046,.13])
  fold(coat,white,[s*.166,.35,.095],[s*.08,.465,.118],[-s*.016,.055,.134])
  fold(coat,ivory,[s*.065,.5,.078],[s*.162,.385,.104],[s*.036,.34,.15])
  box(coat,shade,.119*s,.004,.094,.084,.013,.012,-s*.44)
  if(main)oval(coat,0xaa0e1b,.046*s,.43,.143,.05,.034,.024).rotation.z=s*.28
  const hip=group(body,s*.098,.943,0),calf=group(hip,0,-.443,0),foot=group(calf,0,-.407,0),arm=group(chest,.214*s,.362,0),fore=group(arm,0,-.32,0)
  tailor(hip,white,[[-.485,.064,.071,.02],[-.43,.078,.079,.016],[-.397,.076,.085,.014],[-.34,.073,.078],[-.17,.085,.092],[-.05,.095,.114],[.064,.09,.102]])
  tailor(calf,white,[[-.432,.082,.081],[-.395,.077,.081,.01],[-.36,.083,.086],[-.30,.068,.07],[-.15,.078,.083,-.023],[-.041,.068,.079],[0,.08,.08,.01],[.035,.069,.072]])
  oval(foot,0x0e101c,0,-.035,.054,.079,.066,.148);oval(foot,0x29212a,0,-.078,.055,.081,.021,.15)
  oval(foot,ink,0,.014,0,.071,.079,.082)
  tailor(arm,white,[[-.35,.055,.061],[-.295,.065,.067],[-.25,.061,.068],[-.1,.07,.084],[0,.073,.091],[.055,.052,.065],[.07,.008,.02]])
  tailor(fore,white,[[-.307,.048,.052],[-.285,.051,.056],[-.225,.05,.055],[-.17,.056,.055],[-.071,.061,.063],[-.03,.064,.064],[.02,.051,.054]])
  cyl(fore,ivory,0,-.312,0,.047,.03)
  oval(fore,skin,0,-.376,0,.035,.068,.046)
  for(let j=0;j<4;j++)oval(fore,skin,-s*.008,-.429,-.029+j*.019,.015,.04-j*.002,.011)
  oval(fore,skin,-s*.019,-.374,.042,.016,.045,.02).rotation.x=-.5
  for(let part of [hip,calf,foot,arm,fore].reverse())bake(part)
  limbs.push({s,hip,calf,arm,fore,foot})
 }
 if(main)oval(coat,0xdf1826,0,.43,.15,.022,.025,.022)
 // Defined jaw, cheekbones, eyelids and a swept mass of individual curls.
 tailor(face,skin,[[.001,.041,.045,.057],[.02,.073,.077,.04],[.073,.099,.098,.021],[.129,.116,.118,.008],[.2,.116,.112],[.26,.092,.084],[.28,.01,.01]])
 oval(face,skin,0,.105,.125,.018,.036,.022).rotation.x=-.37
 path(face,0x643131,[[-.036,.058,.111],[0,.055,.12],[.036,.058,.111]],.003)
 const eyes=[]
 for(let s of [-1,1]){
  oval(face,skin,.109*s,.107,0,.018,.037,.023)
  let eye=group(head,s*.044,.134,.116);eyes.push(eye)
  oval(eye,0xffe6c6,0,0,0,.023,.009,.006);oval(eye,ink,0,0,.005,.009,.009,.004)
  path(face,hair,[[.019*s,.148,.127],[.048*s,.159,.119],[.082*s,.146,.094]],.006)
 }
 oval(face,hair,0,.171,-.051,.138,.152,.113)
 if(female)oval(face,hair,0,.032,-.118,.128,.213,.091)
 for(let i=0;i<25;i++){
  const a=i/25*PI*2,b=.198+.047*Math.sin(i*21),x=.102*Math.sin(a),z=.096*Math.cos(a)-.013
  let y=b+.04*Math.cos(a)
  oval(face,hair,x,y,z,.052,.062,.059).rotation.z=a
  path(face,i%3?hair:0x25283b,[[x*.63,y+.03,z*.6],[x*1.14+.01,y+.042,z*1.13],[x*1.29,y+.009,z*1.25],[x*1.18-.012,y-.041,z*1.26]],.011,9)
 }
 for(let s of [-1,1])path(face,hair,[[s*.036,.29,.012],[s*.119,.248,.082],[s*.12,.167,.064],[s*.106,.115,.049]],.015)
 if(id===6){ring(face,mat(amber,false),0,.19,-.17,.36,.012);oval(face,mat(amber,false),0,.13,.132,.007,.096,.008)}
 bake(face);bake(coat)
 let phase=0,walk=0
 function animate(t,dt,v=0,reach=0,sneak=0,talk=false){
  walk+=((v>.12?1:0)-walk)*Math.min(1,dt*12);phase+=dt*(v>4.5?11:v<2?5:7.8)
  const speed=v>4.5?1:.72
  body.position.y=(.013-Math.cos(phase*2)*.018)*walk-.15*sneak
  chest.rotation.x=.056*walk+.053*reach+.28*sneak
  chest.rotation.y=-.115*Math.sin(phase)*walk
  chest.scale.y=1+.009*Math.sin(t*2.6)
  head.rotation.x=(talk?.063:.025)*Math.sin(t*(talk?7:1.55))+.09*reach-.16*sneak
  head.rotation.y=.097*Math.cos(t*1.22)
  eyes.forEach(e=>e.scale.y=t%3.8<.12?.09:1)
  for(let l of limbs){
   let a=l.s*Math.sin(phase)*walk,b=Math.max(0,-l.s*Math.cos(phase))*walk
   l.hip.rotation.x=-a*speed*.79-.12*walk-.56*sneak
   l.calf.rotation.x=b*(speed*1.12)+.07*walk+1.1*sneak
   l.foot.rotation.x=-(l.hip.rotation.x+l.calf.rotation.x)*.68
   l.arm.rotation.z=l.s*(.095+Math.sin(t*2)*.014+walk*.04)
   l.arm.rotation.x=a*.6*speed-.05-(l.s===1?reach*.99:0)
   l.fore.rotation.x=-.12-.46*walk*speed-(l.s===1?reach*.38:0)
  }
 }
 return {root,animate}
}
