/* Buz Mağarası: 7. bölümden itibaren */
(()=>{
const T=THREE, TEX={}, IM={};
const lambert=(o={})=>new T.MeshLambertMaterial(o);
const M={kar:lambert({vertexColors:true}),buz:lambert({vertexColors:true,emissive:0x12303c}),duvar:lambert({emissive:0x0c1c2a}),catlak:lambert({vertexColors:true}),su:new T.MeshBasicMaterial()};
const flat={}; const fm=n=>flat[n]||(flat[n]=new T.MeshBasicMaterial({alphaTest:.4,side:T.DoubleSide}));
for(const n in BIMG){ const i=new Image(); i.onload=()=>{ const t=new T.Texture(i); t.encoding=T.sRGBEncoding; t.anisotropy=4;
  if(n==='su'){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(14,14)} if(n==='fon')t.matrixAutoUpdate=false; t.needsUpdate=true; TEX[n]=t; IM[n]=i;
  const m=M[n]||(n==='fon'?null:fm(n)); if(m){m.map=t;m.needsUpdate=true} }; i.src=BIMG[n] }
const snowI=new Inst(tileG,M.kar,170,false), iceI=new Inst(tileG,M.buz,130,false), wallI=new Inst(new T.BoxGeometry(1,1,1),M.duvar,260,false,false);
const geo={}; const quad=(n,w,h,center)=>{ const key=w+'_'+h+(center?'c':''); if(!geo[key]){ geo[key]=new T.PlaneGeometry(w,h); if(!center)geo[key].translate(0,h/2,0) } return new T.Mesh(geo[key],fm(n)) };
let start=Infinity, things=[], haz=[], ice=[];
function put(o,x,y,d){ o.position.set(x,y,-d); o.userData.d=d; scene.add(o); things.push(o); return o }

window.buz=function(l){
  const d0=genD, r0=Math.round(d0/LW), v=speedOf(l); if(start===Infinity)start=d0;
  const kinds=['sarkit','topu','kristal','bosluk','yeti','cokme'], order=[...kinds]; for(let i=0;i<8;i++)order.push(pick(kinds));
  const gap=Math.max(20,Math.round(v*1.5)), rowsN=Math.ceil((30+order.length*gap+30)/LW);
  const map=Array.from({length:rowsN},()=>({t:[1,1,1]})), rowAt=d=>Math.floor(d/LW)-r0, cracked=[], made=[];
  let d=d0+30;
  for(const type of order){ const lane=Math.floor(rnd()*3), bad=(lane+pick([1,2]))%3, side=rnd()<.5?-1:1;
    safes.push({d:d-gap*.5,l:1});
    for(let i=1;i<=4;i++) coin(lane,d-gap*.65+i*1.5);
    if(type==='bosluk'){ const r=rowAt(d); map[r].t=[0,0,0]; map[r+1].t=[0,0,0]; arc(1,(r0+r+1)*LW,v) }
    else if(type==='cokme'){ const r=rowAt(d); for(const k of [0,1,2]) if(k!==lane) for(const j of [0,1]) cracked.push({row:r+j,k}) }
    else if(type==='kristal'){ for(const k of [0,1,2]) if(k!==lane) made.push({type,d,x:(k-1)*LW}) }
    else made.push({type,d,d0:d,x:(bad-1)*LW,side});
    d+=gap }
  const end=(r0+rowsN)*LW;
  map.forEach((m,i)=>{ rows.set(r0+i,m); const z=(r0+i+.5)*LW, slick=Math.floor(i/8)%2===1; if(slick)ice.push(z);
    for(let k=0;k<3;k++){ if(!m.t[k])continue; const c=cracked.find(c=>c.row===i&&c.k===k);
      if(c){ const o=put(new T.Mesh(tileG,M.catlak),(k-1)*LW,-.31,z); made.push({type:'cokme',d:z,o,m,k}) }
      else (slick?iceI:snowI).add((k-1)*LW,-.31,z) }
    if(m.t.some(x=>x)) for(const q of [-1,1]) wallI.add(q*3.2,-2.6,z,{sx:.5,sy:4,sz:LW*.98});
    if(i%3===0) for(const q of [-1,1]){ const h=rr(1.6,2.8); put(quad('kume',1.9,2.4),q*rr(3.9,4.6),-.4,z).scale.setScalar(h/2.4); const w=rr(1.5,3.5); wallI.add(q*rr(6.5,15),-4.6+w/2,z+rr(-2,2),{sx:rr(1.5,3.5),sy:w,sz:rr(1.5,3.5),ry:rr(0,3)}) }
    if(i%16===8){ const q=(i/16|0)%2?1:-1; put(quad('mamut',4.6,4.6),q*6.8,-1.2,z) }
    if(i%28===14) put(quad('kapi',11.5,9),0,-.35,z) });
  for(const h of made){ build(h); haz.push(h) }
  hearts.push({x:0,d:d-gap*.5,y:1.3}); gates.push({d:end-12,l}); genD=end; secs.push({type:'ice',d0,d1:end,l}) };

function build(h){
  if(h.type==='sarkit'){ h.y=6.5; h.o=put(quad('sarkit',1.9,2.4),h.x,h.y,h.d); h.w=put(uyari(),h.x,.06,h.d) }
  else if(h.type==='topu'){ h.o=put(quad('topu',1.9,1.9,true),h.x,.95,h.d); h.w=put(uyari(),h.x,.06,h.d) }
  else if(h.type==='kristal'){ put(quad('kristal',2.1,1.25),h.x,-.08,h.d) }
  else if(h.type==='yeti'){ const y=put(quad('yeti',3,3.2),h.side*4.6,-.3,h.d+1); h.o=put(quad('topu',1.4,1.4,true),h.side*4.2,3,h.d+1); h.w=put(uyari(),h.x,.06,h.d) } }

const hit0=hitAt;
const mine=q=>haz.find(h=>{ const dd=Math.abs(q.d-h.d), dx=Math.abs(q.x-h.x);
  if(h.type==='sarkit') return dd<.6&&dx<.95&&h.y<1.5&&q.y<1.6;
  if(h.type==='topu') return dd<.75&&dx<1.1&&q.y<1.5;
  if(h.type==='kristal') return dd<.5&&dx<.95&&q.y<.9;
  if(h.type==='yeti') return h.down&&dd<.65&&dx<.95&&q.y<1.1;
  return false })||null;
hitAt=q=>hit0(q)||mine(q);

function move(){
  const blink=Math.sin(s.t*14)>-.4;
  for(const h of haz){ const t=(h.d-s.d)/Math.max(8,s.v), run=state==='run';
    if(h.type==='sarkit'){ if(h.go===undefined&&t<1&&run)h.go=s.t; if(h.go!==undefined){ const a=s.t-h.go; h.y=Math.max(-.1,6.5-a*a*22); h.o.position.y=h.y } h.w.visible=blink&&t<2.4&&t>0 }
    else if(h.type==='topu'){ if(h.go===undefined&&t<2&&run)h.go=s.t; if(h.go!==undefined){ h.d=h.d0-(s.t-h.go)*3.5; h.o.position.z=-h.d; h.o.rotation.z=(s.t-h.go)*3.5; h.w.position.z=-h.d+2.5 } h.w.visible=blink&&t<2.6&&t>.4 }
    else if(h.type==='yeti'){ if(h.go===undefined&&t<1.9&&run)h.go=s.t; if(h.go!==undefined){ const u=Math.min(1,(s.t-h.go)/.9); h.o.position.x=lerp(h.side*4.2,h.x,u); h.o.position.y=lerp(3,.6,u)+Math.sin(u*Math.PI)*2.5; h.o.position.z=-lerp(h.d+1,h.d,u); h.down=u>=1 } h.w.visible=blink&&t<2.4&&t>0&&!h.down }
    else if(h.type==='cokme'){ if(h.fall===undefined&&t<1.3&&run){ h.fall=s.t; h.m.t[h.k]=0 } if(h.fall!==undefined){ const a=s.t-h.fall; h.o.position.y=-.31-a*a*6; h.o.rotation.x=a*1.3 } } } }

const water=new T.Mesh(new T.PlaneGeometry(220,220),M.su); water.rotation.x=-Math.PI/2; water.visible=false; scene.add(water);
const old={bg:scene.background,fog:scene.fog.color.clone(),hemi:hemi.color.clone(),ground:hemi.groundColor.clone(),sun:sun.color.clone()};
let inside=false;
const draw=R.render.bind(R);
R.render=(sc,cam)=>{
  const on=state!=='menu'&&s.d>=start-2&&!!TEX.fon;
  move();
  things=things.filter(o=>{ if(o.userData.d>s.d-9)return true; scene.remove(o); return false });
  haz=haz.filter(h=>h.d>s.d-9);
  if(on){ if(!inside)setTimeout(()=>{if(inside)toast('Buz Mağarası!','Yeni harita')},1900); inside=true;
    const b=TEX.fon, a=cam.aspect/(IM.fon.width/IM.fon.height), rx=Math.min(1,a), ry=Math.min(1,1/a); b.matrix.setUvTransform((1-rx)/2,(1-ry)*.6,rx,ry,0,0,0); scene.background=b;
    back.visible=rays.visible=abyss.visible=cloud.mesh.visible=false; water.visible=true; water.position.set(0,-4.6,-s.d); if(TEX.su)TEX.su.offset.y=(s.d/220*14)%1;
    scene.fog.color.set(0x8dbbd2); scene.fog.near=45; hemi.color.set(0xeaf6ff); hemi.groundColor.set(0x6f9ab8); sun.color.set(0xdceeff);
    /* buzda biraz hızlanır */
    if(state==='run'&&inv<=0){ const z=ice.some(z=>Math.abs(z-s.d)<1.2); const v=speedOf(curL); s.v+=((z?v*1.12:v)-s.v)*.08 } }
  else if(inside){ inside=false; water.visible=false; back.visible=rays.visible=abyss.visible=cloud.mesh.visible=true; scene.background=old.bg; scene.fog.color.copy(old.fog); scene.fog.near=26; hemi.color.copy(old.hemi); hemi.groundColor.copy(old.ground); sun.color.copy(old.sun) }
  ice=ice.filter(z=>z>s.d-5);
  draw(sc,cam);
};
const wipe0=wipe; wipe=()=>{ things.forEach(o=>scene.remove(o)); things=[]; haz=[]; ice=[]; start=Infinity; wipe0() };
window.buzBilgi=()=>({start,engel:haz.length});
})();
