let genD=0, lvlGen=1; const speedOf=l=>Math.min(11+(l-1)*.75,17);
const rowsFor=(v,t)=>Math.ceil(v*t/LW);
const browns=[0x8a5334,0x7a452c,0x9a6340,0x6b3c28].map(C), greens=[0xffffff,0xe2f5d0,0xc9ecd0].map(C);
function cliff(d,x0,x1,face){ // yatay kaya duvarı
  for(let r=0;r<4;r++){ let x=x0-rr(0,.8); while(x<x1){ const w=rr(1.1,2.3),h=rr(1.15,1.45); rock.add(x+w/2,-.95-r*1.25,d+face*rr(-.15,.28)*(1),{sx:w*1.04,sy:h,sz:rr(.9,1.400),rz:rr(-.05,.05),c:pick(browns).clone().multiplyScalar(1-r*.1)}); x+=w } } }
function bank(d0,d1,x0,far){ const L=d1-d0, m=(d0+d1)/2; // yan setler
  for(const s of [-1,1]){ slab.add(s*(x0+14),-.55,m,{sx:28,sy:.8,sz:L,back:L/2,c:C(0x2c7a33)}); slab.add(s*(x0+14.300),-4.400,m,{sx:28,sy:7,sz:L-.4,back:L/2,c:C(0x4f2d1d)});
    for(let d=d0+1;d<d1;d+=2.1) for(let r=0;r<(far?2:3);r++) rock.add(s*(x0+.12),-1-r*1.300,d+rr(-.3,.3),{sx:rr(.7,1.1),sy:1.3,sz:rr(1.800,2.350),c:pick(browns).clone().multiplyScalar(.95-r*.12)}) } }
function jungle(d0,d1,x0,dense){ const L=d1-d0;
  for(const s of [-1,1]){
    if(dense){ for(let d=d0+.3;d<d1;d+=1.25) bush.add(s*(x0+.42+rr(-.1,.12)),-.1,d,{s:rr(.5,.66),sy:rr(.4,.56),ry:rr(0,6),c:pick(greens)});
      for(let d=d0+.8;d<d1;d+=rr(1.3,2.1)){ const k=rnd(),x=s*(x0+rr(1,1.9)),o={ry:rr(0,6),s:rr(.75,1.15),c:pick(greens)}; (k<.38?plantA:k<.64?plantB:k<.86?fern:brom).add(x,.1,d,o) }
      for(let d=d0+rr(2,6);d<d1-1;d+=rr(7,12)) hib.add(s*(x0+rr(1,1.5)),0,d,{ry:-s*rr(.25,.8),s:rr(.85,1.2),c:pick([C(0xffffff),C(0xffe2ee),C(0xffcf9a)])});
      for(let d=d0+rr(1,3);d<d1;d+=rr(3,6)) tuft.add(s*(x0+rr(.1,.4)),.2,d,{ry:rr(0,6),s:rr(.8,1.3)});
      for(let d=d0+rr(3,8);d<d1;d+=rr(8,15)) daisy.add(s*(x0+rr(.6,.9)),.25,d,{ry:rr(0,6),s:1.2}) }
    for(let d=d0+rr(1,3);d<d1;d+=rr(4,6.5)) monst.add(s*(x0+rr(2.5,3.800)),0,d,{ry:rr(0,6),s:rr(.9,1.25),c:pick(greens)});
    for(let d=d0+rr(1,4);d<d1;d+=rr(2.400,3.600)) bush.add(s*(x0+rr(3,5.5)),.5,d,{s:rr(1.2,1.9),ry:rr(0,6),c:pick(greens)});
    for(let d=d0+rr(1.5,5);d<d1;d+=rr(6.5,9.5)) pick([palmA,palmB]).add(s*(x0+rr(2.300,3.600)),0,d,{ry:s>0?Math.PI+rr(-.8,.8):rr(-.8,.8),s:rr(.9,1.15),c:pick(greens)});
    for(let d=d0+rr(2,7);d<d1;d+=rr(8.5,11.5)) pick([treeA,treeB]).add(s*(x0+rr(5.600,7.600)),0,d,{ry:rr(0,6),s:rr(.88,1.12),c:pick(greens)});
    for(let d=d0+rr(1,7);d<d1;d+=rr(9,13)) pick([treeA,treeB]).add(s*(x0+rr(13,17)),0,d,{ry:rr(0,6),s:rr(1.05,1.35),c:C(0xcfeedd)});
  } }
const coin=(l,d,y=.85)=>coins.push({x:(l-1)*LW,y,d,ph:rr(0,1)});
const arc=(l,d,v,n=5)=>{for(let i=0;i<n;i++){const u=i/(n-1);coin(l,d+(u-.5)*v*.42,.95+Math.sin((u*.6+.2)*Math.PI)*1.45)}};
function endLip(d,x,dir){ for(let q=-x;q<=x;q+=1.05) tuft.add(q+rr(-.3,.3),-.1,d-dir*.12,{ry:rr(0,6),s:rr(.9,1.3)}) }

function tiles(l,first){ const th=worldOfL(l), W=WORLDS[th], v=speedOf(l), d0=genD, r0=Math.round(d0/LW), map=[]; const row=(a=[1,1,1])=>map.push({t:a.slice()}), D=()=>d0+map.length*LW;
  const rest=t=>{ safes.push({d:D()+.2,l:1}); const n=Math.max(2,rowsFor(v,t)); for(let i=0;i<n;i++)row() };
  const P={
    split(){ const a=pick([0,2]); row([1,1,1]); const A=[1,1,1],B=[1,1,1];A[a]=0;B[2-a]=0; for(let i=0;i<3;i++){coin(1,D()+1);row(A)} row(); for(let i=0;i<3;i++){coin(1,D()+1);row(B)} row() },
    spikes(){ const n=rowsFor(v,.3); for(let i=0;i<n;i++)row(); const d=D()+LW/2; spikes.push({d,l:[0,1,2]}); row(); [0,1,2].forEach(k=>arc(k,d,v,k===1?5:3)); row() },
    spikes2(){ const f=pick([0,1,2]); row();row(); const d=D()+LW/2; spikes.push({d,l:[0,1,2].filter(k=>k!==f)}); for(let i=-2;i<3;i++)coin(f,d+i*1.3); row();row() },
    path(){ let p=1; const k=2+Math.min(3,l>>1), n=rowsFor(v,.34)+1; row(); for(let i=0;i<k;i++){ const a=[0,0,0];a[p]=1; for(let j=0;j<n;j++){coin(p,D()+1.1);row(a)} let q=p===1?pick([0,2]):1; const b=a.slice();b[q]=1; for(let j=0;j<Math.max(1,n-2);j++)row(b); p=q } row() },
    gap(){ const n=Math.max(1,Math.round(v*.34/LW)); row(); const d=D()+n*LW/2; for(let i=0;i<n;i++)row([0,0,0]); arc(1,d,v); row() },
    bar(){ const s=pick([-1,1]), n=rowsFor(v,.32); for(let i=0;i<n;i++)row(); const d=D()+LW/2; rotors.push({th,x:s*3.500,d,len:5.300,solid:1,arms:[{h:.72,a:rr(0,6),w:s*rr(1.5,1.8+l*.06),n:1}]}); coin(1,d,2.500);coin(1,d-1.400,2.200);coin(1,d+1.400,2.200); for(let i=0;i<n;i++)row() },
    cross(){ const n=rowsFor(v,.3); for(let i=0;i<n;i++)row(); const d=D()+LW/2; rotors.push({th,x:0,d,len:2.800,solid:1,arms:[{h:.7,a:rr(0,6),w:pick([-1,1])*rr(1.4,1.8),n:2}]}); for(const k of [0,2])for(let i=-1;i<2;i++)coin(k,d+i*1.300,2.200); for(let i=0;i<n;i++)row() }
  };
  if(th) Object.assign(P,worldParts(th,{row,D,v,l}));
  for(let i=0;i<(first?5:3);i++)row();
  const list=th?[...WLIST[th]].map(k=>[rnd(),k]).sort((a,b)=>a[0]-b[0]).slice(0,5+Math.min(3,(l%5))).map(q=>q[1]):first?['split','spikes','bar']:Array.from({length:3+Math.min(4,l>>1)},()=>pick(l<2?['split','spikes','bar','gap']:['split','spikes','spikes2','path','gap','bar','cross']));
  list.forEach((k,i)=>{ if(i)rest(Math.max(.42,.62-l*.02)); else safes.push({d:d0+LW,l:1}); P[k]() }); rest(.3); row();
  map.forEach((m,i)=>{ rows.set(r0+i,m); const d=(r0+i+.5)*LW; for(let k=0;k<3;k++) if(m.t[k]){ const g=((r0+i+k)%2===0)!==(rnd()<.22), c=new T.Color(1,1,1).multiplyScalar(rr(.9,1.08)); (th?(g?W.ta:W.tb):(g?tGreen:tYel)).add((k-1)*LW,-.31+rr(-.015,.015),d,{ry:(rnd()*4|0)*Math.PI/2,c}) } });
  const d1=d0+map.length*LW; for(const q of spikes) if(q.d>=d0&&!q.v){q.v=1; for(const k of q.l)spikeI.add((k-1)*LW,0,q.d)}
  genD=d1; if(th)worldLand(th,d0,d1);else land(d0,d1); secs.push({type:'tile',d0,d1,l}) }
function land(d0,d1,dirty){ const x0=3.480; bank(d0,d1,x0); jungle(d0,d1,x0,true); cliff(d0+.9,-18,18,-1); cliff(d1-.9,-18,18,1);
  for(const d of [d0+.5,d1-.5]) for(const s of [-1,1]) for(let x=x0+.5;x<14;x+=1.2) bush.add(s*x,-.05,d,{s:rr(.6,.85),ry:rr(0,6),c:pick(greens)});
  for(let d=d0+6;d<d1-4;d+=rr(22,34)) vine.add(0,rr(-.3,1),d,{ry:rr(-.25,.25)});
  if(!dirty) for(let d=d0+3;d<d1;d+=3) for(let k=0;k<2;k++) cloud.add(rr(-3.2,3.2),rr(-6,-4.300),d+rr(-1,1),{s:rr(1.1,1.9)}) }
function chasm(l,first){ const th=worldOfL(l), v=speedOf(l), d0=genD, n=first?4:4+Math.min(3,l>>1), hl=v*.22, gap=v*.34; let d=d0, x=0;
  for(let i=0;i<n;i++){ d+=gap+hl; const k=first||i===0?0:pick([-1,0,1]); x=clamp(x+(l===1&&!first&&i%2?0:k),-1,1);
    const mv=l>=3&&rnd()<.3, p={th,d,x:x*LW,hw:2,hl,y:0,amp:mv?.7:0,w:1.400,ph:rr(0,6)}; plats.push(p); mkPlat(p); safes.push({d:d-v*.28,l:x+1});
    if(i%2===1||i===n-1) for(let c=0;c<3;c++) coin(x+1,d,.9+c*.85); else for(let c=-1;c<2;c++) coin(x+1,d+hl+gap/2+c*1.100,2.600-Math.abs(c)*.3);
    if(i===1||(l>2&&i===3)){ const s=x>0?-1:x<0?1:pick([-1,1]), q={th,x:s*5.600,d:d+hl+gap/2,len:first||l<2?3.600:4.200,arms:[{h:.7,a:rr(0,6),w:1.300,n:2},{h:1.800,a:1,w:-1.600,n:2},{h:2.900,a:2,w:1.900,n:2}]}; rotors.push(q); const b={th,d:q.d,x:q.x,hw:1.100,hl:1.100,y:0,deco:1}; mkPlat(b); decos.push(b) }
    d+=hl }
  d+=gap; const end=Math.ceil(d/LW)*LW;
  for(let c=d0+.6;c<end;c+=1.05){ for(const s of [-1,1]){ cloud.add(s*rr(4.500,8.500),rr(-3.300,-.9),c+rr(-1,1),{s:rr(1.1,2.1)}); cloud.add(s*rr(8,15),rr(-2.800,.6),c+rr(-1,1),{s:rr(1.700,3)}) } cloud.add(rr(-4.500,4.500),rr(-6.300,-4),c,{s:rr(1.2,2.3)}) }
  if(th){worldBank(th,d0,end,17,1);scenery(th,d0,end,17)}else bank(d0,end,17,1); genD=end; secs.push({type:'chasm',d0,d1:end,l});
  if(!th) for(const s of [-1,1]) for(let q=d0+rr(1,6);q<end;q+=rr(7,10)) pick([treeA,treeB]).add(s*rr(19.500,23),0,q,{ry:rr(0,6),s:rr(1,1.3),c:C(0xcfeedd)}) }
let decos=[];
function path(l){ const th=worldOfL(l), v=speedOf(l), d0=genD, n=Math.ceil(v*3.300/(LW*4))*4, r0=Math.round(d0/LW); for(let i=0;i<n;i++)rows.set(r0+i,{dirt:1});
  const d1=d0+n*LW; for(let i=0;i<n/4;i++){ (th?WORLDS[th].dirt:dirt).add(0,0,d0+(i*4+2)*LW,{back:5}); slab.add(0,-.37,d0+(i*4+2)*LW,{sx:7.3,sy:.7,sz:LW*4,back:5,c:C(th?WORLDS[th].side:0x6b9a30)}) }
  if(!th) for(let d=d0+1;d<d1;d+=rr(.7,1.4)) for(const s of [-1,1]) if(rnd()<.8) tuft.add(s*rr(2.700,3.400),0,d,{ry:rr(0,6),s:rr(.6,1.1)});
  if(!th) for(let d=d0+2;d<d1;d+=rr(4,8)) daisy.add(pick([-1,1])*rr(2.900,3.300),0,d,{ry:rr(0,6),s:rr(.7,1)});
  let k=1; for(let d=d0+v*.9;d<d1-4;d+=1.600){ coin(k,d); if(rnd()<.16)k=clamp(k+pick([-1,1]),0,2) }
  hearts.push({x:0,d:d0+v*.7,y:1.300}); gates.push({d:d0+2.5,l}); safes.push({d:d0+1,l:1}); if(!th)endLip(d0,3.300,1);
  genD=d1; if(th)worldLand(th,d0,d1);else land(d0,d1,true); secs.push({type:'dirt',d0,d1,l}) }
function genLevel(){ const l=lvlGen++, d0=genD, f=l===1; tiles(l,f); chasm(l,f); if(!f){tiles(l);chasm(l)} path(l); levels.push({l,d0,d1:genD}) }
let levels=[];
function ensure(d){ while(genD<d+115) genLevel() }
function cull(d){ for(const i of insts)i.drop(d); const k=(a)=>a.filter(o=>{if(o.d>d-4)return true;if(o.o)scene.remove(o.o);return false}); plats=k(plats);rotors=k(rotors);obs=obs.filter(o=>{if((o.d1||o.d)>d-4)return true;if(o.o)scene.remove(o.o);return false});decos=k(decos);hearts=k(hearts);spikes=k(spikes);gates=k(gates);
  coins=coins.filter(c=>c.d>d&&!c.got); safes=safes.filter(q=>q.d>d-4); secs=secs.filter(q=>q.d1>d-10); levels=levels.filter(q=>q.d1>d-20); for(const r of rows.keys()) if((r+1)*LW<d-4) rows.delete(r) }
function wipe(){ viewD=cullAt=0; for(const i of insts)i.it=[],i.dirty=true; for(const o of [...plats,...rotors,...obs,...decos,...hearts]) if(o.o)scene.remove(o.o);
  rows.clear();plats=[];rotors=[];obs=[];decos=[];hearts=[];spikes=[];gates=[];coins=[];safes=[];secs=[];levels=[];genD=0;lvlGen=1;
  // başlangıcın arkası da orman olsun
  const b=8*LW; for(let i=-8;i<0;i++)rows.set(i,{t:[1,1,1]}); for(let i=-8;i<0;i++)for(let k=0;k<3;k++)((i+k)%2?tYel:tGreen).add((k-1)*LW,-.31,(i+.5)*LW); jungle(-b,0,3.480,true); bank(-b,0,3.480) }

/* ================= Mango ================= */
const hero=new T.Group(), body=new T.Group(), rig={}; hero.add(body); scene.add(hero);
const blob=new T.Mesh(new T.CircleGeometry(.75,16),new T.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.28,depthWrite:false})); blob.rotation.x=-Math.PI/2; scene.add(blob);
{ const skinT=canvasTex(512,256,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#ffa02a');q.addColorStop(.5,'#ff7f17');q.addColorStop(1,'#f0560c');g.fillStyle=q;g.fillRect(0,0,w,h);for(let i=0;i<70;i++){g.fillStyle=pick(['rgba(214,74,6,.28)','rgba(255,176,70,.3)']);g.beginPath();g.ellipse(rr(0,w),rr(30,h-20),rr(1.5,5),rr(1.5,4),0,0,TAU);g.fill()}});
  const skin=mat({map:skinT,roughness:.5,env:.35},.75,0,0xffc46a), skin2=mat({color:0xff7a16,roughness:.5,env:.35},.7,0,0xffc46a);
  const eg=new T.SphereGeometry(.68,40,30),p=eg.attributes.position; for(let i=0;i<p.count;i++){const y=p.getY(i)/.68,k=1-.1*y-.05*y*y+.03;p.setXYZ(i,p.getX(i)*k,p.getY(i)*1.1,p.getZ(i)*k*.96)} eg.computeVertexNormals();
  body.add(mesh(eg,skin));
  const tuftG=(h,r)=>{const g=new T.SphereGeometry(r,12,10),q=g.attributes.position;for(let i=0;i<q.count;i++){const y=(q.getY(i)/r+1)/2;q.setXYZ(i,q.getX(i)*(1.1-y*.5)+y*y*.1,y*h,q.getZ(i)*(1.1-y*.5))}g.computeVertexNormals();return g};
  rig.hair=new T.Group();rig.hair.position.y=.7;[[0,0,.05,.36,.095],[.07,0,-.6,.27,.08],[-.07,0,.65,.25,.075]].forEach(([x,z,r,h,w])=>{const m=mesh(tuftG(h,w),skin2,x,0,z);m.rotation.z=r;rig.hair.add(m)});body.add(rig.hair);
  const white=mat({color:0xffffff,roughness:.18,env:.6},.15), iris=mat({color:0x18a7b5,roughness:.2,env:.4},.2,0,0x9ff5ff), blk=mat({color:0x0b1420,roughness:.1,env:.8},0), shine=new T.MeshBasicMaterial({color:0xffffff}), brow=mat({color:0x7a3510,roughness:.7},.2);
  rig.eyes=[]; for(const s of [-1,1]){ const e=new T.Group(); e.position.set(s*.225,.2,.53); e.rotation.y=s*.26; const w=mesh(new T.SphereGeometry(.215,24,18),white); w.scale.set(1,1.14,.62); e.add(w); const look=new T.Group();
    const a=mesh(new T.SphereGeometry(.12,20,14),iris,-s*.035,0,.088,false);a.scale.z=.45;const b=mesh(new T.SphereGeometry(.073,16,12),blk,-s*.035,0,.122,false);b.scale.z=.45;look.add(a,b,mesh(new T.SphereGeometry(.027,8,8),shine,-s*.035+.035,.045,.148,false));e.add(look);e.userData={look};
    const lid=mesh(new T.SphereGeometry(.225,20,12,0,TAU,0,Math.PI/2),skin2,0,0,0,false);lid.scale.set(1,1.14,.66);lid.visible=false;e.add(lid);e.userData.lid=lid; body.add(e);rig.eyes.push(e);
    const br=mesh(new T.CapsuleGeometry(.04,.16,4,8),brow,s*.24,.5,.53);br.rotation.set(-.3,0,Math.PI/2-s*.2);body.add(br);(rig.brows||(rig.brows=[])).push(br) }
  const curve=f=>new T.CatmullRomCurve3([-1,-.5,0,.5,1].map(t=>V(t*.2,-.2+f*t*t*.085,.645-Math.abs(t)*.045))); rig.smile=mesh(new T.TubeGeometry(curve(1),16,.019,6),brow);body.add(rig.smile);
  const mo=new T.Shape();mo.moveTo(-.22,.06);mo.quadraticCurveTo(0,-.03,.22,.06);mo.quadraticCurveTo(.16,-.25,0,-.25);mo.quadraticCurveTo(-.16,-.25,-.22,.06); rig.open=new T.Group();rig.open.position.set(0,-.16,.655);rig.open.rotation.x=.12;
  rig.open.add(mesh(new T.ShapeGeometry(mo,12),new T.MeshBasicMaterial({color:0x6d1218})));const tg=mesh(new T.CircleGeometry(.095,16),new T.MeshBasicMaterial({color:0xff6b78}),0,-.19,.004,false);tg.scale.y=.55;const th=new T.Shape();th.moveTo(-.19,.045);th.quadraticCurveTo(0,-.03,.19,.045);th.quadraticCurveTo(0,-.1,-.19,.045);rig.open.add(tg,mesh(new T.ShapeGeometry(th,10),shine,0,0,.006,false));rig.open.visible=false;body.add(rig.open);
  rig.arms=[-1,1].map(s=>{const a=new T.Group();a.position.set(s*.6,.02,0);const u=mesh(new T.CapsuleGeometry(.085,.3,6,12),skin2,0,-.2,0);const h=mesh(new T.SphereGeometry(.135,16,12),skin2,0,-.45,0);h.scale.set(.9,1.1,1);const t=mesh(new T.CapsuleGeometry(.045,.09,4,8),skin2,-s*.09,-.42,.09);t.rotation.set(.7,0,s*.5);a.add(u,h,t);body.add(a);return a});
  const blue=mat({color:0x1e9fd6,roughness:.4,env:.4},.4,0,0xbff0ff), sole=mat({color:0xeef3f6,roughness:.6},.1), grey=mat({color:0xaab4bd,roughness:.7},.1);
  rig.legs=[-1,1].map(s=>{const l=new T.Group();l.position.set(s*.25,-.52,0);l.add(mesh(new T.CylinderGeometry(.125,.1,.46,12),skin2,0,-.2,0));const f=new T.Group();f.position.set(0,-.46,0);const k=mesh(new T.SphereGeometry(.18,18,14),blue,0,-.01,.07);k.scale.set(.86,.78,1.35);const so=mesh(new T.SphereGeometry(1,18,12),sole,0,-.115,.07);so.scale.set(.165,.07,.27);const gr=mesh(new T.SphereGeometry(1,16,8),grey,0,-.16,.07);gr.scale.set(.115,.035,.2);const st=mesh(rbox(.16,.05,.16,.02,1),sole,0,.1,.16);st.rotation.x=.5;f.add(k,so,gr,st);l.add(f);l.userData.f=f;body.add(l);return l});
}
const HY=1.17, HS=.86; hero.scale.setScalar(HS); // gövde merkezi yerden yükseklik
const bubble=new T.Mesh(new T.SphereGeometry(1.25,28,20),new T.MeshStandardMaterial({color:0xbff6ff,transparent:true,opacity:.28,roughness:.05,envMap:scene.userData.env,envMapIntensity:1.6,depthWrite:false}));bubble.visible=false;scene.add(bubble);
const aura=new T.Sprite(new T.SpriteMaterial({map:glowT,color:0xffe27a,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}));aura.scale.setScalar(3.6);scene.add(aura);

/* ================= Parçacıklar ================= */
const PN=260, parts=Array.from({length:PN},()=>({l:0})), pG=new T.BufferGeometry(), pP=new Float32Array(PN*3), pC=new Float32Array(PN*3), pS=new Float32Array(PN); let pi=0;
pG.setAttribute('position',new T.BufferAttribute(pP,3));pG.setAttribute('color',new T.BufferAttribute(pC,3));pG.setAttribute('size',new T.BufferAttribute(pS,1));
const starT=canvasTex(64,64,g=>{const q=g.createRadialGradient(32,32,0,32,32,30);q.addColorStop(0,'#fff');q.addColorStop(.25,'rgba(255,255,255,.5)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.globalAlpha=.7;g.fillRect(0,0,64,64);g.globalAlpha=1;g.fillStyle='#fff';g.beginPath();for(let i=0;i<8;i++){const a=i/8*TAU,r=i%2?5:31;g.lineTo(32+Math.cos(a)*r,32+Math.sin(a)*r)}g.fill()});
const uH={value:800}; const pts=new T.Points(pG,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{m:{value:starT},uH},vertexShader:'attribute float size;attribute vec3 color;varying vec3 c;uniform float uH;void main(){c=color;vec4 q=modelViewMatrix*vec4(position,1.);gl_PointSize=size*uH/-q.z;gl_Position=projectionMatrix*q;}',fragmentShader:'uniform sampler2D m;varying vec3 c;void main(){gl_FragColor=vec4(c,1.)*texture2D(m,gl_PointCoord);}'}));pts.frustumCulled=false;scene.add(pts);
function spark(x,y,z,vx,vy,vz,life,size,col,g=-5){const p=parts[pi=(pi+1)%PN];Object.assign(p,{x,y,z,vx,vy,vz,l:life,L:life,s:size,c:C(col),g})}
const R1=()=>Math.random()*2-1;
function burst(x,y,z,n,sp,col,size=.5,life=.7){for(let i=0;i<n;i++)spark(x,y,z,R1()*sp,R1()*sp+sp*.5,R1()*sp,life*(.6+Math.random()*.6),size*(.5+Math.random()*.8),Array.isArray(col)?col[Math.random()*col.length|0]:col)}
const DN=36,dust=Array.from({length:DN},()=>({l:0}));let di=0;const dustM=new T.InstancedMesh(new T.SphereGeometry(1,10,8),new T.MeshLambertMaterial({color:0xffffff,emissive:0x998f88,emissiveIntensity:.5}),DN);dustM.frustumCulled=false;scene.add(dustM);
function puffs(x,y,z,n,sp=2){for(let i=0;i<n;i++){const a=Math.random()*TAU;Object.assign(dust[di=(di+1)%DN],{x:x+Math.cos(a)*.25,y:y+.08,z:z+Math.sin(a)*.25,vx:Math.cos(a)*sp,vy:.7+Math.random(),vz:Math.sin(a)*sp*.8,l:.5,L:.5,s:.08+Math.random()*.1})}}
const rainbow=new T.Mesh(new T.RingGeometry(1.800,2.500,64,1,0,Math.PI*1.45),new T.MeshBasicMaterial({transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false,fog:false,map:canvasTex(256,256,g=>{const q=g.createRadialGradient(128,128,128*.72,128,128,128);['#9b5cff','#3d8bff','#37d67a','#ffe03d','#ff9130','#ff4a5e'].forEach((c,i)=>q.addColorStop(.06+i/6,c));g.fillStyle=q;g.fillRect(0,0,256,256)})}));scene.add(rainbow);let rbT=9;

/* ================= Ses ================= */
let AC=null,master,musicG,mute=store.get('mango.mute')===1,nextN=0,beat=0;
function audio(){ if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch{return} master=AC.createGain();master.gain.value=mute?0:.5;master.connect(AC.destination);musicG=AC.createGain();musicG.gain.value=.32;musicG.connect(master);nextN=AC.currentTime+.1} if(AC.state==='suspended')AC.resume() }
function tone(f,t,dur,type='sine',vol=.3,to,out){ if(!AC)return; const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(out||master);o.start(t);o.stop(t+dur+.03) }
let combo=0,comboT=0;
const sfx={jump:()=>tone(330,AC.currentTime,.2,'triangle',.35,720),dbl:()=>{tone(520,AC.currentTime,.22,'triangle',.35,1150)},land:()=>tone(150,AC.currentTime,.1,'sine',.35,70),lane:()=>tone(420,AC.currentTime,.07,'sine',.12,560),
  coin:()=>{const k=[0,2,4,7,9,12][Math.min(5,combo)],f=988*2**(k/12),t=AC.currentTime;tone(f,t,.09,'square',.09);tone(f*1.335,t+.06,.25,'square',.09)},hit:()=>{const t=AC.currentTime;tone(240,t,.32,'sawtooth',.28,60);tone(120,t,.25,'square',.2,45)},
  fall:()=>tone(700,AC.currentTime,.65,'triangle',.3,110),win:()=>{const t=AC.currentTime;[0,4,7,12,16].forEach((k,i)=>tone(523*2**(k/12),t+i*.09,.4,'triangle',.28))},heart:()=>{const t=AC.currentTime;tone(660,t,.15,'sine',.3);tone(990,t+.1,.3,'sine',.3)},over:()=>{const t=AC.currentTime;[7,4,0,-5].forEach((k,i)=>tone(392*2**(k/12),t+i*.17,.35,'triangle',.3))}};
const play=n=>{if(AC&&!mute)sfx[n]()};
const MEL=[0,4,7,4,9,7,4,2, 0,4,7,12,9,7,4,7, 5,9,12,9,7,4,2,4, 7,4,2,0,2,4,7,-1], BAS=[0,0,-3,-3,5,5,7,7];
function worldMusic(){ const m=WORLDS[atm].mus; while(nextN<AC.currentTime+.18){ const i=beat%32,n=m.mel[i],t=nextN; if(n>=0)tone(m.root*2**(n/12),t,m.step*1.6,m.wave,m.vol,0,musicG);
    if(i%2===0)tone(m.root/4*2**(m.bas[i>>2]/12),t,.22,'triangle',.4,0,musicG); if(i%4===0)tone(140,t,.11,'sine',.55,48,musicG); if(i%4===2)tone(2600,t,.035,'square',.035,900,musicG); nextN+=m.step; beat++ } }
function music(){ if(!AC||mute||state!=='run')return; if(atm){ if(nextN<AC.currentTime-.3)nextN=AC.currentTime+.05; return worldMusic() } if(nextN<AC.currentTime-.3)nextN=AC.currentTime+.05; while(nextN<AC.currentTime+.18){ const i=beat%32,m=MEL[i],t=nextN; if(m>=0&&!(beat%64>47&&i%3===1)){tone(523*2**(m/12),t,.24,'sine',.34,0,musicG);tone(1046*2**(m/12)*1.995,t,.07,'sine',.1,0,musicG)}
    if(i%2===0)tone(130.8*2**(BAS[i>>2]/12)*(i%4?1.5:1),t,.22,'triangle',.4,0,musicG); if(i%4===2)tone(2600,t,.035,'square',.045,900,musicG); if(i%4===0)tone(140,t,.11,'sine',.55,48,musicG); nextN+=.155; beat++ } }

/* ================= Oyun akışı ================= */
let cullAt=0, state='menu', s=newS(), lives=3, got=0, inv=0, spin=0, spinV=0, celeb=0, squash=0, sqV=0, camS=V(0,3.900,0), camL=V(0,1,0), shake=0, rs=null, curL=1, bestD=store.get('mango.best'), face=0, platNow=null, bonus=0;
const heartSVG='<svg viewBox="0 0 30 30"><path d="M15 27C2 17 3 5 10 5c3 0 5 3 5 4 0-1 2-4 5-4 7 0 8 12-5 22z" fill="#ff3d5f" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/></svg>';
$('hearts').innerHTML=heartSVG.repeat(3);
function hud(){ $('coins').textContent=got; [...$('hearts').children].forEach((h,i)=>h.classList.toggle('off',i>=lives)); $('lvl').textContent='Bölüm '+curL }
function toast(a,b){ const t=$('toast'); t.textContent=a; if(b){const q=document.createElement('small');q.textContent=b;t.append(q)} t.classList.remove('go'); void t.offsetWidth; t.classList.add('go') }
function showBest(){ $('best').textContent=bestD?'Rekor: '+bestD+' m':'' }
function reset(){ seed=(Date.now()%1e9)|0; atmosphere(0); wipe(); s=newS(); lives=3;got=0;inv=0;curL=1;celeb=0;spin=spinV=0;rs=null; ensure(0); hud() }
function start(){ audio(); reset(); state='run'; s.v=speedOf(1); $('menu').hidden=$('over').hidden=true; $('hud').hidden=false; toast('Koş Mango!') }
function over(){ state='over'; play('over'); const m=Math.round(s.d), rec=m>bestD; if(rec){bestD=m;store.set('mango.best',m)} $('ohead').textContent=rec?'Yeni rekor!':'Yine dene!'; $('om').textContent=m+' m';$('oc').textContent=got;$('ob').textContent=bestD+' m'; setTimeout(()=>{if(state==='over')$('over').hidden=false},650) }
function flash(){ $('flash').animate([{opacity:.85},{opacity:0}],{duration:420}); shake=calm?0:.35; try{navigator.vibrate&&navigator.vibrate(60)}catch{} }
function hurt(){ lives--; flash(); hud(); inv=1.7; burst(s.x,s.y+1,-s.d,14,5,[0xffffff,0xff8a5a],.6); play('hit'); if(lives<=0){over();return} s.v=speedOf(curL)*.55 }
function fell(){ lives--; flash(); hud(); play('fall'); if(lives<=0){over();return} const q=safes.filter(q=>q.d>s.d-.5).sort((a,b)=>a.d-b.d)[0]; rs={t:0,x:s.x,y:s.y,d:s.d,to:q}; state='bubble' }
