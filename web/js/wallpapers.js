// All 12 retro pixel Lock Screen wallpapers rendered in the active SmarterPhone theme + PNG Export
window.SP_WALLPAPERS = (() => {
  function draw(canvas, id, pal, width = 360, height = 480) {
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    const bg = pal.bg, fg = pal.fg;

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = fg;
    ctx.strokeStyle = fg;

    const px = Math.max(2, Math.floor(Math.min(width, height) / 96));

    if (id === 'plain') {
      // Pure calm LCD surface with subtle corner ticks
      for (const [x, y] of [[px * 3, px * 3], [width - px * 5, px * 3], [px * 3, height - px * 5], [width - px * 5, height - px * 5]]) {
        ctx.fillRect(x, y, px * 2, px * 2);
      }
      return;
    }

    if (id === 'grid') {
      const hz = Math.floor(height * 0.54);
      // Striped retro sun
      const r = Math.min(width, height) * 0.22;
      const cx = width / 2, cy = hz - r * 0.35;
      for (let y = -r; y < r; y += px) {
        const yy = Math.floor(cy + y);
        if (yy >= hz) continue;
        if (y > 0 && Math.floor(y / px) % 3 === 0) continue;
        const hw = Math.sqrt(Math.max(0, r * r - y * y));
        ctx.fillRect(Math.floor(cx - hw), yy, Math.floor(hw * 2), px - 1 > 0 ? px - 1 : 1);
      }
      ctx.lineWidth = Math.max(2, px / 2);
      ctx.beginPath();
      ctx.moveTo(0, hz);
      ctx.lineTo(width, hz);
      // Horizontal perspective lines
      for (let i = 1; i <= 10; i++) {
        const t = (i / 10) ** 2;
        const y = hz + t * (height - hz);
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      // Radial floor lines
      for (let i = -8; i <= 8; i++) {
        ctx.moveTo(cx + i * (width / 18), hz);
        ctx.lineTo(cx + i * (width / 3.5), height);
      }
      ctx.stroke();
      return;
    }

    if (id === 'skyline') {
      // Stars
      for (let i = 0; i < 42; i++) {
        const x = ((i * 73) % width);
        const y = ((i * 41) % Math.floor(height * 0.52));
        ctx.fillRect(x, y, px, px);
      }
      // Crescent moon
      const mx = Math.floor(width * 0.78), my = Math.floor(height * 0.2), mr = Math.floor(Math.min(width, height) * 0.08);
      ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = bg;
      ctx.beginPath(); ctx.arc(mx - mr * 0.35, my - mr * 0.1, mr * 0.85, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = fg;
      // City buildings
      const base = height;
      const bw = Math.floor(width / 12);
      const heights = [0.22, 0.36, 0.28, 0.45, 0.31, 0.52, 0.38, 0.29, 0.47, 0.34, 0.25, 0.33];
      heights.forEach((hf, idx) => {
        const bx = idx * bw;
        const bh = Math.floor(height * hf);
        ctx.fillRect(bx + 1, base - bh, bw - 2, bh);
        ctx.fillStyle = bg;
        for (let wy = base - bh + px * 2; wy < base - px * 3; wy += px * 4) {
          for (let wx = bx + px * 2; wx < bx + bw - px * 2; wx += px * 4) {
            if (((wx + wy + idx) % 3) !== 0) ctx.fillRect(wx, wy, px * 2, px * 2);
          }
        }
        ctx.fillStyle = fg;
      });
      return;
    }

    if (id === 'moon') {
      const cx = width / 2, cy = height * 0.48, r = Math.min(width, height) * 0.28;
      // Shaded dithering circle
      for (let y = -r; y <= r; y += px) {
        for (let x = -r; x <= r; x += px) {
          if (x * x + y * y > r * r) continue;
          const lit = (x * 0.65 + y * 0.25) / r;
          const checker = (((Math.floor(x / px) + Math.floor(y / px)) & 1) === 0);
          if (lit > 0.25 || (lit > -0.25 && checker)) {
            ctx.fillRect(Math.floor(cx + x), Math.floor(cy + y), px, px);
          }
        }
      }
      // Subtle outer ring
      ctx.lineWidth = px;
      ctx.beginPath(); ctx.arc(cx, cy, r + px, 0, Math.PI * 2); ctx.stroke();
      // Stars
      for (let i = 0; i < 36; i++) {
        const sx = (i * 97 + 19) % width, sy = (i * 53 + 11) % height;
        if (Math.hypot(sx - cx, sy - cy) > r + px * 4) ctx.fillRect(sx, sy, px, px);
      }
      return;
    }

    if (id === 'cassette') {
      const cw = Math.min(width * 0.78, 360), ch = cw * 0.62;
      const x = (width - cw) / 2, y = (height - ch) / 2;
      ctx.lineWidth = px;
      ctx.strokeRect(x, y, cw, ch);
      ctx.strokeRect(x + cw * 0.08, y + ch * 0.12, cw * 0.84, ch * 0.56);
      // Label stripes
      ctx.fillRect(x + cw * 0.14, y + ch * 0.22, cw * 0.72, px);
      ctx.fillRect(x + cw * 0.14, y + ch * 0.28, cw * 0.42, px);
      // Reels
      const ry = y + ch * 0.48, rr = ch * 0.14;
      for (const rx of [x + cw * 0.3, x + cw * 0.7]) {
        ctx.beginPath(); ctx.arc(rx, ry, rr, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(rx, ry, rr * 0.38, 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeRect(x + cw * 0.41, y + ch * 0.42, cw * 0.18, ch * 0.12);
      // Bottom trapezoid
      ctx.beginPath();
      ctx.moveTo(x + cw * 0.16, y + ch);
      ctx.lineTo(x + cw * 0.24, y + ch * 0.78);
      ctx.lineTo(x + cw * 0.76, y + ch * 0.78);
      ctx.lineTo(x + cw * 0.84, y + ch);
      ctx.stroke();
      return;
    }

    if (id === 'tv') {
      const tw = Math.min(width * 0.76, 360), th = tw * 0.68;
      const x = (width - tw) / 2, y = (height - th) / 2;
      ctx.lineWidth = px;
      // Antennas
      ctx.beginPath();
      ctx.moveTo(x + tw * 0.5, y); ctx.lineTo(x + tw * 0.3, y - th * 0.22);
      ctx.moveTo(x + tw * 0.5, y); ctx.lineTo(x + tw * 0.72, y - th * 0.22);
      ctx.stroke();
      ctx.strokeRect(x, y, tw, th);
      // Dither test bars
      const bars = 6, sw = (tw - px * 6) / bars;
      for (let i = 0; i < bars; i++) {
        ctx.globalAlpha = 0.18 + (i / (bars - 1)) * 0.82;
        ctx.fillRect(x + px * 3 + i * sw, y + px * 3, sw - 2, th - px * 6);
      }
      ctx.globalAlpha = 1;
      // Crosshair
      ctx.beginPath();
      ctx.arc(x + tw / 2, y + th / 2, th * 0.24, 0, Math.PI * 2);
      ctx.stroke();
      return;
    }

    if (id === 'globe') {
      const cx = width / 2, cy = height / 2, r = Math.min(width, height) * 0.32;
      ctx.lineWidth = Math.max(2, px * 0.6);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.26);
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.ellipse(0, 0, Math.max(4, Math.abs(i / 4) * r), r, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let i = -3; i <= 3; i++) {
        const yy = (i / 4) * r;
        const hw = Math.sqrt(Math.max(0, r * r - yy * yy));
        ctx.beginPath(); ctx.moveTo(-hw, yy); ctx.lineTo(hw, yy); ctx.stroke();
      }
      ctx.restore();
      return;
    }

    if (id === 'mountain') {
      const drawRidge = (baseY, amp, freq, alpha) => {
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.moveTo(0, height);
        for (let x = 0; x <= width; x += px * 2) {
          const h = Math.abs(Math.sin(x * freq) * amp) + Math.abs(Math.cos(x * freq * 2.1) * amp * 0.35);
          ctx.lineTo(x, baseY - h);
        }
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fill();
      };
      drawRidge(height * 0.62, height * 0.16, 0.011, 0.25);
      drawRidge(height * 0.72, height * 0.14, 0.016, 0.5);
      drawRidge(height * 0.84, height * 0.12, 0.022, 0.95);
      ctx.globalAlpha = 1;
      return;
    }

    if (id === 'wave') {
      ctx.lineWidth = Math.max(2, px * 0.6);
      for (let row = 0; row < 12; row++) {
        const baseY = height * 0.28 + row * (height * 0.052);
        ctx.beginPath();
        for (let x = 0; x <= width; x += px * 2) {
          const y = baseY + Math.sin(x * 0.025 + row * 0.7) * (10 + row * 1.6);
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      return;
    }

    if (id === 'radar') {
      const cx = width / 2, cy = height / 2, r = Math.min(width, height) * 0.36;
      ctx.lineWidth = Math.max(2, px * 0.6);
      for (let i = 1; i <= 4; i++) {
        ctx.beginPath(); ctx.arc(cx, cy, (r * i) / 4, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(cx - r, cy); ctx.lineTo(cx + r, cy);
      ctx.moveTo(cx, cy - r); ctx.lineTo(cx, cy + r);
      ctx.stroke();
      ctx.globalAlpha = 0.24;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, -0.9, -0.2); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillRect(cx + r * 0.34, cy - r * 0.42, px * 2, px * 2);
      ctx.fillRect(cx - r * 0.52, cy + r * 0.26, px * 2, px * 2);
      return;
    }

    if (id === 'circuit') {
      ctx.lineWidth = Math.max(2, px * 0.7);
      const step = px * 8;
      for (let y = step; y < height; y += step) {
        for (let x = step; x < width; x += step) {
          const seed = ((x * 7 + y * 13) % 4);
          ctx.beginPath();
          if (seed === 0) { ctx.moveTo(x, y); ctx.lineTo(x + step, y); }
          else if (seed === 1) { ctx.moveTo(x, y); ctx.lineTo(x, y + step); }
          else if (seed === 2) { ctx.moveTo(x, y); ctx.lineTo(x + step / 2, y + step / 2); }
          ctx.stroke();
          if (seed === 3 || seed === 0) ctx.fillRect(x - px, y - px, px * 2, px * 2);
        }
      }
      return;
    }

    if (id === 'stars') {
      for (let i = 0; i < 120; i++) {
        const x = (i * 89 + 31) % width;
        const y = (i * 53 + 17) % height;
        const s = (i % 9 === 0) ? px * 2 : px;
        ctx.fillRect(x, y, s, s);
      }
    }
  }

  function exportPng(id, pal, clockText, dateText) {
    const c = document.createElement('canvas');
    const landscape = window.innerWidth > window.innerHeight;
    const w = landscape ? 1366 : 1024;
    const h = landscape ? 1024 : 1366;
    draw(c, id, pal, w, h);
    const ctx = c.getContext('2d');
    ctx.fillStyle = pal.bg;
    ctx.fillRect(w / 2 - 210, 120, 420, 130);
    ctx.strokeStyle = pal.fg;
    ctx.lineWidth = 6;
    ctx.strokeRect(w / 2 - 210, 120, 420, 130);
    ctx.fillStyle = pal.fg;
    ctx.font = 'bold 72px SmarterLCD, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(clockText, w / 2, 198);
    ctx.font = 'bold 26px SmarterLCD, monospace';
    ctx.fillText(dateText, w / 2, 232);
    const a = document.createElement('a');
    a.href = c.toDataURL('image/png');
    a.download = `smarterphone-ipad-${id}.png`;
    a.click();
  }

  return { draw, exportPng };
})();
