// Persistent SmarterPhone state, theme Tint/Contrast engine, Follow Sun, and Insights tracker
window.SP_STATE = (() => {
  const KEY = 'smarterphone_ipad_state_v1';

  function todayStr(offsetDays = 0) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    return d.toISOString().slice(0, 10);
  }

  function seedInsights() {
    const days = {};
    const sampleMins = [92, 114, 78, 105, 84, 62, 74, 88, 96, 70, 68, 54, 66, 48];
    for (let i = 13; i >= 0; i--) {
      const k = todayStr(-i);
      const mins = sampleMins[13 - i] ?? 75;
      days[k] = {
        screenMins: mins,
        unlocks: Math.round(mins * 0.42 + 6),
        pauses: (i % 4) + 1,
        steps: 3400 + ((i * 733) % 4800),
        calories: 1450 + ((i * 197) % 520),
        longestBreakMins: 95 + ((i * 31) % 140)
      };
    }
    return days;
  }

  function makeDefaults() {
    return {
      theme: 'classic',
      colorMode: 'light', // 'light' | 'dark' | 'sun'
      tint: 25,           // 0 = pure neutral gray, 100 = classic pea green
      contrast: 100,      // 70..135
      textScale: 1,       // 0.9 | 1 | 1.12 | 1.25
      lcdGrid: true,
      animations: true,
      sound: true,
      layout: 'split',    // 'split' | 'compact'
      use24h: false,
      unitTemp: 'C',      // 'C' | 'F'
      cityId: 'bengaluru',
      worldCities: ['bengaluru', 'london', 'nyc', 'tokyo'],
      pauseMode: 'code',  // 'code' | 'math' | 'off'
      pauseDigits: 4,     // 4 | 6 | 8
      focusLocksApps: true,
      widgetSize: 'medium', // 'off' | 'xs' | 'small' | 'medium' | 'large'
      widgetOrder: ['calendar', 'weather', 'habits', 'checklist', 'notes', 'days'],
      widgetsEnabled: { calendar: true, weather: true, habits: true, checklist: true, notes: true, days: true },
      toolbarShow: true,
      wallpaper: 'grid',
      unlockAllExtras: true,
      earnedCredits: 1,
      unlockedExtras: {},
      apps: JSON.parse(JSON.stringify(window.SP_DATA.DEFAULT_APPS)),
      hiddenIds: [],
      alerts: [
        { id: 'a1', app: 'Messages', from: 'Priya', body: 'Dinner at 8pm near Indiranagar?', time: '10:12', pager: true },
        { id: 'a2', app: 'Calendar', from: 'Focus Block', body: 'Design review starts at 14:00', time: '09:30', pager: false },
        { id: 'a3', app: 'Phone', from: 'Mom', body: 'Call me when you are free tonight', time: '08:45', pager: true }
      ],
      calendarEvents: [
        { id: 'e1', time: '11:30', title: 'Deep work sprint' },
        { id: 'e2', time: '14:00', title: 'Design review' },
        { id: 'e3', time: '18:30', title: 'Walk & stretch' },
        { id: 'e4', time: '20:00', title: 'Dinner w/ Priya' }
      ],
      calendarSynced: true,
      habits: [
        { id: 'h1', name: 'Read 20 min', days: [1,2,3,4,5,6,0], log: { [todayStr(-1)]: true, [todayStr(-2)]: true } },
        { id: 'h2', name: 'Evening walk', days: [1,2,3,4,5,6,0], log: { [todayStr(-1)]: true } },
        { id: 'h3', name: 'No late scroll', days: [0,1,2,3,4], log: { [todayStr(-2)]: true } }
      ],
      checklist: [
        { id: 'c1', text: 'Pick up coffee beans', done: false },
        { id: 'c2', text: 'Send project invoice', done: false },
        { id: 'c3', text: 'Water balcony plants', done: true }
      ],
      notes: [
        { id: 'n1', text: 'Quiet phone rule\nKeep essential tools on Home. Put feeds behind the keypad pause.', updated: todayStr() },
        { id: 'n2', text: 'Packing list\nCharger, notebook, pen, water bottle, sunglasses.', updated: todayStr(-1) }
      ],
      expenses: [
        { id: 'x1', label: 'Filter coffee', amount: 180, cat: 'Food', date: todayStr() },
        { id: 'x2', label: 'Metro pass', amount: 450, cat: 'Travel', date: todayStr(-1) },
        { id: 'x3', label: 'Bookshop', amount: 699, cat: 'Books', date: todayStr(-3) }
      ],
      expenseCurrency: 'INR',
      expenseBudget: 12000,
      daysList: [
        { id: 'd1', title: 'Kyoto trip', date: todayStr(42), repeat: false },
        { id: 'd2', title: 'Started SmarterPhone', date: todayStr(-18), repeat: false },
        { id: 'd3', title: 'Birthday', date: todayStr(110), repeat: true }
      ],
      radioPresets: ['groove', 'drone', 'lush', 'secret', 'beat', 'space'],
      insights: seedInsights(),
      weatherCache: null,
      currencyRates: null,
      currencyUpdated: 'Offline table',
      focus: { running: false, phase: 'work', remainingSec: 25 * 60, workMin: 25, restMin: 5, targetEnd: 0 },
      highScores: { snake: 0, bricks: 0, raiders: 0, stack: 0 }
    };
  }

  let state = load();

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return makeDefaults();
      const parsed = JSON.parse(raw);
      const defs = makeDefaults();
      const merged = Object.assign({}, defs, parsed);
      merged.widgetsEnabled = Object.assign({}, defs.widgetsEnabled, parsed.widgetsEnabled || {});
      merged.highScores = Object.assign({}, defs.highScores, parsed.highScores || {});
      merged.focus = Object.assign({}, defs.focus, parsed.focus || {});
      if (!Array.isArray(merged.apps) || !merged.apps.length) merged.apps = defs.apps;
      return merged;
    } catch (_) {
      return makeDefaults();
    }
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (_) {}
  }

  function hexToRgb(hex) {
    const clean = hex.replace('#', '');
    const n = parseInt(clean, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function rgbToHex(r, g, b) {
    const cl = (v) => Math.max(0, Math.min(255, Math.round(v)));
    return '#' + [cl(r), cl(g), cl(b)].map((v) => v.toString(16).padStart(2, '0')).join('');
  }

  function mix(h1, h2, t) {
    const [r1, g1, b1] = hexToRgb(h1);
    const [r2, g2, b2] = hexToRgb(h2);
    return rgbToHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
  }

  function getSunTimes(lat, lon, date = new Date(), tz = null) {
    // Simple local solar approximation adjusted to the selected city's timezone
    const start = new Date(date.getFullYear(), 0, 0);
    const day = Math.floor((date - start) / 86400000);
    const rad = Math.PI / 180;
    const decl = -23.44 * Math.cos(rad * (360 / 365) * (day + 10));
    const cosH = Math.max(-1, Math.min(1, -Math.tan(lat * rad) * Math.tan(decl * rad)));
    const halfDayHrs = Math.acos(cosH) / rad / 15;
    let tzOff = -date.getTimezoneOffset() / 60;
    if (tz) {
      try {
        const utcDate = new Date(date.toLocaleString('en-US', { timeZone: 'UTC' }));
        const tzDate = new Date(date.toLocaleString('en-US', { timeZone: tz }));
        tzOff = (tzDate - utcDate) / 3600000;
      } catch (_) {}
    }
    const solarNoon = 12 - lon / 15 + tzOff;
    return { sunrise: solarNoon - halfDayHrs, sunset: solarNoon + halfDayHrs };
  }

  function isDarkNow() {
    if (state.colorMode === 'dark') return true;
    if (state.colorMode === 'light') return false;
    const city = window.SP_DATA.CITIES.find((c) => c.id === state.cityId) || window.SP_DATA.CITIES[0];
    const now = new Date();
    const { sunrise, sunset } = getSunTimes(city.lat, city.lon, now, city.tz);
    let hr = now.getHours() + now.getMinutes() / 60;
    try {
      const parts = new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: city.tz }).formatToParts(now);
      const h = Number(parts.find((p) => p.type === 'hour')?.value || 0);
      const m = Number(parts.find((p) => p.type === 'minute')?.value || 0);
      hr = (h % 24) + m / 60;
    } catch (_) {}
    return hr < sunrise || hr >= sunset;
  }

  function getActivePalette() {
    const t = window.SP_DATA.THEMES[state.theme] || window.SP_DATA.THEMES.classic;
    const dark = isDarkNow();
    const base = dark ? t.dark : t.light;
    let bg = base.bg, surface = base.surface, fg = base.fg;

    // Classic-style gray ↔ pea green tint shift
    if (t.tintable && state.theme === 'classic') {
      const f = (state.tint - 25) / 100;
      if (!dark) {
        if (f >= 0) {
          bg = mix(base.bg, '#9dbb47', f * 0.72);
          surface = mix(base.surface, '#8da93c', f * 0.72);
          fg = mix(base.fg, '#132a0e', f * 0.7);
        } else {
          bg = mix(base.bg, '#d7d7d7', Math.abs(f) * 2.2);
          surface = mix(base.surface, '#c8c8c8', Math.abs(f) * 2.2);
          fg = mix(base.fg, '#1a1a1a', Math.abs(f) * 1.5);
        }
      } else {
        if (f >= 0) {
          bg = mix(base.bg, '#1c2b0e', f * 0.8);
          fg = mix(base.fg, '#b7e05c', f * 0.7);
        } else {
          bg = mix(base.bg, '#1a1a1a', Math.abs(f) * 2);
          fg = mix(base.fg, '#e0e0e0', Math.abs(f) * 2);
        }
      }
    } else if (t.tintable && state.tint !== 25) {
      const f = (state.tint - 25) / 100;
      bg = f > 0 ? mix(bg, '#7c9a3d', f * 0.22) : mix(bg, dark ? '#111111' : '#e0e0e0', Math.abs(f) * 0.3);
    }

    return { bg, surface, fg, bezel: base.bezel, bezelB: base.bezelB, dark, colorIcons: t.colorIcons, pocketFrame: !!t.pocketFrame, theme: t };
  }

  function applyTheme() {
    const p = getActivePalette();
    const r = document.documentElement.style;
    const [fr, fgC, fb] = hexToRgb(p.fg);
    r.setProperty('--lcd-bg', p.bg);
    r.setProperty('--lcd-surface', p.surface);
    r.setProperty('--lcd-fg', p.fg);
    r.setProperty('--lcd-fg-soft', `rgba(${fr},${fgC},${fb},0.6)`);
    r.setProperty('--lcd-fg-ghost', `rgba(${fr},${fgC},${fb},0.14)`);
    r.setProperty('--lcd-border', `rgba(${fr},${fgC},${fb},0.34)`);
    r.setProperty('--bezel-bg', p.bezel);
    r.setProperty('--bezel-border', p.bezelB);
    r.setProperty('--text-scale', String(state.textScale));
    r.setProperty('--contrast-filter', `contrast(${(state.contrast / 100).toFixed(2)})`);
    document.body.classList.toggle('lcd-grid', !!state.lcdGrid);
    document.body.classList.toggle('anim-on', !!state.animations);
    const bezel = document.getElementById('bezel');
    if (bezel) bezel.classList.toggle('pocket-frame', p.pocketFrame);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', p.bg);
  }

  function getTodayInsight() {
    const k = todayStr();
    if (!state.insights[k]) {
      state.insights[k] = { screenMins: 1, unlocks: 1, pauses: 0, steps: 0, calories: 1400, longestBreakMins: 0 };
    }
    return state.insights[k];
  }

  function recordUnlock() {
    getTodayInsight().unlocks += 1;
    save();
  }

  function recordPauseCancel() {
    getTodayInsight().pauses += 1;
    save();
  }

  function recordMinuteTick() {
    getTodayInsight().screenMins += 1;
    save();
  }

  function isExtraUnlocked(id) {
    return state.unlockAllExtras || !!state.unlockedExtras[id];
  }

  function exportBackup() {
    return JSON.stringify(state, null, 2);
  }

  function importBackup(jsonText) {
    const parsed = JSON.parse(jsonText);
    state = Object.assign(makeDefaults(), parsed);
    save();
    applyTheme();
  }

  function resetAll() {
    state = makeDefaults();
    save();
    applyTheme();
  }

  return {
    get: () => state,
    save,
    todayStr,
    getActivePalette,
    applyTheme,
    isDarkNow,
    getSunTimes,
    getTodayInsight,
    recordUnlock,
    recordPauseCancel,
    recordMinuteTick,
    isExtraUnlocked,
    exportBackup,
    importBackup,
    resetAll
  };
})();
