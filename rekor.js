/* Bölüm sonu kutlaması (oyun durmaz) + rekoru hemen kaydetme */
(()=>{
const css=document.createElement('style');
css.textContent="#rek{position:fixed;left:0;right:0;top:21%;z-index:40;pointer-events:none;text-align:center;font-family:'Baloo 2',sans-serif;font-weight:800;color:#fff;text-shadow:0 4px 0 #8a4a12,0 0 14px rgba(0,0,0,.35)}#rek .y{font-size:28px;color:#ffd22e;line-height:1}#rek h2{margin:0;font-size:21px}#rek .r{display:inline-block;margin-top:4px;padding:0 12px;font-size:15px;line-height:28px;background:#ff5a4d;border-radius:14px;box-shadow:0 3px 0 #b8322a;text-shadow:none}#rek i{position:absolute;left:50%;top:30px;width:7px;height:9px;border-radius:3px}";
document.head.appendChild(css);
let first=bestD, lvl=1, box=null;
const save=()=>{const m=Math.round(s.d); if(state!=='menu'&&m>bestD){bestD=m;store.set('mango.best',m)}};
const clear=()=>{if(box)box.remove(); box=null};
function show(done){ clear(); save(); const yeni=Math.round(s.d)>first, e=box=document.createElement('div'); e.id='rek';
  e.innerHTML='<div class="t"><div class="y">'+'★ '.repeat(lives)+'</div><h2>Bölüm '+done+' tamam!</h2>'+(yeni?'<div class="r">🏆 YENİ REKOR!</div>':'')+'</div>';
  document.body.appendChild(e); $('toast').classList.remove('go');
  e.firstChild.animate([{transform:'scale(.2)',opacity:0},{transform:'scale(1.08)',opacity:1,offset:.14},{transform:'scale(1)',opacity:1,offset:.24},{transform:'scale(1)',opacity:1,offset:.82},{transform:'translateY(-60px) scale(.9)',opacity:0}],{duration:2400,fill:'forwards'});
  const C=['#ffd22e','#ff5a4d','#3d8bff','#4cd964','#9b5cff','#ff8ad0'];
  for(let i=0;i<36;i++){const p=document.createElement('i'), a=Math.random()*6.283, r=40+Math.random()*90, x=Math.cos(a)*r, y=Math.sin(a)*r; p.style.background=C[i%6]; e.appendChild(p);
    p.animate([{transform:'translate(0,0) scale(.3)',opacity:1},{transform:`translate(${x}px,${y}px) rotate(${r*2}deg) scale(1.2)`,opacity:1,offset:.45},{transform:`translate(${x*1.15}px,${y+70}px) rotate(${r*5}deg) scale(.6)`,opacity:0}],{duration:1500+Math.random()*700,easing:'cubic-bezier(.15,.7,.5,1)',fill:'forwards'})}
  setTimeout(()=>{if(box===e)clear()},2500) }
const r=reset; reset=()=>{r(); clear(); lvl=1; first=bestD};
const o=over; over=()=>{clear(); o(); if(Math.round(s.d)>first)$('ohead').textContent='Yeni rekor!'};
document.addEventListener('visibilitychange',save);
(function f(){ if(state==='run'&&curL>lvl){const done=lvl; lvl=curL; show(done)} requestAnimationFrame(f) })();
})();
