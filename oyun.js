function input(a){ if(state==='menu'||state==='over')return; if(state!=='run')return; const was=s.lane,k=act(s,a); if(k===1){play('jump');puffs(s.x,s.y,-s.d,5,1.6);sqV=5} else if(k===2){play('dbl');spinV=1;burst(s.x,s.y+.5,-s.d,7,2.500,0xbff3ff,.45)} else if(s.lane!==was)play('lane') }

const DT=1/120; let acc=0, farD=0;
function tick(dt){
  const e=step(s,dt); const vt=speedOf(curL); if(s.v<vt)s.v=Math.min(vt,s.v+dt*9);
  if(e==='land'){ sqV=-7; puffs(s.x,s.y,-s.d,7); play('land'); const p=plats.find(p=>Math.abs(s.d-p.d)<p.hl+.4); platNow=p||null; if(p){p.dip=1;p.tx=(s.d-p.d)/p.hl;p.tz=(s.x-platX(p,s.t))/p.hw} } else if(e==='jump'){play('jump');sqV=5}
  if(platNow&&s.on) s.x+=platX(platNow,s.t)-platX(platNow,s.t-dt); if(!s.on)platNow=null;
  inv-=dt; if(inv<=0&&celeb<=0&&hitAt(s)){hurt();if(state!=='run')return}
  for(const c of coins) if(!c.got&&Math.abs(c.d-s.d)<.85&&Math.abs(c.x-s.x)<1&&Math.abs(c.y-s.y-.75)<1.15){ c.got=1;got++;combo=comboT>0?combo+1:0;comboT=.6;play('coin');burst(c.x,c.y,-c.d-.3,7,3,[0xffe65a,0xffc02a,0xffffff],.55);aura.material.opacity=Math.min(.8,aura.material.opacity+.4);$('coins').textContent=got }
  for(const h of hearts) if(!h.got&&Math.abs(h.d-s.d)<1&&lives<3&&Math.abs(h.x-s.x)<3){h.got=1;lives++;hud();play('heart');burst(h.x,h.y,-h.d,16,4,[0xff6a8a,0xffffff],.6);if(h.o)h.o.visible=false}
  for(const g of gates) if(!g.done&&s.d>g.d){ g.done=1;celeb=2;rbT=0;spinV=1;play('win');curL=g.l+1;{const w=worldOfL(curL);if(w!==worldOfL(g.l)){atmosphere(w);toast(WORLDS[w].ad,w?'Aşağı kaydır: eğil':'Yeni harita!')}else toast('Bölüm '+g.l+' tamam!','Hız artıyor')}hud(); for(let i=0;i<60;i++){const a=i/60*TAU;spark(s.x+Math.cos(a)*2.2,1.800+Math.sin(a)*2.2,-s.d-2.500,Math.cos(a)*2.5,Math.sin(a)*2.5+1,-s.v*.8,1.1+Math.random()*.6,.55+Math.random()*.5,[0xfff2a0,0xffffff,0xffd24a][i%3],-2)} }
  if(s.y<-5)fell();
}
function bubbleTick(dt){ rs.t+=dt/1.15; const k=smooth(clamp(rs.t,0,1)); s.t+=dt; s.d=lerp(rs.d,rs.to.d,k); s.x=lerp(rs.x,(rs.to.l-1)*LW,k); s.y=lerp(rs.y,2.900,Math.min(1,k*1.5)); if(rs.t>=1){ s.lane=rs.to.l;s.vy=0;s.on=false;s.j=1;s.air=1;s.v=speedOf(curL);inv=1.5;state='run';burst(s.x,s.y+.8,-s.d,16,4,0xc8f6ff,.5) } }

/* ---- karakter canlandırma ---- */
let runP=0,yaw=Math.PI,tilt=0,blink=2;
function pose(dt,time){ const run=state==='run'||state==='bubble', air=!s.on&&state!=='menu'&&state!=='over'; runP+=dt*(s.v||9)*1.18;
  sqV+=(-squash*190-sqV*13)*dt; squash=clamp(squash+sqV*dt,-.35,.35);
  const w=1-squash*.5; body.scale.set(w,1+squash,w);
  let bodyY=HY, sw=Math.sin(runP), idle=state==='menu'||state==='over'; celeb-=dt;
  if(spinV){spin+=dt*13;if(spin>TAU){spin=0;spinV=0}}
  const toCam=idle||(celeb>0&&celeb<1.650); face=lerp(face,toCam?1:0,1-Math.exp(-dt*9)); yaw=Math.PI*(1-face)+spin; const lx=(s.lane-1)*LW-s.x; tilt=lerp(tilt,clamp(-lx*.3,-.4,.4),1-Math.exp(-dt*14));
  hero.rotation.set(0,yaw+(run?-lx*.25*(1-face):0),0); body.rotation.set(0,0,0);
  const [aL,aR]=rig.arms,[lL,lR]=rig.legs;
  if(idle){ bodyY+=Math.sin(time*3.200)*.03; body.scale.y*=1+Math.sin(time*3.200)*.02; const sad=state==='over'; aL.rotation.set(.1,0,-.35); if(sad){aR.rotation.set(.1,0,.35);body.rotation.x=.15}else aR.rotation.set(0,0,2.350+Math.sin(time*9)*.35); for(const l of rig.legs){l.rotation.set(0,0,0);l.userData.f.rotation.x=0} rig.open.visible=!sad;rig.smile.visible=sad }
  else if(air){ const up=clamp(s.vy/12,-1,1); aL.rotation.set(0,0,-2.050-up*.35-Math.sin(time*26)*.12);aR.rotation.set(0,0,2.050+up*.35+Math.sin(time*26)*.12);const sp=up>0?.12:.62;lL.rotation.set(up>0?.35:-.25,0,-sp);lR.rotation.set(up>0?.15:-.25,0,sp);for(const l of rig.legs)l.userData.f.rotation.x=up>0?.6:-.2;body.rotation.x=up*-.1;rig.open.visible=true;rig.smile.visible=false }
  else { bodyY+=Math.abs(Math.cos(runP))*.13; body.rotation.set(.16,sw*.14,Math.sin(runP)*.06); lL.rotation.set(-sw*1.05,0,0);lR.rotation.set(sw*1.05,0,0); lL.userData.f.rotation.x=Math.max(0,sw)*-.1+Math.max(0,-sw)*.55; lR.userData.f.rotation.x=Math.max(0,-sw)*-.1+Math.max(0,sw)*.55;
    lL.position.y=-.52+Math.max(0,Math.cos(runP))*.12; lR.position.y=-.52+Math.max(0,-Math.cos(runP))*.12; aL.rotation.set(sw*1.1,0,-.55);aR.rotation.set(-sw*1.1,0,.55); if(celeb>0&&celeb<1.700){aR.rotation.set(-.3,0,2.300)} rig.open.visible=celeb>0;rig.smile.visible=celeb<=0;
    if(run&&Math.random()<dt*9)puffs(s.x,s.y,-s.d+.3,1,.6) }
  rig.hair.rotation.x=Math.sin(time*11)*.1-squash*1.2; blink-=dt; const shut=blink<.12||(state==='over'); if(blink<0)blink=1.5+Math.random()*3; for(const e of rig.eyes)e.userData.lid.visible=shut;
  hero.position.set(s.x,s.y+bodyY*HS-.03,-s.d); body.rotation.z+=tilt*(1-2*face); hero.visible=!(inv>0&&state==='run'&&Math.floor(time*14)%2===0&&inv<1.7);
  if(s.slide>0&&s.on){hero.scale.set(HS*1.1,HS*.5,HS*1.1); hero.rotation.x=.35} else {hero.scale.setScalar(HS); hero.rotation.x=0} blob.position.set(s.x,(s.on?s.y:0)+.04,-s.d); blob.visible=groundAt(s.x,s.d,s.t)!==null; bubble.visible=state==='bubble'; bubble.position.copy(hero.position); aura.position.copy(hero.position);aura.material.opacity*=Math.exp(-dt*5) }

const VV=V(1,1,1),mm=new T.Matrix4(),qq=new T.Quaternion(),ee=new T.Euler();
function visuals(dt,time){
  uT.value=time; let n=0; for(const c of coins){ if(c.got||c.d<s.d-9||c.d>s.d+85||n>=90)continue; ee.set(0,time*3.2+c.d*.25,0); mm.compose(V(c.x,c.y+Math.sin(time*3+c.d)*.06,-c.d),qq.setFromEuler(ee),VV.setScalar(clamp((c.d-s.d+2.2)/1.4,0,1))); coinI.setMatrixAt(n++,mm); if(c.d<s.d+26&&Math.random()<dt*.5)spark(c.x+R1()*.4,c.y+R1()*.4,-c.d+.3,0,.3,0,.5,.35,0xfff6b0,0) } coinI.count=n; coinI.instanceMatrix.needsUpdate=true;
  for(const r of rotors){ if(!r.o)mkRotor(r); for(const a of r.arms)a.o.rotation.y=(a.a+a.w*s.t) }
  for(const p of [...plats,...decos]){ p.dip=Math.max(0,p.dip-dt*1.6); const k=Math.sin((1-p.dip)*Math.PI*3)*p.dip; p.o.position.set(platX(p,s.t),-Math.abs(k)*.0-(p.dip>0?Math.sin(p.dip*Math.PI)*.16:0)+(p===platNow?0:Math.sin(time*1.8+p.d)*.05-.05),-p.d); p.o.rotation.set((p.tx||0)*-k*.09,0,(p.tz||0)*-k*.12);
    if(!p.deco&&s.d>p.d+p.hl+.5){p.out=(p.out||0)+dt;p.o.position.y-=p.out*p.out*3.5;p.o.rotation.x-=p.out*.5;p.o.rotation.z+=p.out*.3} }
  drawObs(time); ambient(dt);
  for(const h of hearts){ if(!h.o){h.o=mesh(heartG,heartM);scene.add(h.o)} h.o.visible=!h.got&&lives<3; h.o.position.set(h.x,h.y+Math.sin(time*3)*.1,-h.d);h.o.rotation.y=time*2.2 }
  for(let i=0;i<PN;i++){const p=parts[i]; if(p.l>0){p.l-=dt;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;const k=clamp(p.l/p.L,0,1);pP[i*3]=p.x;pP[i*3+1]=p.y;pP[i*3+2]=p.z;pC[i*3]=p.c.r*k;pC[i*3+1]=p.c.g*k;pC[i*3+2]=p.c.b*k;pS[i]=p.s*(.4+.6*Math.sin(k*Math.PI))}else pS[i]=0}
  for(const k in pG.attributes)pG.attributes[k].needsUpdate=true;
  for(let i=0;i<DN;i++){const p=dust[i];let z=0;if(p.l>0){p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vx*=.95;p.vz*=.95;z=p.s*Math.sin(clamp(p.l/p.L,0,1)*Math.PI*.9+.1)}mm.compose(V(p.x||0,p.y||0,p.z||0),qq.identity(),V(z,z,z));dustM.setMatrixAt(i,mm)}dustM.instanceMatrix.needsUpdate=true;
  rbT+=dt; rainbow.visible=rbT<1.6; if(rainbow.visible){rainbow.position.set(s.x*.5,2.100,-s.d-2.200);const k=1-Math.exp(-rbT*6);rainbow.scale.setScalar(k*1.1);rainbow.rotation.set(-.35,.2,rbT*3.400);rainbow.material.opacity=clamp(1.5-rbT,0,1)*.9}
  cloud.mesh.position.y=Math.sin(time*.5)*.12; back.position.set(cam.position.x*.9,3,cam.position.z); back.rotation.y=2.2+s.d*.00035; abyss.position.z=-s.d; rays.position.set(cam.position.x*.6,0,cam.position.z);rays.children.forEach((r,i)=>r.material.opacity=r.userData.o*(.75+.25*Math.sin(time*.6+i*2)));
  sun.position.set(-11,17,-s.d+6);sun.target.position.set(0,0,-s.d-5.500);
}
function camera(dt){ const menu=state==='menu', land=cam.aspect>1, k=1-Math.exp(-dt*(menu?4:9));
  const tx=menu?0:s.x*.72, ty=menu?2.300:4.050+Math.max(0,s.y)*.3, back=menu?6.700:land?7.600:7.100; camS.x=lerp(camS.x,tx,k);camS.y=lerp(camS.y,ty,k);camS.z=lerp(camS.z,back,k);
  camL.x=lerp(camL.x,menu?0:s.x*.6,k);camL.y=lerp(camL.y,menu?.9:1.450+Math.max(0,s.y)*.22,k); shake*=Math.exp(-dt*7);
  cam.position.set(camS.x+R1()*shake*.4,camS.y+R1()*shake*.4,-s.d+camS.z); cam.lookAt(camL.x,camL.y,-s.d-5) }

/* ---- kalite ayarı: cihaz zorlanırsa çözünürlüğü düşürür ---- */
let pr=Math.min(devicePixelRatio||1,1.6), fc=0, ft=0;
function size(){ const w=innerWidth,h=innerHeight; R.setPixelRatio(pr); R.setSize(w,h,false); cam.aspect=w/h; cam.fov=cam.aspect>1?50:cam.aspect<.5?61:58; cam.updateProjectionMatrix(); uH.value=h*pr*.9 }
addEventListener('resize',size); size();
function quality(dt){ if(dt>.2||document.hidden)return; fc++;ft+=dt; if(fc<80)return; const a=ft/fc; fc=ft=0; if(a>.0235){ if(pr>1.3){pr=Math.max(1.3,pr*.85);size()} else if(sun.shadow.mapSize.x>1024){sun.shadow.mapSize.set(1024,1024);sun.shadow.map&&sun.shadow.map.dispose();sun.shadow.map=null}  } }

let last=performance.now(), clock=0;
function frame(now){ requestAnimationFrame(frame); let dt=Math.min(.05,(now-last)/1000); quality((now-last)/1000); last=now; if(state==='pause')return; advance(dt) }
function advance(dt,draw=true){ clock+=dt; comboT-=dt;
  if(state==='run'){ acc+=dt; while(acc>=DT&&state==='run'){acc-=DT; if(auto)autoPlay(); tick(DT)} } else if(state==='bubble')bubbleTick(dt); else { acc=0; if(state==='menu')s.t+=dt; }
  if(state==='over'&&s.y>-6&&!s.on){s.v=0;step(s,dt)}
  ensure(s.d); if(s.d>cullAt+7||s.d<cullAt-20){cullAt=viewD=s.d;cull(s.d-13);for(const i of insts)i.dirty=true} for(const i of insts)i.sync();
  pose(dt,clock);camera(dt);visuals(dt,clock);music();
  const L=levels.find(q=>s.d<q.d1); if(L)$('bar').style.width=clamp((s.d-L.d0)/(L.d1-L.d0)*100,0,100)+'%';
  if(draw)R.render(scene,cam) }

/* ---- deneme oyuncusu: yalnız test için (adres sonuna #oto) ---- */
let auto=false,thT=0;
function sim(c,plan,T0){ const q={...c}; let i=0; for(let t=0;t<T0;t+=1/60){ while(i<plan.length&&plan[i][0]<=t){act(q,plan[i][1]);i++} step(q,1/60); if(hitAt(q)||q.y<-.8)return t } return T0 }
function autoPlay(){ thT-=DT; if(thT>0)return; thT=.08; const H=1.6; if(sim(s,[],H)>=H)return; let b=[-1,null]; for(const a of ['L','R','J','D',null]){ const p=a?[[0,a]]:[]; let v=sim(s,p,H); if(v>b[0]+.01)b=[v,a]; if(v>=H)break; for(const t of [.16,.32,.48,.64,.8,1])for(const c of ['J','L','R','D']){ v=sim(s,[...p,[t,c]],H); if(v>b[0]+.01)b=[v,a]; if(v>=H)break } if(b[0]>=H)break } if(b[1])input(b[1]) }

/* ================= Kontroller ================= */
let td=null; const cv=$('c');
cv.addEventListener('pointerdown',e=>{td={x:e.clientX,y:e.clientY,id:e.pointerId,u:0,t:performance.now()};try{cv.setPointerCapture(e.pointerId)}catch{}});
cv.addEventListener('pointermove',e=>{ if(!td||td.id!==e.pointerId)return; const x=e.clientX-td.x,y=e.clientY-td.y,th=24; if(Math.max(Math.abs(x),Math.abs(y))<th)return; if(Math.abs(x)>Math.abs(y)){if(!td.h){td.h=1;input(x>0?'R':'L')}} else if(!td.u||y>0)input(y<0?'J':'D'); td.u=1;td.x=e.clientX;td.y=e.clientY });
cv.addEventListener('pointerup',e=>{if(td&&td.id===e.pointerId&&!td.u)input('J');td=null}); cv.addEventListener('pointercancel',()=>td=null);
addEventListener('keydown',e=>{ const k={ArrowLeft:'L',a:'L',ArrowRight:'R',d:'R',ArrowUp:'J',' ':'J',w:'J',ArrowDown:'D',s:'D'}[e.key]; if(e.key==='Escape'||e.key==='p')return pause(); if(!k||e.repeat)return; if(state==='run'){e.preventDefault();input(k)} });
function pause(){ if(state==='run'){state='pause';$('paused').hidden=false} else if(state==='pause'){state='run';$('paused').hidden=true;last=performance.now();audio()} }
function sndIcon(){ $('sndw').setAttribute('d',mute?'M16 9.500l5 5M21 9.500l-5 5':'M15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11') } sndIcon();
$('play').onclick=start; $('again').onclick=start; $('pau').onclick=pause; $('resume').onclick=pause; $('snd').onclick=()=>{mute=!mute;store.set('mango.mute',mute?1:0);sndIcon();audio();if(master)master.gain.value=mute?0:.5};
addEventListener('visibilitychange',()=>{if(document.hidden){if(state==='run')pause();if(AC)AC.suspend()}});
document.addEventListener('contextmenu',e=>e.preventDefault());

reset(); showBest(); if(location.hash==='#oto')auto=true;
camS.set(0,2.300,6.700);camL.set(0,.9,0);
window.mango={advance,input,start,pause,info:()=>({state,d:s.d,y:s.y,x:s.x,lives,got,curL,calls:R.info.render.calls,tris:R.info.render.triangles,n:insts.map(i=>i.it.length+'/'+i.cap).join(' ')}),auto:v=>auto=v,god:v=>inv=v,warp(d){while(genD<d+115)genLevel();s.d=d;curL=(levels.find(q=>d<q.d1)||{l:1}).l;s.v=speedOf(curL)},secs:()=>secs,step:(n)=>{for(let i=0;i<n&&state==='run';i++){autoPlay();tick(DT);if(i%60===0){ensure(s.d);if(s.d>cullAt+10){cullAt=s.d;cull(s.d-13)}}if(state==='bubble')while(state==='bubble')bubbleTick(DT)}}};
requestAnimationFrame(frame);
