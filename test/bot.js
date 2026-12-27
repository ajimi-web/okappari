// 自動プレイ：釣り方の定石どおりに操作するボット（統計検証用）
import { Session, recommend, envAt, layerBand, depthNow, castRange } from '../src/sim.js';
import { mulberry, hourOf } from '../src/env.js';
import { fishById } from '../src/fish.js';
import { RODS, REELS, LINES, LURES } from '../src/tackle.js';
import { spotById } from '../src/spots.js';
export const ALL = { rods: RODS.map((r) => r.id), reels: REELS.map((r) => r.id), lines: LINES.map((r) => r.id), gear: { net: 1, grip: 1, knife: 1, wire: 1, spike: 1 } };
export const START = { rods: ['compact'], reels: ['r2500'], lines: ['ny3'], gear: {} };
export function inventory() { return { baits: new Proxy({}, { get: () => 1 }), lures: Object.fromEntries(LURES.map((l) => [l.id, 99])), live: 99, chum: { mix: 999, ami: 999 } }; }
export function trip({ spot, pt, m, d = 12, h = 5, hours = 4, target, own = ALL, seed = 1, y = 2026, cfg }) {
  const sp = spotById(spot), H = hourOf(y, m, d, h), P = sp.points.find((p) => p.id === pt) || sp.points[0], f = fishById(target), rnd = mulberry(seed);
  const c = { ...recommend(f, sp, P, own, envAt(H, sp, P)), ...cfg }; const s = new Session({ spot: sp, ptId: P.id, H, hours, cfg: c, inv: inventory(), gear: own.gear, target, rnd });
  let real = 0, wait = 0, ct = 0, react = 0, mode = 0, tz = 0; const dt = 0.05; const log = [];
  while (s.phase !== 'end' && real < 7200) {
    real += dt; const i = s.input, r = s.rig; s.step(dt);
    for (const e of s.drain()) { log.push(e); }
    if (s.phase === 'ready') { i.reel = false; if (c.rig === 'uki') { const D = depthNow(s.env, 14), b = layerBand(f, s.env); s.cfg.tana = f.rec.tana === 'bottom' ? D - 0.25 : Math.max(0.4, D * (b[0] + b[1]) / 2); s.chum('foot'); } s.cast(s.isLure ? 0.6 + 0.4 * rnd() : Math.min(1, Math.max(0, ((f.dist[0] + (0.25 + 0.6 * rnd()) * Math.min(90, f.dist[1] - f.dist[0])) / castRange(s.cfg) - 0.12) / 0.88)), (rnd() - 0.5) * 0.5); ct = 0; mode = 0; tz = 0; }
    else if (s.phase === 'water') {
      ct += dt; const D = r.D || 5, b = layerBand(f, s.env), tgt = D * Math.min(0.97, (b[0] + b[1]) / 2);
      if (s.bite) { react += dt; if (s.bite.main && react > s.bite.pre + 0.45 + rnd() * 0.3) { s.jerk(); react = 0; } i.reel = false; continue; } react = 0;
      if (s.isLure) {
        const k = s.lure.kind; i.spd = 1;
        if (k === 'egi' || k === 'tex' || k === 'wind') { const cy = k === 'egi' ? 7.5 : k === 'tex' ? 3.5 : 1.6; if (ct < 0.2) tz = 0; if (tz === 0 && (r.bottom || r.z >= tgt)) tz = ct; if (tz) { const u = (ct - tz) % cy; if (u < dt * 1.5 || (k === 'egi' && Math.abs(u - 0.7) < dt * 0.7)) s.jerk(); i.reel = u > 0.9 && u < (k === 'wind' ? 1.5 : 1.6); i.spd = 0.5; } }
        else { if (!mode && (r.z >= tgt || r.bottom || s.lure.sink < 0)) mode = 1; if (mode) { i.reel = r.z > tgt * 0.75 || s.lure.sink < 0 || r.d < 6; i.spd = k === 'jig' ? 1.25 : k === 'ajing' ? 0.45 : 0.75; if (k === 'jig' && Math.floor(ct / 1.9) !== Math.floor((ct - dt) / 1.9)) s.jerk(); if (k === 'top' && Math.floor(ct / 2) !== Math.floor((ct - dt) / 2)) s.jerk(); } }
      } else if (c.rig === 'uki') { if (s.clouds.length < 3 || s.clouds[s.clouds.length - 1].t > 70) s.chum('up'); i.reel = false; if (r.t > 75 || Math.abs(r.x) > 20 || (r.bait < 0.1 && r.t > 20)) s.quickBack(); }
      else if (c.rig === 'sabiki') { if (s.hung.length >= 3 || (s.hung.length && r.lastJ > 6)) { i.reel = true; } else { if (r.z >= tgt && r.sinking) r.sinking = false; if (r.t % 5 < dt) s.jerk(), r.sinking = false; if (r.cage < 0.25) s.quickBack(); } }
      else if (c.rig === 'ana') { if (r.wet > 90 || r.bait < 0.1) { s.nextHole(); if (r.bait < 0.1) s.quickBack(); r.wet = 0; } }
      else { if (f.drag) { i.spd = 0.35; i.reel = r.bottom || r.v > 0.1; } if (r.t > (f.drag ? 120 : 60) || (r.bait < 0.1 && r.t > 25)) s.quickBack(); }
    } else if (s.phase === 'snag') { i.let = true; if (rnd() < dt * 1.5) s.jerk(); if (s.snagN > 5) s.cutLine(); }
    else if (s.phase === 'fight') { const g = s.fight; i.let = false; i.rod = !(g.jump > 0); i.reel = g.stuck ? false : !g.slip || g.T < g.lim * 0.7; if (g.stuck) i.rod = false; i.spd = 1; i.lean = -g.dir; i.drag = Math.min(i.drag, 99); }
    else if (s.phase === 'land') { i.reel = false; const g = s.fight; if (s.sway() < 0.3) s.landAct(g.k.w > s.liftCap() * 0.9 ? (s.pt.type === 'beach' ? 'slide' : 'net') : s.pt.type === 'beach' && g.k.w > 0.3 ? 'slide' : 'lift'); }
    else if (s.phase === 'caught') s.finishCatch();
  }
  return { s, real, log, cfg: c };
}
