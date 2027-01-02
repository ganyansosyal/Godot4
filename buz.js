/* Buz Mağarası: 7. bölümden itibaren */
(()=>{
const T=THREE, TEX={}, IM={};
const lambert=(o={})=>new T.MeshLambertMaterial(o);
const M={kar:lambert({vertexColors:true}),buz:lambert({vertexColors:true,emissive:0x12303c}),duvar:lambert({emissive:0x0c1c2a}),su:new T.MeshBasicMaterial()};
const flat={}; const fm=n=>flat[n]||(flat[n]=new T.MeshBasicMaterial({alphaTest:.4,side:T.DoubleSide}));
for(const n in BIMG){ const i=new Image(); i.onload=()=>{ const t=new T.Texture(i); t.encoding=T.sRGBEncoding; t.anisotropy=4;
  if(n==='su'){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(14,14)} if(n==='fon')t.matrixAutoUpdate=false; t.needsUpdate=true; TEX[n]=t; IM[n]=i;
  const m=M[n]||(n==='fon'?null:fm(n)); if(m){m.map=t;m.needsUpdate=true} }; i.src=BIMG[n] }
const snowI=new Inst(tileG,M.kar,170,false), iceI=new Inst(tileG,M.buz,130,false), wallI=new Inst(new T.BoxGeometry(1,1,1),M.duvar,260,false,false);
const geo={}; const quad=(n,w,h,center)=>{ const key=w+'_'+h+(center?'c':''); if(!geo[key]){ geo[key]=new T.PlaneGeometry(w,h); if(!center)geo[key].translate(0,h/2,0) } return new T.Mesh(geo[key],fm(n)) };
let limit=Infinity, start=Infinity, things=[], haz=[], ice=[];
function put(o,x,y,d){ o.position.set(x,y,-d); o.userData.d=d; scene.add(o); things.push(o); return o }

window.buz=function(l){
  const d0=genD, r0=Math.round(d0/LW), v=speedOf(l); if(start===Infinity)start=d0;
  /* sıra sabit başlar, sonrası karışır; her yeni buz bölümünde daha sık gelir */
  const order=['sarkit','duvar','rampa','yeti','kizak','duvar']; for(let i=0;i<8+Math.min(4,l-7);i++)order.push(pick(['sarkit','duvar','rampa','yeti']));
  order.splice(11,0,'kizak');
  const gap=Math.max(22,Math.round(v*1.6)-(l-7)), rowsN=Math.ceil((30+order.length*gap+30)/LW);
  const map=Array.from({length:rowsN},()=>({t:[1,1,1]})), rowAt=d=>Math.floor(d/LW)-r0, made=[];
  let d=d0+30;
  for(const type of order){ const lane=Math.floor(rnd()*3);
    safes.push({d:d-gap*.5,l:1});
    if(type!=='rampa') for(let i=1;i<=4;i++) coin(lane,d-gap*.6+i*1.5);
    if(type==='rampa'){ const r=rowAt(d)+1; for(let j=0;j<3;j++)map[r+j].t=[0,0,0]; const z=(r0+r)*LW-1;
      made.push({type,d:z}); for(let k=0;k<3;k++) for(let i=1;i<8;i++){ const u=i/8; coin(k,z+u*v,.9+Math.sin(u*Math.PI)*5) } }
    else if(type==='sarkit'){ const free=lane; for(const k of [0,1,2]) if(k!==free) made.push({type,d:d+(k%2)*3,x:(k-1)*LW}) }
    else made.push({type,d,d0:d,x:(lane-1)*LW});
    d+=gap }
  const end=(r0+rowsN)*LW; if(l===9)limit=end;
  map.forEach((m,i)=>{ rows.set(r0+i,m); const z=(r0+i+.5)*LW, slick=Math.floor(i/8)%2===1; if(slick)ice.push(z);
    for(let k=0;k<3;k++) if(m.t[k]) (slick?iceI:snowI).add((k-1)*LW,-.31,z);
    if(m.t[0]) for(const q of [-1,1]) wallI.add(q*3.2,-2.6,z,{sx:.5,sy:4,sz:LW*.98});
    if(i%3===0) for(const q of [-1,1]){ const h=rr(1.6,2.8); put(quad('kume',1.9,2.4),q*rr(3.9,4.6),-.4,z).scale.setScalar(h/2.4); const w=rr(1.5,3.5); wallI.add(q*rr(6.5,15),-4.6+w/2,z+rr(-2,2),{sx:rr(1.5,3.5),sy:w,sz:rr(1.5,3.5),ry:rr(0,3)}) }
    if(i%16===8){ const q=(i/16|0)%2?1:-1; put(quad('mamut',4.6,4.6),q*6.8,-1.2,z) }
    if(i%28===14) put(quad('kapi',11.5,9),0,-.35,z) });
  for(const h of made){ build(h); haz.push(h) }
  hearts.push({x:0,d:d-gap*.5,y:1.3}); gates.push({d:end-12,l}); genD=end; secs.push({type:'ice',d0,d1:end,l}) };

const isaret=(yazi,renk)=>{ const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');g.fillStyle=renk;g.fillRect(0,0,256,128);g.fillStyle='#fff';g.font='bold 58px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(yazi,128,68);
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;const geo2=new T.PlaneGeometry(LW*3,3.2);geo2.rotateX(-Math.PI/2);return [geo2,new T.MeshBasicMaterial({map:t,transparent:true,opacity:.8,depthWrite:false})] };
const ZIPLA=isaret('▲ ZIPLA','#e8402c'), KAY=isaret('▼ KAY','#1668d8'), RAMPA=isaret('▲▲▲','#ff9d12');
const tabela=(a,d,y=.06)=>put(new T.Mesh(a[0],a[1]),0,y,d);
function build(h){
  if(h.type==='sarkit'){ h.y=6.5; h.o=put(quad('sarkit',1.9,2.4),h.x,h.y,h.d); h.w=put(uyari(),h.x,.06,h.d) }
  else if(h.type==='duvar'){ h.o=new T.Group(); for(let k=-1;k<2;k++){ const q=quad('kristal',LW*1.15,2.7); q.position.x=k*LW; h.o.add(q) } put(h.o,0,-.1,h.d); h.w=tabela(KAY,h.d-3) }
  else if(h.type==='rampa'){ tabela(RAMPA,h.d-1) }
  else if(h.type==='yeti'){ put(quad('yeti',3.4,3.6),4.7,-.3,h.d+6); h.o=new T.Group(); for(let k=-1;k<2;k++){ const q=quad('topu',1.5,1.5,true); q.position.set(k*LW,.35,0); q.scale.y=.6; h.o.add(q) } h.o.visible=false; put(h.o,0,0,h.d+6); h.w=tabela(ZIPLA,h.d) }
  else if(h.type==='kizak'){ h.o=put(quad('kume',1.7,2),h.x,0,h.d) } }

const hit0=hitAt;
const mine=q=>haz.find(h=>{ const dd=Math.abs(q.d-h.d);
  if(h.type==='sarkit') return dd<.6&&Math.abs(q.x-h.x)<.95&&h.y<1.5&&q.y<1.6;
  if(h.type==='duvar') return !h.broken&&dd<.5&&!(q.slide>0);
  if(h.type==='yeti') return h.go!==undefined&&dd<.5&&q.y<.75;
  return false })||null;
hitAt=q=>hit0(q)||mine(q);

let sled=0, lastT=0;
const kir=h=>{ h.broken=1; h.o.visible=false; h.w.visible=false; shake=.5; play('coin'); burst(s.x,1.2,-h.d,34,7,[0xffffff,0xaee8ff,0x5cc8ff],.7); got+=5; $('coins').textContent=got };
function move(){
  const blink=Math.sin(s.t*14)>-.4, dt=Math.max(0,Math.min(.1,s.t-lastT)); lastT=s.t; sled=Math.max(0,sled-dt);
  for(const h of haz){ const t=(h.d-s.d)/Math.max(8,s.v), run=state==='run';
    if(h.type==='sarkit'){ if(h.go===undefined&&t<1&&run)h.go=s.t; if(h.go!==undefined){ const a=s.t-h.go; h.y=Math.max(-.1,6.5-a*a*22); h.o.position.y=h.y } h.w.visible=blink&&t<2.4&&t>0 }
    else if(h.type==='duvar'){ if(!h.broken){ h.w.visible=blink&&t<2.4&&t>0; if(run&&Math.abs(h.d-s.d)<.8&&(s.slide>0||sled>0))kir(h) } }
    else if(h.type==='rampa'){ if(run&&!h.used&&s.on&&s.d>h.d-2.2&&s.d<h.d+1){ h.used=1; s.slide=0; s.vy=JV*1.7; s.on=false; s.j=1; play('dbl'); toast('Uçuş!') } }
    else if(h.type==='yeti'){ if(h.go===undefined&&t<2&&run){ h.go=s.t; h.o.visible=true; shake=.6; play('hit') } if(h.go!==undefined){ h.d=h.d0+6-(s.t-h.go)*6; h.o.position.z=-h.d } h.w.visible=blink&&t<2.6&&h.d>s.d }
    else if(h.type==='kizak'){ if(!h.used){ h.o.position.y=.25+Math.sin(s.t*6)*.2; if(run&&Math.abs(h.d-s.d)<1&&Math.abs(h.x-s.x)<1.2&&s.y<2){ h.used=1; h.o.visible=false; sled=4; toast('SÜPER KIZAK!','Her şeyi kır geç') } } } }
  if(sled>0&&state==='run'){ inv=Math.max(inv,2);
    if(Math.random()<.8)burst(s.x,s.y+.3,-s.d+.8,3,2.5,[0xffffff,0x8fe3ff],.6);
    for(const c of coins) if(!c.got&&c.d>s.d-1&&c.d<s.d+10){ c.x+=(s.x-c.x)*.18; c.y+=(s.y+.75-c.y)*.18; c.d+=(s.d-c.d)*.18 } } }

const water=new T.Mesh(new T.PlaneGeometry(220,220),M.su); water.rotation.x=-Math.PI/2; water.visible=false; scene.add(water);
const old={bg:scene.background,fog:scene.fog.color.clone(),hemi:hemi.color.clone(),ground:hemi.groundColor.clone(),sun:sun.color.clone()};
let inside=false;
const draw=R.render.bind(R);
R.render=(sc,cam)=>{
  const on=state!=='menu'&&s.d>=start-2&&s.d<limit-2&&!!TEX.fon;
  move();
  things=things.filter(o=>{ if(o.userData.d>s.d-9)return true; scene.remove(o); return false });
  haz=haz.filter(h=>h.d>s.d-9);
  if(on){ if(!inside)setTimeout(()=>{if(inside)toast('Buz Mağarası!','Yeni harita')},3200); inside=true;
    const b=TEX.fon, a=cam.aspect/(IM.fon.width/IM.fon.height), rx=Math.min(1,a), ry=Math.min(1,1/a); b.matrix.setUvTransform((1-rx)/2,(1-ry)*.6,rx,ry,0,0,0); scene.background=b;
    back.visible=rays.visible=abyss.visible=cloud.mesh.visible=false; water.visible=true; water.position.set(0,-4.6,-s.d); if(TEX.su)TEX.su.offset.y=(s.d/220*14)%1;
    scene.fog.color.set(0x8dbbd2); scene.fog.near=45; hemi.color.set(0xeaf6ff); hemi.groundColor.set(0x6f9ab8); sun.color.set(0xdceeff);
    /* buzda biraz hızlanır */
    if(state==='run'){ const z=ice.some(z=>Math.abs(z-s.d)<1.2), v=speedOf(curL)*(sled>0?1.5:z?1.12:1); if(sled>0||inv<=0)s.v+=(v-s.v)*.08 } }
  else if(inside){ inside=false; water.visible=false; back.visible=rays.visible=abyss.visible=cloud.mesh.visible=true; scene.background=old.bg; scene.fog.color.copy(old.fog); scene.fog.near=26; hemi.color.copy(old.hemi); hemi.groundColor.copy(old.ground); sun.color.copy(old.sun) }
  ice=ice.filter(z=>z>s.d-5);
  draw(sc,cam);
};
const wipe0=wipe; wipe=()=>{ things.forEach(o=>scene.remove(o)); things=[]; haz=[]; ice=[]; sled=0; start=Infinity; limit=Infinity; wipe0() };
window.buzBilgi=()=>({start,engel:haz.length,liste:haz.map(h=>[h.type,h.d])});
})();
