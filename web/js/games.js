// All 10 built-in SmarterPhone retro pixel games
window.SP_GAMES = (() => {
  const S = () => window.SP_STATE.get();
  const save = () => window.SP_STATE.save();
  const pal = () => window.SP_STATE.getActivePalette();
  let cleanups = [];
  function onCleanup(fn) { cleanups.push(fn); }
  function cleanup() { cleanups.forEach((f) => { try { f(); } catch (_) {} }); cleanups = []; }

  function shell(title, iconName, bodyHtml) {
    return `
      <div class="page-wrap view-enter">
        <div class="page-header">
          <h1 class="page-title">
            <span class="px-icon" style="width:24px;height:24px;">${window.SP_DATA.iconSvg(iconName, pal().colorIcons)}</span>
            ${title}
          </h1>
          <button class="btn-sm" data-back="1">← Home</button>
        </div>
        <div class="game-shell">${bodyHtml}</div>
      </div>`;
  }

  function bindBack(root, api) {
    root.querySelectorAll('[data-back]').forEach((b) => b.onclick = () => { cleanup(); api.goHome(); });
  }

  function render(id, root, api) {
    cleanup();
    const map = {
      snake: renderSnake, bricks: renderBricks, pairs: renderPairs, mines: renderMines,
      raiders: renderRaiders, solitaire: renderSolitaire, chess: renderChess,
      checkers: renderCheckers, sudoku: renderSudoku, stack: renderStack
    };
    if (map[id]) map[id](root, api);
  }

  // 1. SNAKE
  function renderSnake(root, api) {
    const N = 16, CELL = 18;
    let snake = [{ x: 8, y: 8 }, { x: 7, y: 8 }, { x: 6, y: 8 }];
    let dir = { x: 1, y: 0 }, nextDir = { x: 1, y: 0 }, food = { x: 12, y: 8 };
    let score = 0, alive = true, wrap = true;
    root.innerHTML = shell('Snake', 'snake', `
      <div class="game-hud">
        <span>SCORE: <strong id="snScore">0</strong></span>
        <span>BEST: <strong id="snBest">${S().highScores.snake || 0}</strong></span>
        <label style="font-size:12px;"><input type="checkbox" id="snWrap" checked /> Wrap walls</label>
        <button class="btn-sm" id="snRestart">Restart</button>
      </div>
      <canvas id="snCanvas" class="game-canvas" width="${N * CELL}" height="${N * CELL}"></canvas>
      <div class="dpad-row">
        <div></div><button class="btn" data-d="0,-1">▲</button><div></div>
        <button class="btn" data-d="-1,0">◀</button><button class="btn" data-d="0,1">▼</button><button class="btn" data-d="1,0">▶</button>
      </div>`);
    bindBack(root, api);
    const ctx = root.querySelector('#snCanvas').getContext('2d');
    function placeFood() {
      do { food = { x: Math.floor(Math.random() * N), y: Math.floor(Math.random() * N) }; }
      while (snake.some((p) => p.x === food.x && p.y === food.y));
    }
    function setDir(dx, dy) {
      if (dx === -dir.x && dy === -dir.y) return;
      nextDir = { x: dx, y: dy };
    }
    function draw() {
      const p = pal();
      ctx.fillStyle = p.bg; ctx.fillRect(0, 0, N * CELL, N * CELL);
      ctx.fillStyle = p.fg;
      snake.forEach((seg, i) => ctx.fillRect(seg.x * CELL + 1, seg.y * CELL + 1, CELL - 2, CELL - 2 - (i ? 0 : 0)));
      ctx.fillRect(food.x * CELL + 4, food.y * CELL + 4, CELL - 8, CELL - 8);
      if (!alive) {
        ctx.fillStyle = p.bg; ctx.fillRect(40, N * CELL / 2 - 22, N * CELL - 80, 44);
        ctx.strokeStyle = p.fg; ctx.lineWidth = 3; ctx.strokeRect(40, N * CELL / 2 - 22, N * CELL - 80, 44);
        ctx.fillStyle = p.fg; ctx.font = 'bold 20px SmarterLCD, monospace'; ctx.textAlign = 'center';
        ctx.fillText('GAME OVER', N * CELL / 2, N * CELL / 2 + 7);
      }
    }
    function tick() {
      if (!alive) return;
      dir = nextDir;
      let hx = snake[0].x + dir.x, hy = snake[0].y + dir.y;
      if (wrap) { hx = (hx + N) % N; hy = (hy + N) % N; }
      else if (hx < 0 || hx >= N || hy < 0 || hy >= N) { alive = false; window.SP_AUDIO.err(); draw(); return; }
      if (snake.some((s) => s.x === hx && s.y === hy)) { alive = false; window.SP_AUDIO.err(); draw(); return; }
      snake.unshift({ x: hx, y: hy });
      if (hx === food.x && hy === food.y) {
        score += 10; window.SP_AUDIO.score();
        root.querySelector('#snScore').textContent = score;
        if (score > (S().highScores.snake || 0)) { S().highScores.snake = score; save(); root.querySelector('#snBest').textContent = score; }
        placeFood();
      } else snake.pop();
      draw();
    }
    const iv = setInterval(tick, 145);
    const onKey = (e) => {
      if (e.key === 'ArrowUp' || e.key === 'w') { e.preventDefault(); setDir(0, -1); }
      if (e.key === 'ArrowDown' || e.key === 's') { e.preventDefault(); setDir(0, 1); }
      if (e.key === 'ArrowLeft' || e.key === 'a') { e.preventDefault(); setDir(-1, 0); }
      if (e.key === 'ArrowRight' || e.key === 'd') { e.preventDefault(); setDir(1, 0); }
    };
    window.addEventListener('keydown', onKey);
    onCleanup(() => { clearInterval(iv); window.removeEventListener('keydown', onKey); });
    root.querySelectorAll('[data-d]').forEach((b) => b.onclick = () => { const [dx, dy] = b.dataset.d.split(',').map(Number); setDir(dx, dy); });
    root.querySelector('#snWrap').onchange = (e) => { wrap = e.target.checked; };
    root.querySelector('#snRestart').onclick = () => {
      snake = [{ x: 8, y: 8 }, { x: 7, y: 8 }, { x: 6, y: 8 }];
      dir = { x: 1, y: 0 }; nextDir = { x: 1, y: 0 }; score = 0; alive = true;
      root.querySelector('#snScore').textContent = 0; placeFood(); draw();
    };
    draw();
  }

  // 2. BRICKS (10 walls)
  function renderBricks(root, api) {
    const W = 320, H = 360;
    let wall = 1, score = 0, lives = 3, px = 128, pw = 64, bx = 160, by = 220, vx = 2.6, vy = -2.9;
    let bricks = [], running = true, moveDir = 0;
    function makeWall() {
      bricks = [];
      const cols = 8, rows = Math.min(6, 2 + Math.floor(wall / 2));
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        bricks.push({ x: c * 38 + 10, y: r * 16 + 34, w: 34, h: 12, hp: ((r + wall) % 3 === 0 && wall > 3) ? 2 : 1 });
      }
      bx = W / 2; by = H - 70; vx = (Math.random() > 0.5 ? 1 : -1) * (2.4 + wall * 0.16); vy = -(2.8 + wall * 0.16);
    }
    makeWall();
    root.innerHTML = shell('Bricks', 'brick', `
      <div class="game-hud">
        <span>WALL <strong id="brWall">1</strong>/10</span>
        <span>SCORE <strong id="brScore">0</strong></span>
        <span>LIVES <strong id="brLives">3</strong></span>
        <button class="btn-sm" id="brRestart">Restart</button>
      </div>
      <canvas id="brCanvas" class="game-canvas" width="${W}" height="${H}"></canvas>
      <div class="game-pad-inline">
        <button class="btn" id="brL">◀ Left</button>
        <button class="btn" id="brR">Right ▶</button>
      </div>`);
    bindBack(root, api);
    const canvas = root.querySelector('#brCanvas');
    const ctx = canvas.getContext('2d');
    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      px = Math.max(0, Math.min(W - pw, (clientX - rect.left) * (W / rect.width) - pw / 2));
    };
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('touchmove', onMove, { passive: true });
    const lbtn = root.querySelector('#brL'), rbtn = root.querySelector('#brR');
    lbtn.onpointerdown = () => moveDir = -1; lbtn.onpointerup = lbtn.onpointerleave = () => moveDir = 0;
    rbtn.onpointerdown = () => moveDir = 1; rbtn.onpointerup = rbtn.onpointerleave = () => moveDir = 0;
    const onKey = (e) => {
      if (e.key === 'ArrowLeft') moveDir = -1;
      if (e.key === 'ArrowRight') moveDir = 1;
    };
    const onKeyUp = () => moveDir = 0;
    window.addEventListener('keydown', onKey); window.addEventListener('keyup', onKeyUp);
    let raf = 0;
    function loop() {
      const p = pal();
      if (running) {
        px = Math.max(0, Math.min(W - pw, px + moveDir * 5.5));
        bx += vx; by += vy;
        if (bx < 5 || bx > W - 5) { vx *= -1; window.SP_AUDIO.key(1); }
        if (by < 5) { vy *= -1; window.SP_AUDIO.key(2); }
        if (by >= H - 28 && by <= H - 16 && bx >= px && bx <= px + pw && vy > 0) {
          vy = -Math.abs(vy);
          vx = ((bx - (px + pw / 2)) / (pw / 2)) * 3.8;
          window.SP_AUDIO.key(4);
        }
        for (const b of bricks) {
          if (b.hp > 0 && bx > b.x && bx < b.x + b.w && by > b.y && by < b.y + b.h) {
            b.hp--; vy *= -1; score += 10; window.SP_AUDIO.score();
            root.querySelector('#brScore').textContent = score;
            if (score > (S().highScores.bricks || 0)) { S().highScores.bricks = score; save(); }
            break;
          }
        }
        if (bricks.every((b) => b.hp <= 0)) {
          if (wall < 10) { wall++; root.querySelector('#brWall').textContent = wall; makeWall(); window.SP_AUDIO.chime(); }
          else { running = false; api.toast('All 10 walls cleared!'); }
        }
        if (by > H) {
          lives--; root.querySelector('#brLives').textContent = lives; window.SP_AUDIO.err();
          if (lives <= 0) running = false;
          else { bx = W / 2; by = H - 70; vy = -Math.abs(vy); }
        }
      }
      ctx.fillStyle = p.bg; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = p.fg;
      bricks.forEach((b) => { if (b.hp > 0) { ctx.globalAlpha = b.hp === 2 ? 1 : 0.72; ctx.fillRect(b.x, b.y, b.w, b.h); } });
      ctx.globalAlpha = 1;
      ctx.fillRect(px, H - 24, pw, 10);
      ctx.fillRect(bx - 4, by - 4, 8, 8);
      if (!running) {
        ctx.font = 'bold 20px SmarterLCD, monospace'; ctx.textAlign = 'center';
        ctx.fillText(lives <= 0 ? 'GAME OVER' : 'YOU WIN!', W / 2, H / 2);
      }
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);
    root.querySelector('#brRestart').onclick = () => { wall = 1; score = 0; lives = 3; running = true; makeWall(); root.querySelector('#brWall').textContent = 1; root.querySelector('#brScore').textContent = 0; root.querySelector('#brLives').textContent = 3; };
    onCleanup(() => { cancelAnimationFrame(raf); window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onKeyUp); });
  }

  // 3. PAIRS (20 cards, 10 pairs)
  function renderPairs(root, api) {
    const names = ['sun', 'moon', 'star', 'heart', 'snake', 'ship', 'mail', 'clock', 'radio', 'chess'];
    let deck = [], flipped = [], matched = new Set(), moves = 0, lock = false;
    function icon(n) { return window.SP_DATA.iconSvg(n === 'moon' ? 'cloud' : n, pal().colorIcons); }
    function reset() {
      deck = [...names, ...names].sort(() => Math.random() - 0.5).map((n, i) => ({ id: i, n }));
      flipped = []; matched = new Set(); moves = 0; lock = false; draw();
    }
    function draw() {
      root.innerHTML = shell('Pairs', 'heart', `
        <div class="game-hud">
          <span>PAIRS: <strong>${matched.size / 2}/10</strong></span>
          <span>MOVES: <strong>${moves}</strong></span>
          <button class="btn-sm" id="prReset">Shuffle</button>
        </div>
        <div style="display:grid;grid-template-columns:repeat(5, minmax(52px, 76px));gap:8px;justify-content:center;">
          ${deck.map((c) => {
            const up = flipped.includes(c.id) || matched.has(c.id);
            return `<button class="btn" style="height:68px;padding:12px;${up ? '' : 'background:var(--lcd-fg);color:var(--lcd-bg);'}" data-pc="${c.id}">
              ${up ? `<span class="px-icon" style="width:28px;height:28px;">${icon(c.n)}</span>` : '?'}
            </button>`;
          }).join('')}
        </div>`);
      bindBack(root, api);
      root.querySelector('#prReset').onclick = reset;
      root.querySelectorAll('[data-pc]').forEach((b) => b.onclick = () => {
        const id = Number(b.dataset.pc);
        if (lock || flipped.includes(id) || matched.has(id)) return;
        window.SP_AUDIO.click();
        flipped.push(id); draw();
        if (flipped.length === 2) {
          moves++; lock = true;
          const [a, bId] = flipped;
          if (deck[a].n === deck[bId].n) {
            matched.add(a); matched.add(bId); flipped = []; lock = false;
            window.SP_AUDIO.ok(); draw();
            if (matched.size === 20) api.toast(`All 10 pairs in ${moves} moves!`);
          } else {
            setTimeout(() => { flipped = []; lock = false; draw(); }, 650);
          }
        }
      });
    }
    reset();
  }

  // 4. MINES
  function renderMines(root, api) {
    const N = 8, MINES = 10;
    let board = [], flagMode = false, status = 'PLAY';
    function init() {
      board = Array.from({ length: N * N }, () => ({ mine: false, open: false, flag: false, adj: 0 }));
      let placed = 0;
      while (placed < MINES) {
        const i = Math.floor(Math.random() * N * N);
        if (!board[i].mine) { board[i].mine = true; placed++; }
      }
      for (let i = 0; i < N * N; i++) {
        const x = i % N, y = Math.floor(i / N);
        let cnt = 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx, ny = y + dy;
          if (nx >= 0 && nx < N && ny >= 0 && ny < N && board[ny * N + nx].mine) cnt++;
        }
        board[i].adj = cnt;
      }
      status = 'PLAY'; draw();
    }
    function reveal(i) {
      const cell = board[i];
      if (!cell || cell.open || cell.flag) return;
      cell.open = true;
      if (cell.mine) { status = 'BOOM'; board.forEach((c) => { if (c.mine) c.open = true; }); window.SP_AUDIO.err(); return; }
      if (cell.adj === 0) {
        const x = i % N, y = Math.floor(i / N);
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx, ny = y + dy;
          if (nx >= 0 && nx < N && ny >= 0 && ny < N) reveal(ny * N + nx);
        }
      }
      if (board.filter((c) => !c.mine && !c.open).length === 0) { status = 'CLEAR!'; window.SP_AUDIO.chime(); }
    }
    function draw() {
      const flags = board.filter((c) => c.flag).length;
      root.innerHTML = shell('Mines', 'mine', `
        <div class="game-hud">
          <span>MINES: <strong>${MINES - flags}</strong></span>
          <span>${status}</span>
          <button class="btn-sm ${flagMode ? 'btn-invert' : ''}" id="mnFlag">Flag: ${flagMode ? 'ON' : 'OFF'}</button>
          <button class="btn-sm" id="mnNew">New</button>
        </div>
        <div class="board-grid" style="grid-template-columns:repeat(${N}, 40px);">
          ${board.map((c, i) => `<button class="board-cell" data-mi="${i}" style="width:40px;height:40px;font-family:var(--font-lcd);font-size:16px;background:${c.open ? 'var(--lcd-bg)' : 'var(--lcd-surface)'};color:var(--lcd-fg);">
            ${c.open ? (c.mine ? '×' : (c.adj || '')) : (c.flag ? '⚑' : '·')}
          </button>`).join('')}
        </div>`);
      bindBack(root, api);
      root.querySelector('#mnFlag').onclick = () => { flagMode = !flagMode; draw(); };
      root.querySelector('#mnNew').onclick = init;
      root.querySelectorAll('[data-mi]').forEach((b) => {
        b.onclick = () => {
          if (status !== 'PLAY') return;
          const i = Number(b.dataset.mi);
          if (flagMode) { if (!board[i].open) board[i].flag = !board[i].flag; window.SP_AUDIO.click(); }
          else { reveal(i); window.SP_AUDIO.key(2); }
          draw();
        };
        b.oncontextmenu = (e) => {
          e.preventDefault();
          const i = Number(b.dataset.mi);
          if (status === 'PLAY' && !board[i].open) { board[i].flag = !board[i].flag; draw(); }
        };
      });
    }
    init();
  }

  // 5. RAIDERS (10 waves, 3 lives)
  function renderRaiders(root, api) {
    const W = 320, H = 360;
    let shipX = W / 2, wave = 1, lives = 3, score = 0, alive = true, dir = 1, move = 0;
    let bullets = [], eBullets = [], raiders = [], tickN = 0;
    function spawnWave() {
      raiders = [];
      const rows = Math.min(4, 2 + Math.floor(wave / 3));
      for (let r = 0; r < rows; r++) for (let c = 0; c < 7; c++) {
        raiders.push({ x: 34 + c * 36, y: 34 + r * 26, alive: true });
      }
      bullets = []; eBullets = [];
    }
    spawnWave();
    root.innerHTML = shell('Raiders', 'ship', `
      <div class="game-hud">
        <span>WAVE <strong id="rdW">1</strong>/10</span>
        <span>SCORE <strong id="rdS">0</strong></span>
        <span>LIVES <strong id="rdL">3</strong></span>
        <button class="btn-sm" id="rdReset">Restart</button>
      </div>
      <canvas id="rdCanvas" class="game-canvas" width="${W}" height="${H}"></canvas>
      <div class="game-pad-inline">
        <button class="btn" id="rdLeft">◀</button>
        <button class="btn btn-invert" id="rdFire">FIRE</button>
        <button class="btn" id="rdRight">▶</button>
      </div>`);
    bindBack(root, api);
    const ctx = root.querySelector('#rdCanvas').getContext('2d');
    const fire = () => { if (alive && bullets.length < 3) { bullets.push({ x: shipX, y: H - 34 }); window.SP_AUDIO.key(6); } };
    root.querySelector('#rdLeft').onpointerdown = () => move = -1;
    root.querySelector('#rdLeft').onpointerup = root.querySelector('#rdLeft').onpointerleave = () => move = 0;
    root.querySelector('#rdRight').onpointerdown = () => move = 1;
    root.querySelector('#rdRight').onpointerup = root.querySelector('#rdRight').onpointerleave = () => move = 0;
    root.querySelector('#rdFire').onclick = fire;
    const onKey = (e) => {
      if (e.key === 'ArrowLeft') move = -1;
      if (e.key === 'ArrowRight') move = 1;
      if (e.key === ' ') { e.preventDefault(); fire(); }
    };
    const onKeyUp = () => move = 0;
    window.addEventListener('keydown', onKey); window.addEventListener('keyup', onKeyUp);
    let raf = 0;
    function loop() {
      const p = pal();
      if (alive) {
        tickN++;
        shipX = Math.max(16, Math.min(W - 16, shipX + move * 4));
        const live = raiders.filter((r) => r.alive);
        if (!live.length) {
          if (wave < 10) { wave++; root.querySelector('#rdW').textContent = wave; spawnWave(); window.SP_AUDIO.chime(); }
          else alive = false;
        }
        const step = Math.max(6, 20 - wave);
        if (tickN % step === 0 && live.length) {
          const hitEdge = live.some((r) => (r.x < 16 && dir < 0) || (r.x > W - 16 && dir > 0));
          if (hitEdge) { dir *= -1; live.forEach((r) => r.y += 12); }
          else live.forEach((r) => r.x += dir * 8);
          if (live.some((r) => r.y > H - 40)) { alive = false; window.SP_AUDIO.err(); }
          if (Math.random() < 0.25 + wave * 0.03) {
            const shooter = live[Math.floor(Math.random() * live.length)];
            eBullets.push({ x: shooter.x, y: shooter.y + 8 });
          }
        }
        bullets.forEach((b) => b.y -= 6);
        eBullets.forEach((b) => b.y += 3.5);
        bullets = bullets.filter((b) => b.y > 0);
        eBullets = eBullets.filter((b) => b.y < H);
        bullets.forEach((b) => {
          for (const r of live) {
            if (r.alive && Math.abs(b.x - r.x) < 12 && Math.abs(b.y - r.y) < 10) {
              r.alive = false; b.y = -20; score += 20; window.SP_AUDIO.score();
              root.querySelector('#rdS').textContent = score;
              if (score > (S().highScores.raiders || 0)) { S().highScores.raiders = score; save(); }
            }
          }
        });
        eBullets.forEach((b) => {
          if (Math.abs(b.x - shipX) < 14 && Math.abs(b.y - (H - 24)) < 12) {
            b.y = H + 20; lives--; root.querySelector('#rdL').textContent = lives; window.SP_AUDIO.err();
            if (lives <= 0) alive = false;
          }
        });
      }
      ctx.fillStyle = p.bg; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = p.fg;
      raiders.forEach((r) => {
        if (!r.alive) return;
        ctx.fillRect(r.x - 8, r.y - 6, 16, 8);
        ctx.fillRect(r.x - 10, r.y - 2, 20, 4);
      });
      // Ship
      ctx.fillRect(shipX - 12, H - 22, 24, 8);
      ctx.fillRect(shipX - 4, H - 30, 8, 8);
      bullets.forEach((b) => ctx.fillRect(b.x - 2, b.y - 5, 4, 10));
      eBullets.forEach((b) => ctx.fillRect(b.x - 2, b.y - 4, 4, 8));
      if (!alive) {
        ctx.font = 'bold 20px SmarterLCD, monospace'; ctx.textAlign = 'center';
        ctx.fillText(lives <= 0 ? 'GAME OVER' : 'GALAXY CLEAR', W / 2, H / 2);
      }
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);
    root.querySelector('#rdReset').onclick = () => { wave = 1; lives = 3; score = 0; alive = true; spawnWave(); root.querySelector('#rdW').textContent = 1; root.querySelector('#rdS').textContent = 0; root.querySelector('#rdL').textContent = 3; };
    onCleanup(() => { cancelAnimationFrame(raf); window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onKeyUp); });
  }

  // 6. SOLITAIRE (Klondike, tap-to-move)
  function renderSolitaire(root, api) {
    const suits = ['♠', '♥', '♦', '♣'], red = (s) => s === '♥' || s === '♦';
    const labels = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
    let stock = [], waste = [], found = [[], [], [], []], cols = [[], [], [], [], [], [], []], sel = null;
    function deal() {
      const deck = [];
      suits.forEach((s) => { for (let r = 1; r <= 13; r++) deck.push({ s, r, up: false }); });
      deck.sort(() => Math.random() - 0.5);
      cols = [[], [], [], [], [], [], []];
      for (let c = 0; c < 7; c++) for (let i = 0; i <= c; i++) {
        const card = deck.pop();
        card.up = i === c;
        cols[c].push(card);
      }
      stock = deck; waste = []; found = [[], [], [], []]; sel = null; draw();
    }
    function autoMove(card, srcFn) {
      for (let fi = 0; fi < 4; fi++) {
        const f = found[fi];
        if ((f.length === 0 && card.r === 1 && suits[fi] === card.s) || (f.length && f[f.length - 1].s === card.s && f[f.length - 1].r === card.r - 1)) {
          srcFn(); f.push(card); window.SP_AUDIO.score(); return true;
        }
      }
      for (let ci = 0; ci < 7; ci++) {
        const col = cols[ci];
        if (!col.length && card.r === 13) { srcFn(); col.push(card); window.SP_AUDIO.click(); return true; }
        if (col.length) {
          const top = col[col.length - 1];
          if (top.up && red(top.s) !== red(card.s) && top.r === card.r + 1) { srcFn(); col.push(card); window.SP_AUDIO.click(); return true; }
        }
      }
      return false;
    }
    function draw() {
      const fmt = (c) => c ? `${labels[c.r]}${c.s}` : '—';
      root.innerHTML = shell('Solitaire', 'card', `
        <div class="game-hud">
          <span>FOUNDATION: <strong>${found.reduce((a, b) => a + b.length, 0)}/52</strong></span>
          <button class="btn-sm" id="solDeal">New Deal</button>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;width:100%;">
          <button class="btn" id="solStock" style="min-width:64px;height:68px;">${stock.length ? `[${stock.length}]` : '↻'}</button>
          <button class="btn" id="solWaste" style="min-width:64px;height:68px;">${waste.length ? fmt(waste[waste.length - 1]) : '·'}</button>
          <div style="width:16px;"></div>
          ${found.map((f, i) => `<div class="stat-box" style="min-width:56px;height:68px;display:flex;align-items:center;justify-content:center;padding:4px;">${f.length ? fmt(f[f.length - 1]) : suits[i]}</div>`).join('')}
        </div>
        <div style="display:grid;grid-template-columns:repeat(7, minmax(42px, 1fr));gap:6px;width:100%;max-width:640px;">
          ${cols.map((col, ci) => `<div style="display:flex;flex-direction:column;gap:3px;">
            ${col.map((c, ri) => `<button class="btn-sm" data-sc="${ci},${ri}" style="padding:5px 2px;font-size:12px;${c.up ? '' : 'background:var(--lcd-fg);color:var(--lcd-bg);'}">${c.up ? fmt(c) : '▓'}</button>`).join('') || `<div class="stat-box" style="height:36px;padding:2px;text-align:center;">·</div>`}
          </div>`).join('')}
        </div>
        <div class="setting-hint">Tap any face-up card to auto-move to foundation or tableau.</div>`);
      bindBack(root, api);
      root.querySelector('#solDeal').onclick = deal;
      root.querySelector('#solStock').onclick = () => {
        if (stock.length) { const c = stock.pop(); c.up = true; waste.push(c); }
        else { while (waste.length) { const c = waste.pop(); c.up = false; stock.push(c); } }
        window.SP_AUDIO.click(); draw();
      };
      root.querySelector('#solWaste').onclick = () => {
        if (!waste.length) return;
        const c = waste[waste.length - 1];
        if (autoMove(c, () => waste.pop())) draw();
      };
      root.querySelectorAll('[data-sc]').forEach((b) => b.onclick = () => {
        const [ci, ri] = b.dataset.sc.split(',').map(Number);
        const col = cols[ci], card = col[ri];
        if (!card || !card.up) return;
        if (ri === col.length - 1) {
          if (autoMove(card, () => { col.pop(); if (col.length) col[col.length - 1].up = true; })) draw();
        } else {
          // Try moving stack onto another column
          for (let ti = 0; ti < 7; ti++) {
            if (ti === ci) continue;
            const t = cols[ti];
            if ((!t.length && card.r === 13) || (t.length && t[t.length - 1].up && red(t[t.length - 1].s) !== red(card.s) && t[t.length - 1].r === card.r + 1)) {
              const stack = col.splice(ri);
              t.push(...stack);
              if (col.length) col[col.length - 1].up = true;
              window.SP_AUDIO.click(); draw(); break;
            }
          }
        }
      });
    }
    deal();
  }

  // 7. CHESS (Touch-to-move, Easy/Medium/Hard AI or Friend)
  function renderChess(root, api) {
    const GLYPH = { K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘', P: '♙', k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟' };
    const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
    const isW = (p) => p && p === p.toUpperCase();
    let board, turn = 'w', sel = null, legals = [], mode = 'medium', status = 'White to move';
    function reset() {
      const start = ['rnbqkbnr', 'pppppppp', '........', '........', '........', '........', 'PPPPPPPP', 'RNBQKBNR'];
      board = start.map((r) => r.split('').map((c) => c === '.' ? null : c));
      turn = 'w'; sel = null; legals = []; status = 'White to move'; draw();
    }
    function movesFor(b, r, c) {
      const p = b[r][c]; if (!p) return [];
      const w = isW(p), type = p.toLowerCase(), res = [];
      const add = (nr, nc) => {
        if (nr < 0 || nr > 7 || nc < 0 || nc > 7) return false;
        const t = b[nr][nc];
        if (!t) { res.push([nr, nc]); return true; }
        if (isW(t) !== w) res.push([nr, nc]);
        return false;
      };
      if (type === 'p') {
        const d = w ? -1 : 1, st = w ? 6 : 1;
        if (r + d >= 0 && r + d < 8 && !b[r + d][c]) {
          res.push([r + d, c]);
          if (r === st && !b[r + d * 2][c]) res.push([r + d * 2, c]);
        }
        for (const dc of [-1, 1]) {
          const nr = r + d, nc = c + dc;
          if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && b[nr][nc] && isW(b[nr][nc]) !== w) res.push([nr, nc]);
        }
      } else if (type === 'n') {
        for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) add(r + dr, c + dc);
      } else if (type === 'k') {
        for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) if (dr || dc) add(r + dr, c + dc);
      } else {
        const dirs = [];
        if (type === 'r' || type === 'q') dirs.push([-1,0],[1,0],[0,-1],[0,1]);
        if (type === 'b' || type === 'q') dirs.push([-1,-1],[-1,1],[1,-1],[1,1]);
        dirs.forEach(([dr, dc]) => { for (let k = 1; k < 8; k++) if (!add(r + dr * k, c + dc * k)) break; });
      }
      return res;
    }
    function applyMove(b, sr, sc, dr, dc) {
      const nb = b.map((row) => row.slice());
      let p = nb[sr][sc];
      if (p === 'P' && dr === 0) p = 'Q';
      if (p === 'p' && dr === 7) p = 'q';
      nb[dr][dc] = p; nb[sr][sc] = null;
      return nb;
    }
    function scoreBoard(b) {
      let s = 0;
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
        const p = b[r][c]; if (!p) continue;
        const v = VAL[p.toLowerCase()] || 0;
        s += isW(p) ? -v : v;
      }
      return s;
    }
    function aiMove() {
      const all = [];
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
        if (board[r][c] && !isW(board[r][c])) movesFor(board, r, c).forEach(([dr, dc]) => all.push([r, c, dr, dc]));
      }
      if (!all.length) { status = 'White wins!'; draw(); return; }
      let pick = all[Math.floor(Math.random() * all.length)];
      if (mode !== 'easy') {
        let best = -999;
        all.forEach((m) => {
          const nb = applyMove(board, m[0], m[1], m[2], m[3]);
          let sc = scoreBoard(nb) + (Math.random() * 0.2);
          if (mode === 'hard') {
            // 1-ply reply lookahead
            let worstReply = 0;
            for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
              if (nb[r][c] && isW(nb[r][c])) movesFor(nb, r, c).forEach(([dr, dc]) => {
                const cap = nb[dr][dc];
                if (cap) worstReply = Math.max(worstReply, VAL[cap.toLowerCase()] || 0);
              });
            }
            sc -= worstReply * 0.85;
          }
          if (sc > best) { best = sc; pick = m; }
        });
      }
      board = applyMove(board, pick[0], pick[1], pick[2], pick[3]);
      turn = 'w'; status = 'White to move'; window.SP_AUDIO.click(); draw();
    }
    function draw() {
      root.innerHTML = shell('Chess', 'chess', `
        <div class="game-hud">
          <span>${status}</span>
          <select class="lcd-select" id="chMode" style="width:auto;padding:3px 6px;">
            <option value="easy" ${mode==='easy'?'selected':''}>AI Easy</option>
            <option value="medium" ${mode==='medium'?'selected':''}>AI Medium</option>
            <option value="hard" ${mode==='hard'?'selected':''}>AI Hard</option>
            <option value="friend" ${mode==='friend'?'selected':''}>2 Players</option>
          </select>
          <button class="btn-sm" id="chReset">New</button>
        </div>
        <div class="board-grid" style="grid-template-columns:repeat(8, minmax(36px, 46px));">
          ${board.map((row, r) => row.map((p, c) => {
            const isSel = sel && sel[0] === r && sel[1] === c;
            const isLeg = legals.some(([lr, lc]) => lr === r && lc === c);
            return `<button class="board-cell ${(r + c) % 2 ? 'dark' : ''} ${isSel ? 'selected' : ''} ${isLeg ? 'legal' : ''}" data-cc="${r},${c}" style="width:100%;aspect-ratio:1;font-size:24px;background:${isSel ? 'var(--lcd-fg)' : ((r+c)%2 ? 'var(--lcd-surface)' : 'var(--lcd-bg)')};color:${isSel ? 'var(--lcd-bg)' : 'var(--lcd-fg)'};font-family:serif;">${p ? GLYPH[p] : ''}</button>`;
          }).join('')).join('')}
        </div>`);
      bindBack(root, api);
      root.querySelector('#chMode').onchange = (e) => { mode = e.target.value; };
      root.querySelector('#chReset').onclick = reset;
      root.querySelectorAll('[data-cc]').forEach((b) => b.onclick = () => {
        const [r, c] = b.dataset.cc.split(',').map(Number);
        if (sel && legals.some(([lr, lc]) => lr === r && lc === c)) {
          const cap = board[r][c];
          board = applyMove(board, sel[0], sel[1], r, c);
          sel = null; legals = []; window.SP_AUDIO.click();
          if (cap && cap.toLowerCase() === 'k') { status = turn === 'w' ? 'White wins!' : 'Black wins!'; window.SP_AUDIO.chime(); draw(); return; }
          turn = turn === 'w' ? 'b' : 'w';
          status = turn === 'w' ? 'White to move' : 'Black thinking...';
          draw();
          if (turn === 'b' && mode !== 'friend') setTimeout(aiMove, 260);
          return;
        }
        const p = board[r][c];
        if (p && ((turn === 'w' && isW(p)) || (turn === 'b' && !isW(p)))) {
          sel = [r, c]; legals = movesFor(board, r, c); draw();
        } else { sel = null; legals = []; draw(); }
      });
    }
    reset();
  }

  // 8. CHECKERS (kings, captures, Easy/Med/Hard AI or Friend)
  function renderCheckers(root, api) {
    let board, turn = 'w', sel = null, mode = 'medium', status = 'Your move (●)';
    function reset() {
      board = Array.from({ length: 8 }, (_, r) => Array.from({ length: 8 }, (_, c) => {
        if ((r + c) % 2 === 0) return null;
        if (r < 3) return 'b';
        if (r > 4) return 'w';
        return null;
      }));
      turn = 'w'; sel = null; status = 'White to move'; draw();
    }
    function moves(b, t) {
      const jumps = [], steps = [];
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
        const p = b[r][c]; if (!p || p.toLowerCase() !== t) continue;
        const dirs = p === 'w' ? [[-1,-1],[-1,1]] : p === 'b' ? [[1,-1],[1,1]] : [[-1,-1],[-1,1],[1,-1],[1,1]];
        dirs.forEach(([dr, dc]) => {
          const nr = r + dr, nc = c + dc;
          if (nr < 0 || nr > 7 || nc < 0 || nc > 7) return;
          if (!b[nr][nc]) steps.push({ sr: r, sc: c, dr: nr, dc: nc });
          else if (b[nr][nc].toLowerCase() !== t) {
            const jr = r + dr * 2, jc = c + dc * 2;
            if (jr >= 0 && jr < 8 && jc >= 0 && jc < 8 && !b[jr][jc]) jumps.push({ sr: r, sc: c, dr: jr, dc: jc, jr: nr, jc: nc });
          }
        });
      }
      return jumps.length ? jumps : steps;
    }
    function apply(b, m) {
      const nb = b.map((r) => r.slice());
      let p = nb[m.sr][m.sc]; nb[m.sr][m.sc] = null;
      if (m.jr != null) nb[m.jr][m.jc] = null;
      if (p === 'w' && m.dr === 0) p = 'W';
      if (p === 'b' && m.dr === 7) p = 'B';
      nb[m.dr][m.dc] = p; return nb;
    }
    function draw() {
      const legal = moves(board, turn);
      const selMoves = sel ? legal.filter((m) => m.sr === sel[0] && m.sc === sel[1]) : [];
      root.innerHTML = shell('Checkers', 'checker', `
        <div class="game-hud">
          <span>${status}</span>
          <select class="lcd-select" id="ckMode" style="width:auto;padding:3px 6px;">
            <option value="easy" ${mode==='easy'?'selected':''}>AI Easy</option>
            <option value="medium" ${mode==='medium'?'selected':''}>AI Medium</option>
            <option value="hard" ${mode==='hard'?'selected':''}>AI Hard</option>
            <option value="friend" ${mode==='friend'?'selected':''}>2 Players</option>
          </select>
          <button class="btn-sm" id="ckNew">New</button>
        </div>
        <div class="board-grid" style="grid-template-columns:repeat(8, minmax(36px, 46px));">
          ${board.map((row, r) => row.map((p, c) => {
            const isSel = sel && sel[0] === r && sel[1] === c;
            const isLeg = selMoves.some((m) => m.dr === r && m.dc === c);
            const glyph = p ? (p === 'w' ? '○' : p === 'W' ? '◎' : p === 'b' ? '●' : '◉') : '';
            return `<button class="board-cell ${isSel ? 'selected' : ''} ${isLeg ? 'legal' : ''}" data-ck="${r},${c}" style="width:100%;aspect-ratio:1;font-size:24px;background:${isSel ? 'var(--lcd-fg)' : ((r+c)%2 ? 'var(--lcd-surface)' : 'var(--lcd-bg)')};color:${isSel ? 'var(--lcd-bg)' : 'var(--lcd-fg)'};">${glyph}</button>`;
          }).join('')).join('')}
        </div>`);
      bindBack(root, api);
      root.querySelector('#ckMode').onchange = (e) => { mode = e.target.value; };
      root.querySelector('#ckNew').onclick = reset;
      root.querySelectorAll('[data-ck]').forEach((b) => b.onclick = () => {
        const [r, c] = b.dataset.ck.split(',').map(Number);
        const mv = selMoves.find((m) => m.dr === r && m.dc === c);
        if (mv) {
          board = apply(board, mv); sel = null; turn = turn === 'w' ? 'b' : 'w'; window.SP_AUDIO.click();
          const next = moves(board, turn);
          if (!next.length) { status = turn === 'b' ? 'White wins!' : 'Black wins!'; window.SP_AUDIO.chime(); draw(); return; }
          status = turn === 'w' ? 'White to move' : 'Black to move'; draw();
          if (turn === 'b' && mode !== 'friend') setTimeout(() => {
            const aiM = mode === 'easy' ? next[Math.floor(Math.random() * next.length)] : next.find((m) => m.jr != null) || next[Math.floor(Math.random() * next.length)];
            board = apply(board, aiM); turn = 'w';
            status = moves(board, 'w').length ? 'White to move' : 'Black wins!';
            window.SP_AUDIO.click(); draw();
          }, 260);
          return;
        }
        if (board[r][c] && board[r][c].toLowerCase() === turn) { sel = [r, c]; draw(); }
      });
    }
    reset();
  }

  // 9. SUDOKU (4 levels, notes/pencil marks + undo, no lives, no hints!)
  function renderSudoku(root, api) {
    const BASE = '534678912672195348198342567859761423426853791713924856961537284287419635345286179'.split('').map(Number);
    let level = 'easy', grid = [], fixed = [], notes = [], noteMode = false, sel = 0, history = [];
    function newPuzzle() {
      // Shuffle digits 1-9 for variety
      const perm = [1,2,3,4,5,6,7,8,9].sort(() => Math.random() - 0.5);
      const sol = BASE.map((n) => perm[n - 1]);
      const holes = { easy: 32, medium: 42, hard: 50, expert: 56 }[level] || 32;
      grid = sol.slice(); fixed = sol.map(() => true);
      const idxs = Array.from({ length: 81 }, (_, i) => i).sort(() => Math.random() - 0.5);
      for (let i = 0; i < holes; i++) { grid[idxs[i]] = 0; fixed[idxs[i]] = false; }
      notes = Array.from({ length: 81 }, () => []);
      history = []; sel = fixed.indexOf(false); if (sel < 0) sel = 0;
      draw();
    }
    function draw() {
      const done = grid.every((v) => v > 0);
      root.innerHTML = shell('Sudoku', 'sudoku', `
        <div class="game-hud">
          <select class="lcd-select" id="suLvl" style="width:auto;padding:3px 6px;">
            ${['easy','medium','hard','expert'].map((l) => `<option value="${l}" ${l===level?'selected':''}>${l.toUpperCase()}</option>`).join('')}
          </select>
          <button class="btn-sm ${noteMode?'btn-invert':''}" id="suNote">Notes: ${noteMode?'ON':'OFF'}</button>
          <button class="btn-sm" id="suUndo">Undo</button>
          <button class="btn-sm" id="suNew">New</button>
        </div>
        <div class="board-grid" style="grid-template-columns:repeat(9, minmax(32px, 40px));">
          ${grid.map((v, i) => {
            const r = Math.floor(i / 9), c = i % 9;
            const bR = r % 3 === 2 && r < 8 ? 'border-bottom:3px solid var(--lcd-fg);' : '';
            const bC = c % 3 === 2 && c < 8 ? 'border-right:3px solid var(--lcd-fg);' : '';
            const isSel = i === sel;
            const sub = (!v && notes[i].length) ? `<span style="font-size:8px;line-height:1;opacity:.7;">${notes[i].join('')}</span>` : '';
            return `<button class="board-cell" data-si="${i}" style="width:100%;aspect-ratio:1;font-family:var(--font-lcd);font-size:17px;font-weight:${fixed[i]?'700':'400'};background:${isSel?'var(--lcd-fg)':'var(--lcd-surface)'};color:${isSel?'var(--lcd-bg)':'var(--lcd-fg)'};${bR}${bC}">${v || sub}</button>`;
          }).join('')}
        </div>
        <div style="display:flex;gap:5px;flex-wrap:wrap;justify-content:center;">
          ${[1,2,3,4,5,6,7,8,9,0].map((n) => `<button class="btn-sm" data-sn="${n}" style="min-width:34px;padding:8px 4px;">${n || 'CLR'}</button>`).join('')}
        </div>
        <div class="setting-hint">${done ? 'Board filled! No lives, no hints.' : 'No lives, no hints — take your time.'}</div>`);
      bindBack(root, api);
      root.querySelector('#suLvl').onchange = (e) => { level = e.target.value; newPuzzle(); };
      root.querySelector('#suNote').onclick = () => { noteMode = !noteMode; draw(); };
      root.querySelector('#suNew').onclick = newPuzzle;
      root.querySelector('#suUndo').onclick = () => {
        const last = history.pop();
        if (last) { grid = last.g; notes = last.n; draw(); }
      };
      root.querySelectorAll('[data-si]').forEach((b) => b.onclick = () => { sel = Number(b.dataset.si); draw(); });
      root.querySelectorAll('[data-sn]').forEach((b) => b.onclick = () => {
        if (fixed[sel]) return;
        const n = Number(b.dataset.sn);
        history.push({ g: grid.slice(), n: notes.map((x) => x.slice()) });
        if (noteMode && n > 0) {
          grid[sel] = 0;
          const idx = notes[sel].indexOf(n);
          if (idx >= 0) notes[sel].splice(idx, 1); else notes[sel].push(n);
          notes[sel].sort();
        } else { grid[sel] = n; notes[sel] = []; }
        window.SP_AUDIO.click(); draw();
      });
    }
    newPuzzle();
  }

  // 10. STACK (Falling blocks, speeds up every 10 lines)
  function renderStack(root, api) {
    const COLS = 10, ROWS = 20, SZ = 17;
    const SHAPES = [
      [[1,1,1,1]], [[1,1],[1,1]], [[0,1,0],[1,1,1]],
      [[1,0,0],[1,1,1]], [[0,0,1],[1,1,1]], [[1,1,0],[0,1,1]], [[0,1,1],[1,1,0]]
    ];
    let grid = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
    let cur = null, next = SHAPES[Math.floor(Math.random() * SHAPES.length)];
    let cx = 3, cy = 0, score = 0, lines = 0, alive = true, dropMs = 550, timer = null;
    function spawn() {
      cur = next.map((r) => r.slice());
      next = SHAPES[Math.floor(Math.random() * SHAPES.length)];
      cx = Math.floor((COLS - cur[0].length) / 2); cy = 0;
      if (collide(cur, cx, cy)) { alive = false; window.SP_AUDIO.err(); }
    }
    function collide(m, ox, oy) {
      for (let r = 0; r < m.length; r++) for (let c = 0; c < m[r].length; c++) {
        if (!m[r][c]) continue;
        const nx = ox + c, ny = oy + r;
        if (nx < 0 || nx >= COLS || ny >= ROWS || (ny >= 0 && grid[ny][nx])) return true;
      }
      return false;
    }
    function rotate(m) {
      const rot = m[0].map((_, i) => m.map((r) => r[i]).reverse());
      if (!collide(rot, cx, cy)) cur = rot;
    }
    function stepDown() {
      if (!alive) return;
      if (!collide(cur, cx, cy + 1)) cy++;
      else {
        for (let r = 0; r < cur.length; r++) for (let c = 0; c < cur[r].length; c++) {
          if (cur[r][c] && cy + r >= 0) grid[cy + r][cx + c] = 1;
        }
        let clr = 0;
        for (let r = ROWS - 1; r >= 0; r--) {
          if (grid[r].every(Boolean)) { grid.splice(r, 1); grid.unshift(Array(COLS).fill(0)); clr++; r++; }
        }
        if (clr) {
          lines += clr; score += clr * clr * 100; window.SP_AUDIO.score();
          if (score > (S().highScores.stack || 0)) { S().highScores.stack = score; save(); }
          const newMs = Math.max(120, 550 - Math.floor(lines / 10) * 55);
          if (newMs !== dropMs) { dropMs = newMs; restartTimer(); }
        }
        spawn();
      }
      draw();
    }
    root.innerHTML = shell('Stack', 'stack', `
      <div class="game-hud">
        <span>SCORE <strong id="stS">0</strong></span>
        <span>LINES <strong id="stL">0</strong></span>
        <span>LVL <strong id="stLv">1</strong></span>
        <button class="btn-sm" id="stNew">Restart</button>
      </div>
      <canvas id="stCanvas" class="game-canvas" width="${COLS * SZ}" height="${ROWS * SZ}"></canvas>
      <div class="game-pad-inline">
        <button class="btn" id="stLeft">◀</button>
        <button class="btn" id="stRot">↻</button>
        <button class="btn" id="stDrop">▼</button>
        <button class="btn" id="stRight">▶</button>
      </div>`);
    bindBack(root, api);
    const ctx = root.querySelector('#stCanvas').getContext('2d');
    function draw() {
      const p = pal();
      ctx.fillStyle = p.bg; ctx.fillRect(0, 0, COLS * SZ, ROWS * SZ);
      ctx.fillStyle = p.fg;
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
        if (grid[r][c]) ctx.fillRect(c * SZ + 1, r * SZ + 1, SZ - 2, SZ - 2);
      }
      if (cur) for (let r = 0; r < cur.length; r++) for (let c = 0; c < cur[r].length; c++) {
        if (cur[r][c]) ctx.fillRect((cx + c) * SZ + 1, (cy + r) * SZ + 1, SZ - 2, SZ - 2);
      }
      const sEl = root.querySelector('#stS'); if (sEl) sEl.textContent = score;
      const lEl = root.querySelector('#stL'); if (lEl) lEl.textContent = lines;
      const lvEl = root.querySelector('#stLv'); if (lvEl) lvEl.textContent = 1 + Math.floor(lines / 10);
      if (!alive) {
        ctx.fillStyle = p.bg; ctx.fillRect(20, ROWS * SZ / 2 - 20, COLS * SZ - 40, 40);
        ctx.strokeStyle = p.fg; ctx.lineWidth = 2; ctx.strokeRect(20, ROWS * SZ / 2 - 20, COLS * SZ - 40, 40);
        ctx.fillStyle = p.fg; ctx.font = 'bold 18px SmarterLCD, monospace'; ctx.textAlign = 'center';
        ctx.fillText('GAME OVER', COLS * SZ / 2, ROWS * SZ / 2 + 6);
      }
    }
    function restartTimer() { if (timer) clearInterval(timer); timer = setInterval(stepDown, dropMs); }
    spawn(); restartTimer(); draw();
    root.querySelector('#stLeft').onclick = () => { if (!collide(cur, cx - 1, cy)) { cx--; draw(); } };
    root.querySelector('#stRight').onclick = () => { if (!collide(cur, cx + 1, cy)) { cx++; draw(); } };
    root.querySelector('#stRot').onclick = () => { rotate(cur); draw(); };
    root.querySelector('#stDrop').onclick = stepDown;
    root.querySelector('#stNew').onclick = () => {
      grid = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
      score = 0; lines = 0; alive = true; dropMs = 550; spawn(); restartTimer(); draw();
    };
    const onKey = (e) => {
      if (e.key === 'ArrowLeft') { if (!collide(cur, cx - 1, cy)) cx--; draw(); }
      if (e.key === 'ArrowRight') { if (!collide(cur, cx + 1, cy)) cx++; draw(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); rotate(cur); draw(); }
      if (e.key === 'ArrowDown' || e.key === ' ') { e.preventDefault(); stepDown(); }
    };
    window.addEventListener('keydown', onKey);
    onCleanup(() => { if (timer) clearInterval(timer); window.removeEventListener('keydown', onKey); });
  }

  return { render, cleanup };
})();
