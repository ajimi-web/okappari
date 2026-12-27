// 道具データ
// g: 適合する投てき重量(g) lift: 抜き上げ可能kg pow: 竿が耐える負荷kg dist: 最大飛距離m cush: 衝撃吸収
export const RODS = [
  { id: 'compact', name: '万能コンパクトロッド 3.0m', short: '万能竿', g: [5, 70], lift: 0.9, pow: 6, dist: 48, cush: 0.5, price: 0, rigs: ['sabiki', 'uki', 'nage', 'ana', 'live'], desc: '最初の1本。何でもできるが何かに特化はしていない。' },
  { id: 'ajing', name: 'アジ・メバル用 ULロッド 6.8ft', short: 'ULルアー竿', g: [0.6, 8], lift: 0.5, pow: 2.5, dist: 30, cush: 0.6, price: 9000, rigs: ['lure'], desc: '1g前後の軽いジグ単を操る繊細な竿。小さなアタリが手に伝わる。' },
  { id: 'seabass', name: 'シーバスロッド 9.0ft ML', short: 'シーバス竿', g: [7, 32], lift: 1.2, pow: 6, dist: 72, cush: 0.6, price: 14000, rigs: ['lure', 'egi'], desc: 'ミノーからワームまで。港湾、河口、サーフの主力。' },
  { id: 'eging', name: 'エギングロッド 8.6ft M', short: 'エギング竿', g: [10, 26], lift: 1, pow: 4.5, dist: 55, cush: 0.65, price: 12000, rigs: ['egi', 'lure'], desc: 'しゃくりやすい軽さと張り。イカの身切れを防ぐ胴の柔らかさ。' },
  { id: 'shorejig', name: 'ショアジギングロッド 10ft MH', short: 'ジギング竿', g: [25, 85], lift: 2.2, pow: 13, dist: 95, cush: 0.4, price: 22000, rigs: ['lure', 'live', 'bukkomi'], desc: '40〜60gのメタルジグを遠投し、青物と渡り合う。' },
  { id: 'iso', name: '磯竿 1.5号 5.3m', short: '磯竿1.5号', g: [2, 26], lift: 0.8, pow: 6, dist: 32, cush: 0.95, price: 18000, rigs: ['uki', 'sabiki'], desc: '長くしなやか。細いハリスでも大物の突進を吸収する。フカセ釣りの基準竿。' },
  { id: 'iso3', name: '遠投磯竿 4号 5.2m', short: '遠投磯竿', g: [20, 100], lift: 2, pow: 11, dist: 70, cush: 0.8, price: 21000, rigs: ['uki', 'sabiki', 'live', 'bukkomi', 'nage'], desc: '泳がせ、投げサビキ、ぶっこみまで。粘り腰の万能強竿。' },
  { id: 'surf', name: '投げ竿 27号 4.05m', short: '投げ竿', g: [55, 135], lift: 2, pow: 10, dist: 130, cush: 0.3, price: 17000, rigs: ['nage', 'bukkomi'], desc: '100m先の魚を釣るための専用竿。遠投力は段違い。' },
  { id: 'ana', name: '穴釣りロッド 1.2m', short: '穴釣り竿', g: [5, 70], lift: 1.2, pow: 7, dist: 6, cush: 0.2, price: 4000, rigs: ['ana'], desc: '短くて強い。ブロックの隙間に落とし、根に潜られる前に引き抜く。' },
  { id: 'soko', name: '石鯛竿 5.0m', short: '石鯛竿', g: [80, 180], lift: 4, pow: 24, dist: 70, cush: 0.6, price: 42000, rigs: ['bukkomi'], desc: '底物専用の剛竿。イシダイ、タマンの突進を真っ向から受け止める。' },
  { id: 'heavy', name: '磯マルH キャスティング 10ft', short: 'ヘビーキャスト竿', g: [55, 160], lift: 4, pow: 26, dist: 78, cush: 0.45, price: 48000, rigs: ['lure', 'live'], desc: 'ヒラマサ、ロウニンアジのためのパワーロッド。' },
];
// drag: 最大ドラグkg spd: 巻き取りm/秒(普通巻き) win: 巻き上げ力
export const REELS = [
  { id: 'r2500', name: '標準スピニング 2500番', drag: 5, spd: 0.75, win: 3, price: 0, desc: '汎用番手。まずはこれ。' },
  { id: 'r2000', name: '軽量スピニング 2000番', drag: 3, spd: 0.62, win: 2, price: 8000, light: 1, desc: '軽く繊細。アジング、メバリング向き。' },
  { id: 'rlb', name: 'レバーブレーキ 2500番', drag: 6, spd: 0.8, win: 3.5, price: 26000, lever: 1, desc: 'レバーで瞬時に糸を出せる磯専用機。「糸を出す」時に竿の角度が戻り、切れにくい。' },
  { id: 'r4000', name: 'ハイギア 4000番', drag: 10, spd: 1.05, win: 5, price: 16000, desc: 'シーバス、サーフ、ライトショアジギングに。' },
  { id: 'rsurf', name: '投げ専用 35サイズ', drag: 14, spd: 0.95, win: 7, price: 19000, far: 1.08, desc: '浅溝の大口径スプールで飛距離が伸びる。' },
  { id: 'r8000', name: 'SW 8000番', drag: 16, spd: 1.2, win: 10, price: 34000, desc: '青物の走りに耐える剛性と巻き上げ力。' },
  { id: 'r14000', name: 'SW 14000番', drag: 26, spd: 1.35, win: 16, price: 62000, desc: '大物専用。10kg超のドラグをかけられる。' },
];
// th: 太さの目安mm → 飛距離と潮の抵抗に影響
export const LINES = [
  { id: 'ny3', name: 'ナイロン3号', kg: 5.4, th: 0.285, price: 0, st: 0.6, desc: '伸びがあり扱いやすい。初心者の定番。' },
  { id: 'ny5', name: 'ナイロン5号', kg: 9, th: 0.37, price: 1500, st: 0.6, desc: '太く丈夫。穴釣りや足元の大物に。' },
  { id: 'pe03', name: 'PE 0.3号', kg: 2.7, th: 0.09, price: 2500, desc: '極細。軽いジグ単が飛ぶ。' },
  { id: 'pe06', name: 'PE 0.6号', kg: 5.4, th: 0.128, price: 2500, desc: 'エギング、ライトルアー。' },
  { id: 'pe1', name: 'PE 1号', kg: 8.5, th: 0.165, price: 2800, desc: 'シーバス、投げ釣り、サーフ。' },
  { id: 'pe2', name: 'PE 2号', kg: 15, th: 0.235, price: 3200, desc: 'ショアジギング、泳がせ。' },
  { id: 'pe4', name: 'PE 4号', kg: 27, th: 0.33, price: 4800, desc: 'ヒラマサ、石鯛クラス。' },
  { id: 'pe8', name: 'PE 8号', kg: 50, th: 0.47, price: 7800, desc: 'ロウニンアジ用。飛距離は落ちる。' },
];
export const LEADERS = [0.6, 0.8, 1, 1.25, 1.5, 1.75, 2, 2.5, 3, 4, 5, 7, 10, 14, 20, 25, 30];
export const leaderKg = (go) => 1.95 * go; // フロロカーボンのおおよその直線強度
export const HOOKS = [null, { n: '極小（袖3〜4号）' }, { n: '小（袖6〜7号）' }, { n: '中小（チンタ3号）' }, { n: '中（チヌ3号）' }, { n: '中大（丸セイゴ14号）' }, { n: '大（伊勢尼13号）' }, { n: '特大（石鯛14号）' }, { n: '超特大（クエ針）' }];
// 餌（1釣行分のパック）
export const BAITS = {
  amiebi: { name: 'アミエビ（刺し餌）', price: 200, tough: 0.3, desc: '小さく柔らかい。サヨリなど小物に。' },
  oki: { name: 'オキアミ', price: 400, tough: 0.35, desc: '万能だがエサ取りにも大人気。' },
  ao: { name: 'アオイソメ', price: 400, tough: 0.6, desc: 'よく動き、光る。投げ釣りの定番。' },
  ishigokai: { name: 'イシゴカイ（ジャリメ）', price: 450, tough: 0.5, desc: '細身。シロギス、ハゼに。' },
  iwamushi: { name: '岩イソメ（マムシ）', price: 900, tough: 0.75, desc: '強い匂い。大型カレイ、マダイ、アイナメに。' },
  shirasa: { name: 'シラサエビ（活き）', price: 700, tough: 0.4, desc: '生きたエビ。メバル、スズキ、チヌに。' },
  kirimi: { name: 'サバ・サンマの切り身', price: 350, tough: 0.8, desc: '根魚、アナゴ、タチウオに。' },
  kibinago: { name: 'キビナゴ', price: 400, tough: 0.55, desc: 'タチウオの電気ウキ釣りに。' },
  ika: { name: 'イカの短冊', price: 400, tough: 0.98, desc: 'とにかく餌持ちがよい。' },
  asari: { name: 'アサリのむき身', price: 450, tough: 0.3, desc: 'カワハギ専用といってよい餌。' },
  kani: { name: 'イワガニ', price: 600, tough: 0.97, desc: 'エサ取りに強い。クロダイの落とし込み、イシダイ。' },
  corn: { name: 'スイートコーン', price: 150, tough: 0.92, desc: 'フグが食わない。エサ取りだらけの時のチヌに。' },
  neri: { name: '練り餌', price: 350, tough: 0.8, desc: '匂いで寄せる。小魚に強い。' },
  nori: { name: '青のり・ノリ餌', price: 300, tough: 0.6, desc: '草食性の強いメジナ、アイゴに。' },
  uni: { name: 'ガンガゼ（ウニ）', price: 1600, tough: 0.99, desc: 'イシダイの特効餌。エサ取りはまず手が出ない。' },
  live: { name: '活きアジ', price: 1500, tough: 0.9, count: 8, desc: '泳がせ用。釣れた小アジ・イワシも餌にできる。' },
};
export const CHUM = { ami: { name: 'アミエビ（撒き餌）', price: 500, use: 40, desc: 'サビキのカゴに詰める。' }, mix: { name: 'オキアミ＋集魚材', price: 1600, use: 90, desc: 'ウキフカセ用の撒き餌。ヒシャクで40回以上打てる。' } };
// ルアー：kind=種類 g=重さ len=長さcm sink=沈下m/s(負=浮く) swim=巻いた時の潜行深度m
export const LURES = [
  { id: 'jh1', name: 'ジグヘッド1g＋小型ワーム', kind: 'ajing', g: 1.2, len: 5, sink: 0.09, swim: 0.3, price: 150, desc: 'アジ、メバル。ゆっくり漂わせる。' },
  { id: 'jh3', name: 'ジグヘッド3g＋小型ワーム', kind: 'ajing', g: 3.2, len: 5, sink: 0.22, swim: 0.5, price: 150, desc: '風や流れがある時、少し深い層。カマスにも。' },
  { id: 'jig20', name: 'メタルジグ 20g', kind: 'jig', g: 20, len: 6, sink: 0.75, swim: 0.6, price: 600, desc: '小魚が小さい時に。' },
  { id: 'jig30', name: 'メタルジグ 30g', kind: 'jig', g: 30, len: 7, sink: 0.9, swim: 0.7, price: 650, desc: 'ライトショアジギングの基準。' },
  { id: 'jig40', name: 'メタルジグ 40g', kind: 'jig', g: 40, len: 8.5, sink: 1.05, swim: 0.8, price: 700, desc: '遠投と深場。青物の主力。' },
  { id: 'jig60', name: 'メタルジグ 60g', kind: 'jig', g: 60, len: 10.5, sink: 1.3, swim: 1, price: 850, desc: '急流、強風、水深15m以上で。' },
  { id: 'minnow9', name: 'フローティングミノー 9cm', kind: 'minnow', g: 12, len: 9, sink: -0.2, swim: 0.9, price: 1500, desc: '止めれば浮き、巻けば潜る。浅場のスズキに。' },
  { id: 'minnow12', name: 'シンキングミノー 12cm', kind: 'minnow', g: 24, len: 12, sink: 0.3, swim: 1.4, price: 1800, desc: '飛距離が出る。サーフ、荒磯に。' },
  { id: 'sinpen', name: 'シンキングペンシル 9.5cm', kind: 'sinpen', g: 18, len: 9.5, sink: 0.38, swim: 0.7, price: 1600, desc: 'ゆらゆら漂う。スレた魚や表層に。' },
  { id: 'vib', name: '鉄板バイブレーション 20g', kind: 'vib', g: 20, len: 7, sink: 0.7, swim: 1.2, price: 900, desc: '強い波動で濁りでも気づかせる。' },
  { id: 'pop', name: 'ポッパー 7cm', kind: 'top', g: 11, len: 7, sink: -0.5, swim: 0, price: 1500, desc: '水面で音と泡。夏のチヌに。' },
  { id: 'dpen', name: 'ダイビングペンシル 20cm', kind: 'top', g: 95, len: 20, sink: -0.6, swim: 0.4, price: 5200, desc: '長い竿引きで水面直下を泳がせる。ヒラマサ、GT。' },
  { id: 'worm14', name: 'ジグヘッド14g＋4inシャッド', kind: 'worm', g: 21, len: 10, sink: 0.6, swim: 0.6, price: 450, desc: 'ヒラメ、マゴチ、ハタ。底を取って巻く。' },
  { id: 'tex', name: 'テキサスリグ 14g', kind: 'tex', g: 17, len: 8, sink: 0.65, swim: 0.4, price: 250, weedless: 1, desc: '針先が隠れ根掛かりしにくい。根魚の本命。' },
  { id: 'wind', name: 'ワインド 14g', kind: 'wind', g: 19, len: 10, sink: 0.6, swim: 0.6, price: 400, desc: '鋭くしゃくって左右へダート。タチウオ。' },
  { id: 'egi25', name: 'エギ 2.5号', kind: 'egi', g: 10.5, len: 7.5, sink: 0.27, swim: 0.3, price: 900, desc: '秋の新子に。' },
  { id: 'egi30', name: 'エギ 3.0号', kind: 'egi', g: 15, len: 9, sink: 0.31, swim: 0.4, price: 950, desc: '秋〜冬の標準。' },
  { id: 'egi35', name: 'エギ 3.5号', kind: 'egi', g: 19, len: 10.5, sink: 0.34, swim: 0.5, price: 1000, desc: '春の親イカ狙い。深場、強風にも。' },
];
export const COLORS = [
  { id: 'natural', name: 'ナチュラル（イワシ系）', c: '#7fa3b8', clear: 1, day: 1, night: 0.75, turb: 0.7 },
  { id: 'pink', name: 'ピンク・赤金', c: '#e06a8c', clear: 0.85, day: 0.95, night: 0.9, turb: 0.95 },
  { id: 'chart', name: 'チャート', c: '#d5df3a', clear: 0.7, day: 0.9, night: 0.85, turb: 1.1 },
  { id: 'glow', name: 'グロー（夜光）', c: '#cdf5d8', clear: 0.65, day: 0.75, night: 1.12, turb: 1 },
  { id: 'clear', name: 'クリア', c: '#cfe3ea', clear: 1.08, day: 0.95, night: 0.9, turb: 0.55 },
];
export const colorScore = (c, day, turb) => (c.day * day + c.night * (1 - day)) * (c.clear + (c.turb - c.clear) * Math.min(1, turb * 1.6));
// 仕掛け
export const RIGS = {
  sabiki: { name: 'サビキ釣り', icon: '⋮', kind: 'bait', desc: 'カゴの撒き餌で寄せ、擬餌針を食わせる。足元に落とすだけ。', weights: [19, 30, 38], chum: 'ami', multi: 1 },
  uki: { name: 'ウキ釣り', kind: 'bait', desc: '狙った深さ（タナ）に餌を漂わせる。ウキで魚と対話する釣り。', weights: [6, 12, 20], chum: 'mix' },
  nage: { name: '投げ・ちょい投げ', kind: 'bait', desc: 'テンビンオモリで底を狙う。待つもよし、ゆっくり引いてもよし。', weights: [19, 30, 56, 75, 94, 112] },
  ana: { name: '穴釣り・落とし込み', kind: 'bait', desc: '足元のブロックや壁際、石の隙間へ真下に落とす。', weights: [8, 15, 26] },
  live: { name: '泳がせ釣り', kind: 'bait', desc: '生きた小魚を泳がせて大物を待つ。', weights: [20, 38] },
  bukkomi: { name: 'ぶっこみ（大物・底物）', kind: 'bait', desc: '太仕掛けと大きな餌で底の大物を狙う。', weights: [75, 94, 112, 150] },
  lure: { name: 'ルアー', kind: 'lure', desc: '巻く・止める・しゃくるで魚の本能に訴える。' },
  egi: { name: 'エギング', kind: 'lure', desc: 'しゃくって、沈める。その沈下中にイカが抱く。' },
};
export const SINKER_NAME = (g) => `${g}g（${Math.round(g / 3.75)}号）`;
export const RIG_BAITS = { uki: ['oki', 'amiebi', 'ao', 'shirasa', 'kirimi', 'kibinago', 'corn', 'neri', 'nori', 'kani'], nage: ['ao', 'ishigokai', 'iwamushi', 'kirimi', 'asari', 'ika', 'kani'], ana: ['kirimi', 'ao', 'iwamushi', 'oki', 'shirasa', 'kani', 'ika'], live: ['live'], bukkomi: ['kirimi', 'iwamushi', 'kani', 'uni', 'ika'] };
export const GEAR = {
  net: { name: 'タモ網（5m柄）', price: 6000, desc: '竿で抜けない魚の取り込みに必須。これがないと大物は目の前で逃げる。' },
  grip: { name: 'フィッシュグリップ', price: 1500, desc: '毒のある魚や歯の鋭い魚を安全につかむ。' },
  knife: { name: '締め具（ナイフ・神経締め）', price: 2000, desc: '活け締めと血抜きができる。中型以上の鮮度が段違い。' },
  wire: { name: 'ワイヤーハリス', price: 800, desc: 'タチウオ、サワラ、イシダイなど歯の鋭い魚の歯切れを防ぐ。' },
  spike: { name: '磯靴（スパイク）', price: 5000, desc: '磯や消波ブロックで滑りにくい。仕掛けの移動が速くなり、波をかぶっても踏ん張れる。' },
};
export const rodById = (id) => RODS.find((r) => r.id === id), reelById = (id) => REELS.find((r) => r.id === id), lineById = (id) => LINES.find((r) => r.id === id), lureById = (id) => LURES.find((r) => r.id === id);
