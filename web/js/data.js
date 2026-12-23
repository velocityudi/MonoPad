// SmarterPhone for iPad — Themes, Pixel Icons, Cities, Currencies, Radio & App Catalog
window.SP_DATA = (() => {
  // All 10 official SmarterPhone themes (Light & Dark palettes)
  const THEMES = {
    classic: {
      id: 'classic', name: 'Classic', free: true, desc: 'Two-tone gray/sage LCD screen',
      light: { bg: '#c8d0be', surface: '#bdc6b2', fg: '#1d261a', bezel: '#2b2f2a', bezelB: '#444943' },
      dark:  { bg: '#1e241d', surface: '#262d24', fg: '#c8d4bc', bezel: '#141713', bezelB: '#2d332c' },
      tintable: true, colorIcons: false
    },
    amber: {
      id: 'amber', name: 'Amber', free: false, desc: 'Warm amber pixels on black',
      light: { bg: '#f2dfba', surface: '#e7d0a3', fg: '#3b2406', bezel: '#2d1e0b', bezelB: '#4c3314' },
      dark:  { bg: '#120b02', surface: '#1d1205', fg: '#ffb238', bezel: '#0b0702', bezelB: '#332008' },
      tintable: true, colorIcons: false
    },
    backlight: {
      id: 'backlight', name: 'Backlight', free: false, desc: 'Blue-green digital watch glow',
      light: { bg: '#bce8dc', surface: '#a7ded0', fg: '#0c3029', bezel: '#182b27', bezelB: '#2a4a43' },
      dark:  { bg: '#07221d', surface: '#0c2f28', fg: '#5ff0cf', bezel: '#041411', bezelB: '#164d42' },
      tintable: true, colorIcons: false
    },
    ice: {
      id: 'ice', name: 'Ice', free: false, desc: 'Cool blue-white LCD screen',
      light: { bg: '#dce7f2', surface: '#cbd9e8', fg: '#102135', bezel: '#1c2633', bezelB: '#334459' },
      dark:  { bg: '#0e1722', surface: '#162233', fg: '#b9d8f7', bezel: '#080e16', bezelB: '#273a54' },
      tintable: true, colorIcons: false
    },
    paper: {
      id: 'paper', name: 'Paper', free: false, desc: 'Crisp e-reader black & white',
      light: { bg: '#f2f0eb', surface: '#e7e4dc', fg: '#161616', bezel: '#222222', bezelB: '#444444' },
      dark:  { bg: '#161616', surface: '#222222', fg: '#eceae4', bezel: '#0c0c0c', bezelB: '#353535' },
      tintable: false, colorIcons: false
    },
    terminal: {
      id: 'terminal', name: 'Terminal', free: false, desc: 'Phosphor green CRT monitor',
      light: { bg: '#d4ebd4', surface: '#c1e0c1', fg: '#0c330c', bezel: '#132413', bezelB: '#264426' },
      dark:  { bg: '#051205', surface: '#0a1f0a', fg: '#52ff60', bezel: '#030a03', bezelB: '#184218' },
      tintable: true, colorIcons: false
    },
    crash: {
      id: 'crash', name: 'Crash', free: false, desc: 'Old computer blue crash screen',
      light: { bg: '#d8e0f5', surface: '#c4d0ee', fg: '#0b227a', bezel: '#141d3c', bezelB: '#283972' },
      dark:  { bg: '#0827a8', surface: '#0e32c4', fg: '#e2e6ee', bezel: '#05145c', bezelB: '#2b4ed4' },
      tintable: false, colorIcons: false
    },
    pocket: {
      id: 'pocket', name: 'Pocket', free: false, desc: 'Green screen in a gray bezel',
      light: { bg: '#9bbc0f', surface: '#8bac0f', fg: '#0f380f', bezel: '#b2b2b8', bezelB: '#6d6d75' },
      dark:  { bg: '#1b2b0a', surface: '#243a0d', fg: '#9bbc0f', bezel: '#686870', bezelB: '#44444a' },
      tintable: true, colorIcons: false, pocketFrame: true
    },
    midnight: {
      id: 'midnight', name: 'Midnight', free: false, desc: 'Pure OLED black & crisp white',
      light: { bg: '#ededed', surface: '#dfdfdf', fg: '#000000', bezel: '#101010', bezelB: '#303030' },
      dark:  { bg: '#000000', surface: '#0f0f0f', fg: '#ffffff', bezel: '#000000', bezelB: '#2b2b2b' },
      tintable: false, colorIcons: false
    },
    color: {
      id: 'color', name: 'Color', free: false, desc: 'Full-color pixel icons on silver',
      light: { bg: '#d4d6dc', surface: '#c5c8d0', fg: '#1e222a', bezel: '#2b2e36', bezelB: '#484d59' },
      dark:  { bg: '#191c22', surface: '#22262f', fg: '#dfe4ee', bezel: '#101216', bezelB: '#353a46' },
      tintable: false, colorIcons: true
    }
  };

  // Crisp 10x10 pixel-art icon definitions (each string = 10 chars, '#' = ink)
  const PIXEL_ICONS = {
    grid:     ['##.##.##..', '##.##.##..', '..........', '##.##.##..', '##.##.##..', '..........', '##.##.##..', '##.##.##..', '..........', '..........'],
    chart:    ['........##', '........##', '.....##.##', '.....##.##', '..##.##.##', '..##.##.##', '..##.##.##', '#.##.##.##', '##########', '..........'],
    star:     ['....##....', '....##....', '...####...', '##########', '.########.', '..######..', '..##..##..', '.##....##.', '#........#', '..........'],
    gear:     ['...####...', '.##.##.##.', '.#..##..#.', '###.##.###', '..##..##..', '..##..##..', '###.##.###', '.#..##..#.', '.##.##.##.', '...####...'],
    phone:    ['.##.......', '###.......', '.###......', '..###.....', '...###....', '....###.##', '.....#####', '......####', '.......##.', '..........'],
    mail:     ['##########', '##......##', '#.##..##.#', '#..####..#', '#...##...#', '#........#', '#........#', '##########', '..........', '..........'],
    msg:      ['.########.', '#........#', '#.######.#', '#........#', '#.####...#', '#........#', '.###..###.', '..##......', '.#........', '..........'],
    map:      ['..##..##..', '.###.###..', '#..###..##', '#...#...##', '#...#...##', '#...#...##', '#..###..##', '.###.###..', '..#...#...', '..........'],
    cam:      ['...####...', '##########', '#........#', '#..####..#', '#.#....#.#', '#.#.##.#.#', '#.#....#.#', '#..####..#', '#........#', '##########'],
    photo:    ['##########', '#..##....#', '#..##....#', '#......#.#', '#.....###.', '#..#.#####', '#.###.####', '##########', '..........', '..........'],
    music:    ['...#######', '...#.....#', '...#.....#', '...#######', '...#.....#', '.###...###', '####..####', '.###...###', '..........', '..........'],
    web:      ['..######..', '.#..##..#.', '#...##...#', '##########', '#...##...#', '#...##...#', '##########', '#...##...#', '.#..##..#.', '..######..'],
    cal:      ['..#....#..', '##########', '#........#', '#.##.##.##', '#.##.##.##', '#........#', '#.##.##.##', '#.##.##.##', '#........#', '##########'],
    note:     ['.########.', '.#......#.', '.#.####.#.', '.#......#.', '.#.####.#.', '.#......#.', '.#.###..#.', '.#......#.', '.########.', '..........'],
    check:    ['##########', '#........#', '#......#.#', '#.....##.#', '#.#..##..#', '#.####...#', '#..##....#', '#........#', '##########', '..........'],
    habit:    ['..######..', '.#......#.', '#..#..#..#', '#........#', '#..####..#', '#.#....#.#', '#..####..#', '.#......#.', '..######..', '..........'],
    calc:     ['.########.', '.#......#.', '.#.####.#.', '.#......#.', '.#.#.##.#.', '.#......#.', '.#.#.##.#.', '.#.#.##.#.', '.########.', '..........'],
    conv:     ['...#......', '..###.....', '.#####....', '...#..#...', '##########', '...#..#...', '....#####.', '.....###..', '......#...', '..........'],
    money:    ['....##....', '..######..', '.##.##....', '.######...', '...####...', '....##.##.', '..######..', '....##....', '..........', '..........'],
    clock:    ['..######..', '.#..#...#.', '#...#....#', '#...#....#', '#...###..#', '#........#', '#........#', '.#......#.', '..######..', '..........'],
    focus:    ['...####...', '.##....##.', '.#..##..#.', '#..####..#', '#..####..#', '#...##...#', '.#......#.', '.##....##.', '...####...', '..........'],
    radio:    ['......##..', '....##....', '..##......', '##########', '#.####.#.#', '#.#..#...#', '#.####.#.#', '#........#', '##########', '..........'],
    days:     ['..#....#..', '##########', '#...##...#', '#..###...#', '#...##...#', '#...##...#', '#..####..#', '#........#', '##########', '..........'],
    bag:      ['...####...', '..#....#..', '.########.', '#..#..#..#', '#........#', '#.######.#', '#........#', '#........#', '##########', '..........'],
    bank:     ['....##....', '..######..', '##########', '.#.#..#.#.', '.#.#..#.#.', '.#.#..#.#.', '.#.#..#.#.', '##########', '..........', '..........'],
    book:     ['##.####.##', '#.##..##.#', '#.#.##.#.#', '#.#.##.#.#', '#.#.##.#.#', '#.#.##.#.#', '#.##..##.#', '##.####.##', '..........', '..........'],
    heart:    ['.##.##.##.', '##########', '##########', '##########', '.########.', '..######..', '...####...', '....##....', '..........', '..........'],
    snake:    ['.######...', '#......#..', '#.####.#..', '.....#.#..', '.#####.#..', '.#........', '.#######..', '.......#..', '..######..', '..........'],
    brick:    ['###.##.###', '###.##.###', '..........', '##.###.###', '##.###.###', '..........', '....##....', '..........', '..######..', '..........'],
    card:     ['.########.', '#..#..#..#', '#.##..##.#', '#.#....#.#', '#..####..#', '#...##...#', '#........#', '#........#', '.########.', '..........'],
    mine:     ['#...##...#', '.#.#..#.#.', '..######..', '###.##.###', '###.##.###', '..######..', '.#.#..#.#.', '#...##...#', '..........', '..........'],
    ship:     ['....##....', '...####...', '..######..', '#.######.#', '##########', '##.####.##', '#..#..#..#', '..........', '.#......#.', '..........'],
    chess:    ['...####...', '..######..', '...####...', '..######..', '...####...', '...####...', '..######..', '.########.', '##########', '..........'],
    checker:  ['..######..', '.########.', '##.####.##', '##.####.##', '##..##..##', '##..##..##', '.########.', '..######..', '..........', '..........'],
    sudoku:   ['##########', '#..#..#..#', '#.#...#.##', '##########', '#..#..#..#', '#..#.##..#', '##########', '#.##..#..#', '##########', '..........'],
    stack:    ['..##......', '..##......', '..####....', '..........', '....####..', '####..####', '######.###', '##########', '##########', '..........'],
    sun:      ['#...#....#', '..#####...', '.#.....#..', '##..#..##.', '.#.....#..', '..#####...', '#...#....#', '..........', '..........', '..........'],
    cloud:    ['...####...', '..#....#..', '.##....##.', '#........#', '#........#', '##########', '..........', '..........', '..........', '..........'],
    lock:     ['...####...', '..#....#..', '..#....#..', '.########.', '.###..###.', '.###..###.', '.####.###.', '.########.', '.########.', '..........'],
    app:      ['..######..', '.#......#.', '#..####..#', '#..#..#..#', '#..####..#', '#........#', '#...##...#', '.#......#.', '..######..', '..........']
  };

  // Vibrant retro 8-bit accent colors for "Color" theme
  const COLOR_MAP = {
    phone: '#2c8a47', mail: '#2e64b8', msg: '#2a9d5c', map: '#d97a23',
    cam: '#4e5563', photo: '#c4466c', music: '#cf3c5e', web: '#2678b5',
    cal: '#c93a32', note: '#d4a31e', check: '#2e7d55', habit: '#318c7d',
    calc: '#555d6b', conv: '#6c5a99', money: '#267d47', clock: '#c95c24',
    focus: '#b83c32', radio: '#7d4d9c', days: '#2e6ca8', bag: '#b56c26',
    bank: '#1d6b57', book: '#995c34', heart: '#c93654', snake: '#2f8a36',
    brick: '#c44c2e', card: '#b52b3b', mine: '#3e4652', ship: '#395599',
    chess: '#4f3c2e', checker: '#b53a2a', sudoku: '#2b6cb0', stack: '#804aa8',
    grid: '#3c4554', chart: '#2b7a6b', star: '#d49a1e', gear: '#4f5766',
    sun: '#d98a16', cloud: '#4a7fa8', lock: '#585c63', app: '#4e5d73'
  };

  function iconSvg(name, useColor = false) {
    const rows = PIXEL_ICONS[name] || PIXEL_ICONS.app;
    const fill = useColor ? (COLOR_MAP[name] || 'currentColor') : 'currentColor';
    let rects = '';
    for (let y = 0; y < rows.length; y++) {
      for (let x = 0; x < rows[y].length; x++) {
        if (rows[y][x] === '#') rects += `<rect x="${x}" y="${y}" width="1" height="1" fill="${fill}"/>`;
      }
    }
    return `<svg viewBox="0 0 10 10" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges">${rects}</svg>`;
  }

  // Cities for Weather & Follow-Sun sunrise/sunset (no GPS required!)
  const CITIES = [
    { id: 'bengaluru', name: 'Bengaluru', tz: 'Asia/Kolkata', lat: 12.97, lon: 77.59, defTemp: 24, cond: 'Clear' },
    { id: 'mumbai', name: 'Mumbai', tz: 'Asia/Kolkata', lat: 19.08, lon: 72.88, defTemp: 28, cond: 'Humid' },
    { id: 'delhi', name: 'New Delhi', tz: 'Asia/Kolkata', lat: 28.61, lon: 77.21, defTemp: 19, cond: 'Haze' },
    { id: 'london', name: 'London', tz: 'Europe/London', lat: 51.51, lon: -0.13, defTemp: 8, cond: 'Cloudy' },
    { id: 'nyc', name: 'New York', tz: 'America/New_York', lat: 40.71, lon: -74.01, defTemp: 4, cond: 'Crisp' },
    { id: 'sf', name: 'San Francisco', tz: 'America/Los_Angeles', lat: 37.77, lon: -122.42, defTemp: 13, cond: 'Fog' },
    { id: 'tokyo', name: 'Tokyo', tz: 'Asia/Tokyo', lat: 35.68, lon: 139.69, defTemp: 10, cond: 'Clear' },
    { id: 'singapore', name: 'Singapore', tz: 'Asia/Singapore', lat: 1.35, lon: 103.82, defTemp: 30, cond: 'Showers' },
    { id: 'dubai', name: 'Dubai', tz: 'Asia/Dubai', lat: 25.20, lon: 55.27, defTemp: 25, cond: 'Sunny' },
    { id: 'paris', name: 'Paris', tz: 'Europe/Paris', lat: 48.86, lon: 2.35, defTemp: 7, cond: 'Cloudy' },
    { id: 'sydney', name: 'Sydney', tz: 'Australia/Sydney', lat: -33.87, lon: 151.21, defTemp: 26, cond: 'Breezy' },
    { id: 'toronto', name: 'Toronto', tz: 'America/Toronto', lat: 43.65, lon: -79.38, defTemp: 0, cond: 'Snow' }
  ];

  // Lock screen wallpapers (12 designs, re-colored in every theme Light/Dark)
  const WALLPAPERS = [
    { id: 'plain', name: 'Plain', free: true },
    { id: 'grid', name: 'Grid', free: false },
    { id: 'skyline', name: 'Skyline', free: false },
    { id: 'moon', name: 'Moon', free: false },
    { id: 'cassette', name: 'Cassette', free: false },
    { id: 'tv', name: 'TV', free: false },
    { id: 'globe', name: 'Globe', free: false },
    { id: 'mountain', name: 'Mountain', free: false },
    { id: 'wave', name: 'Wave', free: false },
    { id: 'radar', name: 'Radar', free: false },
    { id: 'circuit', name: 'Circuit', free: false },
    { id: 'stars', name: 'Stars', free: false }
  ];

  // Default app catalog: Built-in SmarterPhone Apps, Games, and iPadOS URL Scheme launchers
  const DEFAULT_APPS = [
    // Essential iPadOS Shortcuts (open real iPad apps via URL schemes)
    { id: 'sys-mail', name: 'Mail', icon: 'mail', cat: 'System', url: 'mailto:', essential: true },
    { id: 'sys-msg', name: 'Messages', icon: 'msg', cat: 'System', url: 'sms:', essential: true },
    { id: 'sys-maps', name: 'Maps', icon: 'map', cat: 'System', url: 'maps://', essential: true },
    { id: 'sys-cal', name: 'Calendar', icon: 'cal', cat: 'System', url: 'calshow://', essential: true },
    { id: 'sys-notes', name: 'Apple Notes', icon: 'note', cat: 'System', url: 'mobilenotes://', essential: false },
    { id: 'sys-reminders', name: 'Reminders', icon: 'check', cat: 'System', url: 'x-apple-reminderkit://', essential: false },
    { id: 'sys-safari', name: 'Safari', icon: 'web', cat: 'System', url: 'https://duckduckgo.com', essential: false },
    { id: 'sys-music', name: 'Music', icon: 'music', cat: 'System', url: 'music://', essential: false },
    { id: 'sys-photos', name: 'Photos', icon: 'photo', cat: 'System', url: 'photos-redirect://', essential: false },
    { id: 'sys-camera', name: 'Camera', icon: 'cam', cat: 'System', url: 'camera://', essential: false },
    { id: 'sys-whatsapp', name: 'WhatsApp', icon: 'phone', cat: 'Social', url: 'whatsapp://', essential: true },
    { id: 'sys-bank', name: 'Banking', icon: 'bank', cat: 'Finance', url: 'https://', essential: false },
    { id: 'sys-books', name: 'Books', icon: 'book', cat: 'Reading', url: 'ibooks://', essential: false },
    { id: 'sys-settings', name: 'iPad Settings', icon: 'gear', cat: 'System', url: 'App-Prefs://', essential: false },

    // Built-in SmarterPhone Retro Apps (11 total!)
    { id: 'app-habits', name: 'Habits', icon: 'habit', cat: 'Built-in', builtin: 'habits', extra: true, essential: false },
    { id: 'app-checklist', name: 'Checklist', icon: 'check', cat: 'Built-in', builtin: 'checklist', extra: true, essential: true },
    { id: 'app-notes', name: 'Notes', icon: 'note', cat: 'Built-in', builtin: 'notes', extra: true, essential: true },
    { id: 'app-converter', name: 'Converter', icon: 'conv', cat: 'Built-in', builtin: 'converter', extra: true, essential: false },
    { id: 'app-currency', name: 'Currency', icon: 'money', cat: 'Built-in', builtin: 'currency', extra: true, essential: false },
    { id: 'app-calc', name: 'Calculator', icon: 'calc', cat: 'Built-in', builtin: 'calculator', extra: true, essential: true },
    { id: 'app-timer', name: 'Timer', icon: 'clock', cat: 'Built-in', builtin: 'timer', extra: true, essential: true },
    { id: 'app-focus', name: 'Focus Timer', icon: 'focus', cat: 'Built-in', builtin: 'focus', extra: true, essential: true },
    { id: 'app-expenses', name: 'Expenses', icon: 'bag', cat: 'Built-in', builtin: 'expenses', extra: true, essential: false },
    { id: 'app-days', name: 'Days', icon: 'days', cat: 'Built-in', builtin: 'days', extra: true, essential: false },
    { id: 'app-radio', name: 'Radio', icon: 'radio', cat: 'Built-in', builtin: 'radio', extra: true, essential: false },

    // Built-in Retro Games (10 total — Snake is free!)
    { id: 'game-snake', name: 'Snake', icon: 'snake', cat: 'Games', game: 'snake', extra: false, essential: true },
    { id: 'game-bricks', name: 'Bricks', icon: 'brick', cat: 'Games', game: 'bricks', extra: true, essential: false },
    { id: 'game-pairs', name: 'Pairs', icon: 'heart', cat: 'Games', game: 'pairs', extra: true, essential: false },
    { id: 'game-mines', name: 'Mines', icon: 'mine', cat: 'Games', game: 'mines', extra: true, essential: false },
    { id: 'game-raiders', name: 'Raiders', icon: 'ship', cat: 'Games', game: 'raiders', extra: true, essential: false },
    { id: 'game-solitaire', name: 'Solitaire', icon: 'card', cat: 'Games', game: 'solitaire', extra: true, essential: false },
    { id: 'game-chess', name: 'Chess', icon: 'chess', cat: 'Games', game: 'chess', extra: true, essential: false },
    { id: 'game-checkers', name: 'Checkers', icon: 'checker', cat: 'Games', game: 'checkers', extra: true, essential: false },
    { id: 'game-sudoku', name: 'Sudoku', icon: 'sudoku', cat: 'Games', game: 'sudoku', extra: true, essential: false },
    { id: 'game-stack', name: 'Stack', icon: 'stack', cat: 'Games', game: 'stack', extra: true, essential: false },

    // Mindful-pause demo apps (non-essential by default)
    { id: 'soc-youtube', name: 'YouTube', icon: 'app', cat: 'Social', url: 'youtube://', essential: false },
    { id: 'soc-insta', name: 'Instagram', icon: 'cam', cat: 'Social', url: 'instagram://', essential: false },
    { id: 'soc-reddit', name: 'Reddit', icon: 'msg', cat: 'Social', url: 'reddit://', essential: false },
    { id: 'soc-x', name: 'X / Twitter', icon: 'web', cat: 'Social', url: 'twitter://', essential: false }
  ];

  // Offline exchange rate table (relative to USD) covering major + global currencies
  const CURRENCIES = {
    USD: 1.0, EUR: 0.92, GBP: 0.79, INR: 84.5, JPY: 154.2, CNY: 7.25, AUD: 1.54, CAD: 1.40,
    CHF: 0.88, SGD: 1.34, HKD: 7.78, AED: 3.67, SAR: 3.75, NZD: 1.70, SEK: 10.9, NOK: 11.0,
    DKK: 6.86, KRW: 1395, MXN: 20.3, BRL: 5.82, ZAR: 18.1, RUB: 99.0, TRY: 34.4, PLN: 4.08,
    THB: 34.5, MYR: 4.46, IDR: 15850, PHP: 58.6, VND: 25400, TWD: 32.5, EGP: 49.3, ILS: 3.72,
    CZK: 23.3, HUF: 377, RON: 4.58, BGN: 1.80, CLP: 970, COP: 4410, PEN: 3.78, ARS: 1005,
    PKR: 278, BDT: 119.5, LKR: 292, NPR: 135.2, NGN: 1650, KES: 129, GHS: 15.8, MAD: 9.95,
    QAR: 3.64, KWD: 0.307, BHD: 0.376, OMR: 0.385, JOD: 0.709, ISK: 138, UAH: 41.3
  };

  // Additional currency codes so total selector covers 160+ world currencies
  const EXTRA_CURRENCY_CODES = [
    'AFN','ALL','AMD','ANG','AOA','AWG','AZN','BAM','BBD','BIF','BMD','BND','BOB','BSD','BTN','BWP',
    'BYN','BZD','CDF','CRC','CUP','CVE','DJF','DOP','DZD','ERN','ETB','FJD','FKP','GEL','GGP','GIP',
    'GMD','GNF','GTQ','GYD','HNL','HTG','IMP','IQD','IRR','JEP','JMD','KGS','KHR','KMF','KPW','KYD',
    'KZT','LAK','LBP','LRD','LSL','LYD','MDL','MGA','MKD','MMK','MNT','MOP','MRU','MUR','MVR','MWK',
    'MZN','NAD','NIO','PAB','PGK','PYG','RSD','RWF','SBD','SCR','SDG','SHP','SLE','SOS','SRD','SSP',
    'STN','SVC','SYP','SZL','TJS','TMT','TND','TOP','TTD','TZS','UGX','UYU','UZS','VES','VUV','WST',
    'XAF','XCD','XOF','XPF','YER','ZMW','ZWL'
  ];

  // Public CORS-friendly SomaFM & chill internet radio presets
  const RADIO_STATIONS = [
    { id: 'groove', name: 'Groove Salad', genre: 'Ambient / Chill', country: 'US', url: 'https://ice1.somafm.com/groovesalad-128-mp3' },
    { id: 'drone', name: 'Drone Zone', genre: 'Atmospheric', country: 'US', url: 'https://ice1.somafm.com/dronezone-128-mp3' },
    { id: 'lush', name: 'Lush', genre: 'Mellow Vocals', country: 'US', url: 'https://ice1.somafm.com/lush-128-mp3' },
    { id: 'defcon', name: 'DEF CON Radio', genre: 'Electronic', country: 'US', url: 'https://ice1.somafm.com/defcon-128-mp3' },
    { id: 'secret', name: 'Secret Agent', genre: 'Lounge / Jazz', country: 'US', url: 'https://ice1.somafm.com/secretagent-128-mp3' },
    { id: 'beat', name: 'Beat Blender', genre: 'Downtempo', country: 'US', url: 'https://ice1.somafm.com/beatblender-128-mp3' },
    { id: 'folk', name: 'Folk Forward', genre: 'Indie Folk', country: 'US', url: 'https://ice1.somafm.com/folkfwd-128-mp3' },
    { id: 'space', name: 'Space Station', genre: 'Spaced-out', country: 'US', url: 'https://ice1.somafm.com/spacestation-128-mp3' },
    { id: 'pop', name: 'Indie Pop Rocks', genre: 'Indie', country: 'US', url: 'https://ice1.somafm.com/indiepop-128-mp3' },
    { id: 'sonic', name: 'Sonic Universe', genre: 'Nu-Jazz', country: 'US', url: 'https://ice1.somafm.com/sonicuniverse-128-mp3' }
  ];

  return { THEMES, PIXEL_ICONS, iconSvg, CITIES, WALLPAPERS, DEFAULT_APPS, CURRENCIES, EXTRA_CURRENCY_CODES, RADIO_STATIONS };
})();
