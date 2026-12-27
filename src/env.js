// 自然環境シミュレーション：太陽・月・潮汐・天気・水温・波・濁り
// 時刻はすべて「JSTの通算時間(時)」= Date.UTC(y,m,d,h)/3600000（JSTをUTCとみなした値）で扱う
export const D2R = Math.PI / 180;
export const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

export function hourOf(y, m, d, h = 0) { return Date.UTC(y, m - 1, d) / 3600000 + h; }
export function partsOf(H) {
  const d = new Date(Math.floor(H * 60 + 1e-6) * 60000);
  return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), h: d.getUTCHours(), mi: d.getUTCMinutes(), w: d.getUTCDay() };
}
export const pad2 = (n) => String(n).padStart(2, '0');
export const fmtTime = (H) => { const p = partsOf(H); return p.h + ':' + pad2(p.mi); };
export const WD = '日月火水木金土';
export const fmtDate = (H) => { const p = partsOf(H); return `${p.y}/${p.m}/${p.d}(${WD[p.w]})`; };

// --- 乱数 ---
export function hash(n) { let x = Math.imul((n | 0) ^ 0x9e3779b9, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16; return (x >>> 0) / 4294967296; }
export function noise1(t, seed) { const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f); return lerp(hash(i * 7919 + seed * 104729), hash((i + 1) * 7919 + seed * 104729), u) * 2 - 1; }
export function mulberry(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// --- 天文 ---
const jdOf = (H) => (H - 9) / 24 + 2440587.5;
const rev = (x) => ((x % 360) + 360) % 360;
export function sunPos(H, lat, lon) {
  const n = jdOf(H) - 2451545;
  const L = rev(280.46 + 0.9856474 * n), g = rev(357.528 + 0.9856003 * n) * D2R;
  const lam = (L + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * D2R, eps = 23.439 * D2R;
  return horiz(Math.atan2(Math.cos(eps) * Math.sin(lam), Math.cos(lam)), Math.asin(Math.sin(eps) * Math.sin(lam)), n, lat, lon);
}
function horiz(ra, dec, n, lat, lon) {
  const gmst = rev(280.46061837 + 360.98564736629 * n);
  const ha = (gmst + lon) * D2R - ra, la = lat * D2R;
  const alt = Math.asin(Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(ha));
  const az = Math.atan2(-Math.sin(ha), Math.tan(dec) * Math.cos(la) - Math.sin(la) * Math.cos(ha));
  return { alt: alt / D2R, az: rev(az / D2R) };
}
export function moonPos(H, lat, lon) {
  const n = jdOf(H) - 2451545;
  const L = rev(218.316 + 13.176396 * n), M = rev(134.963 + 13.064993 * n) * D2R, F = rev(93.272 + 13.22935 * n) * D2R;
  const lam = (L + 6.289 * Math.sin(M)) * D2R, bet = 5.128 * Math.sin(F) * D2R, e = 23.439 * D2R;
  const ra = Math.atan2(Math.sin(lam) * Math.cos(e) - Math.tan(bet) * Math.sin(e), Math.cos(lam));
  const dec = Math.asin(Math.sin(bet) * Math.cos(e) + Math.cos(bet) * Math.sin(e) * Math.sin(lam));
  const p = horiz(ra, dec, n, lat, lon), a = moonAge(H);
  p.age = a; p.lit = (1 - Math.cos((a / 29.530589) * 2 * Math.PI)) / 2; return p;
}
// 月齢（月と太陽の黄経差から。主要な摂動項を含む）
export function moonAge(H) {
  const n = jdOf(H) - 2451545;
  const Ls = rev(280.46 + 0.9856474 * n), g = rev(357.528 + 0.9856003 * n) * D2R;
  const sun = Ls + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g);
  const L = 218.316 + 13.176396 * n, M = (134.963 + 13.064993 * n) * D2R, D = (297.85 + 12.190749 * n) * D2R;
  const moon = L + 6.289 * Math.sin(M) + 1.274 * Math.sin(2 * D - M) + 0.658 * Math.sin(2 * D) - 0.186 * Math.sin(g);
  return (rev(moon - sun) / 360) * 29.530589;
}
// 潮名：月齢による一般的な区分
export function tideName(H) {
  const p = partsOf(H), a = Math.round(moonAge(hourOf(p.y, p.m, p.d, 12)) ) % 30;
  const t = ['大潮','大潮','中潮','中潮','中潮','中潮','小潮','小潮','小潮','長潮','若潮','中潮','中潮','大潮','大潮','大潮','大潮','中潮','中潮','中潮','中潮','小潮','小潮','小潮','長潮','若潮','中潮','中潮','大潮','大潮'];
  return t[a];
}
export function sunTimes(H, lat, lon) {
  const p = partsOf(H), b = hourOf(p.y, p.m, p.d); let rise = null, set = null, prev = sunPos(b, lat, lon).alt;
  for (let i = 1; i <= 288; i++) { const a = sunPos(b + i / 12, lat, lon).alt; if (prev < -0.83 && a >= -0.83) rise = b + i / 12; if (prev >= -0.83 && a < -0.83) set = b + i / 12; prev = a; }
  return { rise, set };
}
const cel = new Map();
export function celestial(H, spot) {
  const k = Math.floor(H * 60) + spot.id; let v = cel.get(k);
  if (!v) { if (cel.size > 500) cel.clear(); v = { sun: sunPos(H, spot.lat, spot.lon), moon: moonPos(H, spot.lat, spot.lon) }; cel.set(k, v); }
  return v;
}

// --- 潮汐：気象庁「潮位表掲載地点一覧表」の主要四分潮（振幅cm・遅角°）による調和推算 ---
function astro(H) {
  const T = (jdOf(H) - 2415020) / 36525; // 1900年元期
  const s = 270.43659 + 481267.89057 * T, h = 279.69668 + 36000.76892 * T, N = 259.18328 - 1934.14201 * T, p = 334.32956 + 4069.03403 * T;
  return { s, h, p, N: N * D2R };
}
const angd = (x) => ((x + 540) % 360) - 180;
export function tideLevel(H, c) { // c={z0,M2:[a,g],S2,K1,O1}
  const { s, h, p, N } = astro(H), t = ((H % 24) + 24) % 24 * 15; // 日本標準時の平均太陽時角
  const fM = 1 - 0.037 * Math.cos(N), uM = -2.1 * Math.sin(N);
  const fK = 1.006 + 0.115 * Math.cos(N), uK = -8.9 * Math.sin(N);
  const fO = 1.009 + 0.187 * Math.cos(N), uO = 10.8 * Math.sin(N);
  const w = (c, f, arg) => c[0] * f * Math.cos((arg - c[1]) * D2R);
  const dS = angd(c.S2[1] - c.M2[1]), dK = angd(c.K1[1] - c.O1[1]);
  // 主要四分潮＋振幅比・遅角差から推定した N2・K2・P1・Q1（標準的な推定比）
  return c.z0 + w(c.M2, fM, 2 * t - 2 * s + 2 * h + uM) + w(c.S2, 1, 2 * t) + w(c.K1, fK, t + h + 90 + uK) + w(c.O1, fO, t - 2 * s + h - 90 + uO)
    + w([c.M2[0] * 0.19, c.M2[1] - 0.536 * dS], fM, 2 * t - 3 * s + 2 * h + p + uM)
    + w([c.S2[0] * 0.272, c.S2[1] + 0.081 * dS], 1 + 0.286 * Math.cos(N), 2 * t + 2 * h - 17.7 * Math.sin(N))
    + w([c.K1[0] * 0.331, c.K1[1] - 0.075 * dK], 1, t - h - 90)
    + w([c.O1[0] * 0.194, c.O1[1] - 0.496 * dK], fO, t - 3 * s + h + p - 90 + uO)
    + (c.sa ?? 11) * Math.cos((h - 155) * D2R); // 年周潮（夏〜秋に高い）
}
export function tideRange(c) { return 2 * (c.M2[0] + c.S2[0] + 0.6 * (c.K1[0] + c.O1[0])); }
// 流れの指標：-1..1（正=上げ）。地点の大潮時最大変化率で規格化
export function tideFlow(H, c) {
  const d = (tideLevel(H + 0.25, c) - tideLevel(H - 0.25, c)) / 0.5;
  const mx = 0.506 * (c.M2[0] + c.S2[0]) + 0.26 * 0.7 * (c.K1[0] + c.O1[0]);
  return clamp(d / mx, -1.2, 1.2);
}
export function tideExtremes(H, c) {
  const p = partsOf(H), b = hourOf(p.y, p.m, p.d), out = []; let a = tideLevel(b - 0.2, c), v = tideLevel(b - 0.1, c);
  for (let i = 0; i < 240; i++) { const x = b + i / 10, n = tideLevel(x, c); if (v > a && v >= n) out.push({ t: x - 0.1, v, hi: true }); if (v < a && v <= n) out.push({ t: x - 0.1, v, hi: false }); a = v; v = n; }
  return out.filter((e) => e.t >= b);
}

// --- 天気・水温・波・濁り（地点seedと時刻から決定的に生成。live があれば実況/予報値で上書き） ---
const SIDE = {
  japansea: { wind: [8, 7.5, 6.2, 4.8, 4.2, 3.6, 3.6, 3.8, 4.4, 5.2, 6.6, 8], wave: [2, 1.8, 1.3, 0.8, 0.55, 0.45, 0.45, 0.5, 0.75, 1.05, 1.5, 1.9], rain: [0.3, 0.24, 0.12, 0.02, 0, 0.08, 0.1, -0.02, 0.08, 0.04, 0.16, 0.28], dir: [310, 310, 310, 300, 250, 220, 220, 220, 20, 330, 310, 310] },
  pacific: { wind: [4.8, 5, 5.4, 5, 4.6, 4.2, 4.4, 4.6, 5, 4.8, 4.6, 4.8], wave: [0.8, 0.9, 1, 1, 1, 1.05, 1.1, 1.3, 1.5, 1.25, 0.95, 0.8], rain: [-0.2, -0.12, 0, 0.04, 0.05, 0.18, 0.08, 0, 0.12, 0.08, -0.06, -0.2], dir: [340, 340, 10, 180, 190, 190, 190, 190, 30, 20, 350, 340] },
  inland: { wind: [4.2, 4.2, 4.2, 3.8, 3.5, 3.2, 3.3, 3.4, 3.8, 3.6, 3.6, 4], wave: [0.4, 0.4, 0.4, 0.35, 0.3, 0.3, 0.3, 0.35, 0.4, 0.35, 0.35, 0.4], rain: [-0.2, -0.12, 0, 0.02, 0.04, 0.18, 0.08, -0.05, 0.1, 0.04, -0.08, -0.2], dir: [290, 290, 290, 230, 230, 230, 230, 230, 30, 20, 300, 290] },
  okinawa: { wind: [6.8, 6.6, 6, 5.4, 5, 5.2, 5, 5.2, 5.6, 6.4, 6.8, 7], wave: [1.6, 1.5, 1.3, 1.1, 1, 1, 1.1, 1.4, 1.5, 1.5, 1.6, 1.7], rain: [0.02, 0.06, 0.06, 0.06, 0.14, 0.12, 0, 0.06, 0.06, 0, 0, 0], dir: [10, 10, 40, 110, 140, 180, 170, 150, 80, 50, 30, 10] },
};
export function monthly(arr, H) { const p = partsOf(H), dim = new Date(Date.UTC(p.y, p.m, 0)).getUTCDate(), f = (p.d - 1 + p.h / 24) / dim - 0.5, i = p.m - 1; const j = f >= 0 ? (i + 1) % 12 : (i + 11) % 12; return lerp(arr[i], arr[j], Math.abs(f)); }
const lowIdx = (H, sd) => noise1(H / 58, sd) * 0.62 + noise1(H / 25, sd + 1) * 0.38 + noise1(H / 7, sd + 2) * 0.12;
const wc = new Map();
export const live = { spot: null, from: 0, to: -1, d: null };
export function rawWeather(H, spot) {
  const i = Math.floor(H), k = i + ':' + spot.id; let v = wc.get(k); if (v) return v;
  const S = SIDE[spot.side], sd = spot.seed * 100, low = lowIdx(i, sd), bias = monthly(S.rain, i), wet = low + bias;
  const hod = ((i % 24) + 24) % 24;
  const cloud = clamp(0.42 + 1.05 * wet, 0, 1);
  const rain = wet > 0.24 ? clamp((wet - 0.24) * 14 * (0.5 + 0.5 * noise1(i / 1.7, sd + 5)), 0, 25) : 0;
  const breeze = hod > 9 && hod < 18 ? 1.3 * (1 - cloud * 0.7) : 0;
  const mw = monthly(S.wind, i);
  const wind = clamp(mw * (0.62 + 0.5 * noise1(i / 15, sd + 7)) + Math.max(0, low) * 5.5 + breeze + 0.7 * noise1(i / 2.3, sd + 8), 0.2, 24);
  const dir = (monthlyDir(S.dir, i) + 65 * noise1(i / 22, sd + 9) + 360) % 360;
  let wv = 0; for (let b = 0; b < 4; b++) { const t = i - b * 5; wv += Math.max(0, lowIdx(t, sd)) * 1.3 + 0.5 * noise1(t / 15, sd + 7); } wv /= 4;
  const mv = monthly(S.wave, i), mon = partsOf(i).m;
  const ty = spot.side !== 'inland' && spot.side !== 'japansea' && mon >= 7 && mon <= 10 ? Math.max(0, noise1(i / 80, sd + 11) - 0.45) * 5 : 0;
  const wave = clamp(mv * (0.6 + 0.9 * wv) + ty, 0.1, 7);
  let r24 = 0; for (let b = 0; b < 24; b += 3) { const w2 = lowIdx(i - b, sd) + bias; if (w2 > 0.24) r24 += (w2 - 0.24) * 14 * 1.4; }
  const air = monthly(spot.air, i) + 3.4 * Math.sin(((hod - 9) / 24) * 2 * Math.PI) * (1 - cloud * 0.55) + 2.2 * noise1(i / 60, sd + 13) - (rain > 0 ? 1.2 : 0);
  const sst = monthly(spot.sst, i) + 1.25 * noise1(i / 190, sd + 15) + 0.45 * noise1(i / 40, sd + 16) + 0.25 * Math.sin(((hod - 9) / 24) * 2 * Math.PI);
  const press = 1016 - 13 * low + (mon <= 3 || mon >= 11 ? 3 : -3);
  v = { air, cloud, rain, wind, dir, wave, sst, press, r24, thunder: rain > 6 && mon >= 5 && mon <= 10 && hash(i * 31 + spot.seed) > 0.62 };
  if (wc.size > 6000) wc.clear(); wc.set(k, v); return v;
}
function monthlyDir(arr, H) { return arr[partsOf(H).m - 1]; }
const angLerp = (a, b, t) => (a + ((((b - a + 540) % 360) + 360) % 360 - 180) * t + 360) % 360;
function pick(i, spot) {
  const base = rawWeather(i, spot);
  if (live.d && live.spot === spot.id && i >= live.from && i <= live.to) {
    const o = { ...base }, k = i - live.from; for (const q in live.d) { const x = live.d[q][k]; if (x != null && isFinite(x)) o[q] = x; } o.live = true; return o;
  }
  return base;
}
export function weather(H, spot) {
  const i = Math.floor(H), f = H - i, a = pick(i, spot), b = pick(i + 1, spot), o = {};
  for (const k of ['air', 'cloud', 'rain', 'wind', 'wave', 'sst', 'press', 'r24']) o[k] = lerp(a[k], b[k], f);
  if (o.rain < 0.15) o.rain = 0; o.dir = angLerp(a.dir, b.dir, f); o.thunder = a.thunder && o.rain > 3; o.live = !!a.live;
  o.turb = clamp(spot.turb + o.r24 * 0.006 + Math.max(0, o.wave * (spot.shelter ?? 1) - 0.6) * 0.16, 0.03, 1);
  o.snow = o.rain > 0 && o.air < 1.5;
  return o;
}
export function icon(w, sunAlt = 30) { if (w.thunder) return ['⛈', '雷雨']; if (w.rain > 0.15) return w.snow ? ['🌨', '雪'] : w.rain > 5 ? ['🌧', '強い雨'] : ['🌦', '雨']; if (w.cloud > 0.72) return ['☁️', 'くもり']; if (w.cloud > 0.4) return ['⛅', '晴れ時々くもり']; return [sunAlt < -2 ? '🌙' : '☀️', '晴れ']; }
export const DIR16 = ['北', '北北東', '北東', '東北東', '東', '東南東', '南東', '南南東', '南', '南南西', '南西', '西南西', '西', '西北西', '北西', '北北西'];
export const dirName = (d) => DIR16[Math.round(d / 22.5) % 16];
// 予報：先の日ほど前線の通過時刻がずれる（＝外れることがある）
export function forecast(H, spot, lead) { const sh = lead <= 0 ? 0 : noise1(Math.floor(H / 24) * 1.7, spot.seed + 40) * lead * 2.6; return weather(H + sh, spot); }

// 光：0=夜 1=昼、mz=朝夕まずめの度合い
export function light(H, spot) {
  const alt = celestial(H, spot).sun.alt;
  return { alt, day: smooth(-8, 4, alt), mz: Math.exp(-Math.pow((alt - 0.5) / 6.5, 2)) };
}
