// Placeholder art: coloured tiles, and creatures as lettered discs.
import { D } from './data.js';
import { G, DIRS } from './game.js';
import { WALL } from './map.js';

export const view = { ts: 32, ox: 0, oy: 0 };

export function render(cv, targeting) {
  const ctx = cv.getContext('2d'), r = G.run, m = r.map;
  const dpr = window.devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight;
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  // Show about 23x15 tiles on a wide screen, fewer on a narrow one so tiles stay tappable.
  const cols = W < 700 ? 11 : 23, rows = 15;
  const ts = Math.max(16, Math.floor(Math.min(W / cols, H / rows)));
  // Camera keeps the player centred; tile (x, y) is drawn at x*ts - ox.
  const ox = r.p.x * ts + ts / 2 - W / 2, oy = r.p.y * ts + ts / 2 - H / 2;
  Object.assign(view, { ts, ox, oy });
  ctx.fillStyle = '#0b0908';
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const x0 = Math.max(0, Math.floor(ox / ts)), y0 = Math.max(0, Math.floor(oy / ts));
  const x1 = Math.min(m.w - 1, Math.ceil((ox + W) / ts)), y1 = Math.min(m.h - 1, Math.ceil((oy + H) / ts));
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const i = y * m.w + x;
    if (!r.seen[i]) continue;
    const lit = r.vis[i], wall = m.t[i] === WALL, px = x * ts - ox, py = y * ts - oy;
    ctx.fillStyle = wall ? (lit ? '#6e5f4b' : '#2f2921') : (lit ? '#3b3227' : '#1c1814');
    ctx.fillRect(px, py, ts, ts);
    if (wall) { ctx.fillStyle = lit ? '#857360' : '#383128'; ctx.fillRect(px, py, ts, ts * 0.18); }
    else { ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.strokeRect(px + 0.5, py + 0.5, ts - 1, ts - 1); }
  }

  const glyph = (x, y, ch, fill, ink, scale = 0.42) => {
    const px = x * ts - ox + ts / 2, py = y * ts - oy + ts / 2;
    ctx.fillStyle = 'rgba(0,0,0,.35)';
    ctx.beginPath(); ctx.ellipse(px, py + ts * 0.3, ts * scale * 0.9, ts * 0.12, 0, 0, 7); ctx.fill();
    ctx.fillStyle = fill;
    ctx.beginPath(); ctx.arc(px, py, ts * scale, 0, 7); ctx.fill();
    ctx.fillStyle = ink;
    ctx.font = `bold ${Math.round(ts * scale * 1.2)}px system-ui, sans-serif`;
    ctx.fillText(ch, px, py + 1);
  };
  const seenAt = (x, y) => r.seen[y * m.w + x], visAt = (x, y) => r.vis[y * m.w + x];

  if (r.stairs && seenAt(r.stairs.x, r.stairs.y)) {
    const px = r.stairs.x * ts - ox, py = r.stairs.y * ts - oy;
    ctx.fillStyle = '#d9b44a'; ctx.fillRect(px + 3, py + 3, ts - 6, ts - 6);
    ctx.fillStyle = '#1a1408'; ctx.font = `bold ${Math.round(ts * 0.6)}px system-ui`; ctx.fillText('>', px + ts / 2, py + ts / 2 + 1);
  }
  if (r.portal) glyph(r.portal.x, r.portal.y, 'O', '#8a5cf0', '#fff', 0.46);
  for (const it of r.items) {
    if (!visAt(it.x, it.y)) continue;
    if (it.gold) glyph(it.x, it.y, '$', '#e8c440', '#3a2a00', 0.28);
    else { const c = D.items.consumables[it.id]; glyph(it.x, it.y, c.glyph, c.color, '#fff', 0.28); }
  }
  for (const mo of r.monsters) {
    if (!visAt(mo.x, mo.y)) continue;
    const big = mo.def.boss ? 0.48 : 0.38;
    glyph(mo.x, mo.y, mo.def.glyph, mo.def.color, '#111', big);
    if (mo.hp < mo.def.hp) {
      const px = mo.x * ts - ox + ts * 0.15, py = mo.y * ts - oy + 2;
      ctx.fillStyle = '#300'; ctx.fillRect(px, py, ts * 0.7, 4);
      ctx.fillStyle = '#e04848'; ctx.fillRect(px, py, ts * 0.7 * mo.hp / mo.def.hp, 4);
    }
    if (mo.stun > 0) { ctx.fillStyle = '#ffe680'; ctx.font = `bold ${Math.round(ts * 0.35)}px system-ui`; ctx.fillText('z', mo.x * ts - ox + ts * 0.85, mo.y * ts - oy + ts * 0.2); }
  }
  glyph(r.p.x, r.p.y, '@', '#4aa3ff', '#04121f', 0.4);

  if (targeting) {
    ctx.strokeStyle = '#ffd25a'; ctx.lineWidth = 2;
    for (const [dx, dy] of DIRS) {
      const x = r.p.x + dx, y = r.p.y + dy;
      ctx.strokeRect(x * ts - ox + 3, y * ts - oy + 3, ts - 6, ts - 6);
    }
    ctx.lineWidth = 1;
  }
}
