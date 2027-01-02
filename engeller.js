/* Aşağı kaydırınca takla + 3 yeni engel: alçak tabela (takla), kütük (zıpla), kaya (şerit değiştir) */
(()=>{
const T=THREE, M=c=>new T.MeshLambertMaterial({color:c});
const put=(g,geo,mat,x,y,z=0)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;g.add(m);return m};
const cv=document.createElement('canvas');cv.width=256;cv.height=64;const c=cv.getContext('2d');
c.fillStyle='#fff';c.fillRect(0,0,256,64);c.fillStyle='#ff3b30';for(let x=-64;x<256;x+=64){c.beginPath();c.moveTo(x,64);c.lineTo(x+32,64);c.lineTo(x+96,0);c.lineTo(x+64,0);c.fill()}
const stripe=new T.MeshLambertMaterial({map:new T.CanvasTexture(cv)}), wood=M(0x8a5226), cut=M(0xe0a565), stone=M(0x8d93a6);
function build(type,lanes){ const g=new T.Group();
  if(type==='bar'){ const w=LW*3+.4; put(g,new T.BoxGeometry(w,.9,.3),stripe,0,1.65); [-w/2,w/2].forEach(x=>put(g,new T.CylinderGeometry(.16,.16,2.4,10),wood,x,1.2)) }
  else for(const l of lanes){ const x=(l-1)*LW;
    if(type==='log'){ put(g,new T.CylinderGeometry(.34,.34,LW*.85,14),wood,x,.34).rotation.z=Math.PI/2; [-1,1].forEach(k=>put(g,new T.CylinderGeometry(.26,.26,.04,14),cut,x+k*LW*.43,.34).rotation.z=Math.PI/2) }
    else put(g,new T.DodecahedronGeometry(.9),stone,x,.65).scale.set(1,.95,.8) }
  scene.add(g); return g }
let list=[], nextD=40, n=0, told=false, lastD=0;
const clear=()=>{list.forEach(o=>scene.remove(o.g));list=[];nextD=40;n=0;told=false};
/* yalnızca düz ve boş yola koy */
function free(d){ for(let z=d-6;z<=d+5;z+=1) for(let l=0;l<3;l++) for(const t of [s.t,s.t+2]){ const y=groundAt((l-1)*LW,z,t); if(y===null||Math.abs(y)>.05) return false }
  return ![spikes,rotors,gates].some(a=>a.some(o=>Math.abs(o.d-d)<9)) }
function spawn(){ if(s.d<lastD-5)clear(); lastD=s.d;
  nextD=Math.max(nextD,s.d+30);
  while(nextD<s.d+55){ if(free(nextD)){ const type=['bar','log','rock'][n++%3], a=Math.floor(Math.random()*3);
      const lanes=type==='rock'?[a]:[a,(a+1)%3]; list.push({d:nextD,type,lanes,g:build(type,type==='bar'?[]:lanes)}); list.at(-1).g.position.z=-nextD; nextD+=26 } else nextD+=2 }
  list=list.filter(o=>{ if(o.d>s.d-6)return true; scene.remove(o.g); return false }) }
const hit=hitAt;
hitAt=q=>hit(q)||list.find(o=>{ const dd=Math.abs(q.d-o.d), near=o.lanes.some(l=>Math.abs(q.x-(l-1)*LW)<1.1);
  if(o.type==='bar') return dd<.5 && !(q.slide>0&&q.y<.8) && q.y<3.5;
  if(o.type==='log') return dd<.6 && near && q.y<.6;
  return dd<.7 && near && q.y<1.6 })||null;
let rolling=false; const draw=R.render.bind(R);
R.render=(sc,cam)=>{
  if(state==='menu'){ if(list.length)clear() } else if(state==='run'){ spawn();
    if(!told&&list.some(o=>o.type==='bar'&&o.d-s.d<20&&o.d>s.d)){told=true;toast('Aşağı kaydır: takla!')} }
  if(s.slide>0&&s.on&&(state==='run'||state==='pause')){ rolling=true; const p=1-s.slide/.7, k=Math.max(0,Math.min(1,p*5,(1-p)*5));
    hero.rotation.order='YXZ'; hero.rotation.set(Math.PI*2*p,Math.PI,0,'YXZ'); hero.scale.setScalar(.86-.1*k); hero.position.y-=.4*k }
  else if(rolling){ rolling=false; hero.rotation.order='XYZ' }
  draw(sc,cam);
};
})();
