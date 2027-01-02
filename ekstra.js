/* Roket, kaykay (çift dokun), süper ayakkabı, 2x altın, görevler (kalıcı puan çarpanı) */
(()=>{
const T=THREE;
const TX={};
const tx=n=>{if(TX[n])return TX[n];const x=TX[n]=new T.Texture(),i=new Image();x.encoding=T.sRGBEncoding;i.onload=()=>{x.image=i;x.needsUpdate=true};i.src=EIMG[n].u;return x};
const resim=(n,h,ust)=>{const o=new T.Sprite(new T.SpriteMaterial({map:tx(n),alphaTest:.3,depthTest:!ust}));o.scale.set(h*EIMG[n].o,h,1);if(ust)o.renderOrder=5;return o};
const duz=(n,h)=>new T.Mesh(new T.PlaneGeometry(h*EIMG[n].o,h),new T.MeshBasicMaterial({map:tx(n),alphaTest:.3,transparent:true,side:T.DoubleSide,fog:false}));
const jetG=new T.Group(),sirt=duz('roket',1.5),alev=duz('alev',1.7);alev.position.y=-1.3;jetG.add(sirt,alev);
const tahta=duz('kaykay',2.6);tahta.rotation.order='ZXY';jetG.visible=tahta.visible=false;scene.add(jetG,tahta);
const isik=(g,h,r)=>{const m=new T.MeshBasicMaterial({color:0x7ff6ff,transparent:true,opacity:.35,depthWrite:false,blending:T.AdditiveBlending}),o=new T.Mesh(new T.CylinderGeometry(r,.03,h,10),m);g.add(o);return o};
const huzme=new T.Group();for(const x of [-.55,.55]){const o=isik(huzme,2.4,.18);o.rotation.x=-Math.PI/2;o.position.set(x,0,1.4)}huzme.visible=false;scene.add(huzme);
/* süper ayakkabı resimleri ayaklara takılır */
const spor=rig.legs.map((leg,i)=>{const g=resim(i?'sol':'sag',.85,true);g.visible=false;leg.children[1].add(g);return g});
/* görevler: sırayla döner, her tamamlanışta çarpan +1 */
const GOREV=[['takla','takla at',30],['zipla','kez zıpla',50],['altin','altın topla',300],['roket','roket al',3],['kay','kaykay kullan',3]];
let carpan=store.get('mango.carpan')||1, sira=store.get('mango.sira'), ilerleme=store.get('mango.ilerleme');
const gorev=()=>{const g=GOREV[sira%GOREV.length];return {id:g[0],ad:g[1],n:g[2]*(1+Math.floor(sira/GOREV.length))}};
function say(id,n=1){const g=gorev();if(g.id!==id)return;ilerleme+=n;
  if(ilerleme>=g.n){ilerleme=0;sira++;carpan++;store.set('mango.carpan',carpan);store.set('mango.sira',sira);toast('Görev tamam!','Puan çarpanı x'+carpan);play('win')}
  store.set('mango.ilerleme',ilerleme)}
const ahsap="background:linear-gradient(#a8682f,#7d4a1e);box-shadow:0 3px 0 #5e3614;border:2px solid #d69a55;color:#fff4d9;font-family:'Baloo 2',sans-serif;font-weight:800";
const pano=document.createElement('div');pano.style.cssText="grid-column:1/-1;position:relative;height:80px;margin:0 -14px;color:#fff4d9;font-family:'Baloo 2',sans-serif;font-weight:800;text-align:center;white-space:nowrap";
pano.innerHTML=`<svg viewBox="0 0 400 80" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%"><path d="M0 2Q200 34 400 2" fill="none" stroke="#d9a562" stroke-width="4"/><path d="M44 18Q200 30 356 18L336 52Q330 60 318 60L272 60L258 74Q254 78 246 78L154 78Q146 78 142 74L128 60L82 60Q70 60 64 52Z" fill="#8a5226" stroke="#c98a4b" stroke-width="2.5"/></svg><div style="position:relative;padding-top:29px;font-size:min(3.3vw,14px);line-height:18px"></div><div style="position:relative;margin-top:5px;font-size:min(3.4vw,14px);line-height:18px"></div>`;
const kalp=$('hearts');kalp.parentNode.insertBefore(pano,kalp);kalp.style.justifyContent='center';
const kutu=document.createElement('div');kutu.style.cssText="position:fixed;left:10px;top:25vh;display:flex;flex-direction:column;gap:22px;z-index:5";$('hud').appendChild(kutu);
const dugme={};for(const k of ['kay','ayak','jet']){const b=document.createElement('button');b.style.cssText=ahsap+";position:relative;width:62px;height:62px;border-radius:50%;padding:6px;pointer-events:auto";
  b.innerHTML=`<img src="${EIMG['i_'+k].u}" style="width:100%;height:100%;object-fit:contain"><span style="position:absolute;right:-8px;bottom:-6px;background:#7d4a1e;border-radius:10px;padding:0 6px;font-size:13px;white-space:nowrap;border:2px solid #d69a55"></span><span style="display:none;position:absolute;left:50%;transform:translateX(-50%);bottom:-18px;background:#7d4a1e;border:2px solid #d69a55;border-radius:10px;padding:0 8px;font-size:13px;white-space:nowrap;z-index:1"></span>`;
  b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();kullan(k)});kutu.appendChild(b);dugme[k]=b}
let ucK=0,list=[],nextD=70,sure={jet:0,ayak:0,iki:0,kay:0},hak={kay:1,ayak:1,jet:1},n=0,puan=0,lastT=0,lastD=0,lastGot=0,kayardi=false,yerde=true,para=0;
const temizle=()=>{list.forEach(o=>scene.remove(o.o));list=[];sure={jet:0,ayak:0,iki:0,kay:0};hak={kay:1,ayak:1,jet:1};n=0;puan=0;lastGot=0};
const SURE={kay:12,ayak:12,jet:10};
function kullan(k){if(state!=='run'||hak[k]<1||sure[k]>0)return;hak[k]--;sure[k]=SURE[k];play('dbl');
  if(k==='kay'){say('kay');toast('Kaykay!','1 çarpmadan korur')}
  else if(k==='jet'){say('roket');toast('ROKET!');for(let i=4;i<s.v*9.5;i+=1.8)coin(1+Math.round(Math.sin(i/14)),s.d+i,5.2)}
  else toast('Süper ayakkabı!')}
const ac=()=>kullan('kay');
let dokun=0,x0=0,y0=0;
addEventListener('pointerdown',e=>{x0=e.clientX;y0=e.clientY});
addEventListener('pointerup',e=>{if(e.target.closest('button')||Math.hypot(e.clientX-x0,e.clientY-y0)>20){dokun=0;return}const t=performance.now();if(t-dokun<300){ac();dokun=0}else dokun=t});
addEventListener('keydown',e=>{if(e.key==='b'||e.key==='B')ac()});
const hit0=hitAt;
hitAt=q=>{const h=hit0(q);if(h&&q===s&&sure.kay>0){sure.kay=0;inv=1.5;shake=.5;toast('Kaykay kırıldı!');return null}return h};
function al(tip){play('heart');
  if(tip==='iki'){sure.iki=8;toast('2x altın!');return}
  hak[tip]++;toast({kay:'Kaykay',ayak:'Ayakkabı',jet:'Roket'}[tip]+' +1','Soldaki düğmeye bas')}
const draw=R.render.bind(R);
R.render=(sc,cam)=>{
  const dt=Math.max(0,Math.min(.05,s.t-lastT));lastT=s.t;
  if(state==='menu'||s.d<lastD-5){temizle();nextD=s.d+70;para=got;lastGot=got}
  lastD=s.d;
  if(state==='run'){
    nextD=Math.max(nextD,s.d+40);
    while(nextD<s.d+60){const x=(Math.floor(Math.random()*3)-1)*LW;
      if(groundAt(x,nextD,s.t)!==null){const tip=['kay','ayak','jet','iki'][n++%4],o=resim('i_'+tip,1.25);o.position.set(x,1.1,-nextD);scene.add(o);list.push({tip,x,d:nextD,o});nextD+=90+Math.random()*40}else nextD+=3}
    list=list.filter(q=>{if(Math.abs(q.d-s.d)<1&&Math.abs(q.x-s.x)<1.1&&s.y<2.4){al(q.tip);scene.remove(q.o);return false}if(q.d<s.d-6){scene.remove(q.o);return false}return true});
    for(const k in sure)if(k!=='jet')sure[k]=Math.max(0,sure[k]-dt);
    if(sure.jet>0){sure.jet-=dt;
      /* inecek yer yoksa uçmaya devam */
      if(sure.jet<=0&&[0,.4,.8,1.1].some(k=>groundAt(s.x,s.d+s.v*k,s.t)===null))sure.jet=.1;
      s.y+=(5-s.y)*.15;s.vy=0;s.on=false;s.slide=0;inv=Math.max(inv,sure.jet>0?.3:1.8)}
    else{
      if(yerde&&!s.on&&s.vy>0){say('zipla');if(sure.ayak>0)s.vy*=1.35}
      if(!kayardi&&s.slide>0)say('takla')}
    yerde=s.on;kayardi=s.slide>0;
    const fark=got-lastGot;
    if(fark>0){say('altin',fark);if(sure.iki>0){got+=fark;$('coins').textContent=got}}
    lastGot=got;
    puan+=s.v*dt*carpan}
  const oyunda=state==='run'||state==='pause';
  const ucus=oyunda&&sure.jet>0,kayar=oyunda&&sure.kay>0&&!ucus,tepe=window.volkanBilgi?volkanBilgi().h:0,z=performance.now()/1000;
  for(const q of list)q.o.position.y=1.1+Math.sin(z*4+q.d)*.15;
  const r0=hero.rotation.clone(),p0=hero.position.y;
  if(kayar&&s.slide<=0){hero.position.y+=.3+Math.sin(z*7)*.07;hero.rotation.y+=1.15;hero.rotation.z+=Math.sin(z*3)*.12}
  if(ucus)hero.rotation.x-=.45;
  jetG.visible=ucus;jetG.position.set(hero.position.x,hero.position.y+tepe,hero.position.z+.8);
  alev.scale.y=1+Math.sin(z*40)*.15;alev.position.y=-.65-.65*alev.scale.y;
  tahta.visible=kayar;tahta.position.set(hero.position.x,hero.position.y+tepe-.98,hero.position.z);tahta.rotation.set(-1.15,0,Math.sin(z*3)*.12);
  huzme.visible=kayar;huzme.position.set(hero.position.x,hero.position.y+tepe-1.1,hero.position.z);huzme.scale.z=1+Math.sin(z*30)*.08;
  if(state==='run'&&(ucus||kayar)&&Math.random()<.6)burst(s.x,s.y+(ucus?0:.2),-s.d+1.3,2,ucus?1.5:2.5,ucus?[0xffffff,0xbbbbbb,0xffa030]:[0x7ff6ff,0xffffff],.45);
  const ayakta=state!=='menu'&&sure.ayak>0;for(const g of spor)g.visible=ayakta;
  if(state==='run'&&ayakta&&Math.random()<.5)burst(s.x,s.y+.1,-s.d+.5,4,2.5,[0xfff2a0,0xffffff,0xffd24a],.6);
  if(oyunda){const g=gorev(),a=Object.keys(sure).filter(k=>sure[k]>0).map(k=>({jet:'Roket',ayak:'Ayakkabı',iki:'2x',kay:'Kaykay'})[k]+': '+Math.ceil(sure[k])+' sn').join(' · ');
    const ust=`Puan: ${Math.floor(puan)} (x${carpan}) &nbsp;•&nbsp; Görev: ${g.n} ${g.ad} (${ilerleme}/${g.n})`,alt=a||'';
    const [,u,al2]=pano.children;if(u.innerHTML!==ust)u.innerHTML=ust;if(al2.innerHTML!==alt)al2.innerHTML=alt;
    for(const k in dugme){const [,rozet,zaman]=dugme[k].children,m='x'+hak[k];if(rozet.textContent!==m)rozet.textContent=m;
      const acik=sure[k]>0,z2='0:'+String(Math.ceil(sure[k])).padStart(2,'0');zaman.style.display=acik?'block':'none';if(acik&&zaman.textContent!==z2)zaman.textContent=z2;dugme[k].style.opacity=hak[k]||acik?1:.45}}
  ucK+=((sure.jet>0&&state!=='menu'?1:0)-ucK)*(state==='run'?.07:0);if(state==='menu')ucK=0;
  const cp=cam.position.clone(),cq=cam.quaternion.clone();
  if(ucK>.01){const hx=hero.position.x,hy=hero.position.y+tepe,hz=hero.position.z;
    cam.position.lerp(new T.Vector3(hx*.6,hy+1.7,hz+7),ucK);const q1=cam.quaternion.clone();cam.lookAt(hx*.4,hy-1.2,hz-10);const q2=cam.quaternion.clone();cam.quaternion.copy(q1).slerp(q2,ucK);
    /* tepe yüksekliğini alttaki çizim tekrar ekliyor */ cam.position.y-=tepe*ucK}
  draw(sc,cam);cam.position.copy(cp);cam.quaternion.copy(cq);hero.rotation.copy(r0);hero.position.y=p0};
})();
