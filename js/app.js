/* ChemLab Quest: game logic */
(() => {
  const $ = sel => document.querySelector(sel);
  const F = Chem.fmt;

  const state = {
    mode: 'inorganic',      // 'inorganic' | 'organic'
    exam: false,
    round: 0,
    score: 0,
    sample: null,
    log: [],
    done: new Set(),
    hints: 0,
    finished: false,
    busy: false
  };

  /* ---------------- helpers ---------------- */
  const tests = () => state.mode === 'inorganic' ? INORGANIC_TESTS : ORGANIC_TESTS;
  const cats = () => state.mode === 'inorganic' ? INORGANIC_CATEGORIES : ORGANIC_CATEGORIES;
  const testById = id => tests().find(t => t.id === id);

  function toast(msg, ms = 2600) {
    const t = $('#toast');
    t.innerHTML = msg;
    t.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(() => { t.hidden = true; }, ms);
  }

  function sampleCode() {
    const L = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    return L[Math.floor(Math.random() * L.length)] + '-' + (100 + Math.floor(Math.random() * 900));
  }

  /* ---------------- rounds ---------------- */
  function newRound() {
    state.round++;
    state.sample = state.mode === 'inorganic' ? randomSalt() : randomCompound();
    state.sample.code = sampleCode();
    state.log = [];
    state.done = new Set();
    state.hints = 0;
    state.finished = false;
    $('#free-notes').value = '';
    renderHUD();
    renderSample();
    renderShelf();
    renderNotes();
    $('#tube').innerHTML = Tube.empty();
    $('#smell').hidden = true;
    $('#obs-card').innerHTML = `<div class="obs-empty"><div class="big">👈</div>
      <p>Pick a test from the shelf to begin.<br>Tip: start with the <b>preliminary tests</b>, then follow the flowchart.</p></div>`;
  }

  function setMode(mode) {
    if (mode === state.mode && state.sample) return;
    if (state.sample && state.log.length && !state.finished && !state.forced) {
      return ask('Switching mode starts a new round and you will lose this one. Continue?', () => { state.forced = true; setMode(mode); });
    }
    state.forced = false;
    state.mode = mode;
    document.querySelectorAll('.tab').forEach(b => b.classList.toggle('active', b.dataset.mode === mode));
    newRound();
  }

  /* ---------------- rendering ---------------- */
  function renderHUD() {
    $('#hud-round').textContent = state.round;
    $('#hud-score').textContent = state.score;
    $('#exam-label').textContent = state.exam ? 'Exam' : 'Practice';
  }

  function renderSample() {
    const inorg = state.mode === 'inorganic';
    $('#sample-kicker').textContent = inorg ? 'Unknown salt' : 'Unknown organic compound';
    $('#sample-id').textContent = 'Sample ' + state.sample.code;
    $('#sample-goal').innerHTML = inorg
      ? 'Goal: identify the <b>cation</b> and the <b>anion</b>.'
      : 'Goal: identify the <b>functional group</b> (bonus: name the compound).';
    $('#bottle').className = 'bottle ' + (inorg ? 'salt' : 'organic');
  }

  function renderShelf() {
    const html = cats().map((c, i) => {
      const items = tests().filter(t => t.cat === c.id).map(t => {
        const n = state.log.filter(l => l.id === t.id).length;
        return `<button class="test-btn ${n ? 'done' : ''}" data-test="${t.id}">
            <span class="tname">${F(t.name)}</span>
            ${n ? `<span class="tick">✔${n > 1 ? '×' + n : ''}</span>` : ''}
          </button>`;
      }).join('');
      return `<details class="shelf-cat" ${i < 2 || state.openCats?.has(c.id) ? 'open' : ''} data-cat="${c.id}">
          <summary>${c.icon} ${F(c.title)}</summary>
          <div class="shelf-items">${items}</div>
        </details>`;
    }).join('');
    const top = $('#shelf').scrollTop;
    $('#shelf').innerHTML = html;
    $('#shelf').scrollTop = top;
  }

  function renderNotes() {
    const ol = $('#notes');
    if (!state.log.length) {
      ol.innerHTML = '<li class="note-empty">No tests yet. Your results will appear here.</li>';
      return;
    }
    ol.innerHTML = state.log.map((l, i) => `
      <li class="note">
        <div class="note-head"><span class="note-num">${i + 1}</span> ${F(l.name)}</div>
        <div class="note-obs"><b>Obs:</b> ${F(l.obs)}</div>
        ${!state.exam ? `<div class="note-inf"><b>Inf:</b> ${F(l.inf)}</div>` : ''}
        <input class="note-input" data-i="${i}" placeholder="Your inference…" value="${(l.mine || '').replace(/"/g, '&quot;')}">
      </li>`).join('');
    ol.scrollTop = ol.scrollHeight;
  }

  /* ---------------- performing a test ---------------- */
  function perform(id) {
    if (state.busy) return;
    if (state.finished) { toast('This round is over. Start a <b>New Round</b>! 🔄'); return; }
    const t = testById(id);
    const r = t.run(state.sample);
    state.busy = true;

    // remember which shelf sections are open so they stay open
    state.openCats = new Set([...document.querySelectorAll('.shelf-cat[open]')].map(d => d.dataset.cat));

    // animation: reset the tube, drop the reagent, then show the result
    const wrap = $('#tube-wrap');
    $('#smell').hidden = true;
    $('#tube').innerHTML = Tube.render(startVis(r.vis));
    wrap.classList.remove('dropping'); void wrap.offsetWidth; wrap.classList.add('dropping');
    if (window.innerWidth <= 760) $('.bench').scrollIntoView({ behavior: 'smooth', block: 'start' });
    $('#obs-card').innerHTML = `<div class="obs-title">${F(t.name)}</div>
      <div class="obs-proc"><b>Procedure:</b> ${F(t.proc)}</div>
      <div class="obs-wait">⏳ Reacting…</div>`;

    setTimeout(() => {
      wrap.classList.remove('dropping');
      $('#tube').innerHTML = Tube.render(r.vis);
      $('#tube').classList.remove('pop'); void $('#tube').offsetWidth; $('#tube').classList.add('pop');
      if (r.vis.smell) { $('#smell').innerHTML = '👃 ' + F(r.vis.smell); $('#smell').hidden = false; }
      showObservation(t, r);
      state.log.push({ id, name: t.name, obs: r.obs, inf: r.inf, mine: '' });
      state.done.add(id);
      renderShelf();
      renderNotes();
      state.busy = false;
    }, 750);
  }

  // what the tube looks like before the reagent reacts
  function startVis(v) {
    if (v.view === 'dish') return v;
    const s = state.sample;
    if (state.mode === 'inorganic') {
      return v.solid ? { solid: s.C.solidHex, liquid: v.liquid && v.level ? v.liquid : null, level: v.level, heat: v.heat }
                     : { liquid: s.C.soln, level: v.level, layered: v.layered };
    }
    return s.liquid ? { liquid: s.hex } : { solid: s.hex, liquid: null };
  }

  function showObservation(t, r) {
    $('#obs-card').innerHTML = `
      <div class="obs-title">${F(t.name)}</div>
      <div class="obs-proc"><b>Procedure:</b> ${F(t.proc)}</div>
      <div class="obs-box"><div class="lbl">👀 Observation</div><div>${F(r.obs)}</div></div>
      ${state.exam
        ? `<div class="obs-box exam"><div class="lbl">🧠 Inference</div><div>Hidden in Exam mode. Write it in your notepad!</div></div>`
        : `<div class="obs-box inf"><div class="lbl">🧠 Inference</div><div>${F(r.inf)}</div></div>`}
    `;
  }

  /* ---------------- hints ---------------- */
  function nextHint() {
    const s = state.sample, done = state.done;
    const firstUndone = list => list.find(id => !done.has(id));

    if (state.mode === 'inorganic') {
      const prelim = firstUndone(['p-colour', 'p-sol', 'p-odour']);
      if (prelim) return prelim;
      const a = firstUndone(ANION_PATH[s.a]);
      const c = firstUndone(CATION_PATH[s.c]);
      // alternate: anion first, then cation
      return a || c || null;
    }
    // organic: screening tests in flowchart order until the true group's
    // screening test, then the confirming path for that group
    const path = ORGANIC_PATH[s.group];
    const pre = firstUndone(['o-phys', 'o-water', 'o-kmno4']);
    if (pre) return pre;
    for (const id of ORGANIC_SCREEN) {
      if (id === path[0]) break;
      if (!done.has(id)) return id;
    }
    return firstUndone(path);
  }

  function hint() {
    if (state.finished) { toast('Round over. Start a new one! 🔄'); return; }
    const id = nextHint();
    if (!id) { toast('🎉 You already have enough evidence. <b>Submit your answer!</b>'); return; }
    state.hints++;
    const t = testById(id);
    const cat = cats().find(c => c.id === t.cat);
    toast(`💡 Try the <b>${F(t.name)}</b> (${F(cat.title)}). <small>(−10 pts)</small>`, 4200);
    const det = document.querySelector(`.shelf-cat[data-cat="${t.cat}"]`);
    if (det) det.open = true;
    const btn = document.querySelector(`[data-test="${id}"]`);
    if (btn) {
      btn.scrollIntoView({ behavior: 'smooth', block: 'center' });
      btn.classList.remove('glow'); void btn.offsetWidth; btn.classList.add('glow');
    }
  }

  /* ---------------- modal ---------------- */
  function openModal(html, cls = '') {
    $('#modal-box').className = 'modal-box ' + cls;
    $('#modal-box').innerHTML = html;
    $('#modal').hidden = false;
  }
  function closeModal() { $('#modal').hidden = true; }

  // in-game yes/no dialog (browser confirm() is blocked in some embeds)
  function ask(msg, onYes) {
    state.onYes = onYes;
    openModal(`<h2>🤔 Are you sure?</h2><p>${msg}</p>
      <div class="modal-actions"><button class="btn btn-ghost" data-close>No</button>
      <button class="btn btn-yellow" id="ask-yes">Yes</button></div>`, 'ask');
  }

  /* ---------------- answer ---------------- */
  function openAnswer() {
    if (state.finished) { toast('Round over. Start a new one! 🔄'); return; }
    if (!state.log.length && !state.forced) return ask("You haven't done any tests yet. Guess anyway?", () => { state.forced = true; openAnswer(); });
    state.forced = false;

    if (state.mode === 'inorganic') {
      const cBtns = Object.values(CATIONS).map(c => `<button class="pick" data-kind="c" data-key="${c.key}">${F(c.sym)}<small>${c.name}</small></button>`).join('');
      const aBtns = Object.values(ANIONS).map(a => `<button class="pick" data-kind="a" data-key="${a.key}">${F(a.sym)}<small>${a.name}</small></button>`).join('');
      openModal(`
        <h2>🎯 Identify the salt</h2>
        <h3>Cation</h3><div class="pick-grid">${cBtns}</div>
        <h3>Anion</h3><div class="pick-grid">${aBtns}</div>
        <div class="preview" id="preview">Select a cation and an anion.</div>
        <div class="modal-actions">
          <button class="btn btn-ghost" data-close>Cancel</button>
          <button class="btn btn-green" id="confirm-answer" disabled>Submit</button>
        </div>`, 'answer');
    } else {
      const gBtns = Object.values(FUNCTIONAL_GROUPS).map(g => `<button class="pick" data-kind="g" data-key="${g.key}">${F(g.sym)}<small>${g.name}</small></button>`).join('');
      const cBtns = Object.values(COMPOUNDS).map(c => `<button class="pick small" data-kind="o" data-key="${c.key}">${c.name}<small>${F(c.formula)}</small></button>`).join('');
      openModal(`
        <h2>🎯 Identify the compound</h2>
        <h3>Functional group</h3><div class="pick-grid">${gBtns}</div>
        <h3>Bonus: which compound? <small>(optional, +25)</small></h3><div class="pick-grid">${cBtns}</div>
        <div class="preview" id="preview">Select a functional group.</div>
        <div class="modal-actions">
          <button class="btn btn-ghost" data-close>Cancel</button>
          <button class="btn btn-green" id="confirm-answer" disabled>Submit</button>
        </div>`, 'answer');
    }
    state.answer = {};
  }

  function onPick(btn) {
    const kind = btn.dataset.kind, key = btn.dataset.key;
    if (kind === 'o' && state.answer.o === key) { delete state.answer.o; btn.classList.remove('sel'); }
    else {
      document.querySelectorAll(`.pick[data-kind="${kind}"]`).forEach(b => b.classList.toggle('sel', b === btn));
      state.answer[kind] = key;
    }
    const p = $('#preview'), ok = $('#confirm-answer');
    if (state.mode === 'inorganic') {
      const { c, a } = state.answer;
      if (c && a) {
        const bad = EXCLUDED_SALTS[`${c}-${a}`];
        p.innerHTML = `Your answer: <b>${F(saltFormula(c, a))}</b> · ${saltName(c, a)}` +
          (bad ? `<div class="warn">⚠️ Note: ${F(bad)}, so it would not be given as an unknown.</div>` : '');
        ok.disabled = false;
      } else p.textContent = 'Select a cation and an anion.';
    } else {
      const g = state.answer.g;
      if (g) {
        p.innerHTML = `Your answer: <b>${FUNCTIONAL_GROUPS[g].name}</b> (${F(FUNCTIONAL_GROUPS[g].sym)})` +
          (state.answer.o ? ` · ${COMPOUNDS[state.answer.o].name}` : '');
        ok.disabled = false;
      }
    }
  }

  function submitAnswer() {
    const s = state.sample, n = state.log.length, ans = state.answer;
    let base = 0, bonus = 0, parts = [], allRight = false, stars = 0;

    if (state.mode === 'inorganic') {
      const cOK = ans.c === s.c, aOK = ans.a === s.a;
      base = (cOK ? 50 : 0) + (aOK ? 50 : 0);
      allRight = cOK && aOK;
      if (allRight) bonus = Math.max(0, 30 - 3 * Math.max(0, n - 10));
      parts.push(row('Cation', cOK, F(CATIONS[ans.c].sym), F(s.C.sym) + ' ' + s.C.name));
      parts.push(row('Anion', aOK, F(ANIONS[ans.a].sym), F(s.A.sym) + ' ' + s.A.name));
      stars = allRight ? (state.hints === 0 ? 3 : 2) : (cOK || aOK ? 1 : 0);
    } else {
      const gOK = ans.g === s.group, oOK = ans.o === s.key;
      base = gOK ? 100 : 0;
      allRight = gOK;
      if (gOK) bonus = Math.max(0, 30 - 3 * Math.max(0, n - 8)) + (oOK ? 25 : 0);
      parts.push(row('Functional group', gOK, FUNCTIONAL_GROUPS[ans.g].name, FUNCTIONAL_GROUPS[s.group].name + ' (' + F(FUNCTIONAL_GROUPS[s.group].sym) + ')'));
      if (ans.o) parts.push(row('Compound (bonus)', oOK, COMPOUNDS[ans.o].name, s.name));
      stars = gOK ? (state.hints === 0 ? 3 : 2) : 0;
    }

    const hintPen = state.hints * 10;
    const mult = state.exam ? 1.5 : 1;
    const pts = Math.max(0, Math.round((base + bonus - hintPen) * mult));
    state.score += pts;
    state.finished = true;
    renderHUD();

    const title = state.mode === 'inorganic'
      ? `${F(s.formula)} <span class="muted">· ${s.name}${s.C.alt ? ` (${s.C.alt} ${s.A.name})` : ''}</span>`
      : `${s.name} <span class="muted">· ${F(s.formula)}</span>`;

    const starHtml = [0, 1, 2].map(i => `<span class="star ${i < stars ? 'on' : ''}">★</span>`).join('');
    const headline = allRight ? (stars === 3 ? 'Perfect analysis! 🏆' : 'Correct! 🎉')
      : (stars === 1 ? 'Half right. Keep going! 💪' : 'Not this time. Learn from the key evidence! 🔬');

    openModal(`
      <div class="result-head ${allRight ? 'win' : 'lose'}">
        <div class="stars">${starHtml}</div>
        <h2>${headline}</h2>
        <div class="answer-reveal">The sample was <b>${title}</b></div>
      </div>
      <table class="result-table"><tr><th></th><th>Your answer</th><th>Correct</th><th></th></tr>${parts.join('')}</table>
      <div class="points">
        <div>Base <b>${base}</b></div>
        <div>Efficiency / bonus <b>+${bonus}</b></div>
        <div>Hints (${state.hints}) <b>−${hintPen}</b></div>
        ${state.exam ? '<div>Exam mode <b>×1.5</b></div>' : ''}
        <div class="total">Points earned <b>+${pts}</b></div>
      </div>
      <h3>🔑 Key evidence (the ideal path)</h3>
      ${evidence()}
      <div class="modal-actions">
        <button class="btn btn-ghost" data-close>Review bench</button>
        <button class="btn btn-green" id="next-round">Next Round ▶</button>
      </div>`, 'result');
  }

  function row(label, ok, mine, correct) {
    return `<tr class="${ok ? 'ok' : 'bad'}"><td>${label}</td><td>${mine}</td><td>${correct}</td><td>${ok ? '✅' : '❌'}</td></tr>`;
  }

  function evidence() {
    const s = state.sample;
    const block = (title, ids) => `<div class="ev"><div class="ev-title">${title}</div><ol>` + ids.map(id => {
      const t = testById(id), r = t.run(s), did = state.done.has(id);
      return `<li class="${did ? 'did' : ''}"><b>${F(t.name)}</b>: ${F(r.obs)} <span class="arrow">→</span> <i>${F(r.inf)}</i> ${did ? '<span class="chip">you did this</span>' : ''}</li>`;
    }).join('') + '</ol></div>';
    if (state.mode === 'inorganic') {
      return block(`Anion: ${F(s.A.sym)}`, ANION_PATH[s.a]) +
             block(`Cation: ${F(s.C.sym)}`, CATION_PATH[s.c]);
    }
    return block(`${FUNCTIONAL_GROUPS[s.group].name} (${F(FUNCTIONAL_GROUPS[s.group].sym)})`, ['o-kmno4'].concat(ORGANIC_PATH[s.group]));
  }

  /* ---------------- manual ---------------- */
  function tree(node) {
    const kids = node.kids && node.kids.length ? `<ul>${node.kids.map(tree).join('')}</ul>` : '';
    return `<li><span class="node ${node.ok ? 'ok' : ''}">${F(node.t)}</span>${kids}</li>`;
  }
  function table(head, rows) {
    return `<table class="man-table"><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr>` +
      rows.map(r => `<tr>${r.map(c => `<td>${F(c)}</td>`).join('')}</tr>`).join('') + '</table>';
  }

  function openManual(tab) {
    tab = tab || (state.mode === 'inorganic' ? 'anion' : 'organic');
    const tabs = [['prelim', 'Preliminary'], ['anion', 'Anions'], ['cation', 'Cations'], ['organic', 'Organic']];
    let body = '';
    if (tab === 'prelim') body = `<p class="sub">Observations on the dry salt before any reagent is added.</p>` + table(['Property', 'Observation', 'Inference'], MANUAL.prelim);
    if (tab === 'anion') body = `<p class="sub">Flowchart: follow the branch that matches what you see.</p><ul class="tree">${tree(MANUAL.anionTree)}</ul>`;
    if (tab === 'cation') body = `<h3>Group tests (preliminary). <span class="muted">Do them in order: 0 → I → II → III → IV</span></h3>` +
      table(['Group', 'Ion', 'Procedure', 'Result'], MANUAL.cationPT) +
      `<h3>Confirmatory tests</h3>` + table(['Ion', 'Procedure', 'Result'], MANUAL.cationCT) +
      `<p class="sub">S = salt, SS = salt solution.</p>`;
    if (tab === 'organic') body = `<h3>Test order</h3><ul class="tree">${tree(MANUAL.organicTree)}</ul>` +
      `<h3>All tests</h3>` + table(['Group', 'Test', 'Procedure', 'Result → Inference'], MANUAL.organic);
    openModal(`
      <div class="man-head"><h2>📖 Lab Manual</h2><button class="x" data-close>✕</button></div>
      <div class="man-tabs">${tabs.map(([k, l]) => `<button class="man-tab ${k === tab ? 'active' : ''}" data-man="${k}">${l}</button>`).join('')}</div>
      <div class="man-body">${body}</div>`, 'manual');
  }

  /* ---------------- welcome ---------------- */
  function welcome() {
    openModal(`
      <div class="welcome">
        <div class="logo">⚗️</div>
        <h1>ChemLab <b>Quest</b></h1>
        <p class="tag">Your virtual chemistry practical. Solve the mystery sample!</p>
        <div class="how">
          <div><span>1</span>Get an <b>unknown sample</b></div>
          <div><span>2</span>Run tests from the <b>Test Shelf</b></div>
          <div><span>3</span>Track results in your <b>Notepad</b></div>
          <div><span>4</span><b>Submit</b> your identification</div>
        </div>
        <p class="sub">Practice mode shows the inference for each test. Exam mode hides it (+50% points). Fewer tests and no hints = more stars ⭐</p>
        <div class="choose">
          <button class="mode-card" data-start="inorganic"><div class="i">🧂</div><b>Salt Analysis</b><small>Find the cation + anion</small></button>
          <button class="mode-card" data-start="organic"><div class="i">🧬</div><b>Organic Analysis</b><small>Find the functional group</small></button>
        </div>
      </div>`, 'welcome-box');
  }

  /* ---------------- events ---------------- */
  document.addEventListener('click', e => {
    const el = e.target.closest('button, [data-close]');
    if (!el) { if (e.target.id === 'modal' && !$('.welcome')) closeModal(); return; }
    if (el.dataset.test) return perform(el.dataset.test);
    if (el.dataset.mode) return setMode(el.dataset.mode);
    if (el.dataset.start) { closeModal(); state.sample = null; return setMode(el.dataset.start); }
    if (el.dataset.kind) return onPick(el);
    if (el.dataset.man) return openManual(el.dataset.man);
    if (el.hasAttribute('data-close')) return closeModal();
    switch (el.id) {
      case 'btn-hint': return hint();
      case 'btn-manual': return openManual();
      case 'btn-new':
        if (state.log.length && !state.finished) return ask('Abandon this sample and start a new round?', newRound);
        return newRound();
      case 'btn-submit': return openAnswer();
      case 'confirm-answer': return submitAnswer();
      case 'next-round': closeModal(); return newRound();
      case 'ask-yes': closeModal(); return state.onYes && state.onYes();
    }
  });

  document.addEventListener('input', e => {
    if (e.target.classList.contains('note-input')) state.log[+e.target.dataset.i].mine = e.target.value;
  });

  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#modal').hidden && !$('.welcome')) closeModal(); });

  $('#exam-toggle').addEventListener('change', e => {
    state.exam = e.target.checked;
    renderHUD();
    renderNotes();
    if (state.log.length) {
      const last = state.log[state.log.length - 1];
      showObservation(testById(last.id), { obs: last.obs, inf: last.inf });
    }
    toast(state.exam ? '📝 Exam mode: inferences hidden, +50% points' : '🎓 Practice mode: inferences shown');
  });

  // start
  document.querySelectorAll('.tab').forEach(b => b.classList.toggle('active', b.dataset.mode === state.mode));
  newRound();
  state.round = 0; renderHUD();
  welcome();
})();
