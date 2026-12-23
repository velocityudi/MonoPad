// SmarterPhone for iPad — Main UI Controller
(() => {
  const D = window.SP_DATA;
  const ST = window.SP_STATE;
  const AU = window.SP_AUDIO;
  const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  let currentView = 'home'; // home | apps | insights | extras | settings | builtin | game
  let activeSubId = null;
  let tzCycleIdx = 0;
  let widgetPageIdx = 0;
  let appsFilter = 'All';
  let appsQuery = '';
  let insightMetric = 'screenMins'; // screenMins | unlocks | steps | calories
  let insightPeriod = 'week'; // day | week | month | year
  let lockIdx = 0;
  let pagerIdx = 0;
  let pauseCtx = null; // { app, code, answer, entry }
  let holdTimer = null;
  let holdPct = 0;
  let toastTimer = null;

  const $ = (id) => document.getElementById(id);

  function toast(msg) {
    const el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 2200);
  }

  function flashLcd() {
    const f = $('lcdFlash');
    if (!f) return;
    f.classList.remove('fire');
    void f.offsetWidth;
    f.classList.add('fire');
  }

  function getCity(id) {
    return D.CITIES.find((c) => c.id === (id || ST.get().cityId)) || D.CITIES[0];
  }

  function fmtTime(date, tz, use24h) {
    try {
      return new Intl.DateTimeFormat('en-US', {
        hour: '2-digit', minute: '2-digit', hour12: !use24h, timeZone: tz
      }).format(date).replace(/ AM| PM/, '');
    } catch (_) {
      return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
    }
  }

  function fmtTemp(c) {
    return ST.get().unitTemp === 'F' ? `${Math.round(c * 9 / 5 + 32)}°F` : `${Math.round(c)}°C`;
  }

  function getWeatherData() {
    const s = ST.get();
    const city = getCity(s.cityId);
    if (s.weatherCache && s.weatherCache.cityId === city.id) return s.weatherCache;
    return { cityId: city.id, name: city.name, tempC: city.defTemp, highC: city.defTemp + 4, lowC: city.defTemp - 5, cond: city.cond, source: 'Default' };
  }

  async function fetchWeather(showToast = false) {
    const s = ST.get();
    const city = getCity(s.cityId);
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current_weather=true&daily=temperature_2m_max,temperature_2m_min&timezone=auto`;
      const resp = await fetch(url);
      const data = await resp.json();
      if (data && data.current_weather) {
        const wmo = data.current_weather.weathercode || 0;
        const cond = wmo === 0 ? 'Clear' : wmo < 4 ? 'Cloudy' : wmo < 50 ? 'Fog' : wmo < 70 ? 'Rain' : wmo < 80 ? 'Snow' : 'Showers';
        s.weatherCache = {
          cityId: city.id,
          name: city.name,
          tempC: data.current_weather.temperature,
          highC: data.daily?.temperature_2m_max?.[0] ?? data.current_weather.temperature + 4,
          lowC: data.daily?.temperature_2m_min?.[0] ?? data.current_weather.temperature - 4,
          cond,
          source: 'Live'
        };
        ST.save();
        if (currentView === 'home') renderHome();
        if (showToast) toast(`Weather updated: ${city.name}`);
      }
    } catch (_) {
      if (showToast) toast('Using cached/offline weather');
    }
  }

  function updateStatusBar() {
    const s = ST.get();
    const pal = ST.getActivePalette();
    const sig = $('statusSignal');
    if (sig) {
      sig.innerHTML = [5, 7, 10, 12].map((h) => `<span class="sig-bar" style="height:${h}px"></span>`).join('');
    }
    const mode = $('statusMode');
    if (mode) mode.textContent = s.colorMode === 'sun' ? 'SUN' : pal.dark ? 'DARK' : 'LIGHT';

    const fb = $('btnFocusBadge');
    if (fb) {
      if (s.focus.running) {
        const m = String(Math.floor(s.focus.remainingSec / 60)).padStart(2, '0');
        const sec = String(s.focus.remainingSec % 60).padStart(2, '0');
        fb.textContent = `${s.focus.phase === 'work' ? 'FOCUS' : 'REST'} ${m}:${sec}`;
        fb.classList.remove('hidden');
      } else {
        fb.classList.add('hidden');
      }
    }

    const batPct = window.__spBatteryPct ?? 84;
    const batLow = batPct < 20;
    const batEl = $('statusBattery');
    if (batEl) {
      batEl.classList.toggle('low', batLow);
      batEl.innerHTML = `<span class="bat-icon"><span class="bat-fill" style="width:${batPct}%"></span></span><span>${batPct}%</span>`;
    }
    const pBat = $('pagerBattery');
    if (pBat) pBat.textContent = `BAT ${batPct}%`;

    // Bottom bar pixel icons
    const col = pal.colorIcons;
    const setI = (id, nm) => { const el = $(id); if (el) el.innerHTML = D.iconSvg(nm, col); };
    setI('navAppsIcon', 'grid');
    setI('navInsightsIcon', 'chart');
    setI('navExtrasIcon', 'star');
    setI('navSettingsIcon', 'gear');
  }

  function updateClocks() {
    const s = ST.get();
    const now = new Date();
    const activeTzId = s.worldCities[tzCycleIdx % s.worldCities.length] || s.cityId;
    const city = getCity(activeTzId);
    const tStr = fmtTime(now, city.tz, s.use24h);
    const [hh, mm] = tStr.split(':');
    const cEl = $('heroClock');
    if (cEl) cEl.innerHTML = `${hh}<span class="colon-blink">:</span>${mm}<span class="hero-tz-label">${city.id !== s.cityId ? esc(city.name.toUpperCase()) : (s.use24h ? '24H' : (now.getHours() >= 12 ? 'PM' : 'AM'))}</span>`;
    const lt = $('lockTime'); if (lt) lt.textContent = tStr;
    const ld = $('lockDate'); if (ld) ld.textContent = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    const pt = $('pagerTime'); if (pt) pt.textContent = tStr;
    const pd = $('pagerDate'); if (pd) pd.textContent = now.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
  }

  function apiObj() {
    return { goHome, updateStatusBar, toast, openApp, flashLcd };
  }

  function navigate(view, subId = null) {
    window.SP_APPS.cleanup();
    window.SP_GAMES.cleanup();
    currentView = view;
    activeSubId = subId;
    const bottom = $('bottomBar');
    if (bottom) bottom.classList.toggle('hidden', view !== 'home');
    ST.applyTheme();
    updateStatusBar();
    const root = $('viewRoot');
    if (view === 'home') renderHome();
    else if (view === 'apps') renderAppsDrawer();
    else if (view === 'insights') renderInsights();
    else if (view === 'extras') renderExtras();
    else if (view === 'settings') renderSettings();
    else if (view === 'builtin') window.SP_APPS.render(subId, root, apiObj());
    else if (view === 'game') window.SP_GAMES.render(subId, root, apiObj());
  }

  function goHome() {
    flashLcd();
    navigate('home');
  }

  // Launch an app (checking Essentials & Focus Pause Gate)
  function openApp(app, skipPause = false) {
    if (!app) return;
    const s = ST.get();
    const mustPause = !skipPause && s.pauseMode !== 'off' && (
      (!app.essential) || (s.focus.running && s.focusLocksApps && !app.builtin && !app.essential)
    );
    if (mustPause && !app.builtin) {
      openPauseModal(app);
      return;
    }
    launchAppNow(app);
  }

  function launchAppNow(app) {
    flashLcd();
    AU.click();
    if (app.builtin) {
      navigate('builtin', app.builtin);
    } else if (app.game) {
      navigate('game', app.game);
    } else if (app.url) {
      // On iPadOS Safari/PWA, open real app via URL scheme
      const isHttp = app.url.startsWith('http');
      if (isHttp) window.open(app.url, '_blank', 'noopener');
      else {
        toast(`Opening ${app.name}…`);
        setTimeout(() => { window.location.href = app.url; }, 120);
      }
      ST.recordUnlock();
    }
  }

  // Mindful Pause Keypad Gate (Code 4/6/8 digits OR Math Problem!)
  function openPauseModal(app) {
    const s = ST.get();
    const pal = ST.getActivePalette();
    let code = '', promptText = '';
    if (s.pauseMode === 'math') {
      const a = 12 + Math.floor(Math.random() * 29);
      const b = 4 + Math.floor(Math.random() * 17);
      code = String(a + b);
      promptText = `${a} + ${b} = ?`;
    } else {
      const len = s.pauseDigits || 4;
      for (let i = 0; i < len; i++) code += String(Math.floor(Math.random() * 10));
      promptText = code;
    }
    pauseCtx = { app, code, entry: '' };
    $('pauseAppIcon').innerHTML = D.iconSvg(app.icon, pal.colorIcons);
    $('pauseTitle').textContent = `Open ${app.name}?`;
    $('pauseSubtitle').textContent = s.pauseMode === 'math' ? 'Solve to continue — no rush.' : 'Type the code for a mindful pause.';
    $('pausePrompt').textContent = promptText;
    $('pauseEntry').textContent = '_'.repeat(code.length);
    $('btnPauseFocusNote').classList.toggle('hidden', !s.focus.running);

    const subs = { 1: '', 2: 'ABC', 3: 'DEF', 4: 'GHI', 5: 'JKL', 6: 'MNO', 7: 'PQRS', 8: 'TUV', 9: 'WXYZ', 0: '+' };
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'CLR', '0', '⌫'];
    $('keypadGrid').innerHTML = keys.map((k) => `<button class="key-btn" data-pk="${k}"><span>${k}</span>${subs[k] !== undefined ? `<span class="key-sub">${subs[k]}</span>` : ''}</button>`).join('');
    $('keypadGrid').querySelectorAll('[data-pk]').forEach((b) => b.onclick = () => handlePauseKey(b.dataset.pk));
    $('pauseOverlay').classList.remove('hidden');
    $('pauseOverlay').setAttribute('aria-hidden', 'false');
    AU.click();
  }

  function handlePauseKey(k) {
    if (!pauseCtx) return;
    if (k === 'CLR') { pauseCtx.entry = ''; AU.key(0); }
    else if (k === '⌫') { pauseCtx.entry = pauseCtx.entry.slice(0, -1); AU.key(1); }
    else if (pauseCtx.entry.length < pauseCtx.code.length) { pauseCtx.entry += k; AU.key(Number(k)); }
    const pad = pauseCtx.entry.padEnd(pauseCtx.code.length, '_');
    $('pauseEntry').textContent = pad;

    if (pauseCtx.entry.length === pauseCtx.code.length) {
      if (pauseCtx.entry === pauseCtx.code) {
        const app = pauseCtx.app;
        closePauseModal(false);
        AU.ok();
        ST.recordUnlock();
        launchAppNow(app);
      } else {
        AU.err();
        const box = document.querySelector('.keypad-box');
        if (box) { box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake'); }
        pauseCtx.entry = '';
        setTimeout(() => { if (pauseCtx) $('pauseEntry').textContent = '_'.repeat(pauseCtx.code.length); }, 200);
      }
    }
  }

  function closePauseModal(countedCancel = true) {
    if (countedCancel && pauseCtx) ST.recordPauseCancel();
    pauseCtx = null;
    $('pauseOverlay').classList.add('hidden');
    $('pauseOverlay').setAttribute('aria-hidden', 'true');
  }

  // Build individual Widget HTML card
  function buildWidgetCard(type, compact = false) {
    const s = ST.get();
    const pal = ST.getActivePalette();
    const today = ST.todayStr();
    const cls = compact ? 'widget-card widget-card-xs' : 'widget-card';

    if (type === 'calendar') {
      const evs = s.calendarEvents.slice(0, compact ? 2 : 4);
      return `<div class="${cls}">
        <div class="widget-title-row"><span>CALENDAR${s.calendarSynced ? '' : ' [UNSYNCED]'}</span><button class="btn-link" data-open-url="calshow://">Open</button></div>
        ${evs.map((e) => `<div class="widget-row"><strong>${esc(e.time)}</strong><span style="flex:1;">${esc(e.title)}</span></div>`).join('') || '<div class="setting-hint">Clear day ahead.</div>'}
      </div>`;
    }
    if (type === 'weather') {
      const w = getWeatherData();
      const city = getCity(s.cityId);
      const sun = ST.getSunTimes(city.lat, city.lon, new Date(), city.tz);
      const fmtHr = (h) => `${String(Math.floor((h + 24) % 24)).padStart(2, '0')}:${String(Math.floor(((h % 1) + 1) % 1 * 60)).padStart(2, '0')}`;
      return `<div class="${cls}">
        <div class="widget-title-row"><span>WEATHER · ${esc(w.name.toUpperCase())}</span><button class="btn-link" id="wRefresh">${esc(w.source)}</button></div>
        <div class="widget-row" style="align-items:center;">
          <span style="display:inline-flex;align-items:center;gap:8px;">
            <span class="px-icon" style="width:22px;height:22px;">${D.iconSvg(w.cond.toLowerCase().includes('cloud') || w.cond.toLowerCase().includes('rain') ? 'cloud' : 'sun', pal.colorIcons)}</span>
            <strong style="font-size:20px;">${fmtTemp(w.tempC)}</strong> ${esc(w.cond)}
          </span>
          <span class="setting-hint">H ${fmtTemp(w.highC)} / L ${fmtTemp(w.lowC)}</span>
        </div>
        ${compact ? '' : `<div class="setting-hint" style="margin-top:4px;">Sunrise ${fmtHr(sun.sunrise)} · Sunset ${fmtHr(sun.sunset)}</div>`}
      </div>`;
    }
    if (type === 'habits') {
      const hs = s.habits.slice(0, compact ? 2 : 4);
      return `<div class="${cls}">
        <div class="widget-title-row"><span>HABITS</span><button class="btn-link" data-nav-sub="habits">All</button></div>
        ${hs.map((h) => {
          const done = !!(h.log && h.log[today]);
          return `<button class="widget-check ${done ? 'done' : ''}" data-wh="${h.id}">${done ? '[×]' : '[ ]'} ${esc(h.name)}</button>`;
        }).join('') || '<div class="setting-hint">No habits.</div>'}
      </div>`;
    }
    if (type === 'checklist') {
      const cs = s.checklist.slice(0, compact ? 2 : 4);
      return `<div class="${cls}">
        <div class="widget-title-row"><span>CHECKLIST</span><button class="btn-link" data-nav-sub="checklist">Open</button></div>
        ${cs.map((c) => `<button class="widget-check ${c.done ? 'done' : ''}" data-wc="${c.id}">${c.done ? '[×]' : '[ ]'} ${esc(c.text)}</button>`).join('') || '<div class="setting-hint">All ticked.</div>'}
      </div>`;
    }
    if (type === 'notes') {
      const n = s.notes[0];
      const lines = n ? n.text.split('\n').slice(0, compact ? 2 : 3) : ['No notes yet'];
      return `<div class="${cls}">
        <div class="widget-title-row"><span>NOTES</span><button class="btn-link" data-nav-sub="notes">Edit</button></div>
        <div style="font-weight:700;">${esc(lines[0])}</div>
        ${lines[1] ? `<div class="setting-hint">${esc(lines[1])}</div>` : ''}
      </div>`;
    }
    if (type === 'days') {
      const ds = s.daysList.slice(0, compact ? 2 : 3);
      return `<div class="${cls}">
        <div class="widget-title-row"><span>DAYS</span><button class="btn-link" data-nav-sub="days">All</button></div>
        ${ds.map((d) => {
          const diff = window.SP_APPS.calcDaysDiff(d.date, d.repeat);
          return `<div class="widget-row"><span>${esc(d.title)}</span><strong>${diff === 0 ? 'TODAY' : diff > 0 ? `${diff}d left` : `${Math.abs(diff)}d since`}</strong></div>`;
        }).join('')}
      </div>`;
    }
    return '';
  }

  // HOME SCREEN
  function renderHome() {
    const s = ST.get();
    const pal = ST.getActivePalette();
    const root = $('viewRoot');
    const now = new Date();
    const dateStr = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    const weather = getWeatherData();
    const ins = ST.getTodayInsight();
    const hrs = Math.floor(ins.screenMins / 60), mins = ins.screenMins % 60;
    const activeWorldCities = s.worldCities.map((id) => {
      const c = getCity(id);
      return `${c.name.slice(0, 3).toUpperCase()} ${fmtTime(now, c.tz, true)}`;
    }).slice(0, 2).join('  ');

    // Enabled widgets chunked by widget box size
    const enabledWidgets = s.widgetOrder.filter((w) => s.widgetsEnabled[w]);
    const perPage = { off: 0, xs: 1, small: 2, medium: 2, large: 3 }[s.widgetSize] || 0;
    const pages = [];
    if (perPage > 0) {
      for (let i = 0; i < enabledWidgets.length; i += perPage) {
        pages.push(enabledWidgets.slice(i, i + perPage));
      }
    }
    if (widgetPageIdx >= pages.length) widgetPageIdx = 0;

    // Essentials grid (up to 32 apps!)
    const essentials = s.apps.filter((a) => a.essential && !s.hiddenIds.includes(a.id)).slice(0, 32);

    root.innerHTML = `
      <div class="home-layout ${s.layout} view-enter">
        <div class="home-left">
          <div class="hero-card">
            <div class="hero-top">
              <button id="heroClock" class="hero-clock" title="Tap to cycle time zones, hold for Timer">12:00</button>
              <button id="btnWeatherMeta" class="meta-btn" title="Choose town or refresh weather">
                <span class="px-icon" style="width:18px;height:18px;">${D.iconSvg(weather.cond.toLowerCase().includes('cloud') || weather.cond.toLowerCase().includes('rain') ? 'cloud' : 'sun', pal.colorIcons)}</span>
                ${fmtTemp(weather.tempC)}
              </button>
            </div>
            <div class="hero-meta-row">
              <button id="btnDateMeta" class="meta-btn">${dateStr}</button>
              <button id="btnWorldCycle" class="btn-link">${esc(getCity(s.cityId).name)} ▾</button>
            </div>
          </div>

          ${s.toolbarShow ? `
            <div class="toolbar-strip">
              <button class="tool-chip" id="tcZones"><span class="tool-label">Time zones</span><span class="tool-val">${esc(activeWorldCities)}</span></button>
              <button class="tool-chip" id="tcSteps"><span class="tool-label">Steps / kcal</span><span class="tool-val">${ins.steps.toLocaleString()} · ${ins.calories}</span></button>
              <button class="tool-chip" id="tcBreak"><span class="tool-label">Screen / Break</span><span class="tool-val">${hrs}h${String(mins).padStart(2,'0')} · ${ins.longestBreakMins}m</span></button>
            </div>` : ''}

          ${pages.length ? `
            <div class="widgets-box">
              <div class="widgets-head">
                <span>WIDGETS (${s.widgetSize.toUpperCase()})</span>
                <div class="widget-pager-controls">
                  <button class="btn-sm" id="wPrev" style="padding:1px 6px;">◀</button>
                  <div class="pager-dots">
                    ${pages.map((_, idx) => `<button class="pager-dot-ind ${idx === widgetPageIdx ? 'active' : ''}" data-wp="${idx}" aria-label="Widget page ${idx + 1}"></button>`).join('')}
                  </div>
                  <button class="btn-sm" id="wNext" style="padding:1px 6px;">▶</button>
                </div>
              </div>
              <div class="widgets-track" id="wTrack">
                ${pages.map((pg) => `<div class="widget-page">${pg.map((t) => buildWidgetCard(t, s.widgetSize === 'xs')).join('')}</div>`).join('')}
              </div>
            </div>` : ''}
        </div>

        <div class="essentials-panel">
          <div class="panel-head">
            <span>ESSENTIALS (${essentials.length}/32)</span>
            <button class="btn-link" id="btnManageEss">Manage</button>
          </div>
          <div class="essentials-grid">
            ${essentials.map((a) => `
              <button class="app-tile" data-app="${a.id}" aria-label="${esc(a.name)}">
                ${a.builtin || a.game ? `<span class="app-tile-tag">${a.game ? 'G' : '•'}</span>` : ''}
                <span class="px-icon">${D.iconSvg(a.icon, pal.colorIcons)}</span>
                <span class="app-tile-label">${esc(a.name)}</span>
              </button>`).join('')}
          </div>
        </div>
      </div>`;

    updateClocks();

    // Hero Clock: tap cycles time zones, hold opens Timer
    let clockHold = null;
    const hc = $('heroClock');
    hc.onpointerdown = () => { clockHold = setTimeout(() => { clockHold = 'fired'; navigate('builtin', 'timer'); }, 520); };
    hc.onpointerup = () => {
      if (clockHold && clockHold !== 'fired') { clearTimeout(clockHold); tzCycleIdx = (tzCycleIdx + 1) % s.worldCities.length; AU.click(); updateClocks(); }
      clockHold = null;
    };
    hc.onpointerleave = () => { if (clockHold && clockHold !== 'fired') clearTimeout(clockHold); clockHold = null; };

    $('btnDateMeta').onclick = () => { AU.click(); toast('Opening Calendar…'); window.location.href = 'calshow://'; };
    $('btnWeatherMeta').onclick = () => navigate('settings');
    $('btnWorldCycle').onclick = () => navigate('settings');
    const tcZ = $('tcZones'); if (tcZ) tcZ.onclick = () => { tzCycleIdx = (tzCycleIdx + 1) % s.worldCities.length; AU.click(); updateClocks(); };
    const tcS = $('tcSteps'); if (tcS) tcS.onclick = () => navigate('insights');
    const tcB = $('tcBreak'); if (tcB) tcB.onclick = () => navigate('insights');
    $('btnManageEss').onclick = () => navigate('apps');

    // Widget paging
    const track = $('wTrack');
    const goPage = (i) => {
      if (!track || !pages.length) return;
      widgetPageIdx = (i + pages.length) % pages.length;
      track.scrollTo({ left: widgetPageIdx * track.clientWidth, behavior: s.animations ? 'smooth' : 'auto' });
      root.querySelectorAll('.pager-dot-ind').forEach((d, idx) => d.classList.toggle('active', idx === widgetPageIdx));
    };
    const wp = $('wPrev'), wn = $('wNext');
    if (wp) wp.onclick = () => goPage(widgetPageIdx - 1);
    if (wn) wn.onclick = () => goPage(widgetPageIdx + 1);
    root.querySelectorAll('[data-wp]').forEach((d) => d.onclick = () => goPage(Number(d.dataset.wp)));
    if (track && widgetPageIdx > 0) track.scrollLeft = widgetPageIdx * track.clientWidth;
    if (track) track.addEventListener('scroll', () => {
      const idx = Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
      if (idx !== widgetPageIdx) {
        widgetPageIdx = idx;
        root.querySelectorAll('.pager-dot-ind').forEach((d, k) => d.classList.toggle('active', k === widgetPageIdx));
      }
    }, { passive: true });

    // Widget inline interactions
    const wRef = $('wRefresh'); if (wRef) wRef.onclick = () => fetchWeather(true);
    root.querySelectorAll('[data-open-url]').forEach((b) => b.onclick = () => { window.location.href = b.dataset.openUrl; });
    root.querySelectorAll('[data-nav-sub]').forEach((b) => b.onclick = () => navigate('builtin', b.dataset.navSub));
    root.querySelectorAll('[data-wh]').forEach((b) => b.onclick = () => {
      const h = s.habits.find((x) => x.id === b.dataset.wh);
      if (h) { h.log = h.log || {}; h.log[ST.todayStr()] = !h.log[ST.todayStr()]; ST.save(); AU.click(); renderHome(); }
    });
    root.querySelectorAll('[data-wc]').forEach((b) => b.onclick = () => {
      const c = s.checklist.find((x) => x.id === b.dataset.wc);
      if (c) { c.done = !c.done; ST.save(); AU.click(); renderHome(); }
    });

    // Essential app tiles: tap opens, long-press / right-click opens context menu
    bindAppElements(root, '[data-app]');
  }

  function bindAppElements(root, selector) {
    const s = ST.get();
    root.querySelectorAll(selector).forEach((el) => {
      const id = el.dataset.app;
      const app = s.apps.find((a) => a.id === id);
      if (!app) return;
      let lp = null, fired = false;
      el.addEventListener('pointerdown', (e) => {
        if (e.button === 2) return;
        fired = false;
        lp = setTimeout(() => { fired = true; openAppContext(app); }, 520);
      });
      el.addEventListener('pointerup', () => { clearTimeout(lp); });
      el.addEventListener('pointercancel', () => { clearTimeout(lp); });
      el.addEventListener('click', (e) => {
        if (fired) { e.preventDefault(); return; }
        openApp(app);
      });
      el.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        clearTimeout(lp);
        openAppContext(app);
      });
    });
  }

  // Context Menu: Rename / Toggle Essential / Swap Pixel Icon / Hide
  function openAppContext(app) {
    const s = ST.get();
    const pal = ST.getActivePalette();
    $('contextTitle').textContent = app.name.toUpperCase();
    const iconNames = Object.keys(D.PIXEL_ICONS);
    $('contextBody').innerHTML = `
      <label class="setting-hint">Rename app</label>
      <div style="display:flex;gap:6px;">
        <input class="lcd-input" id="ctxRename" value="${esc(app.name)}" maxlength="20" />
        <button class="btn-sm btn-invert" id="ctxSaveName">Save</button>
      </div>
      <div class="divider"></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="btn-sm" id="ctxEss">${app.essential ? 'Remove from Home' : 'Add to Essentials'}</button>
        <button class="btn-sm" id="ctxHide">${s.hiddenIds.includes(app.id) ? 'Unhide App' : 'Hide App'}</button>
      </div>
      <div class="divider"></div>
      <div class="setting-hint">Swap pixel icon</div>
      <div class="icon-picker">
        ${iconNames.map((nm) => `<button class="icon-opt ${app.icon === nm ? 'active' : ''}" data-ic="${nm}" title="${nm}"><span class="px-icon" style="width:22px;height:22px;">${D.iconSvg(nm, pal.colorIcons)}</span></button>`).join('')}
      </div>`;
    $('contextOverlay').classList.remove('hidden');
    $('contextOverlay').setAttribute('aria-hidden', 'false');
    $('ctxSaveName').onclick = () => {
      const v = $('ctxRename').value.trim();
      if (v) { app.name = v; ST.save(); AU.ok(); closeContext(); refreshCurrent(); }
    };
    $('ctxEss').onclick = () => {
      app.essential = !app.essential;
      ST.save(); AU.click(); closeContext(); refreshCurrent();
    };
    $('ctxHide').onclick = () => {
      if (s.hiddenIds.includes(app.id)) s.hiddenIds = s.hiddenIds.filter((x) => x !== app.id);
      else s.hiddenIds.push(app.id);
      ST.save(); AU.click(); closeContext(); refreshCurrent();
    };
    $('contextBody').querySelectorAll('[data-ic]').forEach((b) => b.onclick = () => {
      app.icon = b.dataset.ic; ST.save(); AU.click(); closeContext(); refreshCurrent();
    });
  }

  function closeContext() {
    $('contextOverlay').classList.add('hidden');
    $('contextOverlay').setAttribute('aria-hidden', 'true');
  }

  function refreshCurrent() {
    if (currentView === 'home') renderHome();
    else if (currentView === 'apps') renderAppsDrawer();
    else if (currentView === 'settings') renderSettings();
  }

  // ALL APPS DRAWER (swipe up / tap Apps)
  function renderAppsDrawer() {
    const s = ST.get();
    const pal = ST.getActivePalette();
    const cats = ['All', 'Essentials', 'Built-in', 'Games', 'System', 'Social'];
    const list = s.apps
      .filter((a) => !s.hiddenIds.includes(a.id))
      .filter((a) => {
        if (appsFilter === 'Essentials') return a.essential;
        if (appsFilter === 'All') return true;
        return a.cat === appsFilter;
      })
      .filter((a) => a.name.toLowerCase().includes(appsQuery.toLowerCase()))
      .sort((a, b) => a.name.localeCompare(b.name));

    $('viewRoot').innerHTML = `
      <div class="page-wrap drawer-enter">
        <div class="page-header">
          <h1 class="page-title"><span class="px-icon" style="width:24px;height:24px;">${D.iconSvg('grid', pal.colorIcons)}</span>All Apps</h1>
          <button class="btn-sm" data-home="1">← Home</button>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
          <input class="lcd-input" id="appsSearch" placeholder="Search apps…" value="${esc(appsQuery)}" style="max-width:300px;" />
          <div class="tab-strip">${cats.map((c) => `<button class="tab-btn ${c === appsFilter ? 'active' : ''}" data-af="${c}">${c}</button>`).join('')}</div>
        </div>
        <div class="setting-hint">Hold (or right-click) any app to add to Essentials, rename, hide, or swap its pixel icon.</div>
        <div class="apps-list">
          ${list.map((a) => `
            <div class="app-row" data-app="${a.id}">
              <div class="app-row-main">
                <span class="px-icon" style="width:24px;height:24px;flex-shrink:0;">${D.iconSvg(a.icon, pal.colorIcons)}</span>
                <div style="min-width:0;">
                  <div class="app-row-name">${esc(a.name)}</div>
                  <div class="app-row-cat">${esc(a.cat)}</div>
                </div>
              </div>
              <span class="app-row-badge">${a.essential ? 'HOME' : (s.pauseMode === 'off' ? 'OPEN' : 'PAUSE')}</span>
            </div>`).join('') || '<div class="setting-hint">No apps match.</div>'}
        </div>
      </div>`;
    $('viewRoot').querySelector('[data-home]').onclick = goHome;
    $('appsSearch').oninput = (e) => { appsQuery = e.target.value; renderAppsDrawer(); $('appsSearch').focus(); };
    $('viewRoot').querySelectorAll('[data-af]').forEach((b) => b.onclick = () => { appsFilter = b.dataset.af; renderAppsDrawer(); });
    bindAppElements($('viewRoot'), '[data-app]');
  }

  // INSIGHTS (Free screen time tracker — Day/Week/Month/Year vs usual average)
  function renderInsights() {
    const s = ST.get();
    const pal = ST.getActivePalette();
    const keys = Object.keys(s.insights).sort();
    const count = { day: 1, week: 7, month: 14, year: 14 }[insightPeriod] || 7;
    const slice = keys.slice(-count);
    const meta = {
      screenMins: { label: 'Screen Time (min)', unit: 'm' },
      unlocks: { label: 'Unlocks', unit: '' },
      steps: { label: 'Steps', unit: '' },
      calories: { label: 'Calories (kcal)', unit: '' }
    }[insightMetric];
    const vals = slice.map((k) => s.insights[k]?.[insightMetric] || 0);
    const avg = vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0;
    const maxV = Math.max(1, ...vals, avg * 1.15);
    const today = ST.getTodayInsight();
    const avgPct = Math.min(92, Math.round((avg / maxV) * 100));

    $('viewRoot').innerHTML = `
      <div class="page-wrap view-enter">
        <div class="page-header">
          <h1 class="page-title"><span class="px-icon" style="width:24px;height:24px;">${D.iconSvg('chart', pal.colorIcons)}</span>Insights</h1>
          <button class="btn-sm" data-home="1">← Home</button>
        </div>
        <div class="stats-summary">
          <div class="stat-box"><div class="stat-k">TODAY SCREEN</div><div class="stat-v">${Math.floor(today.screenMins / 60)}h ${today.screenMins % 60}m</div></div>
          <div class="stat-box"><div class="stat-k">UNLOCKS</div><div class="stat-v">${today.unlocks}</div></div>
          <div class="stat-box"><div class="stat-k">PAUSES SKIPPED</div><div class="stat-v">${today.pauses}</div></div>
          <div class="stat-box"><div class="stat-k">LONGEST BREAK</div><div class="stat-v">${today.longestBreakMins}m</div></div>
        </div>
        <div class="card">
          <div class="card-title">
            <span>${meta.label.toUpperCase()}</span>
            <div class="tab-strip">
              ${['day','week','month','year'].map((p) => `<button class="tab-btn ${p === insightPeriod ? 'active' : ''}" data-ip="${p}">${p.toUpperCase()}</button>`).join('')}
            </div>
          </div>
          <div class="tab-strip">
            ${Object.entries({ screenMins: 'Screen', unlocks: 'Unlocks', steps: 'Steps', calories: 'Calories' }).map(([k, lbl]) => `<button class="tab-btn ${k === insightMetric ? 'active' : ''}" data-im="${k}">${lbl}</button>`).join('')}
          </div>
          <div class="chart-frame">
            <div class="chart-avg-line" style="bottom:${avgPct}%"><span class="chart-avg-tag">Usual: ${avg}${meta.unit}</span></div>
            ${slice.map((k, i) => {
              const v = vals[i];
              const h = Math.max(4, Math.round((v / maxV) * 90));
              return `<div class="chart-col" title="${k}: ${v}${meta.unit}">
                <div class="chart-bar ${v > avg ? '' : 'muted'}" style="height:${h}%"></div>
                <span class="chart-lbl">${k.slice(5)}</span>
              </div>`;
            }).join('')}
          </div>
          <div class="setting-hint">Compared with your own usual average. No goals, no streaks, no grades.</div>
        </div>
      </div>`;
    $('viewRoot').querySelector('[data-home]').onclick = goHome;
    $('viewRoot').querySelectorAll('[data-ip]').forEach((b) => b.onclick = () => { insightPeriod = b.dataset.ip; renderInsights(); });
    $('viewRoot').querySelectorAll('[data-im]').forEach((b) => b.onclick = () => { insightMetric = b.dataset.im; renderInsights(); });
  }

  // EXTRAS (Calm earning rules + all 10 Themes, 12 Wallpapers, 11 Apps, 10 Games)
  function renderExtras() {
    const s = ST.get();
    const pal = ST.getActivePalette();
    const daysUnder2h = Object.values(s.insights).filter((d) => d.screenMins < 120).length;

    $('viewRoot').innerHTML = `
      <div class="page-wrap view-enter">
        <div class="page-header">
          <h1 class="page-title"><span class="px-icon" style="width:24px;height:24px;">${D.iconSvg('star', pal.colorIcons)}</span>Extras</h1>
          <button class="btn-sm" data-home="1">← Home</button>
        </div>
        <div class="card">
          <div class="card-title"><span>CALM EARNING PROGRESS</span><span>Credits: ${s.earnedCredits}</span></div>
          <div class="setting-hint">Android SmarterPhone lets you earn every Extra by spending less time on your device: 1 free on day 1, another every 3 months, and 1 for every 14 days under 2 hours (no streaks!). In this iPad counterpart, all Extras are unlocked for you.</div>
          <div class="stats-summary">
            <div class="stat-box"><div class="stat-k">DAYS &lt; 2 HOURS</div><div class="stat-v">${daysUnder2h} / 14</div></div>
            <div class="stat-box"><div class="stat-k">THEMES</div><div class="stat-v">10</div></div>
            <div class="stat-box"><div class="stat-k">WALLPAPERS</div><div class="stat-v">12</div></div>
            <div class="stat-box"><div class="stat-k">APPS &amp; GAMES</div><div class="stat-v">11 + 10</div></div>
          </div>
          <label class="setting-row">
            <span><strong>Unlock All Extras (Free Counterpart)</strong></span>
            <input type="checkbox" id="exUnlockAll" ${s.unlockAllExtras ? 'checked' : ''} />
          </label>
        </div>
        <div class="card">
          <div class="card-title"><span>THEMES (10)</span></div>
          <div class="theme-grid">
            ${Object.values(D.THEMES).map((t) => {
              const sw = pal.dark ? t.dark : t.light;
              return `<button class="theme-swatch ${s.theme === t.id ? 'active' : ''}" data-th="${t.id}">
                <span class="swatch-preview" style="background:${sw.bg};color:${sw.fg};border-color:${sw.fg};">Aa 12</span>
                <span>${t.name}${t.free ? ' · Free' : ''}</span>
              </button>`;
            }).join('')}
          </div>
        </div>
        <div class="card">
          <div class="card-title"><span>BUILT-IN APPS (11) &amp; GAMES (10)</span></div>
          <div class="extras-grid">
            ${s.apps.filter((a) => a.builtin || a.game).map((a) => `
              <div class="extra-card">
                <div style="display:flex;align-items:center;gap:8px;">
                  <span class="px-icon" style="width:22px;height:22px;">${D.iconSvg(a.icon, pal.colorIcons)}</span>
                  <strong>${esc(a.name)}</strong>
                </div>
                <button class="btn-sm" data-open-ex="${a.id}">Open</button>
              </div>`).join('')}
          </div>
        </div>
      </div>`;
    $('viewRoot').querySelector('[data-home]').onclick = goHome;
    $('exUnlockAll').onchange = (e) => { s.unlockAllExtras = e.target.checked; ST.save(); renderExtras(); };
    $('viewRoot').querySelectorAll('[data-th]').forEach((b) => b.onclick = () => {
      s.theme = b.dataset.th; ST.save(); ST.applyTheme(); updateStatusBar(); AU.click(); renderExtras();
    });
    $('viewRoot').querySelectorAll('[data-open-ex]').forEach((b) => b.onclick = () => {
      const app = s.apps.find((a) => a.id === b.dataset.openEx);
      openApp(app, true);
    });
  }

  // SETTINGS
  function renderSettings() {
    const s = ST.get();
    const pal = ST.getActivePalette();
    const hiddenApps = s.apps.filter((a) => s.hiddenIds.includes(a.id));

    $('viewRoot').innerHTML = `
      <div class="page-wrap view-enter">
        <div class="page-header">
          <h1 class="page-title"><span class="px-icon" style="width:24px;height:24px;">${D.iconSvg('gear', pal.colorIcons)}</span>Settings</h1>
          <button class="btn-sm" data-home="1">← Home</button>
        </div>

        <div class="settings-grid">
          <div class="card">
            <div class="card-title"><span>DISPLAY &amp; THEME</span></div>
            <div class="theme-grid">
              ${Object.values(D.THEMES).map((t) => {
                const sw = pal.dark ? t.dark : t.light;
                return `<button class="theme-swatch ${s.theme === t.id ? 'active' : ''}" data-th="${t.id}">
                  <span class="swatch-preview" style="background:${sw.bg};color:${sw.fg};border-color:${sw.fg};">LCD</span>
                  <span>${t.name}</span>
                </button>`;
              }).join('')}
            </div>
            <div class="tab-strip">
              ${['light','dark','sun'].map((m) => `<button class="tab-btn ${s.colorMode === m ? 'active' : ''}" data-cm="${m}">${m === 'sun' ? 'Follow Sun' : m.toUpperCase()}</button>`).join('')}
            </div>
            <label>Tint (Gray ↔ Pea Green): <strong>${s.tint}%</strong>
              <input type="range" class="lcd-range" id="setTint" min="0" max="100" value="${s.tint}" />
            </label>
            <label>Contrast: <strong>${s.contrast}%</strong>
              <input type="range" class="lcd-range" id="setCon" min="75" max="135" value="${s.contrast}" />
            </label>
            <label class="setting-row"><span>Text Size</span>
              <select class="lcd-select" id="setScale" style="width:auto;">
                ${[[0.9,'Small'],[1,'Default'],[1.12,'Large'],[1.24,'Extra Large']].map(([v,l]) => `<option value="${v}" ${Number(s.textScale)===v?'selected':''}>${l}</option>`).join('')}
              </select>
            </label>
            <label class="setting-row"><span>LCD Pixel Grid</span><input type="checkbox" id="setGrid" ${s.lcdGrid ? 'checked' : ''} /></label>
            <label class="setting-row"><span>LCD Animations</span><input type="checkbox" id="setAnim" ${s.animations ? 'checked' : ''} /></label>
            <label class="setting-row"><span>Retro Keypad Sounds</span><input type="checkbox" id="setSnd" ${s.sound ? 'checked' : ''} /></label>
          </div>

          <div class="card">
            <div class="card-title"><span>HOME &amp; WIDGETS</span></div>
            <label class="setting-row"><span>iPad Layout</span>
              <select class="lcd-select" id="setLayout" style="width:auto;">
                <option value="split" ${s.layout==='split'?'selected':''}>Split (Landscape)</option>
                <option value="compact" ${s.layout==='compact'?'selected':''}>Centered Compact</option>
              </select>
            </label>
            <label class="setting-row"><span>Widget Box Size</span>
              <select class="lcd-select" id="setWSz" style="width:auto;">
                ${['off','xs','small','medium','large'].map((sz) => `<option value="${sz}" ${s.widgetSize===sz?'selected':''}>${sz.toUpperCase()}</option>`).join('')}
              </select>
            </label>
            <label class="setting-row"><span>Home Toolbar Strip</span><input type="checkbox" id="setTool" ${s.toolbarShow ? 'checked' : ''} /></label>
            <div class="divider"></div>
            <div class="setting-hint">Widgets on Home (tick &amp; reorder)</div>
            <div style="display:flex;flex-direction:column;gap:6px;">
              ${s.widgetOrder.map((w, i) => `
                <div class="setting-row" style="border:1px solid var(--lcd-border);padding:5px 8px;">
                  <label style="display:flex;align-items:center;gap:8px;"><input type="checkbox" data-wtog="${w}" ${s.widgetsEnabled[w]?'checked':''} /> ${w.toUpperCase()}</label>
                  <div style="display:flex;gap:4px;">
                    <button class="btn-sm" data-wup="${i}">▲</button>
                    <button class="btn-sm" data-wdn="${i}">▼</button>
                  </div>
                </div>`).join('')}
            </div>
          </div>

          <div class="card">
            <div class="card-title"><span>PAUSE, REGION &amp; PAGER</span></div>
            <label class="setting-row"><span>Mindful Pause Mode</span>
              <select class="lcd-select" id="setPM" style="width:auto;">
                <option value="code" ${s.pauseMode==='code'?'selected':''}>Keypad Code</option>
                <option value="math" ${s.pauseMode==='math'?'selected':''}>Math Problem</option>
                <option value="off" ${s.pauseMode==='off'?'selected':''}>Off</option>
              </select>
            </label>
            <label class="setting-row"><span>Code Length</span>
              <select class="lcd-select" id="setPD" style="width:auto;">
                ${[4,6,8].map((n) => `<option value="${n}" ${s.pauseDigits===n?'selected':''}>${n} digits</option>`).join('')}
              </select>
            </label>
            <label class="setting-row"><span>Weather Town (No GPS)</span>
              <select class="lcd-select" id="setCity" style="width:auto;">
                ${D.CITIES.map((c) => `<option value="${c.id}" ${s.cityId===c.id?'selected':''}>${c.name}</option>`).join('')}
              </select>
            </label>
            <label class="setting-row"><span>Temp Unit</span>
              <select class="lcd-select" id="setUnit" style="width:auto;">
                <option value="C" ${s.unitTemp==='C'?'selected':''}>Celsius (°C)</option>
                <option value="F" ${s.unitTemp==='F'?'selected':''}>Fahrenheit (°F)</option>
              </select>
            </label>
            <label class="setting-row"><span>24-Hour Clock</span><input type="checkbox" id="set24h" ${s.use24h ? 'checked' : ''} /></label>
            <button class="btn" id="setOpenLock">Lock Screen Wallpaper Studio</button>
            <button class="btn btn-invert" id="setOpenPager">Enter Pager Mode</button>
          </div>

          <div class="card">
            <div class="card-title"><span>HIDDEN APPS &amp; BACKUP</span></div>
            ${hiddenApps.length ? hiddenApps.map((a) => `
              <div class="setting-row"><span>${esc(a.name)}</span><button class="btn-sm" data-unhide="${a.id}">Unhide</button></div>
            `).join('') : '<div class="setting-hint">No hidden apps.</div>'}
            <div class="divider"></div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn-sm" id="setExport">Export Backup JSON</button>
              <button class="btn-sm" id="setImport">Import JSON</button>
              <button class="btn-sm" id="setReset">Reset Defaults</button>
            </div>
            <input type="file" id="importFile" accept=".json" class="hidden" />
          </div>
        </div>
      </div>`;

    $('viewRoot').querySelector('[data-home]').onclick = goHome;
    $('viewRoot').querySelectorAll('[data-th]').forEach((b) => b.onclick = () => { s.theme = b.dataset.th; ST.save(); ST.applyTheme(); updateStatusBar(); AU.click(); renderSettings(); });
    $('viewRoot').querySelectorAll('[data-cm]').forEach((b) => b.onclick = () => { s.colorMode = b.dataset.cm; ST.save(); ST.applyTheme(); updateStatusBar(); renderSettings(); });
    $('setTint').oninput = (e) => { s.tint = Number(e.target.value); ST.save(); ST.applyTheme(); };
    $('setCon').oninput = (e) => { s.contrast = Number(e.target.value); ST.save(); ST.applyTheme(); };
    $('setScale').onchange = (e) => { s.textScale = Number(e.target.value); ST.save(); ST.applyTheme(); };
    $('setGrid').onchange = (e) => { s.lcdGrid = e.target.checked; ST.save(); ST.applyTheme(); };
    $('setAnim').onchange = (e) => { s.animations = e.target.checked; ST.save(); ST.applyTheme(); };
    $('setSnd').onchange = (e) => { s.sound = e.target.checked; ST.save(); };
    $('setLayout').onchange = (e) => { s.layout = e.target.value; ST.save(); };
    $('setWSz').onchange = (e) => { s.widgetSize = e.target.value; ST.save(); };
    $('setTool').onchange = (e) => { s.toolbarShow = e.target.checked; ST.save(); };
    $('viewRoot').querySelectorAll('[data-wtog]').forEach((cb) => cb.onchange = () => { s.widgetsEnabled[cb.dataset.wtog] = cb.checked; ST.save(); });
    $('viewRoot').querySelectorAll('[data-wup]').forEach((b) => b.onclick = () => {
      const i = Number(b.dataset.wup);
      if (i > 0) { const t = s.widgetOrder[i - 1]; s.widgetOrder[i - 1] = s.widgetOrder[i]; s.widgetOrder[i] = t; ST.save(); renderSettings(); }
    });
    $('viewRoot').querySelectorAll('[data-wdn]').forEach((b) => b.onclick = () => {
      const i = Number(b.dataset.wdn);
      if (i < s.widgetOrder.length - 1) { const t = s.widgetOrder[i + 1]; s.widgetOrder[i + 1] = s.widgetOrder[i]; s.widgetOrder[i] = t; ST.save(); renderSettings(); }
    });
    $('setPM').onchange = (e) => { s.pauseMode = e.target.value; ST.save(); };
    $('setPD').onchange = (e) => { s.pauseDigits = Number(e.target.value); ST.save(); };
    $('setCity').onchange = (e) => { s.cityId = e.target.value; s.weatherCache = null; ST.save(); ST.applyTheme(); fetchWeather(true); };
    $('setUnit').onchange = (e) => { s.unitTemp = e.target.value; ST.save(); };
    $('set24h').onchange = (e) => { s.use24h = e.target.checked; ST.save(); };
    $('setOpenLock').onclick = openLockScreen;
    $('setOpenPager').onclick = openPager;
    $('viewRoot').querySelectorAll('[data-unhide]').forEach((b) => b.onclick = () => { s.hiddenIds = s.hiddenIds.filter((x) => x !== b.dataset.unhide); ST.save(); renderSettings(); });
    $('setExport').onclick = () => {
      const blob = new Blob([ST.exportBackup()], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'smarterphone-ipad-backup.json'; a.click();
    };
    $('setImport').onclick = () => $('importFile').click();
    $('importFile').onchange = (e) => {
      const f = e.target.files?.[0]; if (!f) return;
      const r = new FileReader();
      r.onload = () => { try { ST.importBackup(String(r.result)); toast('Backup restored!'); renderSettings(); } catch (_) { toast('Invalid JSON backup'); } };
      r.readAsText(f);
    };
    $('setReset').onclick = () => { if (confirm('Reset all SmarterPhone settings?')) { ST.resetAll(); toast('Reset complete'); renderSettings(); } };
  }

  // Notification & Quick Controls Shade
  function openShade() {
    const s = ST.get();
    const pal = ST.getActivePalette();
    $('quickToggles').innerHTML = `
      <button class="btn-sm ${pal.dark ? 'btn-invert' : ''}" id="qtDark">${pal.dark ? 'Dark: ON' : 'Light: ON'}</button>
      <button class="btn-sm" id="qtPager">Pager Mode</button>
      <button class="btn-sm" id="qtLock">Lock Preview</button>
      <button class="btn-sm" id="qtFocus">Focus Timer</button>`;
    $('qtDark').onclick = () => { s.colorMode = pal.dark ? 'light' : 'dark'; ST.save(); ST.applyTheme(); updateStatusBar(); openShade(); };
    $('qtPager').onclick = () => { closeShade(); openPager(); };
    $('qtLock').onclick = () => { closeShade(); openLockScreen(); };
    $('qtFocus').onclick = () => { closeShade(); navigate('builtin', 'focus'); };
    $('alertsList').innerHTML = s.alerts.map((a) => `
      <div class="alert-item">
        <div class="alert-meta"><strong>${esc(a.app)}</strong><span>${esc(a.time)}</span></div>
        <div style="font-weight:700;">${esc(a.from)}</div>
        <div style="font-size:13px;">${esc(a.body)}</div>
      </div>`).join('') || '<div class="setting-hint">No recent notifications.</div>';
    $('shadeOverlay').classList.remove('hidden');
    $('shadeOverlay').setAttribute('aria-hidden', 'false');
    $('shadeOverlay').querySelector('.shade-panel').classList.add('shade-enter');
  }
  function closeShade() { $('shadeOverlay').classList.add('hidden'); $('shadeOverlay').setAttribute('aria-hidden', 'true'); }

  // Lock Screen Wallpaper Preview + PNG Export
  function openLockScreen() {
    const s = ST.get();
    lockIdx = Math.max(0, D.WALLPAPERS.findIndex((w) => w.id === s.wallpaper));
    drawLock();
    $('lockOverlay').classList.remove('hidden');
    $('lockOverlay').setAttribute('aria-hidden', 'false');
  }
  function drawLock() {
    const wp = D.WALLPAPERS[lockIdx];
    const pal = ST.getActivePalette();
    const w = getWeatherData();
    ST.get().wallpaper = wp.id; ST.save();
    $('lockName').textContent = wp.name;
    $('lockWeather').textContent = `${w.name} · ${fmtTemp(w.tempC)} · ${w.cond}`;
    window.SP_WALLPAPERS.draw($('lockCanvas'), wp.id, pal, Math.max(360, window.innerWidth), Math.max(480, window.innerHeight));
    updateClocks();
  }
  function closeLockScreen() { $('lockOverlay').classList.add('hidden'); $('lockOverlay').setAttribute('aria-hidden', 'true'); }

  // Pager Mode (Hold Leave)
  function openPager() {
    pagerIdx = 0;
    renderPagerMsg();
    updateClocks();
    updateStatusBar();
    $('pagerOverlay').classList.remove('hidden');
    $('pagerOverlay').setAttribute('aria-hidden', 'false');
  }
  function renderPagerMsg() {
    const msgs = ST.get().alerts.filter((a) => a.pager);
    const total = Math.max(1, msgs.length);
    pagerIdx = (pagerIdx + total) % total;
    const m = msgs[pagerIdx];
    $('pagerMsgMeta').textContent = msgs.length ? `MSG ${pagerIdx + 1} / ${msgs.length}` : 'QUIET · 0 MSGS';
    $('pagerMsgFrom').textContent = m ? `${m.from} (${m.app})` : 'All calm';
    $('pagerMsgBody').textContent = m ? m.body : 'Only priority calls and messages appear here while Pager mode is active.';
  }
  function closePager() { $('pagerOverlay').classList.add('hidden'); $('pagerOverlay').setAttribute('aria-hidden', 'true'); flashLcd(); AU.ok(); }

  // Global Event Wiring & Initialization
  function init() {
    ST.applyTheme();
    updateStatusBar();
    navigate('home');

    // Bottom bar
    $('btnOpenApps').onclick = () => navigate('apps');
    $('btnOpenInsights').onclick = () => navigate('insights');
    $('btnOpenExtras').onclick = () => navigate('extras');
    $('btnOpenSettings').onclick = () => navigate('settings');

    // Top bar
    $('btnShadePull').onclick = openShade;
    $('btnCloseShade').onclick = closeShade;
    $('btnClearAlerts').onclick = () => { ST.get().alerts = []; ST.save(); openShade(); };
    $('btnFocusBadge').onclick = () => navigate('builtin', 'focus');
    $('btnLockPreview').onclick = openLockScreen;
    $('btnPagerQuick').onclick = openPager;

    // Context & Pause modals
    $('btnCloseContext').onclick = closeContext;
    $('btnPauseCancel').onclick = () => closePauseModal(true);

    // Lock Screen controls
    $('btnLockPrev').onclick = () => { lockIdx = (lockIdx - 1 + D.WALLPAPERS.length) % D.WALLPAPERS.length; drawLock(); };
    $('btnLockNext').onclick = () => { lockIdx = (lockIdx + 1) % D.WALLPAPERS.length; drawLock(); };
    $('btnLockExport').onclick = () => {
      window.SP_WALLPAPERS.exportPng(D.WALLPAPERS[lockIdx].id, ST.getActivePalette(), $('lockTime').textContent, $('lockDate').textContent);
      toast('Saved iPad Lock Screen PNG!');
    };
    $('btnLockClose').onclick = closeLockScreen;

    // Pager controls
    $('btnPagerPrev').onclick = () => { pagerIdx--; renderPagerMsg(); AU.click(); };
    $('btnPagerNext').onclick = () => { pagerIdx++; renderPagerMsg(); AU.click(); };
    const holdBtn = $('btnPagerLeave');
    const prog = $('holdProgress');
    const startHold = () => {
      holdPct = 0;
      clearInterval(holdTimer);
      holdTimer = setInterval(() => {
        holdPct += 5;
        prog.style.width = `${Math.min(100, holdPct)}%`;
        if (holdPct >= 100) { clearInterval(holdTimer); prog.style.width = '0%'; closePager(); }
      }, 65);
    };
    const endHold = () => { clearInterval(holdTimer); holdPct = 0; prog.style.width = '0%'; };
    holdBtn.addEventListener('pointerdown', startHold);
    holdBtn.addEventListener('pointerup', endHold);
    holdBtn.addEventListener('pointerleave', endHold);
    holdBtn.addEventListener('pointercancel', endHold);

    // Physical keyboard support for Pause keypad + Escape back
    window.addEventListener('keydown', (e) => {
      if (pauseCtx) {
        if (e.key >= '0' && e.key <= '9') handlePauseKey(e.key);
        else if (e.key === 'Backspace') handlePauseKey('⌫');
        else if (e.key === 'Escape') closePauseModal(true);
      } else if (e.key === 'Escape') {
        if (!$('shadeOverlay').classList.contains('hidden')) closeShade();
        else if (!$('contextOverlay').classList.contains('hidden')) closeContext();
        else if (!$('lockOverlay').classList.contains('hidden')) closeLockScreen();
      }
    });

    // Vertical swipe gestures on Home (up = Apps, down = Shade)
    let touchY = null, touchX = null;
    $('viewRoot').addEventListener('touchstart', (e) => {
      touchY = e.touches[0].clientY;
      touchX = e.touches[0].clientX;
    }, { passive: true });
    $('viewRoot').addEventListener('touchend', (e) => {
      if (touchY === null || currentView !== 'home') return;
      const dy = e.changedTouches[0].clientY - touchY;
      const dx = Math.abs(e.changedTouches[0].clientX - touchX);
      if (Math.abs(dy) > 90 && dx < 60) {
        if (dy < 0) navigate('apps');
        else if ($('viewRoot').scrollTop === 0) openShade();
      }
      touchY = null;
    }, { passive: true });

    // Real Battery API when available
    if (navigator.getBattery) {
      navigator.getBattery().then((bat) => {
        const sync = () => { window.__spBatteryPct = Math.round(bat.level * 100); updateStatusBar(); };
        sync();
        bat.addEventListener('levelchange', sync);
      }).catch(() => {});
    }

    // Live clock & Focus Timer ticker
    setInterval(() => {
      updateClocks();
      const f = ST.get().focus;
      if (f.running) {
        const left = Math.max(0, Math.round((f.targetEnd - Date.now()) / 1000));
        f.remainingSec = left;
        if (left === 0) {
          f.running = false;
          f.phase = f.phase === 'work' ? 'rest' : 'work';
          f.remainingSec = (f.phase === 'work' ? f.workMin : f.restMin) * 60;
          ST.save(); AU.chime(); toast(f.phase === 'rest' ? 'Focus complete! Take a rest.' : 'Break over! Ready to focus.');
        }
        updateStatusBar();
      }
    }, 1000);

    // Track screen time minutes locally
    setInterval(() => { ST.recordMinuteTick(); }, 60000);

    // Register service worker for offline iPad PWA install
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }

    // Silent background weather refresh
    fetchWeather(false);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
