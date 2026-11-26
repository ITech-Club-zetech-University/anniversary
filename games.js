/* iTech v5.0 arcade: four tiny original games. Loaded lazily the first time someone opens a game.
   Exposes window.ITECH_GAMES = { open(id, api), stop() }. api comes from index.html. */
(() => {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];

  const css = `
  .g-hud{display:flex;flex-wrap:wrap;gap:6px 18px;font:600 13px var(--mono);color:var(--mute);margin-bottom:14px}
  .g-hud b{color:var(--ink);font-variant-numeric:tabular-nums}
  .g-bar{height:6px;border-radius:3px;background:var(--card);overflow:hidden;margin:-6px 0 14px}
  .g-bar i{display:block;height:100%;background:var(--butter);transform-origin:left}
  .g-intro,.g-end{text-align:center;padding:14px 6px}
  .g-intro .ic{font-size:64px;line-height:1}
  .g-intro h3,.g-end h3{font:800 clamp(22px,4vw,30px) Unbounded,sans-serif;margin:12px 0 8px}
  .g-intro p,.g-end p{color:var(--mute);margin:6px auto;max-width:44ch}
  .g-intro .keys{font:12px var(--mono);color:var(--dim)}
  .g-row{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:18px}
  .g-big{font:900 clamp(56px,12vw,88px)/1 Unbounded,sans-serif;color:var(--butter)}
  .g-rec{font:700 14px var(--mono);color:var(--mint)}
  .g-flash{position:absolute;left:50%;top:40%;transform:translate(-50%,-50%);font:800 22px Unbounded,sans-serif;color:var(--butter);pointer-events:none;animation:gfl .7s ease-out forwards;white-space:nowrap;z-index:3;text-shadow:2px 2px 0 #050a16}
  @keyframes gfl{0%{opacity:0;transform:translate(-50%,-30%) scale(.8)}20%{opacity:1}100%{opacity:0;transform:translate(-50%,-90%)}}
  .g-stage{position:relative}
  /* bug squash */
  .bug-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;font:13px var(--mono)}
  @media(min-width:560px){.bug-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
  .cell{all:unset;cursor:crosshair;position:relative;display:flex;align-items:center;gap:8px;min-height:52px;padding:6px 10px;border-radius:6px;background:#111a30;border:1px solid var(--line);color:#cbd5e1;overflow:hidden;user-select:none;-webkit-tap-highlight-color:transparent}
  .cell:focus-visible{outline:3px solid var(--blue2)}
  .cell .ln{color:var(--dim);font-size:11px;flex:none;width:16px;text-align:right}
  .cell code{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:12px}
  .cell .crit{position:absolute;right:8px;top:50%;font-size:26px;transform:translateY(-50%) scale(0);transition:transform .12s}
  .cell[data-t] .crit{transform:translateY(-50%) scale(1)}
  .cell[data-t=bug]{background:#2a1520;border-color:var(--coral)}
  .cell[data-t=feat]{background:#122a26;border-color:var(--mint)}
  .cell.hit{animation:ghit .25s}
  @keyframes ghit{50%{transform:scale(.95)}}
  .g-hint{font:12px var(--mono);color:var(--dim);text-align:center;margin:12px 0 0}
  /* type sprint */
  .ts-snip{font:clamp(15px,2.6vw,19px)/1.6 var(--mono);padding:18px;border-radius:8px;background:#111a30;border:1px solid var(--line);overflow-wrap:anywhere;cursor:text;min-height:90px}
  .ts-snip span{border-bottom:2px solid transparent}
  .ts-snip .ok{color:var(--mint)}.ts-snip .bad{color:#1a0d0a;background:var(--coral);border-radius:2px}
  .ts-snip .cur{border-bottom-color:var(--butter);animation:blink 1s steps(1) infinite}
  .ts-in{width:100%;margin-top:12px;padding:12px 14px;border-radius:8px;border:1px solid var(--line);background:#0b1222;color:var(--ink);font:15px var(--mono);outline:none}
  .ts-in:focus{border-color:var(--blue2)}
  /* bit flip */
  .bf-target{text-align:center;font:900 clamp(44px,10vw,72px)/1 Unbounded,sans-serif;color:var(--butter);margin:4px 0 6px}
  .bf-now{text-align:center;font:14px var(--mono);color:var(--mute);margin-bottom:16px}
  .bf-now b{color:var(--ink)}
  .bf-bits{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:6px}
  .bit{all:unset;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px 0 8px;border-radius:8px;background:#111a30;border:1px solid var(--line);font:800 clamp(20px,5vw,30px) var(--mono);color:var(--dim);user-select:none;-webkit-tap-highlight-color:transparent;transition:background .1s}
  .bit small{font:600 10px var(--mono);color:var(--dim)}
  .bit[aria-pressed=true]{background:var(--sky);color:#0f172a;border-color:var(--sky)}.bit[aria-pressed=true] small{color:#0f172a}
  .bit:focus-visible{outline:3px solid var(--blue2)}
  .bf-ok{animation:bfok .4s}
  @keyframes bfok{50%{background:var(--mint)}}
  /* stack */
  .st-wrap{position:relative;border-radius:8px;overflow:hidden;border:1px solid var(--line);background:#0b1222;max-width:420px;margin:0 auto;touch-action:manipulation}
  .st-wrap canvas{display:block;width:100%;height:auto;cursor:pointer}
  `;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  let api = null, cur = null, keyH = null;

  // rAF loop with clamped delta (pauses naturally when the tab is hidden)
  const loop = fn => {
    let last = performance.now(), id = 0, on = true;
    const f = t => { if (!on) return; const dt = Math.max(0, Math.min(.05, (t - last) / 1000)); last = Math.max(last, t); if (fn(dt) === false) return; id = requestAnimationFrame(f); };
    id = requestAnimationFrame(f);
    return () => { on = false; cancelAnimationFrame(id); };
  };
  const flash = (host, text, color) => { const d = document.createElement('div'); d.className = 'g-flash'; d.textContent = text; if (color) d.style.color = color; host.appendChild(d); setTimeout(() => d.remove(), 720); };
  const onKey = fn => { if (keyH) api.dialog.removeEventListener('keydown', keyH); keyH = fn; if (fn) api.dialog.addEventListener('keydown', fn); };

  const stop = () => { if (cur) { try { cur(); } catch (e) {} cur = null; } onKey(null); };
  const meta = id => api.meta.find(g => g.id === id);

  const HOW = {
    bugs:['Click or tap 🐛 bugs as they pop up in the code. Chain hits for a combo multiplier.', 'Squashing a ✨ feature costs points. 30 seconds.', 'mouse · touch · Tab + Enter'],
    type:['Type each one-liner exactly. Mistakes turn red, so fix them to move on.', 'Three rounds. Score = words per minute.', 'keyboard (works on phones too)'],
    bits:['Turn bits on and off until the binary equals the target number.', 'The clock gets shorter every level. Watch out for hex rounds (0x…).', 'tap a bit · keys 1–8 toggle bits left→right'],
    stack:['Each layer of the stack slides across. Drop it on top of the last one.', 'Overhang gets sliced off. Miss completely and the stack overflows.', 'tap / click · Space · Enter']
  };

  const intro = id => {
    stop();
    const m = meta(id), best = api.best(id);
    api.body.innerHTML = `<div class="g-intro"><div class="ic" aria-hidden="true">${m.k}</div><h3>${esc(m.n)}</h3>${HOW[id].slice(0, 2).map(t => `<p>${esc(t)}</p>`).join('')}<p class="keys">controls: ${esc(HOW[id][2])}</p><p class="keys">best on this device: ${best != null ? esc(best) + ' ' + m.unit : 'none yet'}</p><div class="g-row"><button class="btn hot" type="button" data-start>▶ start</button></div></div>`;
    const b = api.body.querySelector('[data-start]'); b.focus();
    b.onclick = () => run(id);
  };

  const end = (id, score, line) => {
    stop();
    const m = meta(id), prev = api.best(id), isNew = api.save(id, score);
    const shareText = `I scored ${line} on ${m.n} in the iTech v5.0 arcade 🎮 while waiting for the iTech 5th anniversary launch. Beat that!`;
    api.body.innerHTML = `<div class="g-end" role="status"><p class="keys" style="font:12px var(--mono);color:var(--dim)">process exited with score</p><div class="g-big">${esc(score)}</div><h3>${esc(line)}</h3><p class="g-rec">${isNew && prev != null ? '🏆 NEW HIGH SCORE (was ' + esc(prev) + ')' : isNew ? '🏆 first score saved' : 'best: ' + esc(prev) + ' ' + m.unit}</p><div class="g-row"><button class="btn hot" type="button" data-again>↻ play again</button><a class="btn wa" href="${esc(api.shareUrl(shareText))}" target="_blank" rel="noopener">share --whatsapp</a><button class="btn soft" type="button" data-close>exit</button></div></div>`;
    if (isNew && prev != null) api.party(140);
    const a = api.body.querySelector('[data-again]'); a.focus(); a.onclick = () => run(id);
  };

  const run = id => { stop(); api.body.innerHTML = ''; cur = GAMES[id](api.body, (score, line) => end(id, score, line)); };

  /* ======================= 1. BUG SQUASH ======================= */
  const LINES = ['const club = "iTech";', 'if (bugs) squash();', 'for (let y = 1; y <= 5; y++)', 'npm run party', 'git push origin main', 'return happiness;', 'while (!launched) wait();', 'SELECT fun FROM life;', 'sudo apt install pizza', 'print("hello zetech")', 'await deploy("v5.0");', '// TODO: sleep'];
  const bugs = (root, done) => {
    root.innerHTML = `<div class="g-hud"><span>score <b data-s>0</b></span><span>combo <b data-c>x1</b></span><span>time <b data-t>30.0</b>s</span></div><div class="g-bar"><i data-bar></i></div><div class="g-stage"><div class="bug-grid">${LINES.map((l, i) => `<button class="cell" type="button" data-i="${i}" aria-label="line ${i + 1}: clean"><span class="ln">${i + 1}</span><code>${esc(l)}</code><span class="crit" aria-hidden="true"></span></button>`).join('')}</div></div><p class="g-hint">squash 🐛 · spare ✨ (it's a feature, not a bug)</p>`;
    const cells = [...root.querySelectorAll('.cell')], stage = root.querySelector('.g-stage');
    const S = root.querySelector('[data-s]'), C = root.querySelector('[data-c]'), T = root.querySelector('[data-t]'), BAR = root.querySelector('[data-bar]');
    const state = cells.map(() => ({t:null, ttl:0}));
    const DUR = 30, slow = api.reduced ? 1.35 : 1;
    let time = DUR, score = 0, combo = 1, spawnIn = .6, squashed = 0, oops = 0;
    const set = (i, t, ttl) => { state[i] = {t, ttl}; const c = cells[i]; if (t) { c.dataset.t = t; c.querySelector('.crit').textContent = t === 'bug' ? '🐛' : '✨'; c.setAttribute('aria-label', `line ${i + 1}: ${t === 'bug' ? 'BUG, squash it' : 'feature, leave it'}`); } else { delete c.dataset.t; c.setAttribute('aria-label', `line ${i + 1}: clean`); } };
    const hud = () => { S.textContent = score; C.textContent = 'x' + combo; };
    root.querySelector('.bug-grid').addEventListener('click', e => {
      const c = e.target.closest('.cell'); if (!c) return; const i = +c.dataset.i, s = state[i];
      c.classList.remove('hit'); void c.offsetWidth; c.classList.add('hit');
      if (s.t === 'bug') { const pts = 10 * combo; score += pts; squashed++; combo = Math.min(5, combo + 1); flash(stage, `+${pts}`, 'var(--mint)'); set(i, null); }
      else if (s.t === 'feat') { score = Math.max(0, score - 15); oops++; combo = 1; flash(stage, "that was a feature! -15", 'var(--coral)'); set(i, null); }
      else combo = 1;
      hud();
    });
    return loop(dt => {
      time -= dt; const p = 1 - time / DUR;
      T.textContent = Math.max(0, time).toFixed(1); BAR.style.transform = `scaleX(${Math.max(0, time / DUR)})`;
      state.forEach((s, i) => { if (s.t) { s.ttl -= dt; if (s.ttl <= 0) { if (s.t === 'bug') combo = 1; set(i, null); hud(); } } });
      spawnIn -= dt;
      if (spawnIn <= 0) {
        const free = state.map((s, i) => s.t ? -1 : i).filter(i => i >= 0);
        if (free.length) set(pick(free), Math.random() < .22 ? 'feat' : 'bug', (1.5 - p * .7) * slow);
        spawnIn = (0.85 - p * .5) * slow * rnd(.7, 1.2);
      }
      if (time <= 0) { setTimeout(() => done(score, `${score} pts · ${squashed} bugs squashed${oops ? ' · ' + oops + ' features harmed' : ''}`)); return false; }
    });
  };

  /* ======================= 2. TYPE SPRINT ======================= */
  const SNIPS = ['git commit -m "ship it"', "console.log('hello iTech');", 'SELECT * FROM members;', 'pip install happiness', 'npm run build && npm run deploy', 'docker run -it itech:v5', 'for i in range(5): party()', 'git push --force-with-love', 'ssh guest@itechcommunity.com', 'const age = 2026 - 2021;', 'kubectl scale club --replicas=500', 'echo "happy 5th" > /dev/itech', 'while (true) { learn(); }', 'chmod +x ./next-five-years.sh'];
  const type = (root, done) => {
    const rounds = [...SNIPS].sort(() => Math.random() - .5).slice(0, 3);
    root.innerHTML = `<div class="g-hud"><span>round <b data-r>1</b>/3</span><span>wpm <b data-w>0</b></span><span>accuracy <b data-a>100</b>%</span></div><div class="g-stage"><div class="ts-snip" data-snip aria-hidden="true"></div><label class="sr" for="tsIn">Type the code shown</label><input class="ts-in" id="tsIn" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="start typing…"></div><p class="g-hint">timer starts on your first key · paste is disabled, nice try</p>`;
    const snip = root.querySelector('[data-snip]'), inp = root.querySelector('.ts-in'), stage = root.querySelector('.g-stage');
    const R = root.querySelector('[data-r]'), Wd = root.querySelector('[data-w]'), A = root.querySelector('[data-a]');
    let r = 0, t0 = 0, doneChars = 0, keys = 0, errs = 0, prev = '', tm = 0, fin = false;
    const target = () => rounds[r];
    const paint = () => {
      const t = target(), v = inp.value;
      snip.innerHTML = [...t].map((ch, j) => `<span class="${j < v.length ? (v[j] === ch ? 'ok' : 'bad') : ''}${j === v.length ? ' cur' : ''}">${ch === ' ' ? '&nbsp;' : esc(ch)}</span>`).join('') + (v.length >= t.length ? '<span class="cur">&nbsp;</span>' : '');
      snip.setAttribute('aria-label', t);
    };
    const wpm = () => { const min = (performance.now() - t0) / 60000; const good = [...inp.value].filter((c, j) => c === target()[j]).length; return t0 && min > 0 ? Math.round(((doneChars + good) / 5) / min) : 0; };
    const acc = () => keys ? Math.max(0, Math.round(100 * (keys - errs) / keys)) : 100;
    inp.addEventListener('paste', e => { e.preventDefault(); flash(stage, 'no pasting 🙃', 'var(--coral)'); });
    inp.addEventListener('input', () => {
      if (fin) return;
      if (!t0) { t0 = performance.now(); tm = setInterval(() => { Wd.textContent = wpm(); }, 250); }
      const v = inp.value, t = target();
      if (v.length > prev.length) { const added = v.slice(prev.length); for (let k = 0; k < added.length; k++) { keys++; if (added[k] !== t[prev.length + k]) errs++; } }
      prev = v; paint(); A.textContent = acc();
      if (v === t) {
        doneChars += t.length; r++;
        if (r >= rounds.length) { fin = true; clearInterval(tm); const min = Math.max(1 / 60, (performance.now() - t0) / 60000), w = Math.min(300, Math.round((doneChars / 5) / min)); setTimeout(() => done(w, `${w} WPM · ${acc()}% accuracy`), 250); return; }
        flash(stage, `round ${r + 1}!`); inp.value = ''; prev = ''; R.textContent = r + 1; paint();
      }
    });
    snip.addEventListener('click', () => inp.focus());
    paint(); setTimeout(() => inp.focus(), 30);
    return () => clearInterval(tm);
  };

  /* ======================= 3. BIT FLIP ======================= */
  const bits = (root, done) => {
    root.innerHTML = `<div class="g-hud"><span>level <b data-l>1</b></span><span>mode <b data-m>dec</b></span><span>time <b data-t>0</b>s</span></div><div class="g-bar"><i data-bar></i></div><div class="g-stage"><p class="sr" aria-live="assertive" data-say></p><div class="bf-target" data-target>0</div><div class="bf-now" data-now></div><div class="bf-bits">${[128, 64, 32, 16, 8, 4, 2, 1].map((v, i) => `<button class="bit" type="button" data-v="${v}" aria-pressed="false" aria-label="bit worth ${v}">0<small>${v}</small></button>`).join('')}</div></div><p class="g-hint">keys 1–8 flip bits left → right</p>`;
    const btns = [...root.querySelectorAll('.bit')], stage = root.querySelector('.g-stage');
    const L = root.querySelector('[data-l]'), M = root.querySelector('[data-m]'), T = root.querySelector('[data-t]'), BAR = root.querySelector('[data-bar]'), TG = root.querySelector('[data-target]'), NOW = root.querySelector('[data-now]'), SAY = root.querySelector('[data-say]');
    let lvl = 1, tgt = 0, hex = false, time = 0, limit = 0, val = 0, busy = false;
    const slow = api.reduced ? 1.5 : 1;
    const h2 = n => '0x' + n.toString(16).toUpperCase().padStart(2, '0');
    const showNow = () => { const b = val.toString(2).padStart(8, '0'); NOW.innerHTML = `0b<b>${b.slice(0, 4)}_${b.slice(4)}</b> = <b>${val}</b> = <b>${h2(val)}</b>`; };
    const next = () => {
      const max = lvl <= 3 ? 15 : lvl <= 6 ? 63 : 255;
      do { tgt = 1 + Math.floor(Math.random() * max); } while (tgt === val);
      hex = lvl % 3 === 0;
      btns.forEach(b => { b.setAttribute('aria-pressed', 'false'); b.firstChild.nodeValue = '0'; }); val = 0;
      TG.textContent = hex ? h2(tgt) : tgt; M.textContent = hex ? 'hex' : 'dec'; L.textContent = lvl;
      limit = Math.max(6, 16 - lvl) * slow; time = limit; showNow(); busy = false;
      SAY.textContent = `Level ${lvl}. Make ${hex ? 'hex ' + h2(tgt) : tgt}.`;
    };
    const flip = b => {
      if (busy) return; const on = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', on); b.firstChild.nodeValue = on ? '1' : '0';
      val = btns.reduce((s, x) => s + (x.getAttribute('aria-pressed') === 'true' ? +x.dataset.v : 0), 0); showNow();
      if (val === tgt) { busy = true; stage.classList.remove('bf-ok'); void stage.offsetWidth; stage.classList.add('bf-ok'); flash(stage, pick(['ACK ✔', '200 OK', 'bitwise genius', 'compiled!', '0 errors']), 'var(--mint)'); lvl++; setTimeout(next, 450); }
    };
    root.querySelector('.bf-bits').addEventListener('click', e => { const b = e.target.closest('.bit'); if (b) flip(b); });
    onKey(e => { const n = +e.key; if (n >= 1 && n <= 8) { e.preventDefault(); flip(btns[n - 1]); } });
    next();
    return loop(dt => {
      if (busy) return;
      time -= dt; T.textContent = Math.max(0, time).toFixed(1); BAR.style.transform = `scaleX(${Math.max(0, time / limit)})`;
      if (time <= 0) { const n = lvl - 1; setTimeout(() => done(n, `${n} level${n === 1 ? '' : 's'} · target was ${hex ? h2(tgt) + ' = ' : ''}0b${tgt.toString(2).padStart(8, '0')}`)); return false; }
    });
  };

  /* ======================= 4. STACK OVERFLOW ======================= */
  const LAYERS = ['HTML', 'CSS', 'JavaScript', 'TypeScript', 'React', 'Node.js', 'REST API', 'GraphQL', 'PostgreSQL', 'Redis', 'Docker', 'Kubernetes', 'CI/CD', 'AWS', 'Terraform', 'Monitoring', 'AI agent', 'Coffee', '???'];
  const PAL = ['#ff6b57', '#ffd166', '#7dd3fc', '#a7f3d0', '#f9a8d4', '#c4b5fd', '#fdba74'];
  const stack = (root, done) => {
    root.innerHTML = `<div class="g-hud"><span>height <b data-h>0</b></span><span>perfect <b data-p>0</b></span><span>layer <b data-n>${LAYERS[1]}</b></span></div><div class="g-stage st-wrap"><canvas width="360" height="480" aria-label="Stack game. Press space or tap to drop the moving layer."></canvas></div><p class="g-hint">tap · click · space · enter</p>`;
    const cv = root.querySelector('canvas'), stage = root.querySelector('.g-stage'), ctx = cv.getContext('2d');
    const Hh = root.querySelector('[data-h]'), Pp = root.querySelector('[data-p]'), Nn = root.querySelector('[data-n]');
    const W = 360, H = 480, BH = 30, r = window.devicePixelRatio || 1;
    cv.width = W * r; cv.height = H * r; ctx.setTransform(r, 0, 0, r, 0, 0);
    const tower = [{x:W * .2, w:W * .6}];
    let mv = {x:0, w:W * .6, dir:1}, speed = (api.reduced ? 120 : 170), cam = 0, perfect = 0, debris = [], over = false, fall = null;
    const yOf = i => H - 40 - (i + 1) * BH + cam;
    const spawn = () => { const top = tower[tower.length - 1]; mv = {x:tower.length % 2 ? 0 : W - top.w, w:top.w, dir:tower.length % 2 ? 1 : -1}; Nn.textContent = LAYERS[tower.length % LAYERS.length]; };
    const drop = () => {
      if (over) return;
      const top = tower[tower.length - 1], L = Math.max(mv.x, top.x), R = Math.min(mv.x + mv.w, top.x + top.w), ov = R - L;
      if (ov <= 0) { over = true; fall = {x:mv.x, w:mv.w, y:yOf(tower.length), vy:0}; const n = tower.length - 1; setTimeout(() => done(n, `stack overflowed at ${n} layer${n === 1 ? '' : 's'}${perfect ? ' · ' + perfect + ' perfect' : ''}`), 900); flash(stage, 'StackOverflowError', 'var(--coral)'); return; }
      if (Math.abs(mv.x - top.x) < 4) { tower.push({x:top.x, w:top.w}); perfect++; Pp.textContent = perfect; flash(stage, 'PERFECT', 'var(--mint)'); }
      else {
        tower.push({x:L, w:ov});
        const cutX = mv.x < top.x ? mv.x : R, cutW = mv.w - ov;
        debris.push({x:cutX, w:cutW, y:yOf(tower.length - 1), vy:0, c:PAL[(tower.length - 1) % PAL.length]});
      }
      Hh.textContent = tower.length - 1; speed *= 1.035; spawn();
    };
    cv.addEventListener('pointerdown', e => { e.preventDefault(); drop(); });
    onKey(e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) drop(); } });
    spawn();
    const label = (t, x, y, w) => { if (w < 46) return; ctx.fillStyle = 'rgba(15,23,42,.85)'; ctx.font = '600 12px "JetBrains Mono", monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, x + w / 2, y + BH / 2 + 1, w - 8); };
    const block = (x, y, w, c) => { ctx.fillStyle = '#050a16'; ctx.fillRect(x + 3, y + 3, w, BH - 2); ctx.fillStyle = c; ctx.fillRect(x, y, w, BH - 2); };
    return loop(dt => {
      if (!over) { mv.x += mv.dir * speed * dt; if (mv.x + mv.w * .5 > W && mv.dir > 0) mv.dir = -1; if (mv.x + mv.w * .5 < 0 && mv.dir < 0) mv.dir = 1; }
      const want = Math.max(0, (tower.length - 10) * BH); cam += (want - cam) * Math.min(1, dt * 6);
      ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(125,211,252,.06)'; ctx.lineWidth = 1;
      for (let gx = 0; gx <= W; gx += 24) { ctx.beginPath(); ctx.moveTo(gx + .5, 0); ctx.lineTo(gx + .5, H); ctx.stroke(); }
      for (let gy = (cam % 24); gy <= H; gy += 24) { ctx.beginPath(); ctx.moveTo(0, gy + .5); ctx.lineTo(W, gy + .5); ctx.stroke(); }
      ctx.fillStyle = '#2a3a5e'; ctx.fillRect(0, H - 40 + cam, W, 40);
      ctx.fillStyle = '#6b7a99'; ctx.font = '11px "JetBrains Mono", monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('// bare metal', 10, H - 20 + cam);
      tower.forEach((b, i) => { const y = yOf(i); if (y > H || y < -BH) return; block(b.x, y, b.w, PAL[i % PAL.length]); label(LAYERS[i % LAYERS.length], b.x, y, b.w); });
      debris = debris.filter(d => d.y < H + 40); debris.forEach(d => { d.vy += 900 * dt; d.y += d.vy * dt; ctx.globalAlpha = .7; block(d.x, d.y, d.w, d.c); ctx.globalAlpha = 1; });
      if (!over) { const y = yOf(tower.length); block(mv.x, y, mv.w, PAL[tower.length % PAL.length]); label(LAYERS[tower.length % LAYERS.length], mv.x, y, mv.w); }
      else if (fall) { fall.vy += 900 * dt; fall.y += fall.vy * dt; block(fall.x, fall.y, fall.w, PAL[tower.length % PAL.length]); }
    });
  };

  const GAMES = {bugs, type, bits, stack};

  window.ITECH_GAMES = {
    open(id, a) {
      api = a; if (!GAMES[id]) return;
      api.title.textContent = `~/arcade/${id}.exe — ${meta(id).n}`;
      if (!api.dialog.open) api.dialog.showModal();
      intro(id);
    },
    stop
  };
})();
