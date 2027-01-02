/* Volkan Tapınağı: 4. bölümden itibaren. Eski haritadan hiçbir parça kullanılmaz. */
(()=>{
const T=THREE, TEX={}, IM={};
const lambert=(o={})=>new T.MeshLambertMaterial(o);
const M={zemin:lambert({vertexColors:true}),tahta:lambert({vertexColors:true}),kaya:lambert({emissive:0x2a0d04}),catlak:lambert({vertexColors:true}),lav:new T.MeshBasicMaterial({fog:true})};
const flat={}; const fm=n=>flat[n]||(flat[n]=new T.MeshBasicMaterial({alphaTest:.4,side:T.DoubleSide,color:0xfff0e6}));
for(const n in VIMG){ const i=new Image(); i.onload=()=>{ const t=new T.Texture(i); t.encoding=T.sRGBEncoding; t.anisotropy=4;
  if(n==='lav'){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(14,14)} if(n==='fon')t.matrixAutoUpdate=false; t.needsUpdate=true; TEX[n]=t; IM[n]=i;
  const m=M[n]||(n==='fon'?null:fm(n)); if(m){m.map=t;m.needsUpdate=true} }; i.src=VIMG[n] }
const floorI=new Inst(tileG,M.zemin,200,false), plankI=new Inst(tileG,M.tahta,120,false), wallI=new Inst(new T.BoxGeometry(1,1,1),M.kaya,260,false,false);
const geo={}; const quad=(n,w,h,center)=>{ const key=n+w+h+(center?'c':''); if(!geo[key]){ geo[key]=new T.PlaneGeometry(w,h); if(!center)geo[key].translate(0,h/2,0) } return new T.Mesh(geo[key],fm(n)) };
const arrowM=new T.MeshBasicMaterial({color:0x6b3a1c}), tipM=new T.MeshBasicMaterial({color:0xd9dde6});
const shaftG=new T.CylinderGeometry(.07,.07,1.5,6), tipG=new T.ConeGeometry(.17,.4,8);

/* tepe: yalnız görsel yükseklik, fizik düz kalır */
let start=Infinity, limit=Infinity;
const H=d=>{ const u=d-start-25; if(u<=0)return 0; const p=u%90; if(d-p+60>limit-15)return 0; return p<60?5*(1-Math.cos(p/60*TAU))/2:0 };
const slope=d=>Math.atan((H(d+.5)-H(d-.5)));

let things=[], haz=[];
function put(o,x,y,d){ o.position.set(x,y+H(d),-d); o.userData.d=d; scene.add(o); things.push(o); return o }
function hazard(type,d,extra){ const h={type,d,d0:d,...extra}; haz.push(h); return h }

window.volkan=function(l){
  const d0=genD, r0=Math.round(d0/LW), v=speedOf(l); if(start===Infinity)start=d0;
  const first=d0===start, kinds=['balta','gulle','bosluk','ok','cokme','ejder'];
  const order=[...kinds]; for(let i=0;i<8;i++)order.push(pick(kinds));
  const gap=Math.max(17,Math.round(v*1.35)), rowsN=Math.ceil((30+order.length*gap+30)/LW);
  const map=Array.from({length:rowsN},()=>({t:[1,1,1]})), rowAt=d=>Math.floor(d/LW)-r0;
  let d=d0+30, cracked=[];
  for(const kind of order){ const side=rnd()<.5?-1:1, lane=kind==='ejder'?1-side:Math.floor(rnd()*3);
    safes.push({d:d-gap*.5,l:1});
    for(let i=1;i<=4;i++) coin(lane,d-gap*.65+i*1.5);
    if(kind==='bosluk'){ const r=rowAt(d); map[r].t=[0,0,0]; map[r+1].t=[0,0,0]; arc(1,(r0+r+1)*LW,v) }
    else if(kind==='cokme'){ const r=rowAt(d); for(const k of [0,1,2]) if(k!==lane) for(const j of [0,1]) cracked.push({row:r+j,k}) }
    else if(kind==='balta'){ hazard('balta',d,{ph:rr(0,6)}) }
    else if(kind==='gulle'){ hazard('gulle',d,{x:(lane-1)*LW}); if(l>4) hazard('gulle',d+4,{x:(((lane+1)%3)-1)*LW}) }
    else if(kind==='ok'){ hazard('ok',d,{side,ph:rr(0,9)}) }
    else hazard('ejder',d,{side,ph:rr(0,2.4)});
    d+=gap }
  const end=(r0+rowsN)*LW; if(l===6)limit=end;
  map.forEach((m,i)=>{ rows.set(r0+i,m); const z=(r0+i+.5)*LW, plank=Math.floor(i/9)%3===2;
    for(let k=0;k<3;k++){ if(!m.t[k])continue; const c=cracked.find(c=>c.row===i&&c.k===k);
      if(c){ const o=new T.Mesh(tileG,M.catlak); put(o,(k-1)*LW,-.31,z); c.o=o; hazard('cokme',z,{o,m,k}) }
      else (plank?plankI:floorI).add((k-1)*LW,-.31+H(z),z,{rx:slope(z)}) }
    if(m.t.some(x=>x)) for(const s2 of [-1,1]){ const h=H(z)+4; wallI.add(s2*3.2,H(z)-.6-h/2,z,{sx:.5,sy:h,sz:LW*.98}) }
    if(i%4===0) for(const s2 of [-1,1]){ put(quad('mesale',1.1,2.4),s2*3.9,-.5,z) }
    if(i%11===5){ const s2=i%2?1:-1; put(quad('maymun',1.7,2.4),s2*5,-.4,z) }
    if(i%24===12){ const s2=(i/24|0)%2?1:-1; const o=quad('merdiven',9,8.2); o.position.y=0; put(o,s2*12,-4.6-H(z),z) }
    if(i%3===0) for(const s2 of [-1,1]){ const h=rr(1.5,4); wallI.add(s2*rr(7,16),-4.6+h/2,z+rr(-2,2),{sx:rr(1.5,3.5),sy:h,sz:rr(1.5,3.5),ry:rr(0,3)}) } });
  for(const h of haz) if(h.d>=d0&&!h.made){ h.made=1; build(h) }
  hearts.push({x:0,d:d-gap*.5,y:1.3}); gates.push({d:end-12,l}); genD=end; secs.push({type:'lava',d0,d1:end,l}) };

const warnT=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='rgba(255,40,30,.55)';g.beginPath();g.arc(64,64,60,0,7);g.fill();g.lineWidth=7;g.strokeStyle='#ffe23a';g.stroke();g.fillStyle='#fff';g.font='bold 86px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('!',64,70);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t})();
const warnM=new T.MeshBasicMaterial({map:warnT,transparent:true,depthWrite:false}), warnG=new T.PlaneGeometry(1.9,1.9); warnG.rotateX(-Math.PI/2);
window.uyari=()=>new T.Mesh(warnG,warnM);
function build(h){
  if(h.type==='balta'){ const g=new T.Group(), a=quad('balta',2.7,5.9); a.position.y=-5.9; g.add(a); h.o=put(g,0,6.3,h.d) }
  else if(h.type==='gulle'){ h.o=put(quad('gulle',1.9,1.9,true),h.x,.95,h.d) }
  else if(h.type==='ok'){ put(quad('maske',2.6,2.7),h.side*4.7,-.1,h.d); const g=new T.Group(), a=new T.Mesh(shaftG,arrowM), t=new T.Mesh(tipG,tipM);
    a.rotation.z=Math.PI/2; t.rotation.z=h.side*Math.PI/2; t.position.x=-h.side*.9; g.add(a,t); h.o=put(g,h.side*4.4,.75,h.d); h.w=[-1,0,1].map(k=>put(uyari(),k*LW,.06,h.d)) }
  else if(h.type==='ejder'){ const dr=quad('ejder',3,2.9); dr.scale.x=h.side; put(dr,h.side*4.2,-.2,h.d); const f=quad('alev',5,1.7,true); f.scale.x=h.side; h.o=put(f,h.side*.9,.85,h.d+.05); f.visible=false; h.w=[0,h.side].map(k=>put(uyari(),k*LW,.06,h.d)) } }

const hit0=hitAt;

const mine=q=>haz.find(h=>{ const dd=Math.abs(q.d-h.d);
  if(h.type==='balta') return dd<.5&&Math.abs(q.x-h.x)<1.05&&q.y<1.7;
  if(h.type==='gulle') return dd<.75&&Math.abs(q.x-h.x)<1.1&&q.y<1.5;
  if(h.type==='ok') return dd<.45&&Math.abs(q.x-h.x)<.85&&q.y<.8;
  if(h.type==='ejder') return h.on&&dd<.6&&q.x*h.side>-1.2&&q.y<1.2;
  return false })||null;
hitAt=q=>hit0(q)||mine(q);

const warn=(h,on)=>{ const v=on&&Math.sin(s.t*14)>-.4; for(const m of h.w)m.visible=v };
function move(){
  for(const h of haz){
    if(h.type==='balta'){ const a=Math.sin(s.t*2+h.ph)*.62; h.o.rotation.z=a; h.x=Math.sin(a)*5 }
    else if(h.type==='gulle'){ if(h.go===undefined&&s.d>h.d0-32)h.go=s.t; if(h.go!==undefined){ h.d=h.d0-(s.t-h.go)*5; h.o.position.z=-h.d; h.o.position.y=.95+H(h.d); h.o.rotation.z=(s.t-h.go)*5 } }
    else if(h.type==='ok'){ const t=(h.d-s.d)/Math.max(8,s.v); if(h.go===undefined&&t<.55&&state==='run')h.go=s.t; h.x=h.go===undefined?h.side*4.4:h.side*(4.4-(s.t-h.go)*8); h.o.position.x=h.x; h.o.visible=Math.abs(h.x)<4.6; warn(h,t<2.2&&t>0) }
    else if(h.type==='ejder'){ const t=(h.d-s.d)/Math.max(8,s.v); h.on=t<.9; h.o.visible=h.on; warn(h,t<2.4&&t>-.1); h.o.scale.y=1+Math.sin(s.t*30)*.08 }
    else if(h.type==='cokme'){ if(h.fall===undefined&&s.d>h.d-17){ h.fall=s.t; h.m.t[h.k]=0 } if(h.fall!==undefined){ const t=s.t-h.fall; h.o.position.y=-.31+H(h.d)-t*t*6; h.o.rotation.x=t*1.3 } } } }

const lavaPlane=new T.Mesh(new T.PlaneGeometry(220,220),M.lav); lavaPlane.rotation.x=-Math.PI/2; lavaPlane.visible=false; scene.add(lavaPlane);
const old={bg:scene.background,fog:scene.fog.color.clone(),hemi:hemi.color.clone(),ground:hemi.groundColor.clone(),sun:sun.color.clone()};
let inside=false;
function theme(on){ if(on===inside)return; inside=on;
  back.visible=rays.visible=abyss.visible=cloud.mesh.visible=!on; lavaPlane.visible=on;
  if(on){ scene.fog.color.set(0x8c3f33); scene.fog.near=45; hemi.color.set(0xffd9c4); hemi.groundColor.set(0xb0502a); sun.color.set(0xffb978); toast('Volkan Tapınağı!','Yeni harita') }
  else { scene.fog.near=26; scene.background=old.bg; scene.fog.color.copy(old.fog); hemi.color.copy(old.hemi); hemi.groundColor.copy(old.ground); sun.color.copy(old.sun) } }

const draw=R.render.bind(R);
R.render=(sc,cam)=>{
  const on=state!=='menu'&&s.d>=start-2&&s.d<limit-2; theme(on);
  move();
  if(on&&TEX.fon){ const b=TEX.fon, a=cam.aspect/(IM.fon.width/IM.fon.height), rx=Math.min(1,a), ry=Math.min(1,1/a); b.matrix.setUvTransform((1-rx)/2,(1-ry)*.6,rx,ry,0,0,0); scene.background=b;
    back.visible=rays.visible=false; lavaPlane.position.set(0,-4.6,-s.d); if(TEX.lav)TEX.lav.offset.set(Math.sin(s.t*.2)*.05,(s.d/220*14)%1) }
  things=things.filter(o=>{ if(o.userData.d>s.d-9)return true; scene.remove(o); return false });
  haz=haz.filter(h=>h.d>s.d-9);
  /* tepede karakter, kamera ve hareketli nesneler yükselir */
  const h=H(s.d), lift=[hero,blob,cam,bubble,aura];
  if(h){ for(const o of lift)o.position.y+=h }
  if(s.d>start-100){ const ci=coinI.instanceMatrix.array; for(let i=0;i<coinI.count;i++)ci[i*16+13]+=H(-ci[i*16+14]); coinI.instanceMatrix.needsUpdate=true;
    for(const q of hearts) if(q.o)q.o.position.y+=H(q.d);
    for(let i=0;i<PN;i++) if(pS[i])pP[i*3+1]+=H(-pP[i*3+2]);
    const da=dustM.instanceMatrix.array; for(let i=0;i<DN;i++)da[i*16+13]+=H(-da[i*16+14]); dustM.instanceMatrix.needsUpdate=true }
  draw(sc,cam);
  if(h){ for(const o of lift)o.position.y-=h }
};
const wipe0=wipe; wipe=()=>{ things.forEach(o=>scene.remove(o)); things=[]; haz=[]; start=Infinity; limit=Infinity; theme(false); wipe0() };
window.volkanBilgi=()=>({start,h:H(s.d),engel:haz.length,liste:haz.map(h=>[h.type,h.d])});
})();
