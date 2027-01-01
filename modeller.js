
/* ================= Yardımcılar ================= */
const T=THREE, $=id=>document.getElementById(id), V=(x,y,z)=>new T.Vector3(x,y,z);
T.ColorManagement.enabled=true;
const TAU=Math.PI*2, clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, smooth=t=>t*t*(3-2*t);
let seed=7; const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const rr=(a,b)=>a+(b-a)*rnd(), pick=a=>a[rnd()*a.length|0];
const C=h=>new T.Color(h), mixC=(a,b,t)=>a.clone().lerp(b,clamp(t,0,1));
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const store={get(k){try{return +localStorage.getItem(k)||0}catch{return 0}},set(k,v){try{localStorage.setItem(k,v)}catch{}}};

/* ================= Oyun kuralları (çizimden bağımsız) ================= */
const LW=2.2, G=48, JV=14.6, JV2=13, AIR=2*JV/G;          // şerit eni, yerçekimi, zıplama
const rows=new Map(); let plats=[], spikes=[], rotors=[], obs=[], coins=[], hearts=[], safes=[], gates=[], secs=[];
const platX=(p,t)=>p.x+(p.amp?Math.sin(t*p.w+p.ph)*p.amp:0);
function groundAt(x,d,t){
  for(const dd of [0,.35,-.35]){ const r=rows.get(Math.floor((d+dd)/LW));
    if(r){ if(r.dirt) return 0; for(const dx of [0,.3,-.3]) if(r.t[clamp(Math.round((x+dx)/LW)+1,0,2)]) return 0; } }
  for(const p of plats) if(Math.abs(d-p.d)<p.hl+.35 && Math.abs(x-platX(p,t))<p.hw+.15) return 0;
  return null;
}
const thAt=d=>{for(const q of secs) if(d>=q.d0&&d<q.d1) return worldOfL(q.l); return 0};
function hitAt(s){
  for(const o of obs){ if(Math.abs(o.d-s.d)>30)continue; const p=poseO(o,s.d); if(!p)continue;
    if(Math.abs(s.d-p.d)<p.hl+.3 && Math.abs(s.x-p.x)<p.hw+.3 && s.y<p.y1-.15 && s.y+(s.slide>0?.4:1.3)>p.y0+.1) return o; }
  for(const q of spikes) if(Math.abs(s.d-q.d)<.72 && s.y<.55) for(const l of q.l) if(Math.abs(s.x-(l-1)*LW)<1.15) return q;
  for(const r of rotors){ const px=s.x-r.x, pd=s.d-r.d; if(px*px+pd*pd>(r.len+1)**2) continue;
    if(r.solid && px*px+pd*pd<.62 && s.y<1.15) return r;
    for(const a of r.arms){ if(s.y>a.h+.16||s.y+(s.slide>0?.4:1.3)<a.h-.16) continue;
      for(let k=0;k<a.n;k++){ const an=a.a+a.w*s.t+k*TAU/a.n, c=Math.cos(an), q=Math.sin(an), al=px*c+pd*q;
        if(al>0&&al<r.len+.15&&Math.abs(pd*c-px*q)<.46) return r; } } }
  return null;
}
const newS=()=>({t:0,d:LW*1.5,x:0,y:0,vy:0,lane:1,v:0,on:true,air:0,j:0,buf:0});
function jump(s){ const low=thAt(s.d)===4; s.slide=0; if(s.on||(s.air<.1&&s.j===0)){s.vy=low?12.3:JV;s.j=1;s.on=false;return 1}
  if(s.j<2){s.vy=low?11:JV2;s.j=2;s.on=false;return 2} s.buf=.14; return 0 }
function act(s,a){ if(a==='L')s.lane=Math.max(0,s.lane-1); else if(a==='R')s.lane=Math.min(2,s.lane+1); else if(a==='J')return jump(s); else if(a==='D'){s.slide=.7; if(!s.on)s.vy=-30} return 0 }
function step(s,dt){ // 'land' | 'jump' | undefined
  s.t+=dt; if(s.slide>0)s.slide-=dt; const th=thAt(s.d), pd=s.d; if(s.y>-.75) s.d+=s.v*dt;
  for(const o of obs){ if(o.k==='wind'){ if(pd<o.d&&s.d>=o.d) s.lane=clamp(s.lane+o.dir,0,2) } else if(o.k==='jelly'&&s.on&&Math.abs(s.d-o.d)<.8&&Math.abs(s.x-(o.l-1)*LW)<1.1){ s.vy=JV*1.2;s.j=1;s.on=false;return 'jump' } }
  const tx=(s.lane-1)*LW; s.x+=clamp(tx-s.x,-(th===2?11:24)*dt,(th===2?11:24)*dt);
  s.buf-=dt; s.vy-=(th===4?34:G)*dt; const ny=s.y+s.vy*dt, g=s.vy<=0?groundAt(s.x,s.d,s.t):null;
  if(g!==null&&ny<=g&&s.y>=g-.75){ const was=s.on; s.y=g;s.vy=0;s.on=true;s.air=0;s.j=0;
    if(s.buf>0){jump(s);return 'jump'} return was?undefined:'land' }
  s.y=ny; s.on=false; s.air+=dt;
}

/* ================= Sahne ================= */
const insts=[]; let viewD=0;
const R=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});
R.outputEncoding=T.sRGBEncoding; R.shadowMap.enabled=false; R.shadowMap.type=T.PCFShadowMap;
{ const f=R.shadowMap.render; R.shadowMap.render=(...a)=>{ for(const i of insts)if(i.mesh.castShadow){i.full=i.mesh.count;i.mesh.count=Math.min(i.near,i.full)} f.apply(R.shadowMap,a); for(const i of insts)if(i.mesh.castShadow)i.mesh.count=i.full } } // gölge yalnız yakındakilere
const scene=new T.Scene(), cam=new T.PerspectiveCamera(58,1,.1,220);
scene.fog=new T.Fog(0x86d3d6,26,97); scene.background=C(0x86d3d6);
const hemi=new T.HemisphereLight(0xeaf2ff,0x8f9a5a,.86), sun=new T.DirectionalLight(0xffeebf,1.32);
sun.castShadow=true; sun.shadow.mapSize.set(1024,1024); sun.shadow.bias=-.0006; sun.shadow.normalBias=.04; sun.shadow.radius=3;
Object.assign(sun.shadow.camera,{left:-15,right:15,top:24,bottom:-15,near:1,far:60});
scene.add(hemi,sun,sun.target);
{ // parlak yüzeyler için küçük gökyüzü yansıması
  const e=new T.Scene(), g=new T.SphereGeometry(10,24,16), c=[]; const p=g.attributes.position, a=C(0xfffbe8), b=C(0x79cfe0), f=C(0x3d7a3c);
  for(let i=0;i<p.count;i++){const y=p.getY(i)/10, k=y>0?mixC(b,a,y*1.3):mixC(b,f,-y*2.5); c.push(k.r,k.g,k.b)}
  g.setAttribute('color',new T.Float32BufferAttribute(c,3)); e.add(new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide})));
  const l=new T.Mesh(new T.SphereGeometry(2.2),new T.MeshBasicMaterial({color:new T.Color(7,6.4,5)})); l.position.set(-5,7,3); e.add(l);
  const pm=new T.PMREMGenerator(R); scene.userData.env=pm.fromScene(e,.03).texture;
}
const uT={value:0};
function mat(o={},rim=.25,sway=0,rimC=0xfff2c0){
  const env=o.env; delete o.env; delete o.roughness; delete o.metalness; const m=new T.MeshLambertMaterial(o);
  
  m.onBeforeCompile=s=>{ s.uniforms.uT=uT; s.uniforms.uRim={value:C(rimC).multiplyScalar(rim)}; s.uniforms.uS={value:sway};
    s.vertexShader='uniform float uT,uS;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    #ifdef USE_INSTANCING
      float ph=instanceMatrix[3].x*.7+instanceMatrix[3].z*.5;
      transformed.xz+=vec2(sin(uT*1.7+ph+position.y),cos(uT*1.3+ph))*uS*position.y*position.y;
    #endif`);
    s.fragmentShader='uniform vec3 uRim;\n'+s.fragmentShader.replace('#include <output_fragment>',`outgoingLight+=uRim*pow(1.-saturate(dot(normalize(vViewPosition),normal)),2.6)*(.35+.65*saturate(normal.y+.4));\n#include <output_fragment>`) };
  m.customProgramCacheKey=()=>'mango'; return m;
}

/* ---- geometri atölyesi ---- */
const M4=(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),V(sx,sy,sz));
function paint(g,col){ const p=g.attributes.position, c=new Float32Array(p.count*3), fix=typeof col==='function'?null:(col.isColor?col:C(col));
  for(let i=0;i<p.count;i++){const k=fix||col(p.getX(i),p.getY(i),p.getZ(i),i); c[i*3]=k.r;c[i*3+1]=k.g;c[i*3+2]=k.b}
  g.setAttribute('color',new T.BufferAttribute(c,3)); return g }
function merge(list){ const out={position:[],normal:[],color:[],uv:[]};
  for(let g of list){ if(g.index) g=g.toNonIndexed(); if(!g.attributes.color) paint(g,0xffffff); const n=g.attributes.position.count;
    for(const k in out){ const a=g.attributes[k]; if(a) for(let i=0;i<a.array.length;i++) out[k].push(a.array[i]); else for(let i=0;i<n*2;i++) out[k].push(0) } }
  const r=new T.BufferGeometry(); for(const k in out) r.setAttribute(k,new T.Float32BufferAttribute(out[k],k==='uv'?2:3)); return r }
function rbox(w,h,d,r,s=3){ const g=new T.BoxGeometry(w,h,d,s*2,s*2,s*2), p=g.attributes.position, n=g.attributes.normal, v=V(), q=V();
  for(let i=0;i<p.count;i++){ v.fromBufferAttribute(p,i); const sn=(a,L)=>{const u=a/L*2, k=Math.sign(u)*Math.pow(Math.abs(u),.35); return k*L/2};
    v.set(sn(v.x,w),sn(v.y,h),sn(v.z,d)); q.set(clamp(v.x,-w/2+r,w/2-r),clamp(v.y,-h/2+r,h/2-r),clamp(v.z,-d/2+r,d/2-r));
    v.sub(q); if(v.lengthSq()>1e-9){v.normalize();n.setXYZ(i,v.x,v.y,v.z);v.multiplyScalar(r)} v.add(q); p.setXYZ(i,v.x,v.y,v.z) }
  return g }
// kıvrılan yaprak: dipten uca +z yönünde uzar
function blade(len,w,a0,bend,c0,c1,{seg=7,fold=.25,notch=0,round=.8}={}){
  const P=[],K=[],I=[]; let y=0,z=0; const A=C(c0),B=C(c1);
  for(let i=0;i<=seg;i++){ const t=i/seg,a=a0-bend*t; let q=w*Math.pow(Math.sin(Math.PI*Math.min(1,Math.pow(t,round)*.96+.035)),.75); if(notch&&i%2) q*=1-notch;
    const ca=Math.cos(a),sa=Math.sin(a); P.push(-q,y+fold*q*ca,z-fold*q*sa, 0,y,z, q,y+fold*q*ca,z-fold*q*sa);
    const k=mixC(A,B,t*1.05), m=mixC(k,B,.55); K.push(k.r,k.g,k.b,m.r,m.g,m.b,k.r*.86,k.g*.9,k.b*.9);
    if(i<seg){const o=i*3; I.push(o,o+1,o+3,o+1,o+4,o+3,o+1,o+2,o+4,o+2,o+5,o+4)} y+=sa*len/seg; z+=ca*len/seg }
  const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(P,3)); g.setAttribute('color',new T.Float32BufferAttribute(K,3)); g.setIndex(I); g.computeVertexNormals(); return g }
function rosette(n,len,w,a0,bend,c0,c1,o={}){ const L=[]; const rings=o.rings||2;
  for(let k=0;k<rings;k++) for(let i=0;i<n;i++) L.push(blade(len*(1-k*.22)*rr(.85,1.1),w*rr(.85,1.1),a0+k*.38+rr(-.1,.1),bend,c0,c1,o).applyMatrix4(M4(0,(o.y||0),0,0,(i+k*.5+rr(-.15,.15))/n*TAU)));
  return L }
function tube(pts,r0,r1,c,rad=8,seg=12,wob){ const cv=new T.CatmullRomCurve3(pts.map(p=>V(...p))), g=new T.TubeGeometry(cv,seg,1,rad,false), p=g.attributes.position, v=V(), cc=V();
  for(let i=0;i<p.count;i++){ const t=Math.floor(i/(rad+1))/seg, th=(i%(rad+1))/rad*TAU; cv.getPointAt(t,cc); v.fromBufferAttribute(p,i).sub(cc); v.multiplyScalar(lerp(r0,r1,t)*(wob?wob(t,th):1)).add(cc); p.setXYZ(i,v.x,v.y,v.z) }
  g.computeVertexNormals(); return paint(g,c) }
// yapraklı top (ağaç tacı, çalı)
function puff(r,leaves,size,cx,cy,cz,dark,mid,lite,det=2,sq=.8){ const g=new T.IcosahedronGeometry(1,det), p=g.attributes.position, v=V(), D=C(dark),Mi=C(mid),L=C(lite), o=rr(0,9);
  const shade=y=>y<0?mixC(Mi,D,-y*1.5):mixC(Mi,L,y*.95);
  const bump=v=>1+.09*Math.sin(v.x*5+o)*Math.sin(v.y*6+o)+.07*Math.sin(v.z*7+o);
  const K=[]; for(let i=0;i<p.count;i++){ v.fromBufferAttribute(p,i).normalize(); const b=bump(v)*r*.93, k=shade(v.y-.2); K.push(k.r,k.g,k.b); g.attributes.normal.setXYZ(i,v.x,v.y,v.z); p.setXYZ(i,cx+v.x*b,cy+v.y*b*sq,cz+v.z*b) }
  g.setAttribute('color',new T.Float32BufferAttribute(K,3));
  const P=[],N=[],Q=[],U=[]; const t=V(),b=V(),c=V();
  for(let i=0;i<leaves;i++){ const y=rr(-.75,1), a=rr(0,TAU), q=Math.sqrt(1-y*y); v.set(Math.cos(a)*q,y,Math.sin(a)*q); const br=bump(v)*r;
    c.set(cx+v.x*br,cy+v.y*br*sq,cz+v.z*br); t.set(rr(-1,1),rr(-1.2,.2),rr(-1,1)).addScaledVector(v,.35).normalize(); b.crossVectors(t,v).normalize(); const s=size*rr(.7,1.25), k=shade(y+rr(-.25,.3)).multiplyScalar(rr(.9,1.2));
    const tip=c.clone().addScaledVector(t,s).addScaledVector(v,.1*s), l=c.clone().addScaledVector(t,s*.42).addScaledVector(b,s*.3).addScaledVector(v,.16*s), ri=c.clone().addScaledVector(t,s*.42).addScaledVector(b,-s*.3).addScaledVector(v,.16*s);
    for(const [e,m] of [[c,.8],[l,1],[tip,1.25],[c,.8],[tip,1.25],[ri,.92]]){P.push(e.x,e.y,e.z);N.push(v.x,v.y,v.z);Q.push(k.r*m,k.g*m,k.b*m);U.push(0,0)} }
  const q=new T.BufferGeometry(); q.setAttribute('position',new T.Float32BufferAttribute(P,3));q.setAttribute('normal',new T.Float32BufferAttribute(N,3));q.setAttribute('color',new T.Float32BufferAttribute(Q,3));q.setAttribute('uv',new T.Float32BufferAttribute(U,2));
  return [g,q] }

/* ---- çok kopyalı nesneler ---- */

class Inst{ constructor(geo,m,cap,cast=false,recv=true){ this.mesh=new T.InstancedMesh(geo,m,cap); this.cap=cap; this.it=[]; this.dirty=true;
    this.mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(cap*3).fill(1),3); this.mesh.castShadow=cast;this.mesh.receiveShadow=recv;this.mesh.frustumCulled=false;this.mesh.count=0; scene.add(this.mesh); insts.push(this) }
  add(x,y,d,o={}){ const s=o.s??1; this.it.push({d:d+(o.back||0),m:M4(x,y,-d,o.rx||0,o.ry||0,o.rz||0,o.sx??s,o.sy??s,o.sz??s),c:o.c||null}); this.dirty=true }
  drop(d){ const n=this.it.length; this.it=this.it.filter(i=>i.d>d); if(n!==this.it.length)this.dirty=true }
  sync(){ if(!this.dirty)return; this.dirty=false; const v=this.it.filter(i=>i.d<viewD+96).sort((a,b)=>a.d-b.d), n=Math.min(v.length,this.cap), a=this.mesh.instanceMatrix.array, c=this.mesh.instanceColor.array; this.near=v.findIndex(i=>i.d>viewD+27); if(this.near<0)this.near=n;
    for(let i=0;i<n;i++){ const e=v[i]; a.set(e.m.elements,i*16); if(e.c){c[i*3]=e.c.r;c[i*3+1]=e.c.g;c[i*3+2]=e.c.b} else c[i*3]=c[i*3+1]=c[i*3+2]=1 }
    this.mesh.count=n; this.mesh.instanceMatrix.needsUpdate=true; this.mesh.instanceColor.needsUpdate=true } }

function canvasTex(w,h,f,rep){ const c=document.createElement('canvas'); c.width=w;c.height=h; f(c.getContext('2d'),w,h); const t=new T.CanvasTexture(c); t.encoding=T.sRGBEncoding; t.anisotropy=8; if(rep)t.wrapS=t.wrapT=T.RepeatWrapping; return t }
const poly=(g,x,y,r,n,j=.25)=>{g.beginPath();for(let i=0;i<n;i++){const a=i/n*TAU,q=r*rr(1-j,1+j);g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath();g.fill()};

const texGreen=canvasTex(256,256,(g,w)=>{ g.fillStyle='#58ab2c';g.fillRect(0,0,w,w); for(let i=0;i<9;i++){g.fillStyle=pick(['rgba(142,214,70,.5)','rgba(44,134,40,.45)','rgba(118,196,58,.5)']);poly(g,rr(20,236),rr(20,236),rr(24,62),5,.35)}
  for(let i=0;i<26;i++){g.fillStyle='rgba(190,240,110,.35)';poly(g,rr(0,256),rr(0,256),rr(2,6),4)} const q=g.createLinearGradient(0,0,0,w);q.addColorStop(0,'rgba(255,255,190,.18)');q.addColorStop(1,'rgba(0,70,30,.12)');g.fillStyle=q;g.fillRect(0,0,w,w)});
const texYel=canvasTex(256,256,(g,w)=>{ g.fillStyle='#efac26';g.fillRect(0,0,w,w); for(let i=0;i<6;i++){g.fillStyle=pick(['rgba(252,206,78,.6)','rgba(240,166,28,.4)']);poly(g,rr(20,236),rr(20,236),rr(30,70),6,.3)}
  for(let i=0;i<5;i++){const x=rr(30,226),y=rr(30,226),r=rr(8,20);g.fillStyle='rgba(206,126,18,.5)';poly(g,x,y,r,8,.12);g.fillStyle='rgba(245,178,40,.95)';poly(g,x+2,y+4,r*.78,8,.12)}});
const sideShade=(x,y)=>{const k=y>.15?1:y>-.1?.9:.68;return new T.Color(k,k,k)};
const tileG=paint(rbox(2.185,.62,2.185,.12,2),sideShade);
const tGreen=new Inst(tileG,mat({map:texGreen,vertexColors:true,roughness:.8},.12),170,true), tYel=new Inst(tileG,mat({map:texYel,vertexColors:true,roughness:.7},.12),170,true);
// kaya, toprak, set
const rockG=(()=>{const g=rbox(1,1,1,.1,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);p.setXYZ(i,x+.05*Math.sin(y*5+z*3),y+.05*Math.sin(x*6),z+.06*Math.sin(x*4+y*5))}g.computeVertexNormals();return paint(g,(x,y)=>new T.Color(1,1,1).multiplyScalar(.72+.5*(y+.5)))})();
const rock=new Inst(rockG,mat({vertexColors:true,roughness:.95},.18,0,0xffb070),900);
const slab=new Inst(new T.BoxGeometry(1,1,1),mat({roughness:1},0),90);
const dirtTex=canvasTex(512,512,(g,w)=>{ g.fillStyle='#6fb332';g.fillRect(0,0,w,w);
  for(let i=0;i<60;i++){g.fillStyle=pick(['rgba(150,212,70,.5)','rgba(66,144,44,.5)']);poly(g,rr(0,w),rr(0,w),rr(12,38),6,.4)}
  const edge=(s,y)=>s*(1)*(150+16*Math.sin(y/w*TAU*2+s)+9*Math.sin(y/w*TAU*5+s*2));
  for(const [off,c] of [[10,'#c98f2f'],[0,'#eab24a']]){g.fillStyle=c;g.beginPath();for(let y=0;y<=w;y+=8)g.lineTo(256+edge(-1,y)-off,y);for(let y=w;y>=0;y-=8)g.lineTo(256+edge(1,y)+off,y);g.fill()}
  for(let i=0;i<16;i++){g.fillStyle=pick(['rgba(255,214,120,.5)','rgba(214,150,56,.35)']);poly(g,rr(150,362),rr(40,472),rr(18,52),8,.3)}
  for(let i=0;i<8;i++){const x=rr(140,372),y=rr(30,482),r=rr(13,34);g.fillStyle='rgba(160,98,30,.45)';poly(g,x+2,y+5,r,8,.1);g.fillStyle=pick(['#f6d27c','#efc56a','#9dbb5a']);poly(g,x,y,r*.94,8,.1)}},true);
const dirtG=new T.PlaneGeometry(LW*3+.9,LW*4); dirtG.rotateX(-Math.PI/2);
const dirt=new Inst(dirtG,mat({map:dirtTex,roughness:.95},.05),26);
// bitkiler
const leafM=mat({vertexColors:true,side:T.DoubleSide,roughness:.55},.3,.03,0xe6ff9a), treeM=mat({vertexColors:true,side:T.DoubleSide,roughness:.8},.22,.0005,0xdfff9a);
const plantA=new Inst(merge(rosette(9,1.55,.3,1.0,1.5,0x0b5a3c,0x58c23e)),leafM,190,true);
const plantB=new Inst(merge(rosette(8,1.35,.36,.85,1.35,0x0a5552,0x38b58a,{round:.95})),leafM,150,true);
const fern=new Inst(merge(rosette(8,1.9,.34,1.05,1.9,0x1d7a34,0xa5dc48,{seg:10,notch:.5,rings:2})),leafM,110,true);
const monst=new Inst(merge([0,1,2,3,4,5].flatMap(i=>{const a=i/6*TAU+rr(-.3,.3),h=rr(1.2,2.3),x=Math.sin(a)*.55,z=Math.cos(a)*.55;return [tube([[0,0,0],[x*.4,h*.6,z*.4],[x,h,z]],.06,.04,0x2f8a3a,5,5),blade(1.7,.62,.35,1.25,0x0e6a44,0x4fbf4a,{seg:9,notch:.28,round:.7}).applyMatrix4(M4(x,h,z,0,a))]})),leafM,70,true);
const tuft=new Inst(merge(rosette(7,.62,.07,1.25,.9,0x3f9a2e,0xc0e85a,{seg:4,rings:1})),leafM,170);
const brom=new Inst(merge([...rosette(8,.8,.16,1.0,1.1,0x9c1f3c,0xff7f6a,{seg:5,rings:3}),...rosette(6,.7,.14,.5,1,0x1d7a34,0x6cc24a,{seg:5,rings:1})]),leafM,60);
const daisy=new Inst(merge([...rosette(5,.34,.14,.5,.6,0x3d7df0,0xbfe0ff,{seg:4,rings:1,y:.55}),paint(new T.SphereGeometry(.09,8,6),0xffe14a).applyMatrix4(M4(0,.62,0)),tube([[0,0,0],[.03,.3,0],[0,.56,0]],.025,.02,0x3f9a2e,4,3)]),leafM,70);
const hib=new Inst(merge([tube([[0,0,0],[.15,.8,.1],[0,1.5,.35]],.07,.05,0x2f8a3a,6,6), ...[0,1,2,3,4].map(i=>blade(1.25,.52,.75,.95,0xd8337f,0xffb3d9,{seg:7,fold:.12,round:1.25}).applyMatrix4(new T.Matrix4().multiplyMatrices(M4(0,1.5,.35,.85),M4(0,0,0,0,i/5*TAU)))),
  tube([[0,1.5,.35],[0,1.85,.95],[0,2.25,1.35]],.06,.04,0xffd1e6,6,5), ...[0,1,2,3,4,5,6].map(i=>paint(new T.SphereGeometry(.075,6,5),0xffd83a).applyMatrix4(M4(Math.sin(i*2.4)*.13,1.98+i*.045,1.1+i*.045+Math.cos(i*2.4)*.08))), ...[0,1,2].map(i=>blade(.9,.26,.5,1,0x0e6a44,0x58c23e).applyMatrix4(M4(0,.4,0,0,i*2.1)))]),mat({vertexColors:true,side:T.DoubleSide,roughness:.5,emissive:0x8a1848,emissiveIntensity:.34},.35,.02,0xffd8ea),50,true);
const bush=new Inst(merge(puff(1,84,.42,0,.1,0,0x0b4f35,0x1e7f3a,0x6cc447,1,.78)),treeM,420,true);
function trunkCol(a,b){const A=C(a),B=C(b);return (x,y,z)=>mixC(A,B,.5+.5*Math.sin(Math.atan2(z,x)*6+y*1.3)).multiplyScalar(.8+.05*Math.min(y,6))}
const mkTree=()=>{ const L=[], lean=rr(-.6,.6); L.push(tube([[0,-.4,0],[lean*.2,2.6,0],[lean*.6,5.4,.2],[lean,8.400,0]],1.0,.62,trunkCol(0x5a3018,0x9a5a2c),14,14,(t,th)=>1+1.25*Math.exp(-9*t)*(.65+.55*Math.sin(th*5))+.07*Math.sin(th*7)));
  const cl=[[0,10.3,0,3.1],[-2.900,9.2,.6,2.300],[2.900,9.300,-.3,2.400],[.6,9,2.600,2.1],[-.8,9.100,-2.700,2.200],[1.2,12,.4,2.200]];
  for(const [x,y,z] of cl.slice(1,5)) L.push(tube([[lean*.6,5.200,.2],[x*.5,7,z*.5],[x*.9,y-.8,z*.9]],.34,.16,0x7a4522,6,6));
  for(const [x,y,z,r] of cl) L.push(...puff(r,120,.86,x+lean,y,z,0x0a4a3c,0x1f8a45,0x86cf4c,2,.72));
  for(let i=0;i<4;i++){const a=rr(0,TAU),x=Math.cos(a)*2.600,z=Math.sin(a)*2.600;L.push(tube([[x,8.600,z],[x+.2,7.2,z],[x-.1,rr(4.600,6),z]],.04,.03,0x2f7d3a,4,6))}
  return merge(L) };
const treeA=new Inst(mkTree(),treeM,26,true), treeB=new Inst(mkTree(),treeM,26,true);
const mkPalm=()=>{const L=[],b=rr(.4,1);L.push(tube([[0,-.2,0],[b*.25,1.600,0],[b*.7,3.200,0],[b,4.700,0]],.3,.2,(x,y)=>mixC(C(0x7c431d),C(0xc27a3a),.5+.5*Math.sin(y*11)),9,26,(t)=>1+.13*Math.abs(Math.sin(t*36))+.5*Math.exp(-14*t)));
  for(let i=0;i<9;i++)L.push(blade(rr(2.3,2.800),.5,.62+(i%2)*.3,1.750,0x1c8040,0xa8dd45,{seg:12,notch:.3,fold:.34,round:.72}).applyMatrix4(M4(b,4.650,0,0,i/9*TAU+rr(-.1,.1))));
  for(let i=0;i<3;i++)L.push(paint(new T.SphereGeometry(.2,9,7),0x6b3516).applyMatrix4(M4(b+Math.cos(i*2.1)*.24,4.500,Math.sin(i*2.1)*.24)));return merge(L)};
const palmA=new Inst(mkPalm(),mat({vertexColors:true,side:T.DoubleSide,roughness:.6},.3,.0022,0xe6ff9a),40,true), palmB=new Inst(mkPalm(),palmA.mesh.material,40,true);
const vine=new Inst((()=>{const pts=[[-10,10.200,0],[-5,8.100,.3],[0,7.300,0],[5,8,-.3],[10,10.600,0]],L=[tube(pts,.09,.09,0x35682e,5,26)],cv=new T.CatmullRomCurve3(pts.map(p=>V(...p)));
  for(let i=0;i<34;i++){const p=cv.getPointAt(clamp((i+rr(0,1))/34,0,1)),q=rr(.55,1.25);L.push(blade(.5*q,.15*q,rr(-.9,.5),rr(.5,1.3),0x1f7a3a,0x93d24a,{seg:4}).applyMatrix4(M4(p.x,p.y,p.z,0,rr(0,TAU))))}
  for(const x of [-3,2.400,4.600]){const y=7.700;L.push(tube([[x,y,0],[x+.1,y-.9,0],[x,y-rr(1.2,2),0]],.045,.03,0x35682e,4,5))}return merge(L)})(),treeM,8);
// bulutlar
const cloudM=new T.MeshLambertMaterial({color:0xb3a0d8,emissive:0xa58ee0,emissiveIntensity:.3});
const cloud=new Inst(new T.SphereGeometry(1,18,13),cloudM,420,false,false);
const abyss=new T.Mesh(new T.PlaneGeometry(260,260),new T.MeshBasicMaterial({color:0xb9a8ea})); abyss.rotation.x=-Math.PI/2; abyss.position.y=-7.5; scene.add(abyss);

/* ---- arka plan: sisli orman ---- */
const back=new T.Mesh(new T.CylinderGeometry(112,112,120,48,1,true),new T.MeshBasicMaterial({side:T.BackSide,fog:false,depthWrite:false,map:canvasTex(2048,1024,(g,w,h)=>{
  const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#1f9fe0');q.addColorStop(.3,'#58c8ee');q.addColorStop(.5,'#b9f0ee');q.addColorStop(.6,'#8fd8d6');q.addColorStop(1,'#86d3d6');g.fillStyle=q;g.fillRect(0,0,w,h);
  for(let i=0;i<22;i++){const x=rr(0,w),y=rr(h*.12,h*.36);for(let k=0;k<8;k++){g.fillStyle='rgba(255,255,255,.34)';g.beginPath();g.ellipse(x+rr(-44,44),y+rr(-16,16),rr(12,26),rr(24,50),0,0,TAU);g.fill()}}
  for(const [c,base,hh,n] of [['#93dbd8',.50,250,46],['#6fc4bd',.525,190,54],['#4fab9f',.55,130,60]]){ g.fillStyle=c; const y0=h*base;
    for(let i=0;i<n;i++){ const x=(i+rr(-.3,.3))/n*w, top=y0-rr(.35,1)*hh, r=rr(15,27); for(const ox of [-w,0,w]){ g.fillRect(x+ox-3,top,6,h*.62-top); for(let k=0;k<7;k++){const a=k/7*TAU;g.beginPath();g.ellipse(x+ox+Math.cos(a)*r*.75,top+Math.sin(a)*r*1.1,r*.62,r*1.35,0,0,TAU);g.fill()} } }
    g.fillRect(0,y0+20,w,h) }
  const f=g.createLinearGradient(0,h*.5,0,h*.62);f.addColorStop(0,'rgba(134,211,214,0)');f.addColorStop(1,'rgba(134,211,214,1)');g.fillStyle=f;g.fillRect(0,h*.5,w,h*.5)},false)}));
back.renderOrder=-10; back.position.y=3; scene.add(back);
// ışık huzmeleri
const rays=new T.Group(); { const t=canvasTex(64,256,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'rgba(255,250,205,.95)');q.addColorStop(1,'rgba(255,250,205,0)');g.fillStyle=q;g.fillRect(0,0,w,h);g.globalCompositeOperation='destination-in';const k=g.createLinearGradient(0,0,w,0);k.addColorStop(0,'transparent');k.addColorStop(.5,'#000');k.addColorStop(1,'transparent');g.fillStyle=k;g.fillRect(0,0,w,h)});
  for(const [x,z,w,o] of [[-9,-26,5,.3],[-4,-34,7,.24],[3,-30,4,.22],[9,-40,8,.22]]){const m=new T.Mesh(new T.PlaneGeometry(w,30),new T.MeshBasicMaterial({map:t,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false,fog:false}));m.position.set(x,9,z);m.rotation.z=.42;m.userData.o=o;rays.add(m)} scene.add(rays) }

/* ================= Engeller ve eşyalar ================= */
const spikeG=merge([paint(rbox(2.14,.2,1.35,.06,2),0x3a3a46).applyMatrix4(M4(0,.1,0)),...[[-.85,.3],[-.28,.3],[.28,.3],[.85,.3],[-.57,-.3],[0,-.3],[.57,-.3]].flatMap(([x,z])=>[
  paint(new T.ConeGeometry(.2,.86,14,3),(a,y)=>mixC(C(0xd01f2c),C(0xff8d78),y+.35)).applyMatrix4(M4(x,.6,z)),paint(new T.CylinderGeometry(.24,.27,.09,14),0x8e1822).applyMatrix4(M4(x,.22,z))])]);
const spikeI=new Inst(spikeG,mat({vertexColors:true,roughness:.32,env:.7},.3),50,true);
const shapeOf=P=>new T.Shape(P.map(p=>new T.Vector2(...p)));
const starShape=(r,q)=>shapeOf([...Array(10)].map((_,i)=>{const a=i/10*TAU+Math.PI/2,k=i%2?q:r;return [Math.cos(a)*k,Math.sin(a)*k]}));
const coinG=(()=>{const P=[[0,.045],[.29,.045],[.32,.085],[.4,.085],[.44,.05],[.44,-.05],[.4,-.085],[.32,-.085],[.29,-.045],[0,-.045]].map(p=>new T.Vector2(...p)).reverse();
  const g=new T.LatheGeometry(P,26);g.rotateX(Math.PI/2);paint(g,(x,y)=>Math.hypot(x,y)>.3?C(0xffc414):C(0xf09a06)); const s=new T.ExtrudeGeometry(starShape(.23,.11),{depth:.16,bevelEnabled:true,bevelSize:.015,bevelThickness:.015,bevelSegments:1});s.translate(0,0,-.08);paint(s,0xffdf4a);return merge([g,s])})();
const coinI=new T.InstancedMesh(coinG,mat({vertexColors:true,metalness:.35,roughness:.28,emissive:0xb06000,emissiveIntensity:.32,env:1.1},.5),90); coinI.frustumCulled=false; coinI.castShadow=true; scene.add(coinI);
const glowT=canvasTex(128,128,g=>{const q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.3,'rgba(255,255,255,.45)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,128,128)});
const heartG=(()=>{const s=new T.Shape();s.moveTo(0,-.42);s.bezierCurveTo(-.75,.1,-.42,.62,0,.28);s.bezierCurveTo(.42,.62,.75,.1,0,-.42);const g=new T.ExtrudeGeometry(s,{depth:.16,bevelEnabled:true,bevelSize:.08,bevelThickness:.08,bevelSegments:4});g.translate(0,0,-.08);return g})();
const heartM=mat({color:0xff3357,roughness:.25,emissive:0x8a0020,emissiveIntensity:.4,env:1},.6);

const steel=mat({color:0x56647c,roughness:.42,metalness:.35,env:.7},.3,0,0xbfe8ff), steelD=mat({color:0x2f3a4d,roughness:.5,metalness:.3,env:.6},.3,0,0xbfe8ff), gold=mat({color:0xf2a11c,roughness:.35,metalness:.3,env:.8},.4);
const pinkM=mat({color:0xff3fae,roughness:.25,emissive:0xff1c98,emissiveIntensity:.5,env:.8},1.1,0,0xffc4ea), capM=mat({color:0x6c7488,roughness:.5,env:.5},.2);
const cyl=(a,b,h,s=20)=>new T.CylinderGeometry(a,b,h,s), mesh=(g,m,x=0,y=0,z=0,cast=true)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;return o};
const GE={base:cyl(.5,.6,.2),post:cyl(.24,.26,1),hub:cyl(.37,.37,.42),ring:cyl(.43,.43,.12),cap:cyl(.28,.32,.16),bolt:cyl(.11,.11,.16,10),arm:cyl(.155,.155,1,16),shine:cyl(.05,.05,1,8),end:cyl(.17,.17,.16,16)};
const shineM=new T.MeshBasicMaterial({color:0xffc9ec,transparent:true,opacity:.75});
function mkRotor(r){ const g=new T.Group(); g.add(mesh(GE.base,steelD,0,.1)); const top=Math.max(...r.arms.map(a=>a.h)); const po=mesh(GE.post,gold,0,(top+.1)/2); po.scale.y=top; g.add(po);
  r.arms.forEach(a=>{ const s=new T.Group(); s.position.y=a.h; s.add(mesh(GE.hub,steel),mesh(GE.ring,steelD,0,.16),mesh(GE.ring,steelD,0,-.16));
    for(let k=0;k<4;k++){const b=mesh(GE.bolt,capM,Math.cos(k*TAU/4+.785)*.38,0,Math.sin(k*TAU/4+.785)*.38,false);b.rotation.set(Math.PI/2,0,-k*TAU/4+.785,'YXZ');s.add(b)}
    for(let k=0;k<a.n;k++){const q=new T.Group();q.rotation.y=k*TAU/a.n;const L=r.len-.3,ar=mesh(GE.arm,r.th?WORLDS[r.th].armM:pinkM,.3+L/2,0,0);ar.scale.y=L;ar.rotation.z=Math.PI/2;const sh=mesh(GE.shine,shineM,.3+L/2,.125,0,false);sh.scale.y=L*.94;sh.rotation.z=Math.PI/2;const e=mesh(GE.end,capM,r.len,0,0);e.rotation.z=Math.PI/2;q.add(ar,sh,e);s.add(q)}
    a.o=s; g.add(s) });
  g.add(mesh(GE.cap,gold,0,top+.28)); g.position.set(r.x,0,-r.d); scene.add(g); r.o=g }

const hexT=canvasTex(512,512,(g,w)=>{const q=g.createRadialGradient(256,256,20,256,256,340);q.addColorStop(0,'#2fb4ea');q.addColorStop(1,'#1667ac');g.fillStyle=q;g.fillRect(0,0,w,w);const r=52;
  for(let j=-1;j<8;j++)for(let i=-1;i<8;i++){const x=i*r*1.732+(j%2?r*.866:0),y=j*r*1.5;g.beginPath();for(let k=0;k<6;k++){const a=k/6*TAU+Math.PI/6;g.lineTo(x+Math.cos(a)*r*.95,y+Math.sin(a)*r*.95)}g.closePath();g.fillStyle=pick(['rgba(90,210,255,.16)','rgba(10,70,140,.2)','rgba(60,180,240,.1)']);g.fill();g.strokeStyle='rgba(20,120,200,.6)';g.lineWidth=9;g.stroke();g.strokeStyle='#8ff0ff';g.lineWidth=3.500;g.stroke()}});
const octo=(w,l,c)=>shapeOf([[-w+c,-l],[w-c,-l],[w,-l+c],[w,l-c],[w-c,l],[-w+c,l],[-w,l-c],[-w,-l+c]]);
const ext=(w,l,c,h,b=.06)=>{const g=new T.ExtrudeGeometry(octo(w,l,c),{depth:h,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:2});g.rotateX(-Math.PI/2);return g};
const cyan=new T.MeshBasicMaterial({color:0x8cf4ff}), hexM=new T.MeshStandardMaterial({map:hexT,emissiveMap:hexT,emissive:0xffffff,emissiveIntensity:.5,roughness:.25}); hexM.envMap=scene.userData.env;hexM.envMapIntensity=.5;
const flameM=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{uT},vertexShader:'varying vec2 u;uniform float uT;void main(){u=uv;vec3 p=position;p.xz*=1.+.09*sin(uT*31.+p.y*7.);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',fragmentShader:'varying vec2 u;uniform float uT;void main(){float a=pow(u.y,1.4)*(.8+.2*sin(uT*40.+u.y*20.));gl_FragColor=vec4(mix(vec3(.1,.55,1.),vec3(.65,1.,1.),u.y),a*.85);}'});
const platCache={};
function mkPlat(p){ if(p.th){ const W=WORLDS[p.th], g=new T.Group(); const top=mesh(rbox(p.hw*2,.5,p.hl*2,.18,2),new T.MeshLambertMaterial({map:W.tA()}),0,-.25); g.add(top,mesh(cone(p.hw*.9,2,7),lam(W.rocks[0],W.rocks[0],.25,{flatShading:true}),0,-1.5)); g.children[1].rotation.x=Math.PI; g.children[1].scale.z=p.hl/p.hw; g.rotation.order='YXZ'; scene.add(g); p.o=g; p.dip=0;p.tx=0;p.tz=0; return } const key=p.hw.toFixed(1)+'_'+p.hl.toFixed(1); const G=platCache[key]||(platCache[key]=(()=>{const w=p.hw,l=p.hl,c=.62;const top=new T.ShapeGeometry(octo(w-.34,l-.34,c*.85));top.rotateX(-Math.PI/2);const a=top.attributes.position,u=top.attributes.uv;for(let i=0;i<a.count;i++)u.setXY(i,a.getX(i)/4.600+.5,a.getZ(i)/4.600+.5);
      return {up:ext(w-.06,l-.06,c,.2),strip:ext(w-.07,l-.07,c,.12,0),low:ext(w-.08,l-.08,c,.14),top}})());
  const g=new T.Group(); g.add(mesh(G.up,steel,0,-.27),mesh(G.strip,cyan,0,-.42,0,false),mesh(G.low,steel,0,-.62)); const t=mesh(G.top,hexM,0,.005,0,false);g.add(t);
  for(const z of [-1,1]){const b=mesh(new T.BoxGeometry(1.1,.3,.16),steelD,0,-.15,z*(p.hl-.03));g.add(b)}
  g.add(mesh(cyl(.75,.55,.24),steelD,0,-.78),mesh(cyl(.46,.34,.18),steel,0,-.98));
  const f=new T.Mesh(new T.ConeGeometry(.36,1.5,16,4,true),flameM);f.rotation.x=Math.PI;f.position.y=-1.800;f.geometry.attributes.uv.array.forEach((v,i,a)=>{if(i%2)a[i]=1-v});g.add(f);
  const gl=new T.Sprite(new T.SpriteMaterial({map:glowT,color:0x5fe6ff,transparent:true,opacity:.55,blending:T.AdditiveBlending,depthWrite:false}));gl.scale.setScalar(2.4);gl.position.y=-1.3;g.add(gl);
  g.rotation.order='YXZ'; scene.add(g); p.o=g; p.dip=0;p.tx=0;p.tz=0 }

/* ================= Parkur üretimi ================= */
