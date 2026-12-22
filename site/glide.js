// Scrollbars that float over what you are reading: they show while you scroll or point at something that scrolls, then fade.
(() => {
  const bar = document.createElement('div'), grip = document.createElement('div'); bar.className = 'glide'; bar.setAttribute('aria-hidden', 'true'); bar.append(grip);
  let on = null, held = null, fade = 0, wait = 0;
  const canGo = (e) => {
    if (e.scrollHeight <= e.clientHeight + 2 && e.scrollWidth <= e.clientWidth + 2) return null; const c = getComputedStyle(e), free = (v) => v === 'auto' || v === 'scroll';
    return e.scrollHeight > e.clientHeight + 2 && free(c.overflowY) ? 'y' : e.scrollWidth > e.clientWidth + 2 && free(c.overflowX) ? 'x' : null;
  };
  const find = (e) => { while (e && e !== document.body && e.nodeType === 1) { const way = canGo(e); if (way) return { e, way }; e = e.parentElement; } return null; };
  const hide = () => { if (!held) { bar.style.opacity = 0; bar.style.pointerEvents = 'none'; } };
  const rest = (ms) => { clearTimeout(fade); fade = setTimeout(hide, ms); };
  // Puts the bar beside whatever is scrolling, at the size it is drawn on screen
  const place = () => {
    wait = 0; if (!on || !on.e.isConnected || !(on.way = canGo(on.e))) { on = null; return hide(); }
    const { e, way } = on, box = e.getBoundingClientRect(), tall = way === 'y', k = box.width / (e.offsetWidth || 1), ends = Math.max(8, parseFloat(getComputedStyle(e).borderTopRightRadius) * 0.8 || 0) * k;
    const long = (tall ? box.height : box.width) - ends * 2, seen = tall ? e.clientHeight : e.clientWidth, all = tall ? e.scrollHeight : e.scrollWidth, at = tall ? e.scrollTop : e.scrollLeft, size = Math.max(30, long * seen / all);
    if (long < 44) return hide(); on.run = long - size; on.far = all - seen;
    const s = bar.style; s.left = `${tall ? box.right - 13 : box.left + ends}px`; s.top = `${tall ? box.top + ends : box.bottom - 11}px`; s.width = `${tall ? 13 : long}px`; s.height = `${tall ? long : 11}px`; s.color = getComputedStyle(e).color; bar.dataset.way = way;
    grip.style.width = tall ? '' : `${size}px`; grip.style.height = tall ? `${size}px` : ''; grip.style.transform = `translate${tall ? 'Y' : 'X'}(${on.run * Math.min(1, Math.max(0, at / on.far))}px)`;
    if (!trim()) { on = null; return hide(); }
    delete bar.dataset.gone; s.opacity = 1; s.pointerEvents = 'auto'; watching ||= requestAnimationFrame(watch);
  };
  // While it shows, the bar belongs to its window: it goes where the window goes, and only the part that nothing covers is drawn.
  let watching = 0, was = '';
  const trim = () => {
    const { e, way } = on; if (!e.isConnected) return false; for (let n = e, sum = 1; n && n.nodeType === 1; n = n.parentElement) { const c = getComputedStyle(n); if ((sum *= +c.opacity) < 0.97 || c.visibility === 'hidden') return false; } const s = bar.style, tall = way !== 'x', left = parseFloat(s.left), top = parseFloat(s.top), long = parseFloat(tall ? s.height : s.width), mid = (tall ? left + 6 : top + 5);
    const clear = (at) => { const over = document.elementsFromPoint(tall ? mid : left + at, tall ? top + at : mid).find((n) => !bar.contains(n)); return !!over && e.contains(over); };
    // Look at a few places along the bar, keep the longest clear stretch, and find its two ends exactly
    const N = 14, at = (i) => 1 + (long - 2) * i / N, open = Array.from({ length: N + 1 }, (_, i) => clear(at(i))); let best = null; for (let i = 0; i <= N; i++) if (open[i]) { let k = i; while (k < N && open[k + 1]) k++; if (!best || k - i > best[1] - best[0]) best = [i, k]; i = k; }
    if (!best) return false; const end = (yes, no) => { for (let i = 0; i < 6; i++) { const m = (yes + no) / 2; if (clear(m)) yes = m; else no = m; } return yes; };
    const a = best[0] ? end(at(best[0]), at(best[0] - 1)) : -4, b = best[1] < N ? end(at(best[1]), at(best[1] + 1)) : long + 4; s.clipPath = a < 0 && b > long ? 'none' : tall ? `inset(${a.toFixed(1)}px -6px ${(long - b).toFixed(1)}px -6px)` : `inset(-6px ${(long - b).toFixed(1)}px -6px ${a.toFixed(1)}px)`; return true;
  };
  const watch = () => {
    watching = 0; if (!on || bar.style.opacity !== '1') return;
    if (!trim()) { on = null; if (held) { held = null; delete bar.dataset.held; } clearTimeout(fade); bar.dataset.gone = ''; return hide(); }
    const r = on.e.getBoundingClientRect(), now = [r.left, r.top, r.width, r.height, on.e.scrollHeight].map(Math.round).join(); if (now !== was) { was = now; place(); } watching ||= requestAnimationFrame(watch);
  };
  const later = () => { if (!wait) wait = requestAnimationFrame(place); };
  addEventListener('scroll', (e) => { const t = e.target; if (held || !t || t.nodeType !== 1 || !canGo(t)) return; if (t.matches('textarea, div, ul, section, main, article, aside, pre')) { on = { e: t }; later(); rest(900); } }, true);
  addEventListener('pointermove', (e) => {
    if (held) { const now = held.way === 'y' ? e.clientY : e.clientX, to = held.from + (now - held.start) / Math.max(1, on.run) * on.far; if (held.way === 'y') on.e.scrollTop = to; else on.e.scrollLeft = to; return later(); }
    if (e.pointerType === 'touch' || e.buttons) return; if (bar.contains(e.target)) return clearTimeout(fade);
    const hit = find(e.target); if (!hit) return rest(250); if (!on || on.e !== hit.e || bar.style.opacity !== '1') { on = hit; later(); } rest(900);
  }, true);
  bar.addEventListener('pointerdown', (e) => {
    if (!on) return; e.preventDefault(); e.stopPropagation(); const tall = on.way === 'y', b = grip.getBoundingClientRect();
    // A press beside the grip brings it there first
    if (e.target !== grip) { const r = bar.getBoundingClientRect(), to = ((tall ? e.clientY - r.top - b.height / 2 : e.clientX - r.left - b.width / 2) / Math.max(1, on.run)) * on.far; if (tall) on.e.scrollTop = to; else on.e.scrollLeft = to; later(); }
    held = { way: on.way, start: tall ? e.clientY : e.clientX, from: tall ? on.e.scrollTop : on.e.scrollLeft }; bar.dataset.held = ''; bar.setPointerCapture(e.pointerId); clearTimeout(fade);
  });
  const drop = () => { if (held) { held = null; delete bar.dataset.held; rest(900); } }; bar.addEventListener('pointerup', drop); bar.addEventListener('pointercancel', drop); bar.addEventListener('lostpointercapture', drop);
  bar.addEventListener('wheel', (e) => { if (on) { on.e.scrollTop += e.deltaY; on.e.scrollLeft += e.deltaX; } }, { passive: true });
  addEventListener('resize', hide); document.body.append(bar);
})();

// The names of things, in the same glass as the menus. They wait a moment the first time, and then follow the pointer from one to the next at once.
(() => {
  const tip = document.createElement('div'); tip.className = 'tip'; tip.setAttribute('aria-hidden', 'true'); let on = null, wait = 0, warm = 0; const quiet = matchMedia('(prefers-reduced-motion: reduce)');
  // The browser's own yellow box never gets a chance: the words move from `title` to here
  const words = (e) => { const t = e.getAttribute('title'); if (t !== null) { e.dataset.tip = t; e.removeAttribute('title'); if (!e.getAttribute('aria-label') && !e.textContent.trim()) e.setAttribute('aria-label', t); } return e.dataset.tip || ''; };
  const eye = new MutationObserver(() => { if (on && on.hasAttribute('title')) { const t = words(on); if (tip.classList.contains('on')) { tip.textContent = t; place(); } } });
  const place = () => {
    const r = on.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight, up = r.top - h - 14 > 6 && (r.bottom > innerHeight * 0.6 || r.bottom + h + 12 > innerHeight), x = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)), y = up ? r.top - h - 14 : r.bottom + 9;
    tip.style.translate = `${Math.round(x)}px ${Math.round(y)}px`; tip.style.transformOrigin = `${Math.round(r.left + r.width / 2 - x)}px ${up ? '100%' : '0'}`;
  };
  const show = () => {
    if (!on || !on.isConnected) return; const t = words(on), c = getComputedStyle(on), v = (n) => c.getPropertyValue(n).trim(); if (!t) return;
    tip.textContent = t; tip.style.background = v('--pop') || '#fff'; tip.style.color = v('--ink') || '#16202b'; tip.style.boxShadow = `0 0 0 1px ${v('--edge') || 'transparent'} inset, 0 12px 28px -10px rgba(10,20,36,.5)`; place(); tip.classList.add('on'); warm = Infinity;
  };
  const hide = () => { clearTimeout(wait); if (tip.classList.contains('on')) warm = performance.now() + 350; tip.classList.remove('on'); on = null; eye.disconnect(); };
  const over = (e, soon) => { const el = e.target.closest && e.target.closest('[title],[data-tip]'); if (el === on) return; const quick = performance.now() < warm; hide(); if (!el || !words(el)) return; on = el; eye.observe(el, { attributes: true, attributeFilter: ['title'] }); if (quick || soon) show(); else wait = setTimeout(show, el.closest('nav') ? 90 : 420); };
  addEventListener('pointerover', (e) => { if (e.pointerType !== 'touch') over(e); }, true); addEventListener('pointerdown', hide, true); addEventListener('wheel', hide, { capture: true, passive: true }); addEventListener('blur', hide); document.documentElement.addEventListener('pointerleave', hide);
  addEventListener('focusin', (e) => { if (e.target.matches && e.target.matches(':focus-visible')) over(e, true); }); addEventListener('focusout', hide); addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); }, true);
  document.body.append(tip);
})();
