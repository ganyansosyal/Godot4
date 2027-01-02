/* LevelConfig + tapınak süsleri + ahşap HUD. İlk 3 bölüm değişmez. */
window.BOLUMLER=[
 {ad:'Orman Patikası'},{ad:'Sarmaşıklı Köprü'},{ad:'Antik Orman Tapınağı'},
 /* hiz: çarpan · aralik: engeller arası mesafe · odul: bölüm sonu altın · isik: parlaklık · kemer: tapınak sıklığı */
 {ad:'Volkan Tapınağı',hiz:1.05,aralik:22,odul:40,isik:.92,kemer:34,engel:['bar','mag','log','shield','coco','jumppad','rock','speed']},
 {ad:'Buz Mağarası',hiz:1.10,aralik:19,odul:60,isik:.84,kemer:24,engel:['coco','log','mag','bar','speed','rock','coco','shield','jumppad']}
];
window.bolumAyar=()=>null; // 4. bölümden sonrası volkan.js'te
(()=>{
const T=THREE,M=c=>new T.MeshLambertMaterial({color:c});
const stone=M(0x9a9c84),dark=M(0x6f735f),moss=M(0x4fa83a),wood=M(0x9a6232);
const put=(g,geo,m,x,y,z=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o};
let proto;
function temple(){ const a=(proto||(proto=make())).clone(); scene.add(a); return a }
function make(){ const g=new T.Group(), W=LW*1.5+1.5;
  [-W,W].forEach(x=>{ for(let i=0;i<5;i++) put(g,new T.BoxGeometry(1.15-(i%2)*.15,1.1,1.1),i%2?dark:stone,x,.55+i*1.1); put(g,new T.SphereGeometry(.7,10,8),moss,x,5.6).scale.y=.4;
    /* tiki totem */
    const t=x*1.35; put(g,new T.CylinderGeometry(.45,.55,2.4,8),wood,t,1.2,1.5); [-.17,.17].forEach(e=>put(g,new T.SphereGeometry(.11,8,6),stone,t+e,1.75,1.98)); put(g,new T.BoxGeometry(.5,.14,.1),dark,t,1.25,2) });
  put(g,new T.BoxGeometry(W*2+1.6,.9,1.2),stone,0,6); put(g,new T.BoxGeometry(W*2+2,.25,1.35),dark,0,6.55);
  for(let i=0;i<12;i++){ const x=-W+i*W*2/11; put(g,new T.CylinderGeometry(.04,.04,.5+(i%3)*.35,5),moss,x,5.4-(i%3)*.17,.5) }
  return g }
let arches=[],next=0,old=1;
const lights=scene.children.filter(o=>o.isLight).map(l=>[l,l.intensity]);
const draw=R.render.bind(R);
R.render=(sc,cam)=>{
  const cfg=bolumAyar();
  if(state==='menu'||(arches.length&&!cfg)){arches.forEach(a=>scene.remove(a));arches=[];next=0}
  if(state==='run'){
    if(curL>old){ const done=BOLUMLER[Math.min(curL-2,4)]; if(curL>4){const o=BOLUMLER[3+(curL-5)%2].odul;got+=o;hud()} if(cfg) setTimeout(()=>toast(cfg.ad+'!'),1800) } old=curL;
    if(cfg){ s.v=Math.max(s.v,speedOf(curL)*cfg.hiz); next=Math.max(next,s.d+45);
      while(next<s.d+75){const a=temple();a.position.z=-next;arches.push(a);next+=cfg.kemer} } }
  arches=arches.filter(a=>{if(-a.position.z>s.d-8)return true;scene.remove(a);return false});
  lights.forEach(([l,i])=>l.intensity=i*(cfg?cfg.isik:1));
  draw(sc,cam);
};
/* HUDManager: ahşap paneller + menüde yolculuk şeridi */
const st=document.createElement('style');
st.textContent=`#snd,#pau{background:linear-gradient(#c98a4b,#9a6232)!important;box-shadow:0 5px 0 #5e3614!important;color:#fff4d9!important}
#snd svg,#pau svg{color:#fff4d9}
#lvl{background:linear-gradient(#b9773c,#8a5428);border-radius:12px;padding:2px 14px;display:inline-block;box-shadow:0 3px 0 #5e3614}
.yol{display:flex;gap:6px;justify-content:space-between}.yol b{flex:1;text-align:center;font:800 13px/28px 'Baloo 2',sans-serif;border-radius:9px;background:#9a6232;color:#fff4d9}.yol b:nth-child(-n+3){background:#3f9b3f}`;
document.head.appendChild(st);
const p=document.querySelector('.mpanel'); if(p){const y=document.createElement('div');y.className='yol';y.innerHTML=BOLUMLER.map((b,i)=>`<b title="${b.ad}">${i+1}</b>`).join('');p.prepend(y)}
})();
