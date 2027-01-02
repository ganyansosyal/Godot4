/* Bölüm sonu rekor ekranı + rekoru hemen kaydetme */
(()=>{
const css=document.createElement('style');
css.textContent="#rek{position:fixed;inset:0;z-index:40;background:rgba(20,40,20,.6);display:flex;align-items:center;justify-content:center;font-family:'Baloo 2',sans-serif;color:#5a3208;text-align:center}#rek[hidden]{display:none}#rek>div{width:min(82vw,320px);background:#fff4e0;border-radius:30px;padding:18px 22px;box-shadow:0 10px 0 #c98a4b}#rek .y{font-size:52px;color:#ffc21a;text-shadow:0 4px 0 #c27a00;line-height:1}#rek h2{margin:4px 0;font-size:28px}#rek .r{margin:10px -34px;background:#ff5a4d;color:#fff;font-size:29px;font-weight:800;line-height:56px;border-radius:12px;box-shadow:0 6px 0 #b8322a}#rek .m{font-size:58px;font-weight:800;color:#ff7f17;line-height:1.1}#rek .a{margin:12px 0;background:#ffe6b3;border-radius:14px;padding:9px;font-weight:800;font-size:19px}#rek button{width:100%;border:0;background:#3f9b3f;color:#fff;border-radius:16px;padding:12px;font:800 23px 'Baloo 2',sans-serif;box-shadow:0 5px 0 #276b27}";
document.head.appendChild(css);
const e=document.createElement('div'); e.id='rek'; e.hidden=true; document.body.appendChild(e);
let first=bestD, lvl=1, wait=0;
const save=()=>{const m=Math.round(s.d); if(state!=='menu'&&m>bestD){bestD=m;store.set('mango.best',m)}};
function show(done){ wait=0; if(state!=='run')return; save(); state='paused'; const m=Math.round(s.d), yeni=m>first;
  e.innerHTML='<div><div class="y">'+'★ '.repeat(lives)+'</div><h2>Bölüm '+done+' tamam!</h2>'+(yeni?'<div class="r">🏆 YENİ REKOR!</div>':'')+'<div class="m">'+m+' m</div><div>'+(yeni?'Önceki rekor: '+first:'Rekor: '+bestD)+' m</div><div class="a">🪙 Altın: '+got+'</div><button>Sonraki bölüm ▶</button></div>';
  e.hidden=false; e.querySelector('button').onclick=()=>{e.hidden=true; state='run'} }
const r=reset; reset=()=>{r(); clearTimeout(wait); wait=0; lvl=1; first=bestD; e.hidden=true};
const o=over; over=()=>{o(); if(Math.round(s.d)>first)$('ohead').textContent='Yeni rekor!'};
document.addEventListener('visibilitychange',save);
(function f(){ if(state==='run'&&curL>lvl){const done=lvl; lvl=curL; wait=setTimeout(()=>show(done),1200)} requestAnimationFrame(f) })();
})();
