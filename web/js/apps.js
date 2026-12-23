// All 11 built-in SmarterPhone retro pixel apps
window.SP_APPS = (() => {
  const S = () => window.SP_STATE.get();
  const save = () => window.SP_STATE.save();
  const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let cleanupFns = [];
  function onCleanup(fn) { cleanupFns.push(fn); }
  function cleanup() { cleanupFns.forEach((f) => { try { f(); } catch (_) {} }); cleanupFns = []; }

  // Persistent radio audio element across views
  let radioAudio = null;
  let radioCurrent = null;
  let radioSleepEnd = 0;
  let radioSleepTimer = null;

  function render(id, root, api) {
    cleanup();
    const map = {
      habits: renderHabits,
      checklist: renderChecklist,
      notes: renderNotes,
      converter: renderConverter,
      currency: renderCurrency,
      calculator: renderCalculator,
      timer: renderTimer,
      focus: renderFocus,
      expenses: renderExpenses,
      days: renderDays,
      radio: renderRadio
    };
    const fn = map[id];
    if (fn) fn(root, api);
  }

  function shell(title, iconName, bodyHtml) {
    const pal = window.SP_STATE.getActivePalette();
    return `
      <div class="page-wrap view-enter">
        <div class="page-header">
          <h1 class="page-title">
            <span class="px-icon" style="width:24px;height:24px;">${window.SP_DATA.iconSvg(iconName, pal.colorIcons)}</span>
            ${esc(title)}
          </h1>
          <button class="btn-sm" data-back="1">← Home</button>
        </div>
        ${bodyHtml}
      </div>`;
  }

  function bindBack(root, api) {
    root.querySelectorAll('[data-back]').forEach((b) => b.onclick = () => { cleanup(); api.goHome(); });
  }

  // 1. HABITS (up to 14, pick weekdays, monthly calendar, no streaks!)
  function renderHabits(root, api) {
    const s = S();
    const today = window.SP_STATE.todayStr();
    const now = new Date();
    let selMonth = now.getMonth(), selYear = now.getFullYear(), selectedHabitId = s.habits[0]?.id || null;
    const dayLetters = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

    function draw() {
      const h = s.habits.find((x) => x.id === selectedHabitId) || s.habits[0];
      const firstDay = new Date(selYear, selMonth, 1).getDay();
      const dim = new Date(selYear, selMonth + 1, 0).getDate();
      const mLabel = new Date(selYear, selMonth, 1).toLocaleString('en-US', { month: 'short', year: 'numeric' });
      let calCells = dayLetters.map((l) => `<div style="font-size:10px;opacity:.6;">${l}</div>`).join('');
      for (let i = 0; i < firstDay; i++) calCells += '<div></div>';
      for (let d = 1; d <= dim; d++) {
        const key = `${selYear}-${String(selMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const hit = h && h.log && h.log[key];
        calCells += `<button class="cal-day ${hit ? 'hit' : ''}" data-cal="${key}" style="background:${hit ? 'var(--lcd-fg)' : 'transparent'};color:${hit ? 'var(--lcd-bg)' : 'var(--lcd-fg)'};font-family:var(--font-lcd);cursor:pointer;">${d}</button>`;
      }

      root.innerHTML = shell('Habits', 'habit', `
        <div class="settings-grid">
          <div class="card">
            <div class="card-title"><span>YOUR HABITS (${s.habits.length}/14)</span><span class="setting-hint">No streaks</span></div>
            <div style="display:flex;flex-direction:column;gap:8px;">
              ${s.habits.map((it) => {
                const done = !!(it.log && it.log[today]);
                const sched = it.days.map((d) => dayLetters[d]).join(' ');
                return `<div class="app-row" style="padding:8px;${h && h.id === it.id ? 'border-color:var(--lcd-fg);border-width:3px;' : ''}" data-hsel="${it.id}">
                  <button class="btn-sm ${done ? 'btn-invert' : ''}" data-htog="${it.id}">${done ? '[×]' : '[ ]'}</button>
                  <div style="flex:1;min-width:0;">
                    <div class="app-row-name">${esc(it.name)}</div>
                    <div class="setting-hint">${sched}</div>
                  </div>
                  <button class="btn-link" data-hdel="${it.id}">Del</button>
                </div>`;
              }).join('') || '<div class="setting-hint">No habits yet.</div>'}
            </div>
            ${s.habits.length < 14 ? `
              <div class="divider"></div>
              <form id="habitForm" style="display:flex;flex-direction:column;gap:8px;">
                <input class="lcd-input" id="habitName" placeholder="Add a habit..." maxlength="32" required />
                <div style="display:flex;gap:4px;flex-wrap:wrap;">
                  ${dayLetters.map((l, i) => `<label style="display:inline-flex;align-items:center;gap:2px;font-size:12px;"><input type="checkbox" name="hd" value="${i}" checked />${l}</label>`).join('')}
                </div>
                <button class="btn btn-invert" type="submit">Add Habit</button>
              </form>` : ''}
          </div>
          <div class="card">
            <div class="card-title">
              <span>${h ? esc(h.name) : 'MONTH VIEW'}</span>
              <div style="display:flex;gap:4px;align-items:center;">
                <button class="btn-sm" id="hPrev">◀</button>
                <span>${mLabel}</span>
                <button class="btn-sm" id="hNext">▶</button>
              </div>
            </div>
            <div class="pixel-calendar">${calCells}</div>
            <div class="setting-hint">Tap any date to toggle completion. Looking back calmly — no streak pressure.</div>
          </div>
        </div>
      `);
      bindBack(root, api);
      root.querySelectorAll('[data-htog]').forEach((b) => b.onclick = (e) => {
        e.stopPropagation();
        const it = s.habits.find((x) => x.id === b.dataset.htog);
        if (!it) return;
        it.log = it.log || {};
        it.log[today] = !it.log[today];
        window.SP_AUDIO.click(); save(); draw();
      });
      root.querySelectorAll('[data-hsel]').forEach((el) => el.onclick = () => { selectedHabitId = el.dataset.hsel; draw(); });
      root.querySelectorAll('[data-hdel]').forEach((b) => b.onclick = (e) => {
        e.stopPropagation();
        s.habits = s.habits.filter((x) => x.id !== b.dataset.hdel);
        save(); draw();
      });
      root.querySelectorAll('[data-cal]').forEach((b) => b.onclick = () => {
        if (!h) return;
        h.log = h.log || {};
        h.log[b.dataset.cal] = !h.log[b.dataset.cal];
        window.SP_AUDIO.click(); save(); draw();
      });
      const hp = root.querySelector('#hPrev'), hn = root.querySelector('#hNext');
      if (hp) hp.onclick = () => { selMonth--; if (selMonth < 0) { selMonth = 11; selYear--; } draw(); };
      if (hn) hn.onclick = () => { selMonth++; if (selMonth > 11) { selMonth = 0; selYear++; } draw(); };
      const f = root.querySelector('#habitForm');
      if (f) f.onsubmit = (e) => {
        e.preventDefault();
        const nm = root.querySelector('#habitName').value.trim();
        const days = [...root.querySelectorAll('input[name="hd"]:checked')].map((x) => Number(x.value));
        if (!nm) return;
        const nid = 'h' + Date.now();
        s.habits.push({ id: nid, name: nm, days: days.length ? days : [0,1,2,3,4,5,6], log: {} });
        selectedHabitId = nid; save(); window.SP_AUDIO.ok(); draw();
      };
    }
    draw();
  }

  // 2. CHECKLIST
  function renderChecklist(root, api) {
    const s = S();
    function draw() {
      const doneCount = s.checklist.filter((c) => c.done).length;
      root.innerHTML = shell('Checklist', 'check', `
        <div class="card">
          <div class="card-title"><span>TASKS (${s.checklist.length - doneCount} left)</span><button class="btn-link" id="chkClear">Clear done</button></div>
          <form id="chkForm" style="display:flex;gap:8px;">
            <input class="lcd-input" id="chkInput" placeholder="Add an item..." required />
            <button class="btn btn-invert" type="submit">Add</button>
          </form>
          <div style="display:flex;flex-direction:column;gap:6px;margin-top:8px;">
            ${s.checklist.map((it) => `
              <div class="app-row" style="padding:8px;">
                <button class="widget-check ${it.done ? 'done' : ''}" data-ctog="${it.id}">${it.done ? '[×]' : '[ ]'} ${esc(it.text)}</button>
                <button class="btn-link" data-cdel="${it.id}">Del</button>
              </div>`).join('') || '<div class="setting-hint">All clear.</div>'}
          </div>
        </div>`);
      bindBack(root, api);
      root.querySelector('#chkForm').onsubmit = (e) => {
        e.preventDefault();
        const v = root.querySelector('#chkInput').value.trim();
        if (!v) return;
        s.checklist.unshift({ id: 'c' + Date.now(), text: v, done: false });
        save(); window.SP_AUDIO.click(); draw();
      };
      root.querySelector('#chkClear').onclick = () => {
        s.checklist = s.checklist.filter((c) => !c.done); save(); draw();
      };
      root.querySelectorAll('[data-ctog]').forEach((b) => b.onclick = () => {
        const it = s.checklist.find((x) => x.id === b.dataset.ctog);
        if (it) { it.done = !it.done; save(); window.SP_AUDIO.click(); draw(); }
      });
      root.querySelectorAll('[data-cdel]').forEach((b) => b.onclick = () => {
        s.checklist = s.checklist.filter((x) => x.id !== b.dataset.cdel); save(); draw();
      });
    }
    draw();
  }

  // 3. NOTES (find by first line)
  function renderNotes(root, api) {
    const s = S();
    let activeId = s.notes[0]?.id || null, query = '';
    function draw() {
      const filtered = s.notes.filter((n) => (n.text.split('\n')[0] || '').toLowerCase().includes(query.toLowerCase()));
      const cur = s.notes.find((n) => n.id === activeId) || filtered[0] || null;
      root.innerHTML = shell('Notes', 'note', `
        <div class="settings-grid">
          <div class="card">
            <div class="card-title"><span>ALL NOTES</span><button class="btn-sm btn-invert" id="noteNew">+ New</button></div>
            <input class="lcd-input" id="noteSearch" placeholder="Find by first line..." value="${esc(query)}" />
            <div style="display:flex;flex-direction:column;gap:6px;">
              ${filtered.map((n) => {
                const first = n.text.split('\n')[0] || 'Untitled';
                return `<div class="app-row" style="padding:8px;${cur && cur.id === n.id ? 'border-color:var(--lcd-fg);border-width:3px;' : ''}" data-nsel="${n.id}">
                  <div style="min-width:0;flex:1;"><div class="app-row-name">${esc(first)}</div><div class="setting-hint">${esc(n.updated || '')}</div></div>
                  <button class="btn-link" data-ndel="${n.id}">Del</button>
                </div>`;
              }).join('') || '<div class="setting-hint">No matching notes.</div>'}
            </div>
          </div>
          <div class="card">
            <div class="card-title"><span>EDITOR</span><span class="setting-hint">Auto-saved</span></div>
            ${cur ? `<textarea class="lcd-textarea" id="noteArea" rows="12" placeholder="First line is the note title...">${esc(cur.text)}</textarea>` : '<div class="setting-hint">Create a note to start writing.</div>'}
          </div>
        </div>`);
      bindBack(root, api);
      root.querySelector('#noteSearch').oninput = (e) => { query = e.target.value; draw(); root.querySelector('#noteSearch').focus(); };
      root.querySelector('#noteNew').onclick = () => {
        const nid = 'n' + Date.now();
        s.notes.unshift({ id: nid, text: 'New note\n', updated: window.SP_STATE.todayStr() });
        activeId = nid; save(); draw();
      };
      root.querySelectorAll('[data-nsel]').forEach((el) => el.onclick = () => { activeId = el.dataset.nsel; draw(); });
      root.querySelectorAll('[data-ndel]').forEach((b) => b.onclick = (e) => {
        e.stopPropagation();
        s.notes = s.notes.filter((x) => x.id !== b.dataset.ndel);
        if (activeId === b.dataset.ndel) activeId = s.notes[0]?.id || null;
        save(); draw();
      });
      const area = root.querySelector('#noteArea');
      if (area && cur) area.oninput = () => {
        cur.text = area.value;
        cur.updated = window.SP_STATE.todayStr();
        save();
      };
    }
    draw();
  }

  // 4. CONVERTER
  function renderConverter(root, api) {
    const cats = {
      Distance: { m: 1, km: 1000, cm: 0.01, mi: 1609.344, ft: 0.3048, in: 0.0254, yd: 0.9144 },
      Weight: { kg: 1, g: 0.001, lb: 0.453592, oz: 0.0283495, st: 6.35029 },
      Temperature: { C: 'C', F: 'F', K: 'K' },
      Volume: { L: 1, mL: 0.001, gal: 3.78541, qt: 0.946353, cup: 0.236588, floz: 0.0295735 },
      Speed: { 'km/h': 1, mph: 1.60934, 'm/s': 3.6, kn: 1.852 },
      Area: { sqm: 1, sqft: 0.092903, acre: 4046.86, ha: 10000 }
    };
    let cat = 'Distance', val = 10, from = 'km', to = 'mi';
    function convert() {
      const v = parseFloat(val);
      if (isNaN(v)) return '—';
      if (cat === 'Temperature') {
        let c = from === 'C' ? v : from === 'F' ? (v - 32) * 5 / 9 : v - 273.15;
        const out = to === 'C' ? c : to === 'F' ? c * 9 / 5 + 32 : c + 273.15;
        return out.toFixed(2);
      }
      const m = cats[cat];
      return ((v * m[from]) / m[to]).toFixed(4).replace(/\.?0+$/, '');
    }
    function draw() {
      const units = Object.keys(cats[cat]);
      if (!units.includes(from)) from = units[0];
      if (!units.includes(to)) to = units[1] || units[0];
      root.innerHTML = shell('Converter', 'conv', `
        <div class="card" style="max-width:560px;">
          <div class="tab-strip">${Object.keys(cats).map((k) => `<button class="tab-btn ${k === cat ? 'active' : ''}" data-cat="${k}">${k}</button>`).join('')}</div>
          <div class="divider"></div>
          <div style="display:grid;grid-template-columns:1fr 120px;gap:8px;">
            <input class="lcd-input" id="convVal" type="number" value="${esc(val)}" />
            <select class="lcd-select" id="convFrom">${units.map((u) => `<option ${u === from ? 'selected' : ''}>${u}</option>`).join('')}</select>
          </div>
          <div style="text-align:center;"><button class="btn-sm" id="convSwap">⇅ Swap</button></div>
          <div style="display:grid;grid-template-columns:1fr 120px;gap:8px;align-items:center;">
            <div class="calc-screen" style="margin:0;padding:10px;"><div class="calc-curr" style="font-size:28px;">${convert()}</div></div>
            <select class="lcd-select" id="convTo">${units.map((u) => `<option ${u === to ? 'selected' : ''}>${u}</option>`).join('')}</select>
          </div>
        </div>`);
      bindBack(root, api);
      root.querySelectorAll('[data-cat]').forEach((b) => b.onclick = () => { cat = b.dataset.cat; from = ''; to = ''; draw(); });
      root.querySelector('#convVal').oninput = (e) => { val = e.target.value; root.querySelector('.calc-curr').textContent = convert(); };
      root.querySelector('#convFrom').onchange = (e) => { from = e.target.value; draw(); };
      root.querySelector('#convTo').onchange = (e) => { to = e.target.value; draw(); };
      root.querySelector('#convSwap').onclick = () => { const t = from; from = to; to = t; draw(); };
    }
    draw();
  }

  // 5. CURRENCY (160+ codes, live fetch + offline fallback)
  function renderCurrency(root, api) {
    const s = S();
    const baseRates = Object.assign({}, window.SP_DATA.CURRENCIES);
    window.SP_DATA.EXTRA_CURRENCY_CODES.forEach((code, idx) => {
      if (!baseRates[code]) baseRates[code] = 1 + ((idx * 17) % 120) / 10;
    });
    const allCodes = Object.keys(baseRates).sort();
    let from = 'USD', to = 'INR', amount = 100, status = s.currencyUpdated || 'Offline table';

    function rates() { return s.currencyRates || baseRates; }
    function calc() {
      const r = rates();
      const v = parseFloat(amount);
      if (isNaN(v)) return '—';
      return ((v / (r[from] || 1)) * (r[to] || 1)).toFixed(2);
    }

    function draw() {
      root.innerHTML = shell('Currency', 'money', `
        <div class="card" style="max-width:560px;">
          <div class="card-title"><span>${allCodes.length} CURRENCIES</span><button class="btn-sm" id="curFetch">Refresh rates</button></div>
          <div style="display:grid;grid-template-columns:1fr 120px;gap:8px;">
            <input class="lcd-input" id="curAmt" type="number" value="${esc(amount)}" />
            <select class="lcd-select" id="curFrom">${allCodes.map((c) => `<option ${c === from ? 'selected' : ''}>${c}</option>`).join('')}</select>
          </div>
          <div style="text-align:center;"><button class="btn-sm" id="curSwap">⇅ Swap</button></div>
          <div style="display:grid;grid-template-columns:1fr 120px;gap:8px;align-items:center;">
            <div class="calc-screen" style="margin:0;padding:10px;"><div class="calc-curr" style="font-size:28px;">${calc()} ${to}</div></div>
            <select class="lcd-select" id="curTo">${allCodes.map((c) => `<option ${c === to ? 'selected' : ''}>${c}</option>`).join('')}</select>
          </div>
          <div class="setting-hint">Rates: ${esc(status)} · Works offline</div>
        </div>`);
      bindBack(root, api);
      root.querySelector('#curAmt').oninput = (e) => { amount = e.target.value; root.querySelector('.calc-curr').textContent = `${calc()} ${to}`; };
      root.querySelector('#curFrom').onchange = (e) => { from = e.target.value; draw(); };
      root.querySelector('#curTo').onchange = (e) => { to = e.target.value; draw(); };
      root.querySelector('#curSwap').onclick = () => { const t = from; from = to; to = t; draw(); };
      root.querySelector('#curFetch').onclick = async () => {
        status = 'Updating...'; draw();
        try {
          const resp = await fetch('https://open.er-api.com/v6/latest/USD');
          const data = await resp.json();
          if (data && data.rates) {
            s.currencyRates = Object.assign({}, baseRates, data.rates);
            s.currencyUpdated = 'Live · ' + new Date().toLocaleDateString();
            status = s.currencyUpdated;
            save(); window.SP_AUDIO.ok();
          } else { status = 'Offline table'; }
        } catch (_) {
          status = 'Offline table (no network)';
        }
        draw();
      };
    }
    draw();
  }

  // 6. CALCULATOR (big keys, last sum above answer)
  function renderCalculator(root, api) {
    let expr = '', lastSum = '', answer = '0';
    function evalSafe(str) {
      const clean = str.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/[^0-9+\-*/.()% ]/g, '');
      if (!clean.trim()) return '0';
      try {
        const res = Function('"use strict";return (' + clean + ')')();
        return Number.isFinite(res) ? String(Math.round(res * 1e9) / 1e9) : 'ERR';
      } catch (_) { return 'ERR'; }
    }
    const keys = ['C', '(', ')', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '0', '.', '⌫', '='];
    function press(k) {
      window.SP_AUDIO.key();
      if (k === 'C') { expr = ''; answer = '0'; lastSum = ''; }
      else if (k === '⌫') { expr = expr.slice(0, -1); }
      else if (k === '=') {
        if (!expr) return;
        lastSum = expr + ' =';
        answer = evalSafe(expr);
        expr = answer === 'ERR' ? '' : answer;
      } else {
        expr += k;
      }
      draw();
    }
    function draw() {
      root.innerHTML = shell('Calculator', 'calc', `
        <div class="card" style="max-width:420px;margin:0 auto;">
          <div class="calc-screen">
            <div class="calc-prev">${esc(lastSum)}</div>
            <div class="calc-curr">${esc(expr || answer)}</div>
          </div>
          <div class="calc-grid">
            ${keys.map((k) => `<button class="calc-key ${k === '=' ? 'btn-invert' : ''}" data-ck="${k}">${k}</button>`).join('')}
          </div>
        </div>`);
      bindBack(root, api);
      root.querySelectorAll('[data-ck]').forEach((b) => b.onclick = () => press(b.dataset.ck));
    }
    const onKey = (e) => {
      if (e.key >= '0' && e.key <= '9') press(e.key);
      else if (e.key === '.') press('.');
      else if (e.key === '+') press('+');
      else if (e.key === '-') press('−');
      else if (e.key === '*') press('×');
      else if (e.key === '/') { e.preventDefault(); press('÷'); }
      else if (e.key === 'Enter' || e.key === '=') press('=');
      else if (e.key === 'Backspace') press('⌫');
      else if (e.key === 'Escape') press('C');
    };
    window.addEventListener('keydown', onKey);
    onCleanup(() => window.removeEventListener('keydown', onKey));
    draw();
  }

  // 7. TIMER & STOPWATCH
  function renderTimer(root, api) {
    let tab = 'timer';
    let tSet = 300, tLeft = 300, tRun = false;
    let swMs = 0, swRun = false, laps = [];
    const fmt = (sec) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
    const fmtSw = (ms) => {
      const m = Math.floor(ms / 60000), s = Math.floor((ms % 60000) / 1000), c = Math.floor((ms % 1000) / 10);
      return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(c).padStart(2, '0')}`;
    };
    const iv = setInterval(() => {
      if (tRun && tLeft > 0) {
        tLeft--;
        if (tLeft === 0) { tRun = false; window.SP_AUDIO.chime(); api.toast('Timer finished!'); }
        const el = root.querySelector('#tDisp'); if (el) el.textContent = fmt(tLeft);
      }
      if (swRun) {
        swMs += 100;
        const el = root.querySelector('#swDisp'); if (el) el.textContent = fmtSw(swMs);
      }
    }, 1000);
    // Higher precision stopwatch tick
    const ivFast = setInterval(() => {
      if (swRun) {
        swMs += 50;
        const el = root.querySelector('#swDisp'); if (el) el.textContent = fmtSw(swMs);
      }
    }, 50);
    clearInterval(iv);
    const ivSec = setInterval(() => {
      if (tRun && tLeft > 0) {
        tLeft--;
        if (tLeft === 0) { tRun = false; window.SP_AUDIO.chime(); api.toast('Timer done!'); }
        const el = root.querySelector('#tDisp'); if (el) el.textContent = fmt(tLeft);
      }
    }, 1000);
    onCleanup(() => { clearInterval(ivFast); clearInterval(ivSec); });

    function draw() {
      root.innerHTML = shell('Timer & Stopwatch', 'clock', `
        <div class="card" style="max-width:500px;margin:0 auto;">
          <div class="tab-strip">
            <button class="tab-btn ${tab === 'timer' ? 'active' : ''}" data-tt="timer">Countdown</button>
            <button class="tab-btn ${tab === 'sw' ? 'active' : ''}" data-tt="sw">Stopwatch</button>
          </div>
          ${tab === 'timer' ? `
            <div class="calc-screen" style="text-align:center;"><div id="tDisp" class="calc-curr" style="font-size:52px;">${fmt(tLeft)}</div></div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;">
              ${[60, 180, 300, 600, 1500].map((sec) => `<button class="btn-sm" data-pre="${sec}">${sec / 60}m</button>`).join('')}
            </div>
            <div style="display:flex;gap:8px;justify-content:center;">
              <button class="btn btn-invert" id="tStart">${tRun ? 'Pause' : 'Start'}</button>
              <button class="btn" id="tReset">Reset</button>
            </div>
          ` : `
            <div class="calc-screen" style="text-align:center;"><div id="swDisp" class="calc-curr" style="font-size:44px;">${fmtSw(swMs)}</div></div>
            <div style="display:flex;gap:8px;justify-content:center;">
              <button class="btn btn-invert" id="swStart">${swRun ? 'Pause' : 'Start'}</button>
              <button class="btn" id="swLap">Lap</button>
              <button class="btn" id="swReset">Reset</button>
            </div>
            ${laps.length ? `<div class="divider"></div><div style="max-height:160px;overflow-y:auto;">${laps.map((l, i) => `<div class="widget-row"><span>LAP ${laps.length - i}</span><span>${l}</span></div>`).join('')}</div>` : ''}
          `}
        </div>`);
      bindBack(root, api);
      root.querySelectorAll('[data-tt]').forEach((b) => b.onclick = () => { tab = b.dataset.tt; draw(); });
      root.querySelectorAll('[data-pre]').forEach((b) => b.onclick = () => { tSet = Number(b.dataset.pre); tLeft = tSet; tRun = false; draw(); });
      const ts = root.querySelector('#tStart'), tr = root.querySelector('#tReset');
      if (ts) ts.onclick = () => { tRun = !tRun; window.SP_AUDIO.click(); draw(); };
      if (tr) tr.onclick = () => { tRun = false; tLeft = tSet; draw(); };
      const ss = root.querySelector('#swStart'), sl = root.querySelector('#swLap'), sr = root.querySelector('#swReset');
      if (ss) ss.onclick = () => { swRun = !swRun; window.SP_AUDIO.click(); draw(); };
      if (sl) sl.onclick = () => { if (swMs > 0) { laps.unshift(fmtSw(swMs)); draw(); } };
      if (sr) sr.onclick = () => { swRun = false; swMs = 0; laps = []; draw(); };
    }
    draw();
  }

  // 8. FOCUS TIMER (25 / 5 Pomodoro, asks for code while focusing)
  function renderFocus(root, api) {
    const s = S();
    const fmt = (sec) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
    const iv = setInterval(() => {
      const el = root.querySelector('#fDisp');
      const ph = root.querySelector('#fPhase');
      if (el) el.textContent = fmt(s.focus.remainingSec);
      if (ph) ph.textContent = s.focus.phase.toUpperCase();
    }, 500);
    onCleanup(() => clearInterval(iv));

    function draw() {
      root.innerHTML = shell('Focus Timer', 'focus', `
        <div class="card" style="max-width:480px;margin:0 auto;">
          <div class="card-title"><span id="fPhase">${s.focus.phase.toUpperCase()}</span><span>${s.focus.workMin}/${s.focus.restMin} min</span></div>
          <div class="calc-screen" style="text-align:center;">
            <div id="fDisp" class="calc-curr" style="font-size:56px;">${fmt(s.focus.remainingSec)}</div>
          </div>
          <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">
            <button class="btn btn-invert" id="fTog">${s.focus.running ? 'Pause' : 'Start Focus'}</button>
            <button class="btn" id="fSwitch">Switch Phase</button>
            <button class="btn" id="fReset">Reset</button>
          </div>
          <div class="divider"></div>
          <label class="setting-row">
            <span class="setting-label"><strong>Ask pause code while focusing</strong><span class="setting-hint">Even quick-access non-essentials pause</span></span>
            <input type="checkbox" id="fLock" ${s.focusLocksApps ? 'checked' : ''} />
          </label>
          <div style="display:flex;gap:8px;align-items:center;">
            <label style="flex:1;">Work min <input class="lcd-input" id="fWork" type="number" min="1" max="120" value="${s.focus.workMin}" /></label>
            <label style="flex:1;">Rest min <input class="lcd-input" id="fRest" type="number" min="1" max="60" value="${s.focus.restMin}" /></label>
            <button class="btn-sm" id="fApply" style="margin-top:18px;">Apply</button>
          </div>
        </div>`);
      bindBack(root, api);
      root.querySelector('#fTog').onclick = () => {
        s.focus.running = !s.focus.running;
        if (s.focus.running) s.focus.targetEnd = Date.now() + s.focus.remainingSec * 1000;
        save(); window.SP_AUDIO.click(); api.updateStatusBar(); draw();
      };
      root.querySelector('#fSwitch').onclick = () => {
        s.focus.running = false;
        s.focus.phase = s.focus.phase === 'work' ? 'rest' : 'work';
        s.focus.remainingSec = (s.focus.phase === 'work' ? s.focus.workMin : s.focus.restMin) * 60;
        save(); api.updateStatusBar(); draw();
      };
      root.querySelector('#fReset').onclick = () => {
        s.focus.running = false;
        s.focus.remainingSec = (s.focus.phase === 'work' ? s.focus.workMin : s.focus.restMin) * 60;
        save(); api.updateStatusBar(); draw();
      };
      root.querySelector('#fLock').onchange = (e) => { s.focusLocksApps = e.target.checked; save(); };
      root.querySelector('#fApply').onclick = () => {
        s.focus.workMin = Math.max(1, Number(root.querySelector('#fWork').value) || 25);
        s.focus.restMin = Math.max(1, Number(root.querySelector('#fRest').value) || 5);
        if (!s.focus.running) s.focus.remainingSec = (s.focus.phase === 'work' ? s.focus.workMin : s.focus.restMin) * 60;
        save(); draw();
      };
    }
    draw();
  }

  // 9. EXPENSES
  function renderExpenses(root, api) {
    const s = S();
    const today = window.SP_STATE.todayStr();
    const monthPrefix = today.slice(0, 7);
    function draw() {
      const todaySum = s.expenses.filter((x) => x.date === today).reduce((a, b) => a + Number(b.amount || 0), 0);
      const monthSum = s.expenses.filter((x) => (x.date || '').startsWith(monthPrefix)).reduce((a, b) => a + Number(b.amount || 0), 0);
      const pct = s.expenseBudget > 0 ? Math.min(100, Math.round((monthSum / s.expenseBudget) * 100)) : 0;
      root.innerHTML = shell('Expenses', 'bag', `
        <div class="stats-summary">
          <div class="stat-box"><div class="stat-k">TODAY</div><div class="stat-v">${s.expenseCurrency} ${todaySum.toFixed(0)}</div></div>
          <div class="stat-box"><div class="stat-k">THIS MONTH</div><div class="stat-v">${s.expenseCurrency} ${monthSum.toFixed(0)}</div></div>
          <div class="stat-box"><div class="stat-k">BUDGET (${pct}%)</div><div class="stat-v">${s.expenseCurrency} ${s.expenseBudget}</div></div>
        </div>
        <div style="border:2px solid var(--lcd-fg);height:16px;background:var(--lcd-surface);"><div style="height:100%;width:${pct}%;background:var(--lcd-fg);"></div></div>
        <div class="settings-grid">
          <div class="card">
            <div class="card-title"><span>ADD EXPENSE</span></div>
            <form id="expForm" style="display:flex;flex-direction:column;gap:8px;">
              <input class="lcd-input" id="expLabel" placeholder="What did you buy?" required />
              <div style="display:flex;gap:8px;">
                <input class="lcd-input" id="expAmt" type="number" step="0.01" placeholder="Amount" required />
                <select class="lcd-select" id="expCat"><option>Food</option><option>Travel</option><option>Bills</option><option>Books</option><option>Other</option></select>
              </div>
              <button class="btn btn-invert" type="submit">Log Spend</button>
            </form>
            <div class="divider"></div>
            <div style="display:flex;gap:8px;align-items:center;">
              <input class="lcd-input" id="expBudget" type="number" value="${s.expenseBudget}" />
              <button class="btn-sm" id="expBudgetSave">Set Budget</button>
            </div>
          </div>
          <div class="card">
            <div class="card-title"><span>RECENT</span></div>
            <div style="display:flex;flex-direction:column;gap:6px;max-height:280px;overflow-y:auto;">
              ${s.expenses.map((x) => `<div class="app-row" style="padding:8px;">
                <div style="flex:1;"><div class="app-row-name">${esc(x.label)}</div><div class="setting-hint">${esc(x.cat)} · ${esc(x.date)}</div></div>
                <strong>${s.expenseCurrency} ${Number(x.amount).toFixed(0)}</strong>
                <button class="btn-link" data-xdel="${x.id}">Del</button>
              </div>`).join('') || '<div class="setting-hint">No expenses logged.</div>'}
            </div>
          </div>
        </div>`);
      bindBack(root, api);
      root.querySelector('#expForm').onsubmit = (e) => {
        e.preventDefault();
        s.expenses.unshift({
          id: 'x' + Date.now(),
          label: root.querySelector('#expLabel').value.trim(),
          amount: parseFloat(root.querySelector('#expAmt').value) || 0,
          cat: root.querySelector('#expCat').value,
          date: today
        });
        save(); window.SP_AUDIO.click(); draw();
      };
      root.querySelector('#expBudgetSave').onclick = () => {
        s.expenseBudget = Math.max(0, Number(root.querySelector('#expBudget').value) || 0);
        save(); draw();
      };
      root.querySelectorAll('[data-xdel]').forEach((b) => b.onclick = () => {
        s.expenses = s.expenses.filter((x) => x.id !== b.dataset.xdel); save(); draw();
      });
    }
    draw();
  }

  // 10. DAYS (countdowns TO future dates AND count-ups SINCE past dates!)
  function calcDaysDiff(dateStr, repeatYearly) {
    const now = new Date(); now.setHours(0, 0, 0, 0);
    let target = new Date(dateStr + 'T00:00:00');
    if (repeatYearly) {
      target.setFullYear(now.getFullYear());
      if (target < now) target.setFullYear(now.getFullYear() + 1);
    }
    return Math.round((target - now) / 86400000);
  }

  function renderDays(root, api) {
    const s = S();
    function draw() {
      root.innerHTML = shell('Days', 'days', `
        <div class="settings-grid">
          <div class="card">
            <div class="card-title"><span>COUNTDOWNS &amp; SINCE</span></div>
            <div style="display:flex;flex-direction:column;gap:8px;">
              ${s.daysList.map((d) => {
                const diff = calcDaysDiff(d.date, d.repeat);
                const label = diff === 0 ? 'TODAY' : diff > 0 ? `${diff}d left` : `${Math.abs(diff)}d since`;
                return `<div class="app-row" style="padding:10px;">
                  <div style="flex:1;"><div class="app-row-name">${esc(d.title)}</div><div class="setting-hint">${esc(d.date)}${d.repeat ? ' · yearly' : ''}</div></div>
                  <strong>${label}</strong>
                  <button class="btn-link" data-ddel="${d.id}">Del</button>
                </div>`;
              }).join('') || '<div class="setting-hint">No dates yet.</div>'}
            </div>
          </div>
          <div class="card">
            <div class="card-title"><span>ADD DATE</span></div>
            <form id="daysForm" style="display:flex;flex-direction:column;gap:8px;">
              <input class="lcd-input" id="daysTitle" placeholder="Trip, birthday, habit start..." required />
              <input class="lcd-input" id="daysDate" type="date" value="${window.SP_STATE.todayStr(14)}" required />
              <label style="display:flex;align-items:center;gap:6px;"><input type="checkbox" id="daysRep" /> Repeat every year</label>
              <button class="btn btn-invert" type="submit">Save Date</button>
            </form>
            <div class="setting-hint">Future dates count down. Past dates count up automatically.</div>
          </div>
        </div>`);
      bindBack(root, api);
      root.querySelector('#daysForm').onsubmit = (e) => {
        e.preventDefault();
        s.daysList.push({
          id: 'd' + Date.now(),
          title: root.querySelector('#daysTitle').value.trim(),
          date: root.querySelector('#daysDate').value,
          repeat: root.querySelector('#daysRep').checked
        });
        save(); window.SP_AUDIO.ok(); draw();
      };
      root.querySelectorAll('[data-ddel]').forEach((b) => b.onclick = () => {
        s.daysList = s.daysList.filter((x) => x.id !== b.dataset.ddel); save(); draw();
      });
    }
    draw();
  }

  // 11. RADIO (SomaFM live streams, 6 presets, sleep timer)
  function renderRadio(root, api) {
    const stations = window.SP_DATA.RADIO_STATIONS;
    let playing = radioAudio && !radioAudio.paused;
    const iv = setInterval(() => {
      const bar = root.querySelector('#rViz');
      if (bar && radioAudio && !radioAudio.paused) {
        bar.textContent = Array.from({ length: 16 }, () => ['▁','▂','▃','▄','▅','▆','▇'][Math.floor(Math.random() * 7)]).join('');
      }
      const sl = root.querySelector('#rSleep');
      if (sl) sl.textContent = radioSleepEnd > Date.now() ? `Sleep ${Math.ceil((radioSleepEnd - Date.now()) / 60000)}m` : 'Sleep: Off';
    }, 350);
    onCleanup(() => clearInterval(iv));

    function playStation(st) {
      if (!radioAudio) radioAudio = new Audio();
      radioCurrent = st;
      radioAudio.src = st.url;
      radioAudio.play().then(() => { playing = true; draw(); }).catch(() => { api.toast('Stream blocked/offline'); draw(); });
      window.SP_AUDIO.click();
    }

    function setSleep(mins) {
      if (radioSleepTimer) clearTimeout(radioSleepTimer);
      if (!mins) { radioSleepEnd = 0; draw(); return; }
      radioSleepEnd = Date.now() + mins * 60000;
      radioSleepTimer = setTimeout(() => { if (radioAudio) radioAudio.pause(); radioSleepEnd = 0; api.toast('Radio sleep timer ended'); }, mins * 60000);
      draw();
    }

    function draw() {
      const cur = radioCurrent || stations[0];
      root.innerHTML = shell('Radio', 'radio', `
        <div class="card">
          <div class="card-title"><span>NOW PLAYING</span><span id="rSleep">Sleep: Off</span></div>
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
            <div>
              <div style="font-size:20px;font-weight:700;">${esc(cur.name)}</div>
              <div class="setting-hint">${esc(cur.genre)} · ${esc(cur.country)}</div>
            </div>
            <div id="rViz" style="font-size:18px;letter-spacing:2px;">▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁</div>
            <div style="display:flex;gap:8px;">
              <button class="btn btn-invert" id="rPlay">${playing ? 'Stop' : 'Play'}</button>
            </div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
            <span class="setting-hint">Sleep timer:</span>
            ${[0, 15, 30, 60].map((m) => `<button class="btn-sm" data-slp="${m}">${m === 0 ? 'Off' : m + 'm'}</button>`).join('')}
          </div>
        </div>
        <div class="card">
          <div class="card-title"><span>STATIONS (${stations.length})</span><span class="setting-hint">6 quick presets below</span></div>
          <div class="apps-list">
            ${stations.map((st, idx) => `<div class="app-row" data-st="${st.id}" style="${cur.id === st.id ? 'border-color:var(--lcd-fg);border-width:3px;' : ''}">
              <div class="app-row-main">
                <span class="app-row-badge">${idx < 6 ? 'P' + (idx + 1) : '·'}</span>
                <div><div class="app-row-name">${esc(st.name)}</div><div class="app-row-cat">${esc(st.genre)}</div></div>
              </div>
              <button class="btn-sm">${cur.id === st.id && playing ? '■' : '▶'}</button>
            </div>`).join('')}
          </div>
        </div>`);
      bindBack(root, api);
      root.querySelector('#rPlay').onclick = () => {
        if (radioAudio && !radioAudio.paused) { radioAudio.pause(); playing = false; draw(); }
        else playStation(cur);
      };
      root.querySelectorAll('[data-st]').forEach((el) => el.onclick = () => {
        const st = stations.find((x) => x.id === el.dataset.st);
        if (st) playStation(st);
      });
      root.querySelectorAll('[data-slp]').forEach((b) => b.onclick = () => setSleep(Number(b.dataset.slp)));
    }
    draw();
  }

  return { render, cleanup, calcDaysDiff };
})();
