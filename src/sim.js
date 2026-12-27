// 釣りの本体シミュレーション（描画・UIに依存しない。テストから単独で動かせる）
import { clamp, lerp, smooth, weather, light, tideLevel, tideFlow, noise1, partsOf, D2R } from './env.js';
import { FISH, weightOf } from './fish.js';
import { depthAt, bottomAt } from './spots.js';
import { rodById, reelById, lineById, lureById, RIGS, COLORS, colorScore, leaderKg, BAITS, CHUM, RODS, REELS, LINES, LURES, LEADERS } from './tackle.js';

const FAST = new Set(['sawara', 'souda', 'buri', 'kanpachi', 'hiramasa', 'saba', 'gara', 'datsu']);
const SLOW = new Set(['suzuki', 'hirasuzuki', 'mebaru', 'maaji', 'kasago', 'kurosoi', 'ainame', 'hirame', 'magochi', 'kijihata', 'mibai', 'kurodai', 'tachiuo', 'minamikurodai']);
const ACT = { ajing: { v: [0.08, 0.45], jk: 0.15, fall: 0.85, eq: 0.3, up: 0.35 }, jig: { v: [0.65, 1.9], jk: 0.5, fall: 0.75, eq: 0.8, up: 0.9 }, minnow: { v: [0.45, 1.15], jk: 0.1, fall: 0.15, eq: 0.5, up: 0.2 }, sinpen: { v: [0.3, 1], jk: 0.08, fall: 0.5, eq: 0.5, up: 0.4 }, vib: { v: [0.55, 1.4], jk: 0.1, fall: 0.4, eq: 0.75, up: 0.8 }, top: { v: [0.2, 1], jk: 0.5, fall: 0.2, eq: 0.5, up: 0 }, worm: { v: [0.25, 0.8], jk: 0.12, fall: 0.75, eq: 0.55, up: 0.7 }, tex: { v: [0.03, 0.45], jk: 0.3, fall: 1, eq: 0.35, up: 0.6 }, wind: { v: [0.2, 0.95], jk: 0.7, fall: 0.5, eq: 0.5, up: 0.7 }, egi: { v: [0, 0.35], jk: 0.4, fall: 1.15, eq: 0.4, up: 1.3 } };
const SNAG = { foot: 0.03, rock: 0.024, reef: 0.03, weed: 0.018, sand: 0.0008, mud: 0.0004 };
const HOOKKG = [0, 1.1, 1.9, 3, 5, 9, 15, 26, 45];
const trap = (x, a, b, c, d) => (x <= a || x >= d ? 0 : x < b ? (x - a) / (b - a) : x > c ? (d - x) / (d - c) : 1);
export const lineStrength = (c) => Math.min(lineById(c.line).kg * 0.88, leaderKg(c.leader) * 0.88);
export const dragDefault = (c) => clamp(lineStrength(c) * 0.4, 0.15, reelById(c.reel).drag);

export function rigWeight(c) { return c.rig === 'lure' || c.rig === 'egi' ? lureById(c.lure).g : c.weight; }
export function castRange(c) {
  if (c.rig === 'ana') return 1; if (c.rig === 'sabiki') return 3;
  const rod = rodById(c.rod), g = rigWeight(c), [a, b] = rod.g, ln = lineById(c.line);
  const fit = g < a ? 0.8 * Math.pow(g / a, 0.8) : g > b * 1.05 ? 0.7 : 0.8 + 0.2 * smooth(a, a + (b - a) * 0.75, g);
  return rod.dist * fit * clamp(1.13 - (ln.th - 0.165) * 1.1, 0.6, 1.14) * (reelById(c.reel).far || 1) * (c.rig === 'live' ? 0.6 : 1);
}
// タックルの釣り合いに関する助言
export function checkRig(c) {
  const out = [], rod = rodById(c.rod), reel = reelById(c.reel), g = rigWeight(c), lk = lineById(c.line).kg, ld = leaderKg(c.leader);
  if (!rod.rigs.includes(c.rig)) out.push(`${rod.short}は「${RIGS[c.rig].name}」に不向き（感度と飛距離が落ちます）`);
  if (c.rig !== 'ana' && c.rig !== 'sabiki') { if (g < rod.g[0]) out.push(`${g}gはこの竿には軽すぎて飛びません（適合 ${rod.g[0]}〜${rod.g[1]}g）`); if (g > rod.g[1] * 1.05) out.push(`${g}gはこの竿には重すぎます（適合 ${rod.g[0]}〜${rod.g[1]}g）`); }
  if (ld > lk * 1.15) out.push('ハリスが道糸より強いので、切れると仕掛けごと高切れします');
  if (Math.min(lk, ld) * 0.3 > reel.drag) out.push('糸の強さに対してリールのドラグ力が不足しています');
  if (lk > rod.pow * 3.2) out.push('竿に対して糸が強すぎます。竿の破損に注意');
  return out;
}
export const school = (f, H, seed) => { if (!f.school) return 1; const k = f.id.charCodeAt(0) * 7 + f.id.charCodeAt(2) * 3 + seed; return lerp(1, clamp(noise1(H / 0.8, k) * 1.9 + 0.55, 0.02, 2.4), f.school); };
export const wavePt = (w, spot, pt) => w.wave * pt.wave * spot.shelter;
export function unsafe(w, spot, pt) {
  const v = wavePt(w, spot, pt); if (w.thunder) return '雷が発生しています。カーボン竿は避雷針と同じです。';
  const lim = pt.type === 'rock' || pt.type === 'reef' ? 2.1 : pt.type === 'tetra' ? 2.3 : pt.type === 'beach' ? 2.4 : 2.6;
  if (v > lim) return `足場に届く波が約${v.toFixed(1)}m。${pt.name}は危険です。`; if (w.wind > 15) return `風速${w.wind.toFixed(0)}m/s。立っているのも危険な強風です。`; return null;
}

// 場の条件だけで決まる係数（釣具店の情報・答え合わせにも使用）
export function fieldFactors(f, e) {
  const { spot, pt, w, li, flowIdx, month } = e;
  const o = {};
  o.region = f.w[spot.idx]; o.month = Math.pow(f.m[month], 0.8);
  o.temp = trap(w.sst, f.tp[0], f.tp[1], f.tp[2], f.tp[3]) * (e.drop < -1 ? 0.65 : 1);
  o.time = lerp(lerp(f.t[2], f.t[0], li.day), f.t[1], li.mz);
  if (f.lightUp && pt.light && li.day < 0.3) o.time *= f.lightUp;
  o.flow = Math.max(0.22, Math.exp(-Math.pow((flowIdx - f.fl[0]) / f.fl[1], 2)));
  o.turb = Math.max(0.25, Math.exp(-Math.pow((w.turb - f.tb) / 0.42, 2)));
  const wv = wavePt(w, spot, pt); o.wave = f.wv ? Math.max(0.22, Math.exp(-Math.pow((wv - f.wv) / (0.5 + f.wv * 0.35), 2))) : lerp(1, 0.35, smooth(1, 2.4, wv));
  return o;
}
export function envAt(H, spot, pt) {
  const w = weather(H, spot), li = light(H, spot), fl = tideFlow(H, spot.tide);
  const flowIdx = Math.abs(fl) * pt.cur * (0.6 + spot.flow * 0.85);
  return { spot, pt, w, li, flow: fl, flowIdx, cur: fl * pt.cur * (0.1 + spot.flow * 0.75), tide: (tideLevel(H, spot.tide) - spot.tide.z0) / 100, drop: w.sst - weather(H - 36, spot).sst, month: partsOf(H).m - 1 };
}
export const depthNow = (e, d) => Math.max(0.15, depthAt(e.pt, d) + e.tide);
export function habitatF(f, e, d) {
  const D = depthNow(e, d), b = bottomAt(e.pt, d); const big = f.L[0] > 30 ? 1.8 : 0.7;
  let h = (f.hab[b] ?? 0.04) * clamp(D / big, 0.05, 1);
  const [a, z] = f.dist; h *= d < a ? clamp(1 - (a - d) / 8, 0.05, 1) : d > z ? clamp(1 - (d - z) / 18, 0.05, 1) : 1;
  if (f.slopeUp && e.pt.slope && Math.abs(d - e.pt.slope) < 12) h *= f.slopeUp; return h;
}
export function layerBand(f, e) { const n = 1 - e.li.day; return [lerp(f.ly[0], f.ly[2], n), lerp(f.ly[1], f.ly[3], n)]; }

export class Session {
  constructor({ spot, ptId, H, hours = 6, cfg, inv, gear = {}, target = null, rnd = Math.random }) {
    this.spot = spot; this.rnd = rnd; this.H0 = H; this.H = H; this.Hend = H + hours; this.inv = inv; this.gear = gear; this.target = target;
    this.ev = []; this.catches = []; this.stat = { casts: 0, bites: 0, miss: 0, lost: 0, snag: 0, steal: 0, breaks: 0 }; this.depl = {}; this.map = {}; this.rep = { n: 0, f: {}, d: 0, z: 0, ptn: {} };
    this.ff = false; this.nab = null; this.tick = 0; this.acc = 0; this.seed = Math.floor(H / 24) + spot.seed * 13; this.casts = []; this.warnT = 0;
    this.input = { reel: false, spd: 1, rod: false, let: false, lean: 0, drag: 1 };
    this.setPoint(ptId); this.setCfg(cfg); this.idle();
  }
  emit(t, d) { this.ev.push({ t, ...d }); } drain() { const e = this.ev; this.ev = []; return e; }
  setPoint(id) { this.pt = this.spot.points.find((p) => p.id === id); this.hole = 0; this.holeUse = 0; this.clouds = []; this.env = envAt(this.H, this.spot, this.pt); this.map[id] ??= {}; }
  move(id) { if (this.phase !== 'ready') return; const t = this.gear.spike ? 0.13 : 0.2; this.H += t; this.setPoint(id); this.depl = {}; }
  setCfg(c) { this.cfg = { ...c }; this.input.drag = dragDefault(c); }
  changeRig(c) { this.setCfg(c); this.H += 0.07; }
  idle() { this.phase = 'ready'; this.fight = null; this.bite = null; this.hung = []; this.rig = null; this.ff = false; this.input.reel = this.input.let = this.input.rod = false; }
  get isLure() { return RIGS[this.cfg.rig].kind === 'lure'; }
  get lure() { return this.isLure ? lureById(this.cfg.lure) : null; }
  // --- 準備の可否 ---
  canCast() {
    const c = this.cfg, i = this.inv;
    if (this.isLure) return (i.lures[c.lure] || 0) > 0 ? null : `${lureById(c.lure).name}の手持ちがありません`;
    if (c.rig === 'sabiki') return i.chum.ami > 0 ? null : 'カゴに詰めるアミエビ（撒き餌）がありません';
    if (c.bait === 'live') return (i.live || 0) > 0 ? null : '生き餌がありません。小アジやイワシを釣って確保するか、釣具店で購入してください';
    return i.baits[c.bait] ? null : `${BAITS[c.bait].name}を持ってきていません`;
  }
  cast(power, aim = 0) {
    const no = this.canCast(); if (no || this.phase !== 'ready') { if (no) this.emit('msg', { m: no }); return false; }
    const c = this.cfg, w = this.env.w; let d, x = 0;
    if (c.rig === 'ana') d = 0.8; else if (c.rig === 'sabiki') d = 1.5 + 2 * power;
    else {
      const rel = (w.dir - this.spot.face) * D2R - aim, g = rigWeight(c), light = clamp(18 / (g + 6), 0.15, 1.6);
      const r = Math.max(2, castRange(c) * (0.12 + 0.88 * power) * clamp(1 - 0.03 * w.wind * Math.cos(rel) * light, 0.4, 1.12));
      const drift = -Math.sin(rel) * w.wind * 0.012 * light; d = Math.max(1.5, r * Math.cos(aim + drift)); x = r * Math.sin(aim + drift);
    }
    this.stat.casts++; if (c.rig === 'sabiki') this.inv.chum.ami--; if (c.bait === 'live' && c.rig === 'live') this.inv.live--;
    const fl = c.rig === 'ana' || c.rig === 'sabiki' ? 0.35 : 0.6 + d / 34;
    this.rig = { d, x, z: 0, t: 0, fly: fl, flyT: fl, x0: 0, sinking: true, bottom: false, bait: 1, baitT: 0, cage: 1, wet: 0, v: 0, drag: 0, jerks: [], lastJ: 99, fallT: 0, act: 0, liveHp: 1, tana: c.tana || 2 };
    if (this.isLure) this.rig.bait = 1; this.phase = 'fly'; this.emit('cast', { d, x }); return true;
  }
  // --- 撒き餌 mode: up=潮上 at=ウキの上 foot=足元 ---
  chum(mode) {
    const c = this.cfg; if (c.rig !== 'uki') return false; if (!(this.inv.chum.mix > 0)) { this.emit('msg', { m: '撒き餌がありません' }); return false; }
    this.inv.chum.mix--; const cur = this.env.cur, r = this.rig; let d = 14, x = 0;
    if (mode === 'foot') { d = 2.5; } else { if (r && this.phase === 'water') { d = Math.min(r.d, 28); x = r.x; } if (mode === 'up') x -= Math.sign(cur || 1) * clamp(Math.abs(cur) * 38, 1, 12); }
    this.clouds.push({ d, x, z: 0, t: 0 }); if (this.clouds.length > 12) this.clouds.shift(); this.emit('chum', { d, x }); return true;
  }
  sync() { const r = this.rig; if (!r) return 0; let s = 0; for (const k of this.clouds) { const dx = Math.hypot(k.x - r.x, k.d - r.d), sp = 2.2 + k.t * 0.012; s += Math.exp(-Math.pow(dx / sp, 2) - Math.pow((k.z - r.z) / (1.4 + k.t * 0.006), 2)) * Math.exp(-k.t / 420); } return clamp(s, 0, 1.6); }
  footChum() { let s = 0; for (const k of this.clouds) if (k.d < 5) s += Math.exp(-k.t / 500); return clamp(s, 0, 1.5); }
  nextHole() { if (this.phase === 'ready' || (this.phase === 'water' && this.cfg.rig === 'ana')) { this.hole++; this.holeUse = 0; this.H += 0.025; if (this.phase === 'water') this.rig.z = Math.max(0.3, this.rig.z - 1.5), this.rig.sinking = true, this.rig.bottom = false; this.emit('hole', {}); } }
  holeQ() { const h = noise1(this.hole * 1.37 + 0.5, this.seed + this.pt.id.length * 31) * 0.5 + 0.5; return (0.25 + 1.5 * h * h) * Math.exp(-this.holeUse / 420); }

  // --- 竿をあおる（誘い・アワセ・根掛かり外し兼用） ---
  jerk() {
    const r = this.rig; if (this.phase === 'snag') return this.trySnag();
    if (this.phase === 'fight') return; if (this.phase !== 'water') return;
    if (this.bite) return this.strike();
    r.jerks.push(this.clock || 0); r.lastJ = 0; r.fallT = 0; if (this.cfg.rig === 'sabiki') r.cage = Math.max(0, r.cage - 0.05);
    const k = this.lure ? ACT[this.lure.kind].up : this.cfg.rig === 'uki' ? 0.25 : 0.5;
    r.z = Math.max(0, r.z - k); if (this.lure) r.d = Math.max(1, r.d - (this.lure.kind === 'top' ? 1.2 : 0.7)); else if (this.cfg.rig === 'nage' || this.cfg.rig === 'bukkomi') r.d = Math.max(1, r.d - 0.6);
    if (r.bottom && this.rnd() < this.snagP() * 1.2) return this.snag(); r.bottom = false; r.sinking = true; this.emit('jerk', {});
  }
  snagP() { return SNAG[bottomAt(this.pt, this.rig.d)] * (this.lure?.weedless ? 0.3 : this.cfg.rig === 'ana' ? 0.8 : this.cfg.rig === 'uki' || this.cfg.rig === 'sabiki' ? 0.15 : 1); }
  snag() { this.phase = 'snag'; this.snagN = 0; this.stat.snag++; this.ff = false; this.emit('snag', {}); }
  trySnag() { this.snagN++; const slack = this.input.let || this.letT < 1.2; if (this.rnd() < (slack ? 0.42 : 0.16)) { this.phase = 'water'; this.rig.z = Math.max(0, this.rig.z - 1.2); this.rig.bottom = false; this.emit('unsnag', {}); } else this.emit('snagfail', { n: this.snagN }); }
  cutLine() { if (this.phase === 'snag' || this.phase === 'fight' || this.phase === 'land') { this.loseRig(); const was = this.phase; this.idle(); this.emit('cut', { was }); } }
  loseRig() { this.stat.lost++; const c = this.cfg; if (this.isLure) this.inv.lures[c.lure] = Math.max(0, this.inv.lures[c.lure] - 1); this.H += 0.06; this.emit('rigLost', { cost: this.isLure ? 0 : c.rig === 'bukkomi' ? 300 : 120, lure: this.isLure ? c.lure : null }); }

  // --- 時間の進行 ---
  step(dt) {
    dt = Math.min(dt, 0.1); this.clock = (this.clock || 0) + dt; this.letT = this.input.let ? 0 : (this.letT ?? 9) + dt;
    if (this.phase === 'end') return;
    const lure = this.isLure, busy = this.phase === 'fight' || this.phase === 'land' || this.bite;
    const cs = busy ? 6 : this.phase === 'caught' ? 0 : this.ff ? 110 : this.phase === 'water' && !lure ? 15 : 6; this.ph = busy ? 1.5 : this.ff ? 9 : lure ? 1.25 : 2.4;
    this.H += (dt * cs) / 3600; this.tick -= dt;
    if (this.tick <= 0) { this.tick = 0.5; this.env = envAt(this.H, this.spot, this.pt); this.world(0.5 * cs / 3600); }
    for (const k of this.clouds) { const p = dt * this.ph; k.t += p; k.x += this.env.cur * p; k.z += 0.045 * p; } if (this.clouds.length && this.clouds[0].t > 900) this.clouds.shift();
    if (this.phase === 'fly') { const r = this.rig; r.t += dt; if (r.t >= r.fly) { this.phase = 'water'; r.t = 0; this.emit('splash', { d: r.d, x: r.x, g: rigWeight(this.cfg) }); } }
    else if (this.phase === 'water') this.water(dt); else if (this.phase === 'fight') this.doFight(dt); else if (this.phase === 'land') this.doLand(dt);
    if (this.H >= this.Hend && (this.phase === 'ready' || this.phase === 'water') && !this.bite) { this.phase = 'end'; this.emit('end', { why: 'time' }); }
  }
  world(dh) {
    const { w, li } = this.env, bad = unsafe(w, this.spot, this.pt);
    if (bad) { this.warnT += dh; if (!this.warned) { this.warned = true; this.ff = false; this.emit('danger', { m: bad }); } if (this.warnT > 0.35 && !['fight', 'land', 'caught'].includes(this.phase)) { this.phase = 'end'; this.emit('end', { why: 'danger', m: bad }); } } else if (this.warnT > 0) { this.warnT = Math.max(0, this.warnT - dh); if (this.warnT === 0) this.warned = false; }
    for (const k in this.depl) this.depl[k] = Math.min(1, this.depl[k] + dh * 0.16);
    if (this.nab) { this.nab.t -= dh; this.nab.d += this.nab.vd * dh; this.nab.x += this.nab.vx * dh; if (this.nab.t <= 0) { this.nab = null; this.emit('nabEnd', {}); } }
    else { let s = 0; for (const f of FISH) if (f.nabura) { const q = fieldFactors(f, this.env); s += f.nabura * q.region * q.month * q.temp * school(f, this.H, this.seed); } if (this.rnd() < dh * s * (0.12 + 1.5 * li.mz) * (li.day > 0.25 ? 1 : 0)) { this.nab = { d: 25 + this.rnd() * 55, x: (this.rnd() - 0.5) * 50, t: 0.1 + this.rnd() * 0.16, vd: (this.rnd() - 0.5) * 80, vx: (this.rnd() - 0.5) * 120 }; this.ff = false; this.emit('nabura', {}); } }
  }
  // --- 仕掛けが水中にある間 ---
  water(dt) {
    const c = this.cfg, r = this.rig, e = this.env, p = dt * this.ph, inp = this.input, reel = reelById(c.reel); r.t += dt; r.wet += p; r.lastJ += dt; r.jerks = r.jerks.filter((t) => this.clock - t < 5);
    const D = depthNow(e, r.d), v = inp.reel ? reel.spd * inp.spd : 0; r.v += (v - r.v) * Math.min(1, dt * 3); r.D = D;
    if (v > 0) { r.sinking = false; this.ff = false; }
    if (this.hung.length && v > 0) return this.startFight();
    const lure = this.lure; let moved = 0;
    if (lure) {
      const A = ACT[lure.kind]; if (v > 0) { r.d -= v * dt; moved = v * dt; }
      if (lure.sink > 0) { r.z += (lure.sink - (lure.sink / A.eq) * v) * (v > 0 ? 1 : 1) * dt * (this.ff ? 6 : inp.let && v === 0 ? 1.7 : 1.25); if (v > 0) r.z = Math.max(Math.min(r.z, lure.swim), r.z); if (v > 0 && r.z < lure.swim) r.z += (lure.swim - r.z) * dt; }
      else r.z += v > 0 || r.lastJ < 0.8 ? (lure.swim - r.z) * dt * 1.5 : lure.sink * dt;
      r.x += e.cur * 0.3 * p;
      r.fallT = v === 0 && r.z < D - 0.05 ? r.fallT + dt : 0;
    } else if (c.rig === 'uki' || c.rig === 'live') {
      const sink = (0.1 + c.weight * 0.012) * (c.bait === 'live' ? 0.8 : 1), tz = Math.min(r.tana, D - 0.02); r.z = v > 0 ? Math.max(0.3, r.z - v * dt * 0.35) : Math.min(tz, r.z + sink * p); r.onBottom = r.tana >= D - 0.02 && r.z >= D - 0.1;
      if (v > 0) { r.d -= v * dt; moved = v * dt; } const f = r.onBottom ? 0.35 : 0.72; r.x += e.cur * f * p; const wd = (e.w.dir - this.spot.face) * D2R; r.d = clamp(r.d - Math.cos(wd) * e.w.wind * 0.0012 * p, 1.2, 130);
      if (inp.let && v === 0) { r.d = Math.min(130, r.d + 0.45 * dt); r.x += e.cur * 0.3 * p; } if (Math.abs(r.x) > (inp.let ? 40 : 26) && !r.far) { r.far = true; this.ff = false; this.emit('drifted', {}); }
    } else if (c.rig === 'nage' || c.rig === 'bukkomi') {
      const lift = v > 0.55 ? (v - 0.55) * 2.4 : 0; if (v > 0) { r.d -= v * dt; moved = v * dt; r.z = lift ? Math.max(0.2, Math.min(r.z, D) - lift * dt) : Math.min(D, r.z + 0.6 * dt); } else r.z += (0.55 + c.weight * 0.006) * dt * (this.ff ? 5 : 1.4);
      const hold = c.weight * 0.0085 * (lineById(c.line).th < 0.2 ? 1.25 : 0.85); r.roll = Math.abs(e.cur) > hold; if (r.roll) r.x += Math.sign(e.cur) * (Math.abs(e.cur) - hold) * 0.6 * p;
    } else { // 足元系
      if (v > 0) { r.z -= v * dt; r.sinking = false; } else if (inp.let) { r.z += 0.9 * dt; } else if (r.sinking) r.z += (0.5 + c.weight * 0.01) * dt * (this.ff ? 4 : 1);
      r.x += clamp(e.cur * 0.5 - r.x * 0.15, -1, 1) * dt; if (c.rig === 'sabiki') r.cage = Math.max(0, r.cage - p * 0.0011);
    }
    if (r.z >= D - 0.03) { r.z = D; if (!r.bottom) { r.bottom = true; r.sinking = false; this.emit('bottom', { d: r.d, D }); this.markMap(r.d, D); } } else if (r.z < D - 0.25) r.bottom = false;
    if (r.bottom && moved > 0 && this.rnd() < this.snagP() * moved) return this.snag();
    const foot = c.rig === 'ana' || c.rig === 'sabiki';
    if ((!foot && r.d <= 1.3) || (foot && v > 0 && r.z <= 0.05)) return this.retrieved();
    if (this.nab && this.isLure && r.t < 1.2 && Math.hypot(r.d - this.nab.d, r.x - this.nab.x) < 2.5 && this.rnd() < 0.2) { this.nab = null; this.emit('spook', {}); }
    if (!lure) { r.baitT += p; if (r.bait > 0) r.bait = Math.max(0.15, r.bait - p * 0.0007 * (1 - (BAITS[c.bait]?.tough ?? 0.6))); }
    if (c.rig === 'ana') this.holeUse += p;
    r.act = this.action(); if (this.bite) return this.doBite(dt);
    this.acc += dt; if (this.acc >= 0.25) { const q = this.acc; this.acc = 0; this.hazard(q * (this.ff ? 110 : lure ? 6 : 15) / 3600); }
  }
  markMap(d, D) { const m = this.map[this.pt.id], k = Math.round(d / 4) * 4; m[k] = { D: D - this.env.tide, b: bottomAt(this.pt, d) }; }
  retrieved() { const b = this.rig.bait, lu = this.isLure, far = this.rig; this.idle(); if (this.cfg.rig === 'live' && b > 0.1 && !lu) this.inv.live = (this.inv.live || 0) + 1; this.emit('back', { bait: lu || this.cfg.rig === 'sabiki' ? null : b, wet: far.wet }); }
  quickBack() { if (this.phase === 'water' && !this.bite) { if (this.hung.length) return this.startFight(); const r = this.rig; this.H += (r.d / 0.9 + r.z) / 3600; this.retrieved(); } }
  action() {
    const r = this.rig, c = this.cfg, L = this.lure;
    if (!L) { let a = r.lastJ > 1 && r.lastJ < 9 ? 1.25 : 1; if (c.rig === 'nage') a *= r.v > 0.05 && r.v < 0.45 ? 1.15 : r.v > 0.6 ? 0.1 : 1; else if (r.v > 0.2) a *= 0.15; if (c.rig === 'ana') a *= this.holeQ(); if (r.roll) a *= 0.6; if (c.rig === 'sabiki') a *= 0.18 + 1 * smooth(0, 0.5, r.cage); return a; }
    const A = ACT[L.kind], jr = r.jerks.length / 5, jm = clamp(1 - Math.abs(jr - A.jk) / Math.max(A.jk, 0.35), 0, 1);
    if (r.v > 0.05 || r.lastJ < 0.7) { const v = Math.max(r.v, r.lastJ < 0.7 ? A.v[0] : 0); return trap(v, A.v[0] * 0.5 - 0.01, A.v[0], A.v[1], A.v[1] * 1.6) * (0.4 + 0.6 * jm); }
    if (r.bottom) return L.kind === 'tex' ? 0.45 : L.kind === 'egi' ? 0.3 : 0.05;
    return A.fall * (0.35 + 0.65 * smooth(14, 5, r.lastJ));
  }
  // 魚種ごとの係数。lambda=1時間あたりの反応数
  factors(f) {
    const c = this.cfg, r = this.rig, e = this.env, L = this.lure, o = fieldFactors(f, e);
    o.hab = habitatF(f, e, r.d); const D = r.D || depthNow(e, r.d), b = layerBand(f, e), q = r.z / D, sg = Math.max(0.12, 1 / D) + (c.rig === 'sabiki' ? 0.08 : 0);
    o.layer = Math.max(0.01, Math.exp(-Math.pow((q < b[0] ? b[0] - q : q > b[1] ? q - b[1] : 0) / sg, 2)));
    if (L) {
      o.bait = f.bait[L.kind] || 0; if (o.bait && f.lz) { const m = (f.lz[0] + f.lz[1]) / 2, h = (f.lz[1] - f.lz[0]) / 2; o.bait *= Math.exp(-Math.pow(Math.max(0, Math.abs(L.len - m) - h) / (h + 1), 2)); }
      o.color = colorScore(COLORS.find((k) => k.id === c.color) || COLORS[0], e.li.day, e.w.turb); o.hook = 1;
      o.speed = r.v > 0.05 ? (FAST.has(f.id) ? 0.35 + 0.75 * smooth(0.35, 1.1, r.v) : SLOW.has(f.id) ? 1.1 - 0.75 * smooth(0.7, 1.3, r.v) : 1) : 1;
    } else {
      const k = c.rig === 'sabiki' ? 'sabiki' : c.bait; o.bait = (f.bait[k] || 0) * r.bait; o.color = 1; o.speed = 1; o.hook = [1, 0.8, 0.38, 0.12, 0.03][Math.min(4, Math.abs(c.hook - f.hk))]; if (f.drag && c.rig === 'nage') o.speed = r.v > 0.05 && r.v < 0.45 ? 1.7 : 0.7;
      if (c.rig === 'uki' && (f.bait.oki || f.bait.amiebi) && !['kirimi', 'kibinago'].includes(c.bait)) o.chum = 0.35 + 1.15 * this.sync(); if (f.group === '餌取り名人' && r.d > 7) o.chum = (o.chum ?? 1) * (1 - 0.4 * Math.min(1, this.footChum()));
    }
    const rt = c.leader / f.ld; o.lead = rt <= 1 ? 1 : 1 / (1 + (rt - 1) * 1.5 * clamp(1.15 - e.w.turb, 0.35, 1.1) * lerp(0.5, 1, e.li.day)); if (c.wire) o.lead *= f.teeth >= 1.5 ? 0.92 : 0.6;
    o.act = r.act; o.school = school(f, this.H, this.seed); o.depl = this.depl[f.id] ?? 1;
    if (this.nab && f.nabura && Math.hypot(this.nab.d - r.d, this.nab.x - r.x) < 11) o.nab = 6; return o;
  }
  lambda(f) { const o = this.factors(f); let v = f.base; for (const k in o) v *= o[k]; return v; }
  hazard(dh) {
    const r = this.rig; if (r.z < 0.02 && this.lure?.kind !== 'top' && r.t < 1) return;
    let sum = 0; const ls = []; const hf = this.hung.length ? this.hung[0].f : null;
    for (const f of FISH) { if (!f.w[this.spot.idx]) continue; if (hf && f !== hf) continue; const l = this.lambda(f) * (hf ? 1.6 : 1); if (l > 0.0005) { sum += l; ls.push([f, l]); } }
    this.sum = sum; if (this.target) this.record(dh);
    if (r.bait < 0.05 && !this.isLure) return; if (this.rnd() < 1 - Math.exp(-sum * dh)) { let k = this.rnd() * sum; for (const [f, l] of ls) { k -= l; if (k <= 0) return this.startBite(f); } }
  }
  record(dh) { const f = FISH.find((x) => x.id === this.target); if (!f || (this.isLure && this.rig.act < 0.05 && this.rig.v > 1.2)) return; const o = this.factors(f), R = this.rep; R.n += dh; for (const k in o) R.f[k] = (R.f[k] || 0) + o[k] * dh; R.d += this.rig.d * dh; R.z += (this.rig.z / (this.rig.D || 5)) * dh; R.dep = (R.dep || 0) + (this.rig.D || 5) * dh; const b = layerBand(f, this.env); R.b0 = (R.b0 || 0) + b[0] * dh; R.b1 = (R.b1 || 0) + b[1] * dh; const g = this.env; R.sst = (R.sst || 0) + g.w.sst * dh; }
  makeFish(f) {
    const mo = this.env.month, m = f.Lm ? f.Lm[mo] : f.L[0]; let L; const g = () => Math.sqrt(-2 * Math.log(1 - this.rnd())) * Math.cos(6.2832 * this.rnd());
    const c = this.cfg, up = this.isLure ? (this.lure.len > 14 ? 1.12 : 1) : 1 + 0.05 * clamp(c.hook - f.hk, -2, 2);
    do L = m * up * Math.exp(f.L[1] * g() - 0.02); while (L > f.L[2] || L < m * 0.45); L = Math.round(L * 10) / 10; return { f, L, w: (weightOf(f, L) * (0.92 + 0.16 * this.rnd())) / 1000 };
  }
  // --- アタリ ---
  startBite(f) {
    const k = this.makeFish(f); this.stat.bites++; const [a, b, win, kind] = f.bt, lure = this.isLure, squid = kind === 'squid';
    const pre = lure ? (squid ? 0.2 : 0) : lerp(a, b, this.rnd()); this.bite = { ...k, t: 0, pre, win: lure && !squid ? Math.max(1.1, win * 0.75) : win * 1.15, kind: lure && !squid ? 'slam' : kind, main: false }; this.ff = false; this.emit('bite', { kind: this.bite.kind, w: k.w });
  }
  doBite(dt) {
    const b = this.bite, c = this.cfg; b.t += dt; if (this.input.let && !this.isLure && (b.fed || 0) < 2) { b.fed = (b.fed || 0) + dt; b.win += dt; } // 糸を送ると違和感が減り、くわえている時間が延びる
    if (!b.main && b.t >= b.pre) { b.main = true; this.emit('biteMain', { kind: b.kind, w: b.w }); }
    if (!b.main) return; const u = b.t - b.pre;
    if (c.rig === 'sabiki' && u > 0.5 && !b.auto) { b.auto = true; if (this.rnd() < 0.8) return this.hookUp(0.55, true); }
    if (!b.auto && u > b.win * 0.55 && (this.isLure || c.rig === 'nage' || c.rig === 'bukkomi' || c.rig === 'ana')) { b.auto = true; if (b.kind !== 'steal' && b.kind !== 'squid' && this.rnd() < (this.isLure ? 0.3 : 0.32)) return this.hookUp(0.45); }
    if (u > b.win) { this.bite = null; this.stat.miss++; const st = !this.isLure && c.rig !== 'sabiki' && this.rnd() < (b.kind === 'steal' ? 0.85 : 0.6) * (1.3 - (BAITS[c.bait]?.tough ?? 0.5)); if (st) { this.rig.bait = 0; this.stat.steal++; } this.emit('gone', { late: true, kind: b.kind }); }
  }
  strike() {
    const b = this.bite, u = b.t - b.pre; this.emit('strike', {});
    if (!b.main) { const p = { peck: 0.3, steal: 0.45, pull: 0.25, slam: 0.3, heavy: 0.12, slow: 0.1, live: 0.04, nibble: 0.06, three: 0.03, squid: 0.4 }[b.kind]; if (this.rnd() < p) return this.hookUp(0.35); this.bite = null; this.stat.miss++; if (this.rnd() < 0.55) this.rig.bait = this.isLure ? 1 : 0; return this.emit('gone', { early: true, kind: b.kind, f: b.f }); }
    const hs = this.isLure ? 1 : [1, 0.94, 0.75, 0.5, 0.3][Math.min(4, Math.abs(this.cfg.hook - b.f.hk))];
    if (this.rnd() < 0.94 * hs * smooth(b.win * 1.3, b.win * 0.75, u) + 0.05) this.hookUp(0.68 + 0.32 * this.rnd()); else { this.bite = null; this.stat.miss++; if (!this.isLure && this.rnd() < 0.6) this.rig.bait = 0; this.emit('gone', { kind: b.kind, f: b.f }); }
  }
  hookUp(q, auto) {
    const b = this.bite, k = { f: b.f, L: b.L, w: b.w, q }; this.bite = null; this.depl[b.f.id] = (this.depl[b.f.id] ?? 1) * (b.f.school ? 0.985 : 0.72);
    if (this.cfg.rig === 'sabiki' && k.w < 0.28) { this.hung.push(k); this.emit('hung', { n: this.hung.length, f: k.f }); if (this.hung.length >= 5) this.emit('msg', { m: '仕掛けいっぱいに掛かった。巻き上げよう' }); if (!auto || this.hung.length >= 6) this.startFight(); return; }
    this.hung.push(k); this.startFight();
  }
  // --- やり取り ---
  startFight() {
    const h = [...this.hung].sort((a, b) => b.w - a.w), k = h[0], r = this.rig, f = k.f; const foot = this.cfg.rig === 'ana' || this.cfg.rig === 'sabiki';
    const L = Math.max(foot ? r.z + 0.6 : 2.5, Math.hypot(r.d, r.z)), Fm = f.pw * Math.pow(k.w, 0.86) + h.slice(1).reduce((s, x) => s + x.w * 1.1, 0);
    this.fight = { k, rest: h.slice(1), L, z: r.z, x: r.x, S: 1, Fm, b: 0.6, bt: 0, dir: this.rnd() < 0.5 ? -1 : 1, T: 0, wear: 1, root: 0, stuck: false, slack: 0, jump: 0, t: 0, str: lineStrength(this.cfg), over: 0, first: f.run === 'root' || f.run === 'run' ? 3.2 : 1.2, out: 0, max: 0 };
    this.hung = []; this.phase = 'fight'; this.ff = false; this.input.let = false; this.emit('hook', { w: k.w, f });
  }
  doFight(dt) {
    const g = this.fight, k = g.k, f = k.f, inp = this.input, c = this.cfg, rod = rodById(c.rod), reel = reelById(c.reel), R = this.rnd; g.t += dt; g.bt -= dt; g.first -= dt;
    const D = depthNow(this.env, clamp(Math.sqrt(Math.max(0, g.L * g.L - g.z * g.z)), 0.5, 130)), near = g.L < 8;
    if (g.bt <= 0) { const p = g.first > 0 ? 1 : (near ? 0.55 : 0.42) * (0.25 + 0.75 * g.S); g.burst = R() < p; g.b1 = g.burst ? 0.8 + 0.3 * R() : 0.22 + 0.3 * R(); g.bt = g.burst ? 0.9 + 1.8 * R() * f.st : 0.8 + 1.6 * R(); if (R() < 0.45) g.dir *= -1; if (g.burst && k.w > 0.25) this.emit('run', { f }); if (g.burst) g.jolt = 0.4 * (1 - rod.cush * (inp.rod ? 1 : 0.55)); }
    g.b += (g.b1 - g.b) * Math.min(1, dt * 5); g.jolt = Math.max(0, (g.jolt || 0) - dt * 1.2);
    if (g.stuck) { g.T = inp.reel || inp.rod ? Math.min(inp.drag, g.str * 1.05) : 0.1; g.slackT = g.T < 0.2 ? (g.slackT || 0) + dt : 0; g.wear -= inp.reel ? dt * 0.03 : 0; if (g.slackT > 2.2) { g.slackT = 0; if (R() < 0.4) { g.stuck = false; g.root = 0.25; g.first = 0; this.emit('unroot', {}); } else this.emit('msg', { m: 'まだ出てこない…糸をゆるめたまま待とう' }); } if (g.T > g.str * g.wear) return this.lose('根ズレ', '根に擦れて糸が切れた'); return; }
    const F = g.Fm * g.b * (0.18 + 0.82 * g.S) + k.w * (near && g.z < 0.8 ? 0.25 : 0.1);
    const spd = inp.reel ? reel.spd * inp.spd : 0; let T = (F + g.Fm * (g.jolt || 0)) * (inp.rod ? 1 : 1.06) + (spd ? (0.12 * F + 0.12 * Math.min(1.5, k.w + 0.1)) * inp.spd : 0) + (inp.rod ? 0.1 * F : 0);
    const dr = inp.let ? Math.min(inp.drag, reel.lever ? 0.12 * g.Fm : 0.3 * inp.drag) : inp.drag; let gain = 0; g.slip = false;
    if (T > dr) { const ex = T - dr; g.slip = true; T = dr * (1 + 0.1 * R()) + (inp.let ? 0 : g.jolt * g.Fm * 0.25); const out = Math.min(5.5, (1.3 * ex) / (0.25 + k.w * 0.55 + dr * 0.12)); gain = -out; }
    else if (spd) gain = spd * clamp(1 - F / (reel.win * 1.15), 0.06, 1); else if (inp.rod) gain = 0.12; else gain = -Math.max(0, g.b - 0.6) * 0.25;
    if (inp.let && !g.slip) { gain = -0.5; T *= 0.3; }
    if (f.run === 'stick' && !g.slip && g.S > 0.3 && gain > 0) gain *= 0.35;
    g.gain = gain; g.L = Math.max(0.8, g.L - gain * dt); g.out = gain < 0 ? g.out - gain * dt : 0; g.T += (T - g.T) * Math.min(1, dt * 14); g.max = Math.max(g.max, g.T);
    const lean = inp.lean ? (inp.lean === -g.dir ? 1 : -1) : 0; g.lean = lean;
    g.x += (g.dir * g.b * g.S * Math.min(3, 0.6 + k.w * 0.4) * (lean > 0 ? 0.35 : 1) - g.x * 0.06 * Math.max(0, gain)) * dt; g.x = clamp(g.x, -g.L * 0.6, g.L * 0.6);
    const tz = f.run === 'jump' ? 0 : f.run === 'dive' || f.run === 'root' || f.run === 'stick' || f.run === 'shake' ? D : D * 0.55; g.z += (tz - g.z) * dt * 0.35 * g.S * g.b - Math.max(0, gain) * dt * (0.55 + 0.4 * (1 - g.S)) * (inp.rod ? 1.35 : 1) * clamp(g.z / 3, 0.2, 1); g.z = clamp(g.z, 0.05, Math.min(D, g.L * 0.97));
    const rel = g.T / Math.max(0.05, g.Fm); g.S -= (dt * 0.075 * clamp(rel, 0, 1.2) * (inp.rod ? 1.2 : 1) * (lean > 0 ? 1.4 : lean < 0 ? 0.8 : 1)) / (f.st * (0.55 + Math.pow(k.w, 0.36))); if (rel < 0.15) g.S += dt * 0.012; g.S = clamp(g.S, 0.04, 1);
    // 切れる・外れる・潜られる
    const lim = g.str * g.wear; g.lim = lim; if (g.T > lim) { g.over += dt * (g.T / lim - 0.95) * 5; if (g.over > 0.5) return this.lose('糸切れ', g.T > lineById(c.line).kg * 0.88 * 0.98 ? '道糸の限界を超えて高切れした' : 'ハリスの強度を超えて切れた', true); } else g.over = Math.max(0, g.over - dt * 0.4);
    if (g.T > rod.pow * 1.25 && R() < dt * 0.5) return this.lose('竿の限界', '竿がのされて糸を守れなかった', true);
    if (!this.isLure && g.T > HOOKKG[c.hook]) { if (R() < dt * 0.8) return this.lose('針伸び', '針が伸ばされた。針が小さすぎる'); }
    if (f.mouth < 0.7) { const ml = (0.22 + 3 * k.w) * (0.4 + f.mouth * 1.6); if (g.T > ml && R() < dt * (g.T / ml - 0.8) * 1.2) return this.lose(f.group === 'イカ' ? '身切れ' : '口切れ', f.group === 'イカ' ? '強く引きすぎて足が切れた' : '口が切れて外れた。やわらかい口の魚はやさしく'); }
    if (g.T < 0.12 * Math.min(1, g.Fm) && !(spd && !g.slip)) { g.slack += dt; if (g.slack > 0.8 && R() < dt * (0.12 + 0.5 * (1 - k.q))) return this.lose('バラシ', '糸がゆるんで針が外れた'); } else g.slack = 0;
    if (R() < dt * 0.012 * (1 - k.q)) return this.lose('バラシ', 'アワセが浅く、針が外れた');
    if (f.teeth && !c.wire && R() < (dt * f.teeth * (this.isLure ? 0.022 : 0.045)) / Math.max(1, c.leader)) return this.lose('歯切れ', '鋭い歯でハリスを切られた。ワイヤーか太いハリスを', true);
    if (f.run === 'jump') { if (g.jump > 0) { g.jump -= dt; if (inp.rod && R() < dt * 0.35 * (1.3 - k.q)) return this.lose('エラ洗い', 'ジャンプで首を振られ、針を飛ばされた。跳んだら竿を寝かせる'); } else if (g.z < 2 && g.S > 0.3 && R() < dt * 0.22) { g.jump = 1.3; this.emit('jump', { f }); } }
    const b = bottomAt(this.pt, clamp(g.L, 0, 130)), rough = b === 'rock' || b === 'foot' || b === 'reef' || b === 'weed';
    if (rough && g.z > D - 2.2 && (f.run === 'root' || f.run === 'dive')) { g.root += dt * (gain > 0.15 ? -0.35 : g.burst ? 0.34 : 0.12) * (f.run === 'dive' ? 0.45 : 1) * (0.35 + 0.65 * g.S); g.root = clamp(g.root, 0, 1); if (g.root > 0.45 && !g.rw) { g.rw = 1; this.emit('rootwarn', {}); } if (g.root < 0.2) g.rw = 0; if (g.root >= 1) { g.stuck = true; this.emit('root', {}); return; } if (gain < 0) g.wear = Math.max(0.35, g.wear - dt * 0.035); } else g.root = Math.max(0, g.root - dt * 0.4);
    if (g.L > 190) return this.lose('糸を出し切られた', 'スプールの糸をすべて引き出された', true);
    if (g.L < (this.pt.type === 'beach' ? 3 : 3.4) && g.z < 1.6) this.startLand();
  }
  startLand() { const g = this.fight; this.phase = 'land'; this.land = { t: 0, tries: this.land?.k === g.k ? this.land.tries : 0, k: g.k, ph: this.rnd() * 6, last: 0 }; this.emit('land', { w: g.k.w }); if (g.k.w < 0.12 && g.k.f.mouth > 0.2) this.liftHint = true; }
  // 取り込みのタイミング：0=最良
  sway() { const l = this.land; return Math.abs(Math.sin(l.t * (1.7 + this.fight.S * 1.6) + l.ph)); }
  doLand(dt) { const l = this.land, g = this.fight; l.t += dt; l.last += dt; g.T = g.k.w * 0.5; g.z = 0.1; if (g.S > 0.3 && l.last > 2.8) { l.last = 0; if (this.rnd() < g.S * 0.8) this.lastRun(); } }
  lastRun() { const g = this.fight; g.L = 7 + this.rnd() * 5; g.z = Math.min(3, depthNow(this.env, 5) * 0.7); g.bt = 0; g.first = 1; this.phase = 'fight'; this.emit('lastrun', {}); }
  liftCap() { return Math.min(rodById(this.cfg.rod).lift * 1.15, this.fight.str * this.fight.wear * 0.5) * (this.pt.h > 3 ? 0.85 : 1); }
  landAct(how) {
    if (this.phase !== 'land') return; const g = this.fight, l = this.land, good = this.sway() < 0.45, R = this.rnd(), w = g.k.w + g.rest.reduce((s, x) => s + x.w, 0); l.tries++;
    if (how === 'net') { if (!this.gear.net) return this.emit('msg', { m: 'タモ網を持っていない！' }); if (R < (good ? 0.97 : 0.5)) return this.caught(); this.emit('netmiss', {}); if (l.tries >= 4 && this.rnd() < 0.4) return this.lose('取り込み失敗', '網に触れた魚が暴れて針が外れた'); g.S = clamp(g.S + 0.1, 0, 1); return this.lastRun(); }
    if (how === 'slide') { if (R < (good ? 0.96 : 0.55)) return this.caught(); if (R > 0.92) return this.lose('取り込み失敗', '引き波に逆らって針が外れた。寄せ波に乗せてずり上げる'); return this.lastRun(); }
    const cap = this.liftCap(); if (w > cap) { if (R < 0.16 * (cap / w)) return this.caught(); return this.lose('抜き上げ失敗', `約${w.toFixed(1)}kg。抜き上げの限界（${cap.toFixed(1)}kg）を超えて切れた。タモ網が必要`, true); }
    if (R < (good ? 0.985 : 0.72 + 0.25 * g.k.f.mouth * 0.9)) return this.caught(); this.lose('ポチャン', '抜き上げの途中で外れた');
  }
  lose(kind, m, rig) { const k = this.fight.k; this.stat.breaks++; if (rig) this.loseRig(); this.idle(); this.H += 0.02; this.emit('lost', { kind, m, w: k.w, f: k.f }); }
  caught() {
    const g = this.fight, e = this.env, all = [g.k, ...g.rest], c = this.cfg; this.phase = 'caught'; const p = (x) => Math.round(x * 100) / 100;
    this.last = all.map((k) => ({ id: k.f.id, L: k.L, w: Math.round(k.w * 1000), H: this.H, spot: this.spot.id, pt: this.pt.id, rig: c.rig, bait: this.isLure ? c.lure : c.rig === 'sabiki' ? 'sabiki' : c.bait, color: this.isLure ? c.color : null, rod: c.rod, line: c.line, leader: c.leader, z: p(this.rig.z), d: Math.round(this.rig.d), D: p(this.rig.D || 0), sst: p(e.w.sst), flow: p(e.flow), tide: Math.round(tideLevel(this.H, this.spot.tide)), wind: p(e.w.wind), wave: p(e.w.wave), T: p(g.max), sec: Math.round(g.t) }));
    this.catches.push(...this.last); this.emit('caught', { list: this.last });
  }
  finishCatch() { if (this.phase === 'caught') { this.H += 0.03; this.idle(); } }
  leave() { this.phase = 'end'; this.emit('end', { why: 'leave' }); }
}

// --- 釣具店の推奨仕掛け：持っている道具の中から組む ---
export function recommend(f, spot, pt, own, e) {
  const rec = f.rec, isL = rec.rig === 'lure' || rec.rig === 'egi'; const c = { rig: rec.rig, hook: rec.hook || 4, leader: rec.leader, bait: rec.bait || 'ao', lure: rec.lure || 'jig30', color: 'natural', wire: !!(rec.wire && own.gear.wire), weight: 12, tana: 2 };
  const d0 = clamp((f.dist[0] + f.dist[1]) / 2, 8, 60), D = depthNow(e, c.rig === 'uki' ? 14 : d0), W = RIGS[rec.rig].weights;
  if (W) c.weight = rec.rig === 'nage' ? (f.dist[1] > 60 ? 94 : 30) : rec.rig === 'uki' ? (D > 7 ? 20 : 12) : rec.rig === 'sabiki' ? (D > 7 ? 38 : 19) : rec.rig === 'bukkomi' ? 112 : W[1];
  const g = isL ? lureById(c.lure).g : c.weight; const heavy = f.pw * Math.pow(weightOf(f, f.L[0] * 1.35) / 1000, 0.86);
  const sc = (r) => (r.rigs.includes(c.rig) ? 6 : 0) + (c.rig === 'ana' || c.rig === 'sabiki' || (g >= r.g[0] && g <= r.g[1] * 1.05) ? 4 : -3) - Math.max(0, heavy * 0.7 - r.pow) - Math.max(0, r.pow - heavy * 3 - 5) * 0.2 + (r.id !== 'compact' ? 0.5 : 0) + Math.min(r.pow, leaderKg(c.leader) * 0.6) * 0.12 + (c.rig === 'nage' && f.dist[1] > 60 ? r.dist / 60 : 0);
  c.rod = RODS.filter((r) => own.rods.includes(r.id)).sort((a, b) => sc(b) - sc(a))[0].id; const rod = rodById(c.rod);
  if (c.rig === 'nage' && g > rod.g[1]) c.weight = W.filter((x) => x <= rod.g[1]).pop() || W[0];
  const need = leaderKg(c.leader); c.line = LINES.filter((l) => own.lines.includes(l.id)).sort((a, b) => Math.abs(Math.log(a.kg / (need * 1.15))) - Math.abs(Math.log(b.kg / (need * 1.15))) + ((a.kg < need * 0.75) - (b.kg < need * 0.75)) * 1.5)[0].id;
  c.reel = REELS.filter((l) => own.reels.includes(l.id)).sort((a, b) => Math.abs(a.drag - Math.max(3, need * 0.55)) - Math.abs(b.drag - Math.max(3, need * 0.55)))[0].id;
  if (rec.tana === 'bottom') c.tana = Math.max(0.5, D - 0.3); else if (rec.tana) { const b = layerBand(f, e); c.tana = Math.max(0.4, ((b[0] + b[1]) / 2) * D); } else if (c.rig === 'live') c.tana = Math.max(1, D - 1.2);
  c.tana = Math.round(c.tana * 10) / 10; if (isL) c.color = COLORS.slice().sort((a, b) => colorScore(b, e.li.day, e.w.turb) - colorScore(a, e.li.day, e.w.turb))[0].id; return c;
}
// その日その場所で期待できる魚の強さ（1日平均）
export function outlook(spot, H0) {
  const out = {}; for (let h = 4; h <= 23; h += 1.5) for (const pt of spot.points) { const e = envAt(H0 + h, spot, pt); for (const f of FISH) { const q = fieldFactors(f, e); let v = f.base; for (const k in q) v *= q[k]; let hb = 0; for (let d = 1; d < 90; d += 12) hb = Math.max(hb, habitatF(f, e, d)); v *= hb; const o = (out[f.id] ??= { f, v: 0, best: 0 }); o.v += v / 39; if (v > o.best) { o.best = v; o.h = h; o.pt = pt.id; } } }
  return Object.values(out).filter((o) => o.v > 0.03).sort((a, b) => b.v - a.v);
}
