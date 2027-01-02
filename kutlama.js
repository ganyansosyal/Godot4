/* Kalp alınca ve bölüm bitince: renkli yıldız/kalp halkası + ^ ^ gülüş (gökkuşağının yerine) */
(()=>{
const T=THREE, body=rig.eyes[0].parent, COL=[0xff3b4e,0xff9a1f,0xffe234,0x3fd65f,0x2fa8ff,0x9a5cff];
const mm=c=>new T.MeshBasicMaterial({color:c,side:T.DoubleSide,fog:false});
const star=new T.Shape(); for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,r=i%2?.09:.2;star[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}
const heart=new T.Shape(); heart.moveTo(0,-.17); heart.bezierCurveTo(-.3,.03,-.15,.25,0,.09); heart.bezierCurveTo(.15,.25,.3,.03,0,-.17);
const ring=new T.Group(), bits=[...Array(14)].map((_,i)=>{const m=new T.Mesh(new T.ShapeGeometry(i%2?heart:star),mm(COL[i%6]));ring.add(m);return m}); scene.add(ring);
const face2=new T.Group(), br=new T.MeshLambertMaterial({color:0x5a2408});
[-1,1].forEach(s=>{const e=new T.Mesh(new T.TorusGeometry(.14,.036,10,24,Math.PI),br);e.position.set(s*.23,.15,.69);e.rotation.y=s*.26;
 const k=new T.Mesh(new T.SphereGeometry(.11,16,12),mm(0xff6470));k.scale.set(1,.6,.25);k.position.set(s*.44,-.08,.6);k.rotation.y=s*.6;face2.add(e,k)});
body.add(face2);
const DUR=2; let t=0, turn=0, oldLives=lives, oldCeleb=celeb, last=performance.now(), on=false;
const draw=R.render.bind(R);
R.render=(sc,cam)=>{
  const now=performance.now(), dt=Math.max(0,Math.min(.05,(now-last)/1000)); last=now;
  const playing=state==='run'||state==='bubble';
  if(playing&&s.d>3&&lives>oldLives){t=DUR;turn=1.4}
  if(playing&&celeb>oldCeleb&&celeb>1)t=DUR;
  oldLives=lives; oldCeleb=celeb;
  if(state==='menu'||state==='over')t=turn=0; else if(state!=='pause'){t-=dt;turn-=dt}
  rainbow.visible=false;
  /* yalnızca kalp alınca yüzünü döner; oynanış değişmez */
  if(turn>0&&celeb<=0){const k=Math.min(1,(1.4-turn)*6,turn*6); hero.rotation.y=Math.PI*(1-Math.max(0,k))}
  ring.visible=t>0;
  if(t>0){ ring.position.set(hero.position.x,hero.position.y-1.17,hero.position.z-.2); const g=Math.min(1,(DUR-t)*5), f=Math.min(1,t*3);
    bits.forEach((m,i)=>{const a=i/14*Math.PI*2+(DUR-t)*2.4;m.position.set(Math.cos(a)*1.35*g,1.35+Math.sin(a)*1.1*g,0);m.scale.setScalar(1.15*f)}) }
  const smile=t>0&&Math.cos(hero.rotation.y)>0; face2.visible=smile;
  if(smile){on=true;rig.eyes.forEach(e=>e.visible=false);rig.open.visible=true;rig.open.scale.set(1.2,1.2,1);rig.smile.visible=false;rig.brows.forEach(b=>b.position.y=.56)}
  else if(on){on=false;rig.eyes.forEach(e=>e.visible=true);rig.open.scale.set(1,1,1);rig.brows.forEach(b=>b.position.y=.5)}
  draw(sc,cam);
};
})();
