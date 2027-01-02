/* Aşağı kaydırınca takla + 3 yeni engel: alçak tabela (takla), kütük (zıpla), kaya (şerit değiştir) */
(()=>{
const T=THREE, M=c=>new T.MeshLambertMaterial({color:c});
const put=(g,geo,mat,x,y,z=0)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;g.add(m);return m};
const cv=document.createElement('canvas');cv.width=256;cv.height=64;const c=cv.getContext('2d');
c.fillStyle='#ffc21a';c.fillRect(0,0,256,64);c.fillStyle='#33261c';for(let x=-64;x<256;x+=64){c.beginPath();c.moveTo(x,64);c.lineTo(x+32,64);c.lineTo(x+96,0);c.lineTo(x+64,0);c.fill()}
const stripe=new T.MeshLambertMaterial({map:new T.CanvasTexture(cv)}), wood=M(0x8a5226), cut=M(0xe0a565), stone=M(0x8d93a6);
const leaf=M(0x3fae3a), iron=M(0x4b5266), red=M(0xf0342b), blue=M(0x2478e8), silver=M(0xe8ecf5), moss=M(0x5fbf3f);
function magnet(){ const g=new T.Group();
  [[red,Math.PI,-1],[blue,Math.PI*1.5,1]].forEach(([m,a,k])=>{ put(g,new T.TorusGeometry(.36,.14,12,20,Math.PI/2),m,0,0).rotation.z=a; put(g,new T.BoxGeometry(.28,.34,.28),m,k*.36,.17); put(g,new T.BoxGeometry(.3,.18,.3),silver,k*.36,.43) });
  return g }
function build(type,lanes){ const g=new T.Group();
  if(type==='bar'){ const w=LW*3+.4;
    [1.42,1.98].forEach(y=>put(g,new T.BoxGeometry(w,.44,.26),stripe,0,y));
    [-w/2,0,w/2].forEach(x=>{ if(x) { put(g,new T.CylinderGeometry(.19,.22,2.6,10),wood,x,1.3); put(g,new T.SphereGeometry(.23,12,8),cut,x,2.62) } });
    for(let i=0;i<34;i++){ const x=-w/2+w*i/33; put(g,new T.SphereGeometry(.13,8,6),leaf,x,2.24+Math.sin(i*1.9)*.07,.1).scale.set(1.5,.6,.8) } }
  else if(type==='mag'){ const m=magnet(); m.position.set((lanes[0]-1)*LW,1.1,0); g.add(m) }
  else for(const l of lanes){ const x=(l-1)*LW;
    if(type==='log'){ put(g,new T.BoxGeometry(LW*.9,.22,.8),iron,x,.11); [-1,0,1].forEach(k=>{ put(g,new T.ConeGeometry(.24,.7,14),red,x+k*LW*.28,.56); put(g,new T.CylinderGeometry(.27,.27,.08,14),silver,x+k*LW*.28,.25) }) }
    else [[0,.62,0,.85],[-.6,.32,.25,.45],[.62,.28,.2,.38]].forEach(([dx,y,z,r])=>{ put(g,new T.DodecahedronGeometry(r),stone,x+dx,y,z); put(g,new T.SphereGeometry(r*.65,10,8),moss,x+dx,y+r*.7,z).scale.y=.35 }) }
  scene.add(g); return g }
let list=[], nextD=40, n=0, told=false, lastD=0, power=0, last=performance.now();
const held=magnet(); held.scale.setScalar(.6); held.visible=false; scene.add(held);
const clear=()=>{list.forEach(o=>scene.remove(o.g));list=[];nextD=40;n=0;told=false;power=0};
/* yalnızca düz ve boş yola koy */
function free(d){ for(let z=d-6;z<=d+5;z+=1) for(let l=0;l<3;l++) for(const t of [s.t,s.t+2]){ const y=groundAt((l-1)*LW,z,t); if(y===null||Math.abs(y)>.05) return false }
  return ![spikes,rotors,gates].some(a=>a.some(o=>Math.abs(o.d-d)<9)) }
function spawn(){ if(s.d<lastD-5)clear(); lastD=s.d;
  nextD=Math.max(nextD,s.d+30);
  while(nextD<s.d+55){ if(free(nextD)){ const type=['bar','mag','log','rock'][n++%4], a=Math.floor(Math.random()*3);
      const lanes=type==='rock'||type==='mag'?[a]:[a,(a+1)%3]; list.push({d:nextD,type,lanes,g:build(type,type==='bar'?[]:lanes)}); list.at(-1).g.position.z=-nextD; nextD+=26 } else nextD+=2 }
  list=list.filter(o=>{ if(o.d>s.d-6)return true; scene.remove(o.g); return false }) }
const hit=hitAt;
hitAt=q=>hit(q)||list.find(o=>{ const dd=Math.abs(q.d-o.d), near=o.lanes.some(l=>Math.abs(q.x-(l-1)*LW)<1.1);
  if(o.type==='mag') return false;
  if(o.type==='bar') return dd<.5 && !(q.slide>0&&q.y<.8) && q.y<3.5;
  if(o.type==='log') return dd<.6 && near && q.y<.6;
  return dd<.7 && near && q.y<1.6 })||null;
let rolling=false; const draw=R.render.bind(R);
R.render=(sc,cam)=>{
  if(state==='menu'){ if(list.length)clear() } else if(state==='run'){ spawn();
    if(!told&&list.some(o=>o.type==='bar'&&o.d-s.d<20&&o.d>s.d)){told=true;toast('Aşağı kaydır: takla!')} }
  const now=performance.now(), dt=Math.max(0,Math.min(.05,(now-last)/1000)); last=now;
  if(state==='run'){ power-=dt;
    for(const o of list) if(o.type==='mag'){ o.g.children[0].rotation.y+=dt*3; if(Math.abs(o.d-s.d)<1&&Math.abs((o.lanes[0]-1)*LW-s.x)<1.2&&s.y<2.2){ o.d=-99; scene.remove(o.g); power=8; play('heart'); toast('Mıknatıs!') } }
    /* altınları karaktere çek */
    if(power>0) for(const q of coins) if(!q.got&&q.d>s.d-1&&q.d<s.d+11){ const k=Math.min(1,dt*11); q.x+=(s.x-q.x)*k; q.y+=(s.y+.75-q.y)*k; q.d+=(s.d-q.d)*k } }
  held.visible=power>0&&state!=='menu'; if(held.visible){ held.position.set(hero.position.x,hero.position.y+1.5,hero.position.z); held.rotation.y+=dt*3 }
  if(s.slide>0&&s.on&&(state==='run'||state==='pause')){ rolling=true; const p=1-s.slide/.7, k=Math.max(0,Math.min(1,p*5,(1-p)*5));
    hero.rotation.order='YXZ'; hero.rotation.set(Math.PI*2*p,Math.PI,0,'YXZ'); hero.scale.setScalar(.86-.1*k); hero.position.y-=.4*k }
  else if(rolling){ rolling=false; hero.rotation.order='XYZ' }
  draw(sc,cam);
};
})();
