/* Üst ortada gidilen mesafe */
(()=>{const e=document.createElement('div'); e.id='mesafe';
e.style.cssText="background:none;box-shadow:none;border:0;height:auto;overflow:visible;margin-top:10px;text-align:center;font:800 30px/1 'Baloo 2',sans-serif;color:#fff;text-shadow:0 3px 0 #8a4a12,0 0 6px rgba(0,0,0,.35)";
document.getElementById('prog').appendChild(e);
(function f(){e.textContent=Math.floor(s.d)+' m';requestAnimationFrame(f)})();})();
