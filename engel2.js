/* Dev kaya + arı sürüsü: 2. bölümden itibaren karışık */
(()=>{
const T=THREE, M=(c,o={})=>new T.MeshLambertMaterial({color:c,flatShading:true,...o});
const put=(g,geo,m,x=0,y=0,z=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o};
const sign=(txt,col)=>{const c=document.createElement('canvas');c.width=c.height=128;const q=c.getContext('2d');q.fillStyle=col;q.beginPath();q.moveTo(64,8);q.lineTo(122,112);q.lineTo(6,112);q.closePath();q.fill();q.lineWidth=9;q.strokeStyle='#fff';q.stroke();q.fillStyle='#fff';q.font='900 66px sans-serif';q.textAlign='center';q.fillText(txt,64,98);const o=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),depthWrite:false}));o.scale.setScalar(1.2);return o};
function boulder(){ const g=new T.Group(), ball=new T.Group(), R0=1.05; const geo=new T.IcosahedronGeometry(R0,2), p=geo.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+.1*Math.sin(x*7+y*3)*Math.cos(z*6); p.setXYZ(i,x*k,y*k,z*k)} geo.computeVertexNormals(); put(ball,geo,M(0x9b8f7d));
  for(let i=0;i<22;i++){const v=new T.Vector3().randomDirection(); const m=put(ball,new T.IcosahedronGeometry(.18+Math.random()*.2,0),M(i%2?0x5fb33b:0x7d7264),v.x*R0,v.y*R0,v.z*R0); m.scale.y=.6}
  for(let i=0;i<3;i++){const t=put(ball,new T.TorusGeometry(R0*1.07,.055,6,36),M(0x3f8f2c)); t.rotation.set(i*1.1,i*.7,0)}
  ball.position.y=R0; g.add(ball); const w=sign('!','#ff4a3a'); w.position.y=3.1; g.add(w); return {g,ball,w} }
const pm=new Map(), pc=c=>pm.get(c)||(pm.set(c,M(c)),pm.get(c));
const pt=(g,geo,c,x=0,y=0,z=0,sx=1,sy=sx,sz=sx)=>{const o=put(g,geo,pc(c),x,y,z);o.scale.set(sx,sy,sz);return o};
const S=new T.IcosahedronGeometry(1,2),B=new T.BoxGeometry(1,1,1),C=new T.ConeGeometry(1,1,7);
function bees(){ const G=new T.Group(), sw=new T.Group(); G.add(sw);  const hive=new T.Group();hive.position.set(-2.4,3.4,0); for(let i=0;i<5;i++)pt(hive,S,i%2?0xe8a52c:0xc9821c,0,-i*.34,0,[.5,.75,.85,.7,.4][i],.25); pt(hive,S,0x3a2208,0,-.7,.75,.2); pt(hive,B,0x7a4a22,0,1.5,0,.1,2.6,.1); G.add(hive);
 for(let i=0;i<16;i++){const g=new T.Group(); g.position.set(Math.sin(i*2.3)*.9,.5+Math.abs(Math.sin(i*1.7))*1.1,Math.cos(i*3)*.9); pt(g,S,0xffc81e,0,0,0,.25,.23,.31); for(const z of[-.08,.12])pt(g,S,0x1c1408,0,0,z,.262,.242,.055); pt(g,S,0x1c1408,0,.02,.32,.15);
  for(const e of[-1,1]){pt(g,S,0xffffff,e*.06,.04,.43,.055); const w=pt(g,S,0xeafaff,e*.22,.26,0,.22,.04,.15);w.rotation.z=e*.6} pt(g,C,0x1c1408,0,0,-.37,.06,.15,.06).rotation.x=-1.57; sw.add(g)}  return {g:G,sw} }
let items=[], next=0, last=performance.now(), prev=[];
const clearAll=()=>{items.forEach(o=>scene.remove(o.g));items=[];next=0;prev=[]};
/* düz ve boş yol: delik, diken, dönen engel, diğer engeller yok */
const ok=(d,back)=>{ if(d-back<20||d+4>genD) return false;
  for(let r=Math.floor((d-back)/LW);r<=Math.floor((d+4)/LW);r++){const m=rows.get(r); if(!m||!(m.dirt||m.t.every(t=>t))) return false}
  return ![spikes,rotors,gates,typeof list==='undefined'?[]:list].some(a=>a.some(o=>o.d>d-back-3&&o.d<d+7)) };
const oFree=free; free=d=>oFree(d)&&!items.some(o=>d>o.d-18&&d<o.d+7);
const kind=()=>{ let k=Math.random()<.5?1:2; if(prev.length>1&&prev.every(p=>p===k)) k=3-k; prev=[...prev.slice(-1),k]; return k };
const r0=reset; reset=()=>{clearAll();r0()};
const draw=R.render.bind(R); R.render=(sc,cam)=>{ const now=performance.now(), dt=Math.min(.05,(now-last)/1000); last=now;
  if(state==='menu'&&items.length) clearAll();
  if(state==='run'&&curL>=2){
    next=Math.max(next,s.d+40);
    while(next<s.d+55){ const k=kind(); if(!ok(next,k===1?12:4)){next+=2;prev.pop();break}
      const o=k===1?boulder():bees(); o.k=k; o.d=o.d0=next; const lane=Math.floor(Math.random()*3); o.g.position.set(k===1?(lane-1)*LW:0,0,-next); o.x=(lane-1)*LW; scene.add(o.g); items.push(o); next+=35+Math.random()*30 }
    for(const o of items){ const gap=o.d-s.d;
      if(o.k===1){ if(gap<30&&gap>-6&&o.d>o.d0-12){o.d-=5*dt; o.g.position.z=-o.d; o.ball.rotation.x+=5*dt/1.05; if(Math.random()<.5)burst(o.x+(Math.random()-.5)*1.6,.2,-o.d-.9,2,2,[0xd8c090,0xa88a60],.5)}
        o.w.visible=gap>7&&Math.sin(now/90)>-.4;
        if(!o.hit&&Math.abs(s.x-o.x)<LW*.55&&Math.abs(o.d-s.d)<1&&s.y<2&&inv<=0){o.hit=1;burst(o.x,1,-o.d,40,7,[0x9b8f7d,0x5fb33b,0xffd040],.9);o.g.visible=false;hurt()} }
      else { const bx=Math.sin(now/600+o.d)*LW; o.sw.position.x=bx; o.sw.children.forEach((q,i)=>{q.position.y+=Math.sin(now/90+i)*.012});
        if(!o.hit&&Math.abs(gap)<1&&Math.abs(s.x-bx)<1.1&&s.y<2&&inv<=0){o.hit=1;burst(bx,1.2,-o.d,24,5,[0xffc81e,0x1c1408],.7);hurt()} } }
    items=items.filter(o=>{if(o.d>s.d-8)return true;scene.remove(o.g);return false}) }
  draw(sc,cam) };
window.karisik=()=>items.map(o=>[o.k,o.d]);
})();
