(() => {
  ['zen-ui', 'zen-st', 'zen-ov'].forEach(id => document.getElementById(id)?.remove());
  if (window._zenKey) window.removeEventListener('keydown', window._zenKey);

  const PRESETS = {
    Dark:  { i: 0.90, b: 0.96, w: 0.08, c: 0.95 },
    Night: { i: 0.96, b: 0.85, w: 0.35, c: 0.94 },
    Read:  { i: 0.00, b: 0.92, w: 0.38, c: 0.96 },
    Dim:   { i: 0.00, b: 0.76, w: 0.14, c: 1.00 }
  };

  const lum = el => {
    const m = getComputedStyle(el).backgroundColor.match(/[\d.]+/g);
    if (!m || (m[3] !== undefined && +m[3] === 0)) return null;
    return 0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2];
  };
  const isTr = el => getComputedStyle(el).backgroundImage === 'none' && lum(el) === null;
  const isAlreadyDark = () => {
    const l = lum(document.body) ?? lum(document.documentElement);
    return l !== null && l < 110;
  };

  const needsBg = isTr(document.body) && isTr(document.documentElement);
  const defName = isAlreadyDark() ? 'Dim' : 'Dark';
  let S = { ...PRESETS[defName], img: true, on: true, p: defName };
  try {
    const saved = localStorage.getItem('zen_ui_v2');
    if (saved) S = { ...S, ...JSON.parse(saved) };
  } catch (e) {}

  const st = document.createElement('style');
  st.id = 'zen-st';
  document.head.appendChild(st);

  const ov = document.createElement('div');
  ov.id = 'zen-ov';
  ov.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483646;transition:background .15s;';
  document.documentElement.appendChild(ov);

  const ico = {
    logo: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><defs><linearGradient id="zen-g" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="#2dd4bf"/><stop offset="100%" stop-color="#38bdf8"/></linearGradient></defs><circle cx="12" cy="12" r="9" stroke="url(#zen-g)" stroke-width="2"/><path d="M12 3 A9 9 0 0 1 12 21 Q16.5 12 12 3 Z" fill="url(#zen-g)"/></svg>`,
    pwr:  `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M18.36 6.64a9 9 0 1 1-12.73 0"/><line x1="12" y1="2" x2="12" y2="12"/></svg>`,
    min:  `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
    max:  `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
    cls:  `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`
  };

  const d = document.createElement('div');
  d.id = 'zen-ui';
  d.innerHTML = `
    <style>
      #zen-ui{position:fixed;bottom:16px;right:16px;z-index:2147483647;width:248px;max-width:92vw;background:rgba(15,18,25,.95);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);color:#f1f5f9;border:1px solid rgba(255,255,255,.15);border-radius:14px;box-shadow:0 12px 32px rgba(0,0,0,.6);font:12px/1.3 system-ui,-apple-system,sans-serif;user-select:none;overflow:hidden;box-sizing:border-box}
      #zen-ui *{box-sizing:border-box;margin:0}
      #zen-hd{padding:9px 11px;background:rgba(255,255,255,.05);cursor:move;touch-action:none;display:flex;justify-content:space-between;align-items:center;font-weight:700}
      #zen-ui .zb{width:26px;height:26px;border-radius:7px;border:none;background:transparent;color:#94a3b8;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;transition:.15s}
      #zen-ui .zb:hover{background:rgba(255,255,255,.12);color:#fff}
      #zen-ui .zb.on{color:#38bdf8;background:rgba(56,189,248,.16)}
      #zen-ui #z-x:hover{background:rgba(244,63,94,.22);color:#fb7185}
      #zen-ui .zp{padding:6px 2px;border-radius:7px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.06);color:#e2e8f0;cursor:pointer;font-size:11px;font-weight:600;transition:.15s}
      #zen-ui .zp.act{background:#38bdf8;color:#0f172a;border-color:#38bdf8}
      #zen-ui input[type=range]{width:100%;accent-color:#38bdf8;cursor:pointer;height:5px;margin-top:4px}
      #zen-ui .z-rst{background:rgba(255,255,255,.08);color:#cbd5e1;border:none;padding:4px 9px;border-radius:6px;font-size:11px;cursor:pointer}
      #zen-ui .z-rst:hover{background:rgba(255,255,255,.16);color:#fff}
    </style>
    <div id="zen-hd">
      <span style="display:flex;align-items:center;gap:6px;letter-spacing:.3px">${ico.logo}<span>ZenUI</span></span>
      <div style="display:flex;gap:3px">
        <button id="z-pwr" class="zb" title="Toggle On/Off (Alt+D)">${ico.pwr}</button>
        <button id="z-min" class="zb" title="Minimize (Alt+-)">${ico.min}</button>
        <button id="z-x" class="zb" title="Close (Alt+X)">${ico.cls}</button>
      </div>
    </div>
    <div id="zen-bd" style="padding:11px">
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin-bottom:11px">
        ${Object.keys(PRESETS).map(k => `<button class="zp" data-p="${k}">${k}</button>`).join('')}
      </div>
      ${[
        ['i', 'Darkness', 0, 1, 0.01],
        ['b', 'Brightness', 0.4, 1.2, 0.01],
        ['w', 'Eye Care', 0, 1, 0.01],
        ['c', 'Contrast', 0.7, 1.3, 0.01]
      ].map(([k, l, mn, mx, sp]) => `
        <div style="margin-bottom:8px">
          <div style="display:flex;justify-content:space-between;color:#94a3b8;font-size:11px">
            <span>${l}</span><span id="zv-${k}"></span>
          </div>
          <input id="zs-${k}" type="range" min="${mn}" max="${mx}" step="${sp}">
        </div>
      `).join('')}
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:9px;padding-top:8px;border-top:1px solid rgba(255,255,255,.1);font-size:11px">
        <label style="display:flex;align-items:center;gap:5px;cursor:pointer;color:#cbd5e1">
          <input id="zc-img" type="checkbox" style="accent-color:#38bdf8;width:14px;height:14px">Media Fix
        </label>
        <button id="z-rst" class="z-rst">Reset</button>
      </div>
    </div>
  `;
  document.documentElement.appendChild(d);

  const upd = () => {
    if (!S.on) {
      ov.style.display = 'none';
      st.textContent = '';
    } else {
      const flt = `invert(${S.i}) hue-rotate(${S.i > 0.5 ? 180 : 0}deg) brightness(${S.b}) contrast(${S.c}) sepia(${+(S.w * 0.45).toFixed(2)})`;
      ov.style.display = 'block';
      ov.style.backdropFilter = ov.style.webkitBackdropFilter = flt;
      ov.style.background = S.w > 0 ? `rgba(255,145,20,${+(S.w * 0.14).toFixed(3)})` : 'transparent';
      const rootBg = S.i > 0.5 && needsBg ? 'html{background-color:#fff}' : '';
      const mf = S.img && S.i > 0.5 ? 'img,video,canvas,iframe,embed,object{filter:invert(1) hue-rotate(180deg)!important}' : '';
      st.textContent = rootBg + mf;
    }
    ['i', 'b', 'w', 'c'].forEach(k => {
      d.querySelector('#zs-' + k).value = S[k];
      d.querySelector('#zv-' + k).textContent = Math.round(S[k] * 100) + '%';
    });
    d.querySelector('#zc-img').checked = S.img;
    d.querySelector('#z-pwr').classList.toggle('on', S.on);
    d.querySelectorAll('.zp').forEach(b => b.classList.toggle('act', S.on && S.p === b.dataset.p));
    try { localStorage.setItem('zen_ui_v2', JSON.stringify(S)); } catch (e) {}
  };

  const setMin = min => {
    const bd = d.querySelector('#zen-bd');
    const btn = d.querySelector('#z-min');
    bd.style.display = min ? 'none' : 'block';
    btn.innerHTML = min ? ico.max : ico.min;
    btn.title = min ? 'Maximize (Alt++)' : 'Minimize (Alt+-)';
  };

  const closeUI = () => {
    d.remove(); ov.remove(); st.remove();
    window.removeEventListener('keydown', window._zenKey);
  };

  ['i', 'b', 'w', 'c'].forEach(k => {
    d.querySelector('#zs-' + k).oninput = e => {
      S[k] = parseFloat(e.target.value);
      S.p = '';
      S.on = true;
      upd();
    };
  });

  d.querySelector('#zc-img').onchange = e => { S.img = e.target.checked; upd(); };
  d.querySelectorAll('.zp').forEach(b => {
    b.onclick = () => { Object.assign(S, PRESETS[b.dataset.p], { p: b.dataset.p, on: true }); upd(); };
  });
  d.querySelector('#z-pwr').onclick = () => { S.on = !S.on; upd(); };
  d.querySelector('#z-rst').onclick = () => {
    st.textContent = '';
    const dn = isAlreadyDark() ? 'Dim' : 'Dark';
    Object.assign(S, PRESETS[dn], { img: true, on: true, p: dn });
    upd();
  };
  d.querySelector('#z-min').onclick = () => setMin(d.querySelector('#zen-bd').style.display !== 'none');
  d.querySelector('#z-x').onclick = closeUI;

  const hd = d.querySelector('#zen-hd');
  hd.onpointerdown = e => {
    if (e.target.closest('button')) return;
    hd.setPointerCapture(e.pointerId);
    const r = d.getBoundingClientRect(), ox = e.clientX - r.left, oy = e.clientY - r.top;
    hd.onpointermove = ev => {
      d.style.left = Math.max(8, Math.min(window.innerWidth - d.offsetWidth - 8, ev.clientX - ox)) + 'px';
      d.style.top = Math.max(8, Math.min(window.innerHeight - d.offsetHeight - 8, ev.clientY - oy)) + 'px';
      d.style.right = 'auto'; d.style.bottom = 'auto';
    };
    hd.onpointerup = hd.onpointercancel = () => { hd.onpointermove = null; };
  };

  window._zenKey = e => {
    if (!e.altKey || e.ctrlKey || e.metaKey) return;
    const k = e.key.toLowerCase();
    if (k === 'd') { e.preventDefault(); S.on = !S.on; upd(); }
    else if (k === '-' || k === '_') { e.preventDefault(); setMin(true); }
    else if (k === '+' || k === '=') { e.preventDefault(); setMin(false); }
    else if (k === 'x') { e.preventDefault(); closeUI(); }
  };
  window.addEventListener('keydown', window._zenKey);
  upd();
})();