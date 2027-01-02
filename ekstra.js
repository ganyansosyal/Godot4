/* Roket, kaykay (çift dokun), süper ayakkabı, 2x altın, görevler (kalıcı puan çarpanı) */
(()=>{
const T=THREE;
const ikon=t=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#fff4d9';g.beginPath();g.arc(64,64,60,0,7);g.fill();g.fillStyle='#8a5428';g.font='bold 66px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,64,68);const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c)}));s.scale.set(1.2,1.2,1);return s};
const IKON={jet:'🚀',ayak:'👟',iki:'2x',kay:'🛹'};
const L=c=>new T.MeshLambertMaterial({color:c,emissive:c,emissiveIntensity:.25}),B=c=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:.85,depthWrite:false});
const ek=(g,geo,m,x=0,y=0,z=0,sx=1,sy=1,sz=1)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);g.add(o);return o};
const sil=new T.CylinderGeometry(1,1,1,20),top_=new T.SphereGeometry(1,16,12),koni=new T.ConeGeometry(1,1,12);
/* havada süzülen sörf tahtası: sivri uçlar, şerit, alttan ışık */
function tahtaYap(){const g=new T.Group();
  ek(g,sil,L(0x16c5d9),0,0,0,.55,.14,1.35);ek(g,sil,L(0xffd12a),0,.08,0,.4,.04,1.1);ek(g,sil,L(0xff3d81),0,.11,0,.12,.03,1.05);
  for(const z of [-1.3,1.3]){const u=ek(g,top_,L(0xff3d81),0,.09,z,.32,.08,.28);u.rotation.x=z<0?.35:-.35}
  for(const z of [-.75,.75]){ek(g,sil,L(0x3a4060),0,-.13,z,.3,.14,.3);ek(g,sil,B(0x7ff6ff),0,-.23,z,.24,.05,.24)}
  ek(g,sil,B(0x39e6ff),0,-.3,0,.7,.02,1.5).material.opacity=.3;return g}
/* sırt roketi: iki tüp ve alev */
function roketYap(){const g=new T.Group();g.userData.alev=[];
  for(const x of [-.3,.3]){ek(g,sil,L(0x35c24a),x,0,0,.22,.85,.22);ek(g,top_,L(0xffd12a),x,.43,0,.22,.25,.22);ek(g,sil,L(0x444a66),x,-.5,0,.15,.18,.15);
    for(const [c,w,h] of [[0xff6a00,.2,.9],[0xffe65a,.11,.55]]){const f=ek(g,koni,B(c),x,-.6-h/2,0,w,h,w);f.rotation.x=Math.PI;f.userData={h,y:-.6};g.userData.alev.push(f)}}
  ek(g,new T.BoxGeometry(.5,.12,.14),L(0x8a5428),0,.1,0);return g}
const jetG=roketYap(),tahta=tahtaYap();jetG.visible=tahta.visible=false;scene.add(jetG,tahta);
/* süper ayakkabı: ayaklara takılır (mevcut ayakkabının üstüne) */
const spor=rig.legs.map((leg,i)=>{const g=new T.Group(),yan=i?1:-1;
  ek(g,top_,L(0xf0262b),0,.02,.04,.24,.19,.33);ek(g,sil,L(0xffffff),0,-.11,.04,.25,.1,.34);ek(g,sil,B(0x7ff6ff),0,-.18,.04,.23,.04,.32);
  ek(g,sil,L(0xffd12a),0,.14,-.04,.15,.07,.15);
  for(let k=0;k<3;k++){const w=ek(g,top_,L(k?0xffffff:0xffd12a),yan*(.27+k*.03),.1+k*.08,-.08-k*.07,.04,.05,.2-k*.03);w.rotation.x=.5}
  g.scale.setScalar(1.15);g.visible=false;leg.children[1].add(g);return g});
/* görevler: sırayla döner, her tamamlanışta çarpan +1 */
const GOREV=[['takla','takla at',30],['zipla','kez zıpla',50],['altin','altın topla',300],['roket','roket al',3],['kay','kaykay kullan',3]];
let carpan=store.get('mango.carpan')||1, sira=store.get('mango.sira'), ilerleme=store.get('mango.ilerleme');
const gorev=()=>{const g=GOREV[sira%GOREV.length];return {id:g[0],ad:g[1],n:g[2]*(1+Math.floor(sira/GOREV.length))}};
function say(id,n=1){const g=gorev();if(g.id!==id)return;ilerleme+=n;
  if(ilerleme>=g.n){ilerleme=0;sira++;carpan++;store.set('mango.carpan',carpan);store.set('mango.sira',sira);toast('Görev tamam!','Puan çarpanı x'+carpan);play('win')}
  store.set('mango.ilerleme',ilerleme)}
const pano=document.createElement('div');pano.style.cssText="position:fixed;left:50%;transform:translateX(-50%);bottom:calc(8px + env(safe-area-inset-bottom,0px));z-index:5;display:none;white-space:nowrap;padding:4px 14px;border-radius:12px;background:#8a5428;color:#fff4d9;font:800 13px 'Baloo 2',sans-serif;text-align:center;pointer-events:none";document.body.appendChild(pano);
let list=[],nextD=70,sure={jet:0,ayak:0,iki:0,kay:0},hak=1,n=0,puan=0,lastT=0,lastD=0,lastGot=0,kayardi=false,yerde=true,para=0;
const temizle=()=>{list.forEach(o=>scene.remove(o.o));list=[];sure={jet:0,ayak:0,iki:0,kay:0};hak=1;n=0;puan=0;lastGot=0};
function ac(){if(state!=='run'||hak<1||sure.kay>0)return;hak--;sure.kay=10;say('kay');play('dbl');toast('Kaykay!','1 çarpmadan korur')}
let dokun=0,x0=0,y0=0;
addEventListener('pointerdown',e=>{x0=e.clientX;y0=e.clientY});
addEventListener('pointerup',e=>{if(e.target.closest('button')||Math.hypot(e.clientX-x0,e.clientY-y0)>20){dokun=0;return}const t=performance.now();if(t-dokun<300){ac();dokun=0}else dokun=t});
addEventListener('keydown',e=>{if(e.key==='b'||e.key==='B')ac()});
const hit0=hitAt;
hitAt=q=>{const h=hit0(q);if(h&&q===s&&sure.kay>0){sure.kay=0;inv=1.5;shake=.5;toast('Kaykay kırıldı!');return null}return h};
function al(tip){play('heart');
  if(tip==='kay'){hak++;toast('Kaykay +1','Çift dokun');return}
  sure[tip]=tip==='jet'?6:8;
  if(tip==='jet'){say('roket');toast('ROKET!');for(let i=4;i<s.v*5.5;i+=1.8)coin(1+Math.round(Math.sin(i/14)),s.d+i,5.2)}
  else toast(tip==='ayak'?'Süper ayakkabı!':'2x altın!')}
const draw=R.render.bind(R);
R.render=(sc,cam)=>{
  const dt=Math.max(0,Math.min(.05,s.t-lastT));lastT=s.t;
  if(state==='menu'||s.d<lastD-5){temizle();nextD=s.d+70;para=got;lastGot=got}
  lastD=s.d;
  if(state==='run'){
    nextD=Math.max(nextD,s.d+40);
    while(nextD<s.d+60){const x=(Math.floor(Math.random()*3)-1)*LW;
      if(groundAt(x,nextD,s.t)!==null){const tip=['kay','ayak','jet','iki'][n++%4],o=tip==='jet'?roketYap():tip==='kay'?tahtaYap():ikon(IKON[tip]);if(tip==='kay')o.scale.setScalar(.65);o.position.set(x,1.1,-nextD);scene.add(o);list.push({tip,x,d:nextD,o});nextD+=90+Math.random()*40}else nextD+=3}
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
  for(const q of list)if(q.tip==='jet'||q.tip==='kay')q.o.rotation.y=z*2.5;
  const r0=hero.rotation.clone(),p0=hero.position.y;
  if(kayar&&s.slide<=0){hero.position.y+=.3+Math.sin(z*7)*.07;hero.rotation.y+=1.15;hero.rotation.z+=Math.sin(z*3)*.12}
  if(ucus)hero.rotation.x-=.45;
  jetG.visible=ucus;jetG.position.set(hero.position.x,hero.position.y+tepe-.05,hero.position.z+.75);jetG.rotation.x=-.4;
  for(const f of jetG.userData.alev){const k=1+Math.sin(z*40+f.position.x*9)*.25;f.scale.y=f.userData.h*k;f.position.y=f.userData.y-f.userData.h*k/2}
  tahta.visible=kayar;tahta.position.set(hero.position.x,hero.position.y+tepe-1.05,hero.position.z);tahta.rotation.z=Math.sin(z*3)*.15;
  if(state==='run'&&(ucus||kayar)&&Math.random()<.6)burst(s.x,s.y+(ucus?0:.2),-s.d+1.3,2,ucus?1.5:2.5,ucus?[0xffffff,0xbbbbbb,0xffa030]:[0x7ff6ff,0xffffff],.45);
  const ayakta=state!=='menu'&&sure.ayak>0;for(const g of spor)g.visible=ayakta;
  if(state==='run'&&ayakta&&Math.random()<.5)burst(s.x,s.y+.1,-s.d+.3,2,2,[0xff4a4a,0xffe65a,0x7ff6ff],.4);
  pano.style.display=oyunda?'block':'none';
  if(oyunda){const g=gorev(),a=Object.keys(sure).filter(k=>sure[k]>0).map(k=>({jet:'Roket',ayak:'Ayakkabı',iki:'2x',kay:'Kaykay'})[k]+' '+Math.ceil(sure[k])+' sn').join(' · ');
    pano.innerHTML=`Puan ${Math.floor(puan)} (x${carpan}) · Kaykay hakkı ${hak}${a?'<br>'+a:''}<br>Görev: ${g.n} ${g.ad} (${ilerleme}/${g.n})`}
  draw(sc,cam);hero.rotation.copy(r0);hero.position.y=p0};
})();
