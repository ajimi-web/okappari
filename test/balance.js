import { trip } from './bot.js'; import { FISH } from '../src/fish.js'; import { SPOTS } from '../src/spots.js'; import { outlook } from '../src/sim.js'; import { hourOf } from '../src/env.js';
const N = +process.argv[2] || 6; let bad = 0;
for (const f of FISH) {
  const si = f.w.indexOf(Math.max(...f.w)), sp = SPOTS[si]; const months = f.m.map((v, i) => [v * Math.max(0.05, Math.min(1, (sp.sst[i] - f.tp[0]) / (f.tp[1] - f.tp[0]), (f.tp[3] - sp.sst[i]) / (f.tp[3] - f.tp[2]))), i]).sort((a, b) => b[0] - a[0]), m = months[0][1] + 1;
  const o = outlook(sp, hourOf(2026, m, 12)).find((x) => x.f === f); const h = f.t[2] > f.t[0] + 0.1 ? 17.5 : 4.8; let n = 0, tot = 0, min = 0, fail = {}, L = 0, bites = 0;
  for (let k = 0; k < N; k++) { const r = trip({ spot: sp.id, pt: o?.pt, m, d: 4 + k * 3, h, hours: 4, target: f.id, seed: k + 1 }); const c = r.s.catches.filter((x) => x.id === f.id); n += c.length; tot += r.s.catches.length; min += r.real / 60; bites += r.s.stat.bites; for (const x of c) L = Math.max(L, x.L); for (const e of r.log) if (e.t === 'lost' && e.f === f) fail[e.kind] = (fail[e.kind] || 0) + 1; if (r.s.H < r.s.Hend - 0.1) fail.危険中止 = (fail.危険中止 || 0) + 1; }
  if (!n) bad++; console.log(`${n ? ' ' : '×'} ${f.name.padEnd(9, '　')} ${sp.name} ${m}月 ${f.rec.rig}/${f.rec.bait || f.rec.lure || ''} 本命${(n / N).toFixed(1)}尾/回 全${(tot / N).toFixed(1)} アタリ${(bites / N).toFixed(0)} 実時間${(min / N).toFixed(0)}分 最大${L}cm`, JSON.stringify(fail));
}
console.log('未達', bad);
