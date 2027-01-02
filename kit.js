/* 3 harita: Başlangıç Ormanı · Gizemli Vadi · Volkanik Mağara (her biri 3 bölüm) */
(()=>{
const T=THREE,L=c=>new T.MeshLambertMaterial({color:c}),B=c=>new T.MeshBasicMaterial({color:c});
const mats={},mat=n=>{if(mats[n])return mats[n];const t=new T.Texture(),i=new Image();t.encoding=T.sRGBEncoding;i.onload=()=>{t.image=i;t.needsUpdate=true};i.src=KIT[n].u;return mats[n]=new T.MeshBasicMaterial({map:t,transparent:true,alphaTest:.3,side:T.DoubleSide})};
if(window.EIMG)for(const[a,b]of[['roket','roket'],['kaykay','kay']])if(EIMG[a])EIMG[a]=KIT[b];
const plane=new T.PlaneGeometry(1,1),floor=new Inst(tileG,new T.MeshLambertMaterial({vertexColors:true}),1200,false);
let list=[],props=[],power=0,boost=0,last=0;
const add=(o,x,y,d)=>{o.position.set(x,y,-d);o.userData.d=d;scene.add(o);props.push(o);return o};
const pic=(n,w,x,d,y)=>{const o=new T.Mesh(plane,mat(n)),h=w/KIT[n].o;o.scale.set(w,h,1);return add(o,x,y===undefined?h/2:y,d)};
const geo={col:new T.CylinderGeometry(.45,.55,4.5,8),cap:new T.BoxGeometry(1.4,.4,1.4),cone:new T.ConeGeometry(3,4,9),ball:new T.IcosahedronGeometry(.65),spike:new T.ConeGeometry(.16,.5,6),chain:new T.CylinderGeometry(.06,.06,4,5),flat:new T.PlaneGeometry(60,1),puff:new T.SphereGeometry(1,10,8)};
const stone=L(0x8a7460),dark=L(0x3a2a28),lava=B(0xff6a10),water=B(0x35b5e8),pink=L(0xf4c4ee),iron=L(0x4b5266);
const THEME=[
 {ad:'Başlangıç Ormanı',tile:[0xc79a5b,0xb98c50],obs:['kasa','koni','bariyer','rampa']},
 {ad:'Gizemli Vadi',tile:[0xe8c838,0x6fb83c],obs:['su','donen','kutuk','halka','kapi','ped','zaman']},
 {ad:'Volkanik Mağara',tile:[0x5a4038,0x49332e],obs:['gulle','ates','gayzer','duvar','demir','kopru'],fog:0x3a140c}];
const old={bg:scene.background,fog:scene.fog.color.clone()};
function ball(){const g=new T.Group(),p=new T.Group();p.position.y=5;g.add(p);const c=new T.Mesh(geo.chain,iron);c.position.y=-2;const b=new T.Mesh(geo.ball,iron);b.position.y=-4.2;p.add(c,b);
  for(const[x,y]of[[0,1],[0,-1],[1,0],[-1,0],[.7,.7],[-.7,.7]]){const s=new T.Mesh(geo.spike,stone);s.position.set(x*.75,y*.75,0);s.rotation.z=Math.atan2(-x,y);b.add(s)}return g}
function obstacle(type,d){const lane=Math.floor(rnd()*3),x=(lane-1)*LW,o={type,d,d0:d,x};
  if(type==='koni'||type==='kasa'||type==='duvar'){for(const l of[lane,(lane+1)%3])list.push({...o,x:(l-1)*LW,o:pic(type,2,(l-1)*LW,d)});return}
  if(type==='bariyer')o.o=pic(type,2.1,x,d);
  else if(type==='rampa'||type==='ped')o.o=pic(type,2.1,x,d,.45);
  else if(type==='halka')o.o=pic(type,2.6,x,d,1.4);
  else if(type==='kutuk'){o.x=0;o.o=pic(type,LW*3,0,d,2)}
  else if(type==='kapi'||type==='zaman'||type==='demir')o.o=pic(type,2.1,x,d);
  else if(type==='ates'){o.o=pic(type,1.8,x,d,1)}
  else if(type==='gayzer')o.o=pic(type,2,x,d);
  else if(type==='gulle')o.o=add(ball(),0,0,d);
  else if(type==='donen')rotors.push({d,x:0,len:2.6,solid:1,arms:[{h:.7,a:rr(0,6),w:1.5,n:4}]});
  if(o.o)list.push(o)}
function scenery(n,d0,d1){
  if(n===0)land(d0,d1,true);
  else{ if(n===1){bank(d0,d1,3.48);jungle(d0,d1,3.48,false)}
    for(let d=d0+3;d<d1;d+=6){const w=new T.Mesh(geo.flat,n===1?water:lava);w.rotation.x=-Math.PI/2;w.scale.y=6.1;add(w,0,n===1?-1.6:-2.5,d)}
    for(let d=d0+6;d<d1;d+=12)for(const s of[-1,1]){
      if(n===1){const p=new T.Mesh(geo.puff,pink);p.scale.set(2.2,.8,1);add(p,s*rr(7,11),rr(3,5),d)}
      else{add(new T.Mesh(geo.col,stone),s*4.6,1,d);add(new T.Mesh(geo.cap,stone),s*4.6,3.4,d);const v=add(new T.Mesh(geo.cone,dark),s*rr(9,13),-.5,d+5),m=new T.Mesh(geo.puff,lava);m.scale.setScalar(.7);m.position.y=2;v.add(m)}}}}
genPart=()=>{const l=lvlGen++,n=Math.floor((l-1)/3)%3,th=THEME[n],v=speedOf(l),d0=genD,r0=Math.round(d0/LW),gap=Math.max(16,v*1.35),count=9+Math.min(5,l),rowsN=Math.ceil((24+count*gap+20)/LW),d1=d0+rowsN*LW;
  const map=Array.from({length:rowsN},()=>[1,1,1]);
  pic('basla',9,0,d0+14,2.6);
  for(let i=0;i<count;i++){const d=d0+24+i*gap,type=th.obs[i<th.obs.length?i:Math.floor(rnd()*th.obs.length)],lane=Math.floor(rnd()*3);
    safes.push({d:d-gap*.5,l:1});for(let c=0;c<4;c++)coin(lane,d-gap*.55+c*1.4);
    if(type==='su'||type==='kopru'){const r=Math.floor(d/LW)-r0;for(let j=0;j<3;j++){map[r+j]=[0,0,0];map[r+j][lane]=1;coin(lane,(r0+r+j+.5)*LW)}
      safes.push({d:d-3,l:lane});if(type==='su')pic('su',2.6,(lane-1)*LW,d,.25)}
    else obstacle(type,d);
    if(i===4){list.push({type:'mik',d:d+gap*.5,x:0,o:pic('mik',1.2,0,d+gap*.5,1.1)});hearts.push({x:0,d:d+gap*.7,y:1.3})}}
  map.forEach((t,j)=>{rows.set(r0+j,{t});for(let k=0;k<3;k++)if(t[k])floor.add((k-1)*LW,-.31,(r0+j+.5)*LW,{c:new T.Color(th.tile[(j+k)%2])})});
  scenery(n,d0,d1);pic('bitis',9,0,d1-12,2.9);gates.push({d:d1-12,l});genD=d1;
  levels.push({l,d0,d1});secs.push({type:'kit',d0,d1,l,n})};
const hit0=hitAt;
const mine=q=>list.find(h=>{if(Math.abs(q.d-h.d)>.6)return false;const near=Math.abs(q.x-h.x)<.9;
  switch(h.type){
    case'rampa':case'ped':case'halka':case'mik':return false;
    case'kutuk':return !(q.slide>0&&q.y<.8)&&q.y<3.2;
    case'zaman':case'gayzer':return h.on&&near&&q.y<1.5;
    case'kapi':case'demir':return near&&q.y<2.3;
    default:return near&&q.y<.9}})||null;
hitAt=q=>hit0(q)||mine(q);
const wipe0=wipe;wipe=()=>{props.forEach(o=>scene.remove(o));props=[];list=[];power=boost=0;wipe0()};
let cur=-1;const draw=R.render.bind(R);
R.render=(sc,cam)=>{const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;
  for(const h of list){const o=h.o;
    if(h.type==='kapi'){h.x=Math.sin(s.t*1.6+h.d0)*LW;o.position.x=h.x}
    else if(h.type==='gulle'){const a=Math.sin(s.t*2+h.d0)*.7;o.children[0].rotation.z=a;h.x=Math.sin(a)*4.2}
    else if(h.type==='zaman'||h.type==='gayzer'){h.on=Math.sin(s.t*2.4+h.d0)>0;o.visible=h.type==='zaman'||h.on;if(h.type==='zaman')o.position.y=h.on?o.scale.y/2:-o.scale.y*.35}
    else if(h.type==='ates'&&state==='run'&&h.d-s.d<30){h.d-=dt*4;o.position.z=-h.d;o.userData.d=h.d}
    if(state==='run'&&!h.used&&Math.abs(h.d-s.d)<1&&Math.abs(h.x-s.x)<1.2){
      if(h.type==='rampa'&&s.on){h.used=1;jump(s);s.vy*=1.35;play('jump')}
      else if((h.type==='ped'&&s.y<.3)||h.type==='halka'){h.used=1;boost=2.5;play('dbl');toast('Hız!')}
      else if(h.type==='mik'){h.used=1;o.visible=false;power=8;play('heart');toast('Mıknatıs!')}}}
  if(state==='run'){ if(boost>0){boost-=dt;s.v=speedOf(curL)*(boost>0?1.3:1)}
    if(power>0){power-=dt;for(const c of coins)if(!c.got&&c.d>s.d-1&&c.d<s.d+11){const k=Math.min(1,dt*11);c.x+=(s.x-c.x)*k;c.y+=(s.y+.75-c.y)*k;c.d+=(s.d-c.d)*k}}}
  props=props.filter(o=>{if(o.userData.d>s.d-10)return true;scene.remove(o);return false});list=list.filter(h=>h.d>s.d-10);
  const sec=secs.find(q=>s.d>=q.d0-2&&s.d<q.d1),n=sec?sec.n:0;
  if(n!==cur){if(state==='run')toast(THEME[n].ad+'!');cur=n}
  back.visible=rays.visible=n!==2;abyss.visible=cloud.mesh.visible=false;scene.background=n===2?new T.Color(THEME[2].fog):old.bg;scene.fog.color.set(n===2?THEME[2].fog:old.fog);
  draw(sc,cam)};
reset();
})();
