/* ================= Dünyalar: her 2 bölümde yeni harita (1-2 orman, 3-4 lav, 5-6 buz, 7-8 şeker, 9-10 uzay, sonra baştan) ================= */
const lam=(color,e=0,ei=1,o={})=>new T.MeshLambertMaterial({color,emissive:e,emissiveIntensity:ei,...o});
const basic=(color,o={})=>new T.MeshBasicMaterial({color,...o});
const ico=(r,d=0)=>new T.IcosahedronGeometry(r,d), sph=(r)=>new T.SphereGeometry(r,18,14), box=(w,h,d)=>new T.BoxGeometry(w,h,d), cone=(r,h,s=8)=>new T.ConeGeometry(r,h,s), tor=(r,t,a=TAU)=>new T.TorusGeometry(r,t,10,28,a);
const grp=(...m)=>{const g=new T.Group();if(m.length)g.add(...m);return g};
const part=(g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0,s=1,sy=s,sz=s)=>paint(g,c).applyMatrix4(M4(x,y,z,rx,ry,rz,s,sy,sz));

/* ---- zemin dokuları ---- */
const tex=(base,f)=>canvasTex(256,256,(g,w)=>{g.fillStyle=base;g.fillRect(0,0,w,w);f(g,w)});
const blobs=(g,n,cols,a,b,s=6,j=.3)=>{for(let i=0;i<n;i++){g.fillStyle=pick(cols);poly(g,rr(10,246),rr(10,246),rr(a,b),s,j)}};
const lines=(g,n,col,lw)=>{g.strokeStyle=col;g.lineWidth=lw;for(let i=0;i<n;i++){let x=rr(0,256),y=rr(0,256);g.beginPath();g.moveTo(x,y);for(let k=0;k<4;k++){x+=rr(-45,45);y+=rr(-45,45);g.lineTo(x,y)}g.stroke()}};
const WORLDS=[
 {ad:'Orman'},
 {ad:'Lav Vadisi', fog:0x5a1d14, sky:['#1a0508','#4a0f10','#c93a12','#ff8a1e','#5a1d14'], hill:['#5a1c16','#3a1112','#22090c'], hillType:'volkan', hemi:[0xffb08a,0x4a1a10,.85], sun:[0xffa45a,1.2], abyss:0xff5a0a, cloud:[0x3a2220,0xb8340a,.5],
  side:0x2a1a1c, wall:0x1c1014, rocks:[0x3a2a2c,0x2a1c20,0x4a3030], arm:[0xff7a10,0xff4a00], tA:()=>tex('#4a3a3e',g=>{blobs(g,12,['#5a474a','#3c2e33'],25,60);lines(g,7,'#ff6a10',7);lines(g,4,'#ffd040',2)}), tB:()=>tex('#6a4a40',g=>{blobs(g,14,['#7c584a','#55392f'],20,50);lines(g,5,'#2a1a18',6)}),
  mus:{mel:[0,3,0,6,5,3,0,-1,0,3,5,6,8,6,5,3,0,0,3,0,7,6,5,-1,8,7,6,5,3,2,0,-1],bas:[0,0,0,-2,-4,-4,1,-2],root:392,wave:'sawtooth',vol:.14,step:.14}, ambient:[0xff8a20,0xffd040,1.6]},
 {ad:'Buz Diyarı', fog:0xbfdcee, sky:['#2a5a9a','#5a95cc','#a8d4ee','#eaf8ff','#bfdcee'], hill:['#d5ecfa','#a9cbe6','#86afd4'], hillType:'dag', hemi:[0xeaf6ff,0x8aa8c8,.95], sun:[0xfff4e8,.95], abyss:0x3a76b8, cloud:[0xe8f4ff,0x6a8ab0,.35],
  side:0xdceefa, wall:0x6a9ac8, rocks:[0x9cc6e8,0xc0ddf4,0x7fb0dc], arm:[0x8fe8ff,0x2aa0e0], tA:()=>tex('#a8e0f8',g=>{blobs(g,12,['rgba(255,255,255,.5)','rgba(90,170,225,.35)'],20,55,5);lines(g,6,'#ffffff',3)}), tB:()=>tex('#eef7ff',g=>{blobs(g,18,['#dcecfb','#ffffff','#cfe4f7'],12,40,9,.15)}),
  mus:{mel:[12,-1,7,-1,9,7,4,-1,12,-1,14,-1,16,14,12,-1,9,-1,12,-1,7,9,4,-1,2,4,7,9,7,-1,4,-1],bas:[0,0,5,5,-3,-3,7,7],root:587,wave:'sine',vol:.28,step:.19}, ambient:[0xffffff,0xbfe8ff,-1.4]},
 {ad:'Şeker Ülkesi', fog:0xffc4e0, sky:['#8a6ad8','#c590ee','#ffb0dc','#fff0d8','#ffc4e0'], hill:['#ffd9ec','#ff9fd0','#c98cf0'], hillType:'seker', hemi:[0xfff0f8,0xc888b0,.95], sun:[0xfff0d0,1.05], abyss:0xff8cc8, cloud:[0xfff0f8,0xd870a8,.35],
  side:0xff9ccb, wall:0x8a4a2c, rocks:[0x9a5630,0xb06a3c,0x7c4224], arm:[0xff4a8a,0x8a1040], tA:()=>tex('#ff8cc4',g=>{for(let i=0;i<90;i++){g.save();g.translate(rr(8,248),rr(8,248));g.rotate(rr(0,6));g.fillStyle=pick(['#fff','#ffe04a','#5ad8ff','#8ae85a','#b070ff']);g.fillRect(-8,-2.5,16,5);g.restore()}}), tB:()=>tex('#c8834a',g=>{g.strokeStyle='#8a4f28';g.lineWidth=10;for(let i=0;i<=256;i+=64){g.beginPath();g.moveTo(i,0);g.lineTo(i,256);g.moveTo(0,i);g.lineTo(256,i);g.stroke()}}),
  mus:{mel:[0,4,7,12,7,4,9,-1,5,9,12,17,12,9,7,-1,4,7,11,16,14,12,11,7,9,12,7,4,2,4,0,-1],bas:[0,0,5,5,4,4,7,7],root:659,wave:'square',vol:.09,step:.13}, ambient:[0xffe04a,0xff6ab0,-.9]},
 {ad:'Uzay', fog:0x140a30, sky:['#02010a','#0a0624','#241050','#4a1c78','#140a30'], hill:['#2c1858','#1e1040','#140a30'], hillType:'uzay', hemi:[0x9a8aff,0x201040,.9], sun:[0xd8e0ff,1.15], abyss:0x0a0420, cloud:[0x3a2a70,0x5a30c0,.5],
  side:0x2c2650, wall:0x181434, rocks:[0x5a5480,0x464068,0x6e689a], arm:[0x60ffd0,0x10c090], tA:()=>tex('#3a4270',g=>{g.strokeStyle='#40f0ff';g.lineWidth=7;g.strokeRect(14,14,228,228);lines(g,3,'#9a6aff',4);blobs(g,8,['#48528a'],10,30)}), tB:()=>tex('#9a98b8',g=>{for(let i=0;i<14;i++){const x=rr(20,236),y=rr(20,236),r=rr(8,28);g.fillStyle='#6c6a8c';poly(g,x,y,r,12,.08);g.fillStyle='#b6b4d4';poly(g,x+3,y+5,r*.7,12,.08)}}),
  mus:{mel:[0,-1,7,-1,12,-1,10,7,3,-1,10,-1,15,14,10,-1,5,-1,12,-1,17,-1,15,12,7,10,14,-1,12,-1,-1,-1],bas:[0,0,-4,-4,3,3,-2,-2],root:440,wave:'triangle',vol:.3,step:.17}, ambient:[0xffffff,0x9a8aff,0]}
];
const worldOfL=l=>(((l-1)/2)|0)%5;
for(let i=1;i<WORLDS.length;i++){ const W=WORLDS[i], m=f=>new Inst(tileG,mat({map:f(),vertexColors:true},.1),170,true);
  W.ta=m(W.tA); W.tb=m(W.tB);
  W.dirt=new Inst(dirtG,mat({map:canvasTex(512,512,(g,w)=>{g.drawImage(W.tA().image,0,0,w,w);g.drawImage(W.tB().image,112,0,288,256);g.drawImage(W.tB().image,112,256,288,256)},true)},.05),26);
  W.armM=lam(W.arm[0],W.arm[1],.6); }

/* ---- yan süsler (dünyaya özel) ---- */
const decoM=mat({vertexColors:true},.2), glowM=new T.MeshBasicMaterial({vertexColors:true});
const D=(list,m=decoM,cap=80)=>new Inst(merge(list),m,cap,false);
WORLDS[1].deco=[ // sivri kaya, volkan, kor kristali, kuru ağaç
 [D([part(cone(.9,3.4,5),0x2a1a1e,0,1.5,0),part(cone(.5,1.9,5),0x3a2428,.75,.8,.2,0,0,-.25),part(cone(.4,1.3,5),0x1e1216,-.7,.5,-.2,0,0,.3)]),1.4,3.2,2.2],
 [D([part(new T.CylinderGeometry(1.1,4.2,5.5,9,1,true),0x3a1c18,0,2.5,0),part(new T.CylinderGeometry(1.05,1.05,.2,9),0xff7a10,0,5.2,0)]),8,15,11],
 [D([part(cone(.28,1.7,5),0xff9a20,0,.8,0),part(cone(.2,1.1,5),0xffd040,.35,.5,.1,0,0,-.4),part(cone(.18,.9,5),0xff5a10,-.33,.4,0,0,0,.45)],glowM),.5,1.6,3.4],
 [D([tube([[0,0,0],[.2,1.5,0],[-.1,3,.1]],.25,.08,0x140a0a,6,6),tube([[.1,1.6,0],[.9,2.4,.2],[1.1,3.1,.2]],.1,.04,0x140a0a,5,5),tube([[0,2,0],[-.8,2.7,-.2],[-1,3.4,-.3]],.09,.03,0x140a0a,5,5)]),3,6,6]];
WORLDS[2].deco=[ // karlı çam, kardan adam, buz kristali, iglo
 [D([part(new T.CylinderGeometry(.2,.28,1,7),0x6a4630,0,.5,0),...[0,1,2].flatMap(i=>[part(cone(1.5-i*.35,1.5,9),0x1f6a6a,0,1.4+i*.9,0),part(cone(.9-i*.22,.75,9),0xffffff,0,1.85+i*.9,0)])]),1.6,6,2.4],
 [D([part(sph(.65),0xffffff,0,.55,0),part(sph(.45),0xffffff,0,1.45,0),part(sph(.31),0xffffff,0,2.1,0),part(cone(.08,.45,6),0xff8a1a,0,2.1,.45,Math.PI/2),part(new T.CylinderGeometry(.22,.22,.35,10),0x25304a,0,2.5,0),part(tor(.34,.09),0xe8334a,0,1.8,0,Math.PI/2)]),1.2,2.6,13],
 [D([part(ico(.5),0xa8ecff,0,.9,0,0,0,0,.8,2.3,.8),part(ico(.35),0xd8f8ff,.55,.4,.1,0,0,-.4,.8,2,.8),part(ico(.3),0x7ad0ff,-.5,.35,0,0,0,.4,.8,1.8,.8)],glowM),.7,2,4.5],
 [D([part(new T.SphereGeometry(1.8,16,8,0,TAU,0,Math.PI/2),0xeef8ff,0,0,0),part(new T.SphereGeometry(.7,12,6,0,TAU,0,Math.PI/2),0x35507a,0,0,1.6)]),6,11,16]];
WORLDS[3].deco=[ // lolipop ağacı, baston şeker, jöle şeker, cupcake
 [D([part(new T.CylinderGeometry(.13,.13,3.4,8),0xffffff,0,1.7,0),part(new T.CylinderGeometry(1.15,1.15,.35,24),0xff4a9a,0,4,0,Math.PI/2),part(tor(.75,.16),0xffffff,0,4,.14),part(tor(.34,.15),0xffe04a,0,4,.17)]),2.5,6.5,4.2],
 [D([...[0,1,2,3,4,5].map(i=>part(new T.CylinderGeometry(.22,.22,.45,10),i%2?0xffffff:0xe8203a,0,.22+i*.45,0)),part(tor(.5,.22,Math.PI),0xe8203a,.5,2.7,0)]),1,2.4,5],
 [D([part(new T.SphereGeometry(.7,14,8,0,TAU,0,Math.PI/2),0x8ae85a,0,0,0,0,0,0,1,1.3,1),part(new T.SphereGeometry(.45,14,8,0,TAU,0,Math.PI/2),0x5ad8ff,.9,0,.3,0,0,0,1,1.3,1),part(new T.SphereGeometry(.4,14,8,0,TAU,0,Math.PI/2),0xffb020,-.8,0,.2,0,0,0,1,1.3,1)]),.6,3,3],
 [D([part(new T.CylinderGeometry(1,.7,1.1,16),0xc8834a,0,.55,0),part(sph(1.05),0xfff0f8,0,1.2,0,0,0,0,1,.55,1),part(sph(.75),0xffa0d0,0,1.75,0,0,0,0,1,.6,1),part(sph(.24),0xe8203a,0,2.35,0)]),4,10,9]];
WORLDS[4].deco=[ // uçan kaya, halkalı gezegen, anten, kristal
 [D([part(ico(.9),0x5a5480,0,1.5,0,.4,.7,0,1.2,.8,1),part(ico(.4),0x464068,1.3,2.6,.3,1,.2,0),part(ico(.28),0x6e689a,-1,.4,.5)]),2,8,3],
 [D([part(sph(2),0xff8a5a,0,4,0),part(tor(3,.14),0x9ae8ff,0,4,0,1.25,0,.35),part(sph(2.05),0xc84a8a,0,3.6,0,0,0,0,.97,.4,.97)]),13,22,26],
 [D([part(new T.CylinderGeometry(.07,.14,3,6),0xb0b8d8,0,1.5,0),part(sph(.24),0x40f0ff,0,3.1,0),part(tor(.5,.04),0xff50d0,0,2.5,0,Math.PI/2),part(tor(.35,.04),0x60ffd0,0,2.8,0,Math.PI/2)],glowM),.8,2,7],
 [D([part(ico(.45),0x9a6aff,0,.9,0,0,0,.15,.8,2.4,.8),part(ico(.3),0x60ffd0,.5,.45,0,0,0,-.5,.8,2,.8)],glowM),.6,2.5,5]];

const worldRocks=W=>()=>C(pick(W.rocks));
function worldBank(th,d0,d1,x0,far){ const W=WORLDS[th], L=d1-d0, m=(d0+d1)/2, col=worldRocks(W);
  for(const s of [-1,1]){ slab.add(s*(x0+14),-.55,m,{sx:28,sy:.8,sz:L,back:L/2,c:C(W.side)}); slab.add(s*(x0+14.3),-4.4,m,{sx:28,sy:7,sz:L-.4,back:L/2,c:C(W.wall)});
    for(let d=d0+1;d<d1;d+=2.1) for(let r=0;r<(far?2:3);r++) rock.add(s*(x0+.12),-1-r*1.3,d+rr(-.3,.3),{sx:rr(.7,1.1),sy:1.3,sz:rr(1.8,2.35),c:col().multiplyScalar(1-r*.12)}) } }
function scenery(th,d0,d1,x0){ for(const s of [-1,1]) for(const [inst,a,b,every] of WORLDS[th].deco) for(let d=d0+rr(0,every);d<d1;d+=every*rr(.7,1.3)) inst.add(s*(x0+rr(a,b)),-.15,d,{ry:rr(0,6),s:rr(.8,1.15)}) }
function worldLand(th,d0,d1){ const W=WORLDS[th], col=worldRocks(W); worldBank(th,d0,d1,3.48); scenery(th,d0,d1,3.48);
  for(const [d,f] of [[d0+.9,-1],[d1-.9,1]]) for(let r=0;r<4;r++) for(let x=-18;x<18;){ const w=rr(1.1,2.3); rock.add(x+w/2,-.95-r*1.25,d+f*rr(-.15,.28),{sx:w*1.04,sy:rr(1.15,1.45),sz:rr(.9,1.4),c:col().multiplyScalar(1-r*.1)}); x+=w }
  for(let d=d0+3;d<d1;d+=3) for(let k=0;k<2;k++) cloud.add(rr(-3.2,3.2),rr(-6,-4.3),d+rr(-1,1),{s:rr(1.1,1.9)}) }

/* ================= Engeller ================= */
// Hareketler oyuncuya kalan mesafeye (n) bağlıdır: her denemede aynı ve adil. p: {x,d,y0,y1,hw,hl}
const LX=l=>(l-1)*LW;
const KINDS={
 fall:(o,n)=>{const y=Math.max(0,n-o.v*.32)*.75; return {x:LX(o.l),d:o.d,y0:y,y1:y+1.4,hw:.6,hl:.55}},
 roll:(o,n)=>({x:LX(o.l),d:o.d+clamp(n,-6,30)*.55,y0:0,y1:1.35,hw:.6,hl:.55}),
 pop:(o,n)=>{const k=clamp((o.v*.85-n)/(o.v*.4),0,1); return {x:LX(o.l),d:o.d,y0:0,y1:k*1.35,hw:.7,hl:.45,k}},
 slide:(o,n)=>({x:Math.sin(o.a+clamp(n,0,60)*.28)*LW,d:o.d,y0:0,y1:o.h,hw:.75,hl:.45}),
 duck:o=>({x:0,d:o.d,y0:1.05,y1:6,hw:4,hl:.3}),
 hurdle:o=>({x:0,d:o.d,y0:0,y1:.8,hw:4,hl:.35}),
 wall:o=>({x:LX(o.l),d:o.d,y0:0,y1:5,hw:.65,hl:.35}),
};
const poseO=(o,pd)=>KINDS[o.k]?KINDS[o.k](o,o.d-pd):null;

/* ---- engel görselleri ---- */
const M={rock:lam(0x3a2226,0x5a1400,.6,{flatShading:true}),fire:basic(0xffb020),fire2:basic(0xff4a10,{transparent:true,opacity:.75}),stone:lam(0x5a4448,0x3a1000,.6),
 snow:lam(0xffffff,0x6a8ab0,.35),ice:lam(0x9ce4ff,0x2a80c0,.55,{transparent:true,opacity:.9}),ice2:lam(0xe0f8ff,0x4aa0d0,.5),
 pink:lam(0xff4a9a,0x901050,.4),white:lam(0xffffff,0x806070,.35),red:lam(0xe8203a,0x700010,.45),choc:lam(0x9a5630,0x301408,.5),green:lam(0x8ae85a,0x2a7a10,.5,{transparent:true,opacity:.92}),blue:lam(0x5ad8ff,0x106090,.5),
 metal:lam(0x8a90b8,0x202448,.6),laser:basic(0xff2a6a),laser2:basic(0x40f0ff),alien:lam(0x60ffd0,0x10a070,.7),beam:basic(0x8affd8,{transparent:true,opacity:.35,depthWrite:false}),
 warn:basic(0xff2020,{transparent:true,opacity:.6,depthWrite:false,fog:false})};
const m3=(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=mesh(g,m,x,y,z,false);o.rotation.set(rx,ry,rz);return o};
const ring=r=>m3(new T.RingGeometry(r*.6,r,20),M.warn,0,.04,0,-Math.PI/2);
const LOOK={ // [dünya][tür] -> model
 1:{fall:()=>grp(m3(ico(.62),M.rock,0,.65),m3(sph(.8),M.fire2,0,.75),m3(cone(.55,1.6),M.fire,0,1.7)),
    roll:()=>grp(grp(m3(ico(.75,1),M.rock),m3(tor(.68,.09),M.fire,0,0,0,0,.6),m3(tor(.68,.09),M.fire,0,0,0,1.4))),
    pop:()=>grp(grp(m3(new T.CylinderGeometry(.5,.65,1.35,10),M.fire2,0,.68),m3(new T.CylinderGeometry(.25,.4,1.3,8),M.fire,0,.68),m3(sph(.42),M.fire,0,1.3)),m3(tor(.7,.18),M.stone,0,.05,0,Math.PI/2)),
    slide:o=>grp(m3(box(1.35,o.h,.8),M.stone,0,o.h/2),m3(box(1.4,.14,.85),M.fire,0,o.h*.3),m3(box(1.4,.14,.85),M.fire,0,o.h*.72)),
    duck:()=>grp(m3(box(.7,3.6,.7),M.stone,-3.5,1.8),m3(box(.7,3.6,.7),M.stone,3.5,1.8),m3(box(7.4,.7,.7),M.stone,0,2.2),...[...Array(17)].map((_,i)=>m3(cone(.24,.8,6),i%2?M.fire:M.fire2,-3.2+i*.4,1.5,0,Math.PI))),
    hurdle:()=>grp(m3(box(6.8,.4,.6),M.stone,0,.2),...[...Array(14)].map((_,i)=>m3(cone(.24,.6,6),i%2?M.fire:M.fire2,-3.1+i*.477,.6)))},
 2:{fall:()=>grp(m3(cone(.55,1.5,7),M.ice,0,.75,0,Math.PI),m3(cone(.25,.8,6),M.ice2,.3,1.1,0,Math.PI)),
    roll:()=>grp(grp(m3(ico(.75,2),M.snow),m3(ico(.3,1),M.ice2,.55,.3,.2),m3(ico(.25,1),M.ice2,-.4,-.4,.4))),
    slide:o=>grp(m3(rbox(1.4,o.h,1,.15),M.ice,0,o.h/2),m3(ico(.3),M.ice2,0,o.h+.1)),
    duck:()=>grp(m3(cone(.6,4,7),M.ice2,-3.6,2),m3(cone(.6,4,7),M.ice2,3.6,2),m3(box(7.4,.6,.8),M.snow,0,2.6),...[...Array(15)].map((_,i)=>m3(cone(.24,1.1+(i%3)*.15,6),M.ice,-3.15+i*.45,1.75,0,Math.PI))),
    hurdle:()=>grp(...[...Array(13)].map((_,i)=>m3(cone(.3,.85+(i%2)*.1,6),i%2?M.ice:M.ice2,-3.1+i*.52,.42))),
    wall:()=>grp(m3(ico(.7),M.ice,0,.9),m3(ico(.55),M.ice2,0,1.8),m3(cone(.4,1.1,6),M.ice,0,2.6))},
 3:{fall:()=>grp(m3(sph(.65),pick([M.pink,M.blue,M.green]),0,.7),m3(tor(.66,.09),M.white,0,.7,0,1.1)),
    roll:()=>grp(grp(grp(m3(tor(.52,.27),M.choc),m3(tor(.52,.2),M.pink,0,0,.12),m3(sph(.08),M.white,0,.55,.32),m3(sph(.08),M.blue,.5,-.15,.32),m3(sph(.08),M.white,-.45,-.25,.32)))),
    slide:o=>grp(m3(new T.CylinderGeometry(.1,.1,o.h,8),M.white,0,o.h/2),m3(new T.CylinderGeometry(.75,.75,.4,22),M.red,0,o.h-.7,0,Math.PI/2),m3(tor(.46,.11),M.white,0,o.h-.7,.2),m3(tor(.18,.1),M.white,0,o.h-.7,.22)),
    duck:()=>grp(...[-3.5,3.5].flatMap(x=>[...Array(5)].map((_,i)=>m3(new T.CylinderGeometry(.28,.28,.45,10),i%2?M.white:M.red,x,.22+i*.45))),...[...Array(16)].map((_,i)=>m3(new T.CylinderGeometry(.32,.32,.45,12),i%2?M.white:M.red,-3.38+i*.45,1.5,0,0,0,Math.PI/2))),
    hurdle:()=>grp(m3(rbox(6.8,.55,.6,.15),M.choc,0,.28),m3(rbox(6.8,.2,.7,.08),M.white,0,.64),...[...Array(8)].map((_,i)=>m3(sph(.13),M.red,-2.9+i*.83,.8))),
    pop:()=>grp(grp(m3(rbox(1.3,1.3,.7,.2),M.choc,0,.68),m3(rbox(1.35,.2,.75,.08),M.pink,0,1.25)))},
 4:{fall:()=>grp(m3(ico(.65),M.metal,0,.7,0,.5,.5),m3(cone(.5,1.8),M.beam,0,1.9),m3(sph(.75),M.beam,0,.7)),
    roll:()=>grp(grp(m3(ico(.75),M.metal),m3(ico(.35),M.alien,.5,.35,.25),m3(ico(.3),M.metal,-.45,-.3,.45))),
    slide:o=>grp(m3(sph(.75),M.metal,0,o.h-.5),m3(sph(.4),M.alien,0,o.h-.2),m3(tor(.8,.08),M.laser2,0,o.h-.55,0,Math.PI/2),m3(new T.CylinderGeometry(.3,.75,o.h-.8,14,1,true),M.beam,0,(o.h-.8)/2)),
    duck:()=>grp(m3(box(.5,3.4,.5),M.metal,-3.5,1.7),m3(box(.5,3.4,.5),M.metal,3.5,1.7),...[1.2,1.65,2.1,2.55,3].map(y=>m3(box(7,.09,.09),M.laser,0,y))),
    hurdle:()=>grp(m3(box(.5,1,.5),M.metal,-3.5,.5),m3(box(.5,1,.5),M.metal,3.5,.5),m3(box(7,.13,.13),M.laser2,0,.3),m3(box(7,.13,.13),M.laser2,0,.7)),
    wall:()=>grp(m3(box(.18,3,.18),M.metal,-.75,1.5),m3(box(.18,3,.18),M.metal,.75,1.5),...[.3,.8,1.3,1.8,2.3,2.8].map(y=>m3(box(1.5,.09,.09),M.laser,0,y)))}
};
const stoneG=rbox(2.05,.6,2.05,.14,2);
function makeObs(o){ const g=grp();
  if(o.k==='crumble'){ for(const c of o.cells) g.add(m3(stoneG,M.stone,LX(c[0]),-.31,-c[1])); }
  else if(o.k==='jelly'){ g.add(m3(new T.SphereGeometry(.95,18,10,0,TAU,0,Math.PI/2),M.green)); g.position.set(LX(o.l),0,-o.d) }
  else if(o.k==='wind'){ for(let i=0;i<3;i++) for(let k=0;k<3;k++) g.add(m3(cone(.32,.9,3),M.laser2,LX(k),.06,-(o.d-3+i*1.3),0,0,-o.dir*Math.PI/2)) }
  else { o.body=LOOK[o.th][o.k](o); g.add(o.body); if(o.k==='fall'){o.mark=ring(.9);g.add(o.mark)} }
  scene.add(g); o.o=g }
function drawObs(time){ for(const o of obs){ if(o.d>s.d+90)continue; if(!o.o)makeObs(o); const n=o.d-s.d;
    if(o.k==='crumble'){ o.o.children.forEach((c,i)=>{const dd=o.cells[i][1]-s.d, f=clamp((o.v*.75-dd)/(o.v*.4),0,1); c.position.y=-.31-f*f*7+(dd<o.v*1.2&&!f?Math.sin(time*40+i)*.05:0); c.rotation.x=f*1.3; c.rotation.z=f*(i%2?1:-1)}); continue }
    if(o.k==='jelly'){ const q=1+Math.sin(time*7)*.08; o.o.scale.set(2-q,q*.7,2-q); continue }
    if(o.k==='wind'){ o.o.position.x=(time*3%1-.5)*o.dir*.8; continue }
    const p=poseO(o,s.d), g=o.body;
    if(o.k==='duck'||o.k==='hurdle') g.position.set(0,0,-p.d);
    else if(o.k==='pop'){ g.position.set(p.x,0,-p.d); g.children[0].scale.y=Math.max(.02,p.k); g.children[0].visible=p.k>0 }
    else g.position.set(p.x,o.k==='fall'?p.y0:0,-p.d);
    if(o.k==='roll'){ const b=g.children[0]; b.position.y=.75; b.rotation.x=(o.th===3?0:p.d*-1.4); if(o.th===3)b.rotation.z=p.d*1.4 }
    if(o.k==='fall'){ g.visible=n<o.v*2; o.mark.visible=n<o.v*2&&n>-1; o.mark.position.set(p.x,.05,-p.d); o.mark.scale.setScalar(1+Math.sin(time*12)*.12) } } }

/* ---- her dünyanın parkur parçaları ---- */
const WLIST={1:['fall','roll','pop','duck','hurdle','crumble','slide','bar','gap','crumble','fall','pop'],
             2:['fall','roll','duck','hurdle','wall','wind','slide','cross','gap','path','roll','fall'],
             3:['jelly','roll','slide','duck','pop','hurdle','fall','bar','gap','jelly','slide','roll'],
             4:['laser','fall','slide','roll','wall','hurdle','duck','cross','gap','laser','fall','slide']};
function worldParts(th,{row,D,v,l}){ const add=(k,d,o={})=>{obs.push({k,d,v,th,...o})}, sec=t=>rowsFor(v,t);
  const run=(a,b)=>{const n=sec(a);for(let i=0;i<n;i++)row();const d=D()+LW/2;const post=()=>{const m=sec(b);for(let i=0;i<m;i++)row()};return [d,post]};
  const line=(k,d,y=.85,n=4)=>{for(let i=0;i<n;i++)coin(k,d+(i-(n-1)/2)*1.3,y)};
  const over=d=>[0,1,2].forEach(k=>arc(k,d,v,k===1?5:3));
  const two=()=>{const f=pick([0,1,2]);return [f,[0,1,2].filter(k=>k!==f)]};
  return {
   fall(){ let [d,post]=run(.4,0); for(let i=0;i<3;i++){const [f,o]=two(); o.forEach(k=>add('fall',d,{l:k})); line(f,d,.85,3); post(); [d,post]=i<2?run(.45,0):[d,()=>{}]} const m=sec(.3);for(let i=0;i<m;i++)row() },
   roll(){ const [d,post]=run(.7,.5); const [f,o]=two(); add('roll',d,{l:o[0]}); add('roll',d+v*.5,{l:o[1]}); line(f,d+v*.25,.85,6); const m=sec(.5);for(let i=0;i<m;i++)row(); post() },
   pop(){ const [d,post]=run(.6,.3); const [f,o]=two(); o.forEach(k=>add('pop',d,{l:k})); line(f,d); post() },
   slide(){ const [d,post]=run(.6,.3); const t=pick([0,1,2]); add('slide',d,{a:[-Math.PI/2,0,Math.PI/2][t],h:th===3||th===4?3:1.2}); line((t+1)%3,d); post() },
   duck(){ const [d,post]=run(.45,.35); add('duck',d); line(pick([0,1,2]),d,.5,5); post() },
   hurdle(){ const [d,post]=run(.45,.35); add('hurdle',d); over(d); post() },
   laser(){ let [d,post]=run(.45,0); add('hurdle',d); over(d); let m=sec(.6);for(let i=0;i<m;i++)row(); d=D()+LW/2; add('duck',d); line(1,d,.5,4); m=sec(.4);for(let i=0;i<m;i++)row() },
   wall(){ const [d,post]=run(.6,0); const [f,o]=two(); o.forEach(k=>add('wall',d,{l:k})); line(f,d); post(); const m=sec(.5);for(let i=0;i<m;i++)row() },
   crumble(){ const keep=pick([0,1,2]), n=sec(.8), cells=[]; for(let i=0;i<sec(.4);i++)row(); const start=D()+LW/2;
     for(let i=0;i<n;i++){ const t=[0,0,0]; t[keep]=1; for(let k=0;k<3;k++)if(k!==keep)cells.push([k,D()+LW/2]); if(i%2===0)coin(keep,D()+1); row(t) }
     add('crumble',start,{cells,d1:D()}); for(let i=0;i<sec(.35);i++)row() },
   wind(){ const [d,post]=run(.4,0); const dir=pick([-1,1]); add('wind',d,{dir}); const m=sec(.75);for(let i=0;i<m;i++)row(); const e=D()+LW/2, k=pick([0,1,2]); add('wall',e,{l:k}); line((k+1)%3,e); for(let i=0;i<sec(.4);i++)row() },
   jelly(){ const [d,post]=run(.4,0); for(let k=0;k<3;k++)add('jelly',d,{l:k}); const m=sec(.45);for(let i=0;i<m;i++)row(); const e=D()+LW/2; [0,1,2].forEach(k=>add('pop',e,{l:k})); line(1,e,3.4,5); for(let i=0;i<sec(.8);i++)row() }
  } }

/* ================= Hava, ışık, gökyüzü ================= */
const skyCache={}, forestSky=back.material.map, forestBase={fog:scene.fog.color.getHex(),hemi:[hemi.color.getHex(),hemi.groundColor.getHex(),hemi.intensity],sun:[sun.color.getHex(),sun.intensity],abyss:abyss.material.color.getHex(),cloud:[cloudM.color.getHex(),cloudM.emissive.getHex(),cloudM.emissiveIntensity]};
function skyTex(th){ const W=WORLDS[th]; return skyCache[th]||(skyCache[th]=canvasTex(2048,1024,(g,w,h)=>{
  const q=g.createLinearGradient(0,0,0,h);[0,.3,.48,.56,.64].forEach((a,i)=>q.addColorStop(a,W.sky[i]));g.fillStyle=q;g.fillRect(0,0,w,h);
  const disc=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
  if(W.hillType==='uzay'){ for(let i=0;i<900;i++)disc(rr(0,w),rr(0,h*.6),rr(.6,2.6),pick(['#fff','#bfe8ff','#ffd8f8'])); for(let x=150;x<w;x+=520){const y=rr(h*.2,h*.38),r=rr(35,75);disc(x,y,r,pick(['#ff8a5a','#5ad8c8','#c86aff']));g.strokeStyle='#e8f0ff';g.lineWidth=6;g.beginPath();g.ellipse(x,y,r*1.8,r*.4,-.3,0,TAU);g.stroke()} }
  W.hill.forEach((c,j)=>{ const y0=h*(.52+j*.025); for(let i=0;i<14;i++){ const x=(i+rr(-.3,.3))/14*w, hh=rr(60,230)*(1-j*.22), bw=rr(90,180); for(const ox of [-w,0,w]){ const cx=x+ox; g.fillStyle=c; g.beginPath();
        if(W.hillType==='seker'){ g.ellipse(cx,y0,bw,hh,0,Math.PI,TAU) } else if(W.hillType==='volkan'){ g.moveTo(cx-bw,y0);g.lineTo(cx-bw*.2,y0-hh);g.lineTo(cx+bw*.2,y0-hh);g.lineTo(cx+bw,y0) } else { g.moveTo(cx-bw,y0);g.lineTo(cx,y0-hh*(W.hillType==='uzay'?.5:1.25));g.lineTo(cx+bw,y0) } g.fill();
        if(W.hillType==='volkan'&&j<2){g.fillStyle='#ffb020';g.fillRect(cx-bw*.2,y0-hh,bw*.4,9);g.fillRect(cx-3,y0-hh,6,hh*.2)}
        if(W.hillType==='dag'){g.fillStyle='#fff';g.beginPath();g.moveTo(cx,y0-hh*1.25);g.lineTo(cx-bw*.3,y0-hh*.87);g.lineTo(cx,y0-hh*.96);g.lineTo(cx+bw*.3,y0-hh*.87);g.fill()} } }
      g.fillStyle=c;g.fillRect(0,y0-2,w,h) });
  const f=g.createLinearGradient(0,h*.5,0,h*.63), fc='#'+C(W.fog).getHexString();f.addColorStop(0,fc+'00');f.addColorStop(1,fc);g.fillStyle=f;g.fillRect(0,h*.5,w,h*.5) })) }
let atm=0;
function atmosphere(th){ if(th===atm)return; atm=th; const W=th?WORLDS[th]:forestBase;
  back.material.map=th?skyTex(th):forestSky; back.material.needsUpdate=true; scene.fog.color.setHex(W.fog); scene.background.setHex(W.fog);
  hemi.color.setHex(W.hemi[0]); hemi.groundColor.setHex(W.hemi[1]); hemi.intensity=W.hemi[2]; sun.color.setHex(W.sun[0]); sun.intensity=W.sun[1];
  abyss.material.color.setHex(W.abyss); cloudM.color.setHex(W.cloud[0]); cloudM.emissive.setHex(W.cloud[1]); cloudM.emissiveIntensity=W.cloud[2]; rays.visible=!th; document.body.style.background='#'+C(W.fog).getHexString() }
function ambient(dt){ if(!atm||Math.random()>dt*22)return; const [a,b,vy]=WORLDS[atm].ambient; spark(s.x+R1()*8,rr(0,1)*0+Math.random()*6,-s.d-3-Math.random()*22,R1()*.4,vy,0,1.6,atm===4?.35:.25,Math.random()<.5?a:b,0) }
