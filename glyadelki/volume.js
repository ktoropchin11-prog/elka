/* Регулятор громкости: один на оба сайта со Свином, положение запоминается */
(function () {
  const css = document.createElement('style');
  css.textContent = `#vol{position:fixed;z-index:6;top:max(10px,env(safe-area-inset-top));right:max(10px,env(safe-area-inset-right));height:50px;display:flex;align-items:center;border-radius:25px;background:var(--vbg,#231a18);color:var(--vfg,#f3eeec);touch-action:none;overflow:hidden}
#vol button{all:unset;box-sizing:border-box;width:50px;height:50px;padding:12px;flex:none;cursor:pointer;touch-action:manipulation}
#vol button:focus-visible{outline:3px solid #fff;outline-offset:-5px;border-radius:25px}
#vol svg{display:block;width:26px;height:26px}
#vol .r{display:flex;align-items:center;width:0;visibility:hidden;transition:width .2s,visibility .2s}
#vol.open .r{width:min(210px,calc(100vw - 90px));visibility:visible}
#vol input{-webkit-appearance:none;appearance:none;flex:1;min-width:0;height:50px;margin:0 0 0 18px;background:none;cursor:pointer;touch-action:none}
#vol input::-webkit-slider-runnable-track{height:10px;border-radius:5px;background:linear-gradient(90deg,#ffc53d var(--p),#ffffff40 var(--p))}
#vol input::-webkit-slider-thumb{-webkit-appearance:none;width:28px;height:28px;margin-top:-9px;border-radius:50%;border:0;background:#fff}
#vol input::-moz-range-track{height:10px;border-radius:5px;background:linear-gradient(90deg,#ffc53d var(--p),#ffffff40 var(--p))}
#vol input::-moz-range-thumb{width:28px;height:28px;border-radius:50%;border:0;background:#fff}
#vol output{width:46px;text-align:right;font:500 15px Rub,sans-serif;font-variant-numeric:tabular-nums;flex:none}`;
  document.head.append(css);
  const box = document.createElement('div'); box.id = 'vol';
  box.innerHTML = '<div class="r"><input type="range" min="0" max="100" step="1" aria-label="Громкость"><output></output></div><button type="button"></button>';
  document.body.append(box);
  const inp = box.querySelector('input'), out = box.querySelector('output'), btn = box.querySelector('button');
  let v = 80, last = 80, timer; try { const s = localStorage.getItem('svin-vol'); if (s !== null) v = Math.max(0, Math.min(100, +s || 0)); } catch (e) { } last = v || 80;
  function set(n, save) {
    v = n; if (v) last = v; Music.setVolume(v / 100); inp.value = v; inp.style.setProperty('--p', v + '%'); out.textContent = v + '%';
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path fill="currentColor" d="M4 9h4l5-4v14l-5-4H4z"/>' + (!v ? '<path d="m17 9 5 6m0-6-5 6"/>' : '<path d="M17 9q2 3 0 6"/>' + (v > 50 ? '<path d="M20 6q4 6 0 12"/>' : '')) + '</svg>';
    label(); if (save) try { localStorage.setItem('svin-vol', v); } catch (e) { }
  }
  const isOpen = () => box.classList.contains('open');
  function label() { btn.setAttribute('aria-label', !isOpen() ? 'Громкость' : v ? 'Выключить звук' : 'Включить звук'); btn.setAttribute('aria-expanded', isOpen()); }
  function open(o) { box.classList.toggle('open', o); label(); clearTimeout(timer); if (o) timer = setTimeout(() => open(false), 4000); }
  /* первое касание открывает ползунок, второе выключает или включает звук */
  btn.onclick = () => { if (isOpen()) set(v ? 0 : last, true); open(true); };
  inp.oninput = () => { set(+inp.value, true); open(true); };
  box.addEventListener('keydown', e => { if (e.key.startsWith('Arrow')) e.stopPropagation(); if (e.key === 'Escape') open(false); });
  addEventListener('pointerdown', e => { if (!box.contains(e.target)) open(false); });
  set(v);
})();
