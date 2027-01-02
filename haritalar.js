/* 10. bölümden itibaren: Çöl, Batık Şehir, Gökyüzü, Oyuncak Odası, Lunapark (her biri 3 bölüm). Resim no: 0-15 (soldan sağa). */
(()=>{
const T=THREE;
/* olay: [tip, resim, genişlik, yükseklik]  jump=zıpla slide=altından kay side=gezen come=üstüne gelen drop=düşen snap=açılıp kapanan
   pull=girdap push=rüzgâr fog=görüş kapanır fake=sahte ayna ray=tek raydan geç */
const W=[
 {ad:'Çöl Harabeleri',fog:0xe8c38a,yer:[0,1,2],duvar:[3,3,4],sus:[10,11,12,13,14,15],b:[
  [['fog'],['jump',8,2,1.4]], [['pull',7,2.2,2.2],['side',8,2,1.5]], [['slide',9,7,3.4],['pull',7,2.2,2.2],['jump',8,2,1.4]]]},
 {ad:'Batık Şehir',fog:0x2f7f9e,yer:[0,1,2],duvar:[3,4,3],sus:[13,14,15],yavas:1,b:[
  [['side',7,1.6,2.2]], [['snap',8,2,1.6,9],['come',10,1.6,1.5]], [['fog',12],['side',11,1.9,1.9],['snap',8,2,1.6,9]]]},
 {ad:'Gökyüzü Adaları',fog:0xbfe3ff,yer:[0,1,2],duvar:null,sus:[12,13,14,15],b:[
  [['push',7,3,2],['drop',11,1.8,2.4]], [['slide',8,7,2],['push',7,3,2]], [['drop',9,3,2.2],['slide',8,7,2],['fog']]]},
 {ad:'Oyuncak Odası',fog:0xd9c7a8,yer:[0,1,2],duvar:[3,4,5],sus:[12,13,14,15],b:[
  [['drop',7,1.4,2.6],['snap',8,1.8,2.2]], [['come',9,2,1.8],['side',10,1.6,2.2]], [['fog'],['side',11,2.2,2.4],['jump',13,1.6,1.3]]]},
 {ad:'Lunapark',fog:0x2a2050,yer:[0,1,2],duvar:[3,4,5],sus:[11,12,13,14,15],b:[
  [['side',7,2,1.7]], [['fake',8,1.8,2.8],['fog']], [['come',9,2,1.7],['ray'],['jump',11,1.8,1.4]]]}];
const tex={},img=(w,i,rep)=>{const k=w+'_'+i+(rep||'');if(tex[k])return tex[k];const t=tex[k]=new T.Texture(),im=new Image();t.encoding=T.sRGBEncoding;
  im.onload=()=>{t.image=im;if(i===6)t.matrixAutoUpdate=false;t.needsUpdate=true};im.src=HIMG[w][i];return t};
const flat={},fm=(w,i)=>flat[w+'_'+i]||(flat[w+'_'+i]=new T.MeshBasicMaterial({map:img(w,i),alphaTest:.4,side:T.DoubleSide}));
const inst={},cube=new T.BoxGeometry(1,1,1);
const floor=(w,i)=>inst['y'+w+i]||(inst['y'+w+i]=new Inst(tileG,new T.MeshLambertMaterial({map:img(w,i),vertexColors:true}),170,false));
const wall=(w,i)=>inst['d'+w+i]||(inst['d'+w+i]=new Inst(cube,new T.MeshLambertMaterial({map:img(w,i)}),200,false,false));
const plane=new T.PlaneGeometry(1,1);
let things=[],haz=[],zones=[];
function put(w,i,wd,ht,x,y,d,yat){const o=new T.Mesh(plane,fm(w,i));o.scale.set(wd,ht,1);if(yat)o.rotation.x=-Math.PI/2;o.position.set(x,y,-d);o.userData.d=d;scene.add(o);things.push(o);return o}
window.yeni=function(l){
  const n=Math.min(4,Math.floor((l-10)/3)),k=(l-10)%3,w=W[n],d0=genD,r0=Math.round(d0/LW),v=speedOf(l);
  const order=[...w.b[k]];while(order.length<11)order.push(pick(w.b[k]));
  const gap=Math.max(22,Math.round(v*1.5)),rowsN=Math.ceil((30+order.length*gap+30)/LW),end=(r0+rowsN)*LW;
  const map=Array.from({length:rowsN},()=>({t:[1,1,1]}));
  let d=d0+30;
  for(const [type,i,wd,ht,sh] of order){const lane=Math.floor(rnd()*3),x=(lane-1)*LW,base={type,d,d0:d,x,w:n};
    safes.push({d:d-gap*.5,l:1});
    if(type!=='ray')for(let c=1;c<=4;c++)coin(lane,d-gap*.6+c*1.5);
    if(type==='fog'){zones.push([d-12,d+6]);if(i!==undefined)haz.push({...base,type:'jump',o:put(n,i,2.4,2,x,1,d),low:1})}
    else if(type==='ray'){const r=Math.floor(d/LW)-r0;for(let j=0;j<7;j++){map[r+j].t=[0,0,0];map[r+j].t[lane]=1;coin(lane,(r0+r+j+.5)*LW)}safes.push({d:d-3,l:lane})}
    else if(type==='pull')haz.push({...base,o:put(n,i,wd,ht,x,.03,d,true)});
    else if(type==='push'){const dir=lane===0?1:lane===2?-1:pick([-1,1]);const o=put(n,i,wd,ht,-dir*4.6,1.6,d);if(dir<0)o.scale.x=-wd;haz.push({...base,dir,o})}
    else if(type==='slide')haz.push({...base,x:0,o:put(n,i,wd,ht,0,ht/2+(ht>3?0:.6),d)});
    else if(type==='fake'){for(let q=0;q<3;q++){const o=put(n,i,wd,ht,(q-1)*LW,ht/2,d);if(q!==lane)haz.push({...base,type:'jump',x:(q-1)*LW,o,tall:1})}
      const g=haz[haz.length-1];g.o.userData.titre=1}
    else haz.push({...base,wd,ht,sh,o:put(n,i,wd,ht,x,ht/2,d)});
    d+=gap}
  const yer=floor(n,w.yer[k]),duv=w.duvar&&wall(n,w.duvar[k]);
  map.forEach((m,j)=>{rows.set(r0+j,m);const z=(r0+j+.5)*LW;
    for(let q=0;q<3;q++)if(m.t[q])yer.add((q-1)*LW,-.31,z);
    if(duv&&j%2===0)for(const q of [-1,1])duv.add(q*4.4,-1.8,z+LW/2,{sx:1.6,sy:3,sz:LW*2});
    if(j%4===0)for(const q of [-1,1]){const h=rr(2,3.4);put(n,pick(w.sus),h*.85,h,q*rr(5.4,8),h/2-.4,z)}});
  hearts.push({x:0,d:d-gap*.5,y:1.3});gates.push({d:end-12,l});genD=end;secs.push({type:'yeni',d0,d1:end,l,n,dark:k===2})};
const hit0=hitAt;
const mine=q=>haz.find(h=>{const dd=Math.abs(q.d-h.d),nx=Math.abs(q.x-h.x)<.9;
  switch(h.type){
    case 'push':return false;
    case 'pull':return dd<.6&&nx&&q.y<.3;
    case 'slide':return dd<.5&&!(q.slide>0&&q.y<.8)&&q.y<3.4;
    case 'jump':return dd<.5&&nx&&q.y<(h.tall?2.4:.8);
    case 'snap':return h.open&&dd<.5&&nx&&q.y<1.4;
    case 'drop':return h.y<1.6&&dd<.5&&nx&&q.y<1.6;
    default:return dd<.6&&nx&&q.y<1.3}})||null;
hitAt=q=>hit0(q)||mine(q);
function move(){for(const h of haz){const t=(h.d-s.d)/Math.max(8,s.v),run=state==='run',o=h.o;
  if(o.userData.titre)o.position.y=1.4+Math.sin(s.t*9)*.06;
  if(h.type==='side'){h.x=Math.sin(s.t*1.8+h.d0)*LW;o.position.x=h.x}
  else if(h.type==='come'){if(h.go===undefined&&t<2.5&&run)h.go=s.t;if(h.go!==undefined){h.d=h.d0-(s.t-h.go)*5;o.position.z=-h.d}}
  else if(h.type==='drop'){if(h.y===undefined)h.y=7;if(h.go===undefined&&t<1.1&&run){h.go=s.t;h.m=uyari?uyari():null;if(h.m){h.m.position.set(h.x,.06,-h.d);h.m.userData.d=h.d;scene.add(h.m);things.push(h.m)}}
    if(h.go!==undefined){const a=s.t-h.go;h.y=Math.max(0,7-a*a*18)}o.position.y=h.y+h.ht/2}
  else if(h.type==='snap'){h.open=Math.sin(s.t*3+h.d0)>-.2;const p=h.open?1:.35;o.scale.y=h.ht*p;o.position.y=h.ht*p/2;if(h.sh!==undefined)o.material=fm(h.w,h.open?8:h.sh)}
  else if(h.type==='pull'){o.rotation.z=s.t*4;if(run&&!h.used&&t<.9&&t>.5){h.used=1;s.lane=Math.round(h.x/LW)+1;play('lane')}}
  else if(h.type==='push'){if(run&&!h.used&&t<.5&&t>0){h.used=1;s.lane=Math.max(0,Math.min(2,s.lane+h.dir));play('lane');toast('Rüzgâr!')}}}}
const old={bg:scene.background,fog:scene.fog.color.clone(),near:scene.fog.near,far:scene.fog.far};
let cur=-1,wasAir=false;
const draw=R.render.bind(R);
R.render=(sc,cam)=>{
  const sec=state!=='menu'&&secs.find(q=>q.type==='yeni'&&s.d>=q.d0-2&&s.d<q.d1);
  move();
  things=things.filter(o=>{if(o.userData.d>s.d-9)return true;scene.remove(o);return false});haz=haz.filter(h=>h.d>s.d-9);zones=zones.filter(z=>z[1]>s.d);
  if(sec){const w=W[sec.n],b=img(sec.n,6);
    if(cur!==sec.n){cur=sec.n;toast(w.ad+'!','Yeni harita')}
    if(b.image){const a=cam.aspect,rx=Math.min(1,a),ry=Math.min(1,1/a);b.matrix.setUvTransform((1-rx)/2,(1-ry)*.6,rx,ry,0,0,0);scene.background=b}
    back.visible=rays.visible=abyss.visible=cloud.mesh.visible=false;
    const sis=zones.some(z=>s.d>z[0]&&s.d<z[1]);
    scene.fog.color.set(sec.dark?0x0a0c18:w.fog);scene.fog.near=sis?10:sec.dark?16:40;scene.fog.far=sis?30:sec.dark?42:old.far;
    /* su altında süzülerek zıplar */
    if(w.yavas&&state==='run'&&!s.on){if(!wasAir&&s.vy>0)s.vy*=1.08;s.vy+=.12}wasAir=!s.on}
  else if(cur>=0){cur=-1;scene.background=old.bg;scene.fog.color.copy(old.fog);scene.fog.near=old.near;scene.fog.far=old.far;back.visible=rays.visible=abyss.visible=cloud.mesh.visible=true}
  draw(sc,cam)};
const wipe0=wipe;wipe=()=>{things.forEach(o=>scene.remove(o));things=[];haz=[];zones=[];wipe0()};
})();
