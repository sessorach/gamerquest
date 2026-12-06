// Placeholder art: coloured tiles, and creatures as lettered discs.
import { D } from './data.js';
import { G, DIRS, abilityPath, blast } from './game.js';
import { WALL } from './map.js';

export const view = { ts: 32, ox: 0, oy: 0 };

// Forest: grass, tree clumps as round canopies, and a dense dark edge as the outer wall.
function forestTile(ctx, m, x, y, px, py, ts, lit, wall) {
  ctx.fillStyle = lit ? '#2c3a22' : '#141b10';
  ctx.fillRect(px, py, ts, ts);
  if (!wall) { ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.strokeRect(px + 0.5, py + 0.5, ts - 1, ts - 1); return; }
  const edge = x < 2 || y < 2 || x >= m.w - 2 || y >= m.h - 2;
  if (edge) { ctx.fillStyle = lit ? '#15240f' : '#0b1208'; ctx.fillRect(px, py, ts, ts); return; }
  ctx.fillStyle = lit ? '#3f6e32' : '#1c2e17';
  ctx.beginPath(); ctx.arc(px + ts / 2, py + ts / 2, ts * 0.52, 0, 7); ctx.fill();
  ctx.fillStyle = lit ? '#558a43' : '#24391d';
  ctx.beginPath(); ctx.arc(px + ts * 0.42, py + ts * 0.4, ts * 0.25, 0, 7); ctx.fill();
}

const FX_MS = 900, FLASH_MS = 320;

// aim: { a: the ability being aimed, hover: [dx, dy] or null }.
// Returns true while feedback is still animating, so the caller keeps drawing.
export function render(cv, aim, now = performance.now()) {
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
    if (m.forest) { forestTile(ctx, m, x, y, px, py, ts, lit, wall); continue; }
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
  if (r.ground) { const g = r.ground; ctx.fillStyle = 'rgba(255,230,120,.16)';
    ctx.fillRect((g.x - g.radius) * ts - ox, (g.y - g.radius) * ts - oy, (2 * g.radius + 1) * ts, (2 * g.radius + 1) * ts); }
  if (r.shrine && seenAt(r.shrine.x, r.shrine.y)) glyph(r.shrine.x, r.shrine.y, '+', '#f0e6a0', '#3a3010', 0.4);
  if (r.npc && seenAt(r.npc.x, r.npc.y)) glyph(r.npc.x, r.npc.y, r.npc.glyph, r.npc.color, '#111', 0.38);
  if (r.portal) glyph(r.portal.x, r.portal.y, 'O', '#8a5cf0', '#fff', 0.46);
  for (const it of r.items) {
    if (!visAt(it.x, it.y)) continue;
    if (it.quest) glyph(it.x, it.y, '*', '#ff7a3a', '#fff', 0.3);
    else if (it.gold) glyph(it.x, it.y, '$', '#e8c440', '#3a2a00', 0.28);
    else if (it.gear) glyph(it.x, it.y, D.gear.bases[it.gear.base].glyph, D.gear.rarity[it.gear.rarity].color, '#111', 0.3);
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
    if (mo.burn) { ctx.fillStyle = '#ff7a2a'; ctx.font = `bold ${Math.round(ts * 0.35)}px system-ui`; ctx.fillText('*', mo.x * ts - ox + ts * 0.15, mo.y * ts - oy + ts * 0.25); }
    if (mo.weak) { ctx.fillStyle = '#c8a0ff'; ctx.font = `bold ${Math.round(ts * 0.35)}px system-ui`; ctx.fillText('v', mo.x * ts - ox + ts * 0.15, mo.y * ts - oy + ts * 0.95); }
    if (mo.stun > 0) { ctx.fillStyle = '#ffe680'; ctx.font = `bold ${Math.round(ts * 0.35)}px system-ui`; ctx.fillText('z', mo.x * ts - ox + ts * 0.85, mo.y * ts - oy + ts * 0.2); }
  }
  glyph(r.p.x, r.p.y, '@', '#4aa3ff', '#04121f', 0.4);

  if (aim) drawAim(ctx, aim, ts, ox, oy);
  return drawFx(ctx, r, ts, ox, oy, W, H, now);
}

// Every direction the ability could go, like a sea mine's spikes, with the
// hovered one bright and its target marked.
function drawAim(ctx, { a, hover }, ts, ox, oy) {
  for (const d of DIRS) {
    const { tiles, target } = abilityPath(a, d), on = hover && hover[0] === d[0] && hover[1] === d[1];
    for (const [x, y] of tiles) {
      const hit = target && target.x === x && target.y === y;
      ctx.fillStyle = hit ? (on ? 'rgba(255,80,60,.55)' : 'rgba(255,80,60,.25)') : (on ? 'rgba(255,210,90,.45)' : 'rgba(255,210,90,.13)');
      ctx.fillRect(x * ts - ox + 2, y * ts - oy + 2, ts - 4, ts - 4);
      if (on) { ctx.strokeStyle = hit ? '#ff6a50' : '#ffd25a'; ctx.lineWidth = 2; ctx.strokeRect(x * ts - ox + 2, y * ts - oy + 2, ts - 4, ts - 4); ctx.lineWidth = 1; }
    }
    // A ball shows its blast area on the hovered direction.
    if (on && a.shape === 'ball') {
      const { center } = blast(a, d);
      if (center) {
        const k = a.radius;
        ctx.fillStyle = 'rgba(255,110,40,.3)';
        ctx.fillRect((center.x - k) * ts - ox, (center.y - k) * ts - oy, (2 * k + 1) * ts, (2 * k + 1) * ts);
      }
    }
  }
}

function drawFx(ctx, r, ts, ox, oy, W, H, now) {
  // Texts landing on the same tile in one turn start a little apart, so they stack instead of overlapping.
  const queued = new Map();
  for (const f of r.fx) if (!f.t0) { const n = (queued.get(f.who) ?? -1) + 1; queued.set(f.who, n); f.t0 = now + 140 * n; }
  r.fx = r.fx.filter(f => now - f.t0 < FX_MS);
  let hurt = 0;
  for (const f of r.fx) {
    const age = now - f.t0;
    if (age < 0) continue;
    const at = f.who || r.p, cx = at.x * ts - ox + ts / 2, cy = at.y * ts - oy + ts / 2;
    if (f.flash && age < FLASH_MS) {
      const k = 1 - age / FLASH_MS;
      if (f.flash === 'hurt') {
        hurt = Math.max(hurt, k);
        ctx.strokeStyle = `rgba(255,50,40,${k})`; ctx.lineWidth = Math.max(3, ts * 0.12);
        const s = ts * 0.32;
        ctx.beginPath(); ctx.moveTo(cx - s, cy - s); ctx.lineTo(cx + s, cy + s); ctx.moveTo(cx + s, cy - s); ctx.lineTo(cx - s, cy + s); ctx.stroke();
        ctx.lineWidth = 1;
      } else {
        ctx.strokeStyle = `rgba(255,255,255,${k})`; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(cx, cy, ts * (0.4 + 0.2 * (1 - k)), 0, 7); ctx.stroke();
        ctx.lineWidth = 1;
      }
    }
    const p = age / FX_MS;
    ctx.globalAlpha = p < 0.7 ? 1 : 1 - (p - 0.7) / 0.3;
    ctx.font = `bold ${Math.round(Math.max(14, ts * 0.42))}px system-ui, sans-serif`;
    ctx.lineWidth = 4; ctx.strokeStyle = '#000';
    const ty = cy - ts * 0.45 - p * ts * 0.9;
    ctx.strokeText(f.text, cx, ty); ctx.fillStyle = f.color; ctx.fillText(f.text, cx, ty);
    ctx.globalAlpha = 1; ctx.lineWidth = 1;
  }
  // A red edge around the screen when you take a hit.
  if (hurt) {
    const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.7);
    g.addColorStop(0, 'rgba(200,0,0,0)'); g.addColorStop(1, `rgba(200,0,0,${0.45 * hurt})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  return r.fx.length > 0;
}
