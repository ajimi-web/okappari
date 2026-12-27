// 釣り場データ。潮汐定数：気象庁 潮位表掲載地点一覧表(2026年)の主要四分潮。地形は実在の地域の特徴をもとにしたゲーム用モデル。
const T = (z0, m2, g1, s2, g2, k1, g3, o1, g4) => ({ z0, M2: [m2, g1], S2: [s2, g2], K1: [k1, g3], O1: [o1, g4] });
// 足場 type: bank=堤防 tetra=消波ブロック beach=砂浜 rock=磯 reef=サンゴ礁
// depth: [距離m, 平均水面からの水深m] / bottom: [ここまでの距離, 底質]
export const BOTTOM = { sand: '砂地', mud: '砂泥', rock: '岩礁', weed: '藻場', foot: '捨て石・壁際', reef: 'サンゴ礁' };
export const SPOTS = [
  { id: 'otaru', name: '小樽', pref: '北海道', area: '小樽港の外防波堤', lat: 43.2, lon: 141.0, face: 20, side: 'japansea', seed: 11, tideAt: '小樽', turb: 0.22, shelter: 0.7, flow: 0.12,
    tide: T(16, 4.67, 120.19, 2.23, 152.06, 5.24, 348.58, 5.32, 326.54), sst: [5.5, 4.5, 4.5, 6, 9, 14, 19, 22.5, 21, 17, 13, 8.5], air: [-3, -2.5, 1, 7, 12.5, 16.5, 20.5, 22.5, 18.5, 12, 5, -1],
    desc: '日本海に面した港町。潮の干満は20cmほどしかなく、「潮位」より「風と回遊」を読む釣り場。春のホッケとカレイ、冬のニシン、夜のクロソイ。', scene: { mount: 1, tone: 'north', lighthouse: 'red', snow: 1 },
    points: [
      { id: 'tip', name: '防波堤の先端', type: 'bank', h: 2.6, depth: [[0, 6], [8, 8], [40, 11], [130, 13]], bottom: [[5, 'foot'], [30, 'rock'], [200, 'sand']], cur: 1.2, wave: 0.7, hint: '潮通しがよく回遊魚の通り道。基礎石の周りに根魚。' },
      { id: 'in', name: '港内側の船揚げ場横', type: 'bank', h: 1.6, depth: [[0, 3.5], [20, 4.5], [70, 6]], bottom: [[4, 'foot'], [200, 'mud']], cur: 0.35, wave: 0.12, light: 1, hint: '波静か。常夜灯の明かりに小魚が集まる。' },
      { id: 'sand', name: '基部の砂地向き', type: 'tetra', h: 3, depth: [[0, 3], [12, 5], [60, 8], [130, 10]], bottom: [[10, 'foot'], [200, 'sand']], cur: 0.8, wave: 0.8, hint: '消波ブロックの先は一面の砂地。投げ釣りのカレイ狙い。' }] },
  { id: 'onagawa', name: '女川', pref: '宮城県', area: '女川湾の漁港と岸壁', lat: 38.43, lon: 141.47, face: 95, side: 'pacific', seed: 22, tideAt: '鮎川', turb: 0.2, shelter: 0.4, flow: 0.15,
    tide: T(88, 31.59, 114.16, 14.71, 149.35, 24.02, 169.14, 19.36, 152.31), sst: [9.5, 7.5, 7, 8.5, 11.5, 15.5, 19.5, 22.5, 22, 19, 16, 12.5], air: [2, 2.5, 5.5, 10.5, 15, 18.5, 22, 24, 21, 15.5, 10, 4.8],
    desc: '親潮と黒潮が出会う三陸の入り江。リアス式海岸らしく足元から急に深い。アイナメ・クロソイ・カレイの魚影が濃い根魚天国。', scene: { mount: 2, tone: 'north', islands: 1 },
    points: [
      { id: 'quay', name: '深場の岸壁', type: 'bank', h: 2, depth: [[0, 7], [10, 9], [50, 13], [130, 16]], bottom: [[5, 'foot'], [25, 'rock'], [200, 'mud']], cur: 0.6, wave: 0.3, light: 1, hint: '足元から水深7m。壁際と沖の砂泥を釣り分ける。' },
      { id: 'tetra', name: '外海側の消波ブロック帯', type: 'tetra', h: 3.4, depth: [[0, 4], [10, 6], [45, 10], [120, 14]], bottom: [[14, 'foot'], [50, 'rock'], [200, 'sand']], cur: 1, wave: 1, hint: 'ブロックの隙間は根魚のマンション。穴釣りの一級地。' },
      { id: 'weed', name: '湾奥の藻場', type: 'rock', h: 1.8, depth: [[0, 1.5], [15, 3], [45, 5], [110, 9]], bottom: [[50, 'weed'], [200, 'sand']], cur: 0.4, wave: 0.25, hint: 'ホンダワラの切れ目にメバルやアイナメが付く。' }] },
  { id: 'yokohama', name: '横浜・本牧', pref: '神奈川県', area: '東京湾奥の護岸', lat: 35.43, lon: 139.68, face: 95, side: 'inland', seed: 33, tideAt: '横浜', turb: 0.45, shelter: 0.6, flow: 0.28,
    tide: T(115, 44.02, 152.41, 21.71, 180.49, 24.49, 178.37, 19.21, 159.85), sst: [12, 10.5, 11, 14, 18, 21.5, 25, 27.5, 26, 22.5, 19, 15], air: [6.1, 6.7, 9.7, 14.5, 18.8, 21.8, 25.6, 27, 23.7, 18.5, 13.4, 8.7],
    desc: '大型船が行き交う東京湾の都市型釣り場。潮の干満が大きく、潮が動く時間帯がはっきり出る。アジ・スズキ・クロダイ・タチウオ。', scene: { city: 1, bridge: 'cable', cranes: 1 },
    points: [
      { id: 'outer', name: '沖向き護岸', type: 'bank', h: 3.2, rail: 1, depth: [[0, 9], [10, 13], [50, 17], [130, 20]], bottom: [[8, 'foot'], [200, 'mud']], cur: 1.2, wave: 0.8, light: 1, hint: '足元から10m級。朝夕の回遊待ちと足元のヘチ狙い。' },
      { id: 'corner', name: '護岸の角', type: 'bank', h: 3, rail: 1, depth: [[0, 7], [15, 10], [60, 14]], bottom: [[12, 'foot'], [35, 'rock'], [200, 'mud']], cur: 1.5, wave: 0.7, light: 1, hint: '潮がぶつかりヨレができる。フィッシュイーターの待ち伏せ場所。' },
      { id: 'canal', name: '運河筋', type: 'bank', h: 2.2, depth: [[0, 3], [10, 4], [50, 6]], bottom: [[4, 'foot'], [200, 'mud']], cur: 0.7, wave: 0.15, light: 1, hint: 'ハゼ、シーバス、クロダイ。濁りが入りやすい。' }] },
  { id: 'chigasaki', name: '茅ヶ崎サーフ', pref: '神奈川県', area: '湘南の砂浜', lat: 35.31, lon: 139.41, face: 180, side: 'pacific', seed: 44, tideAt: '油壺', turb: 0.24, shelter: 1, flow: 0.2,
    tide: T(93, 35.84, 146.75, 16.92, 174.38, 23.13, 176.66, 18.14, 158.1), sst: [15, 14, 14.3, 16, 19, 22, 25, 27, 26, 23, 20, 17], air: [6.2, 6.8, 9.8, 14.3, 18.5, 21.4, 25.2, 26.8, 23.8, 18.6, 13.4, 8.6],
    desc: '遠浅の砂浜が続く湘南のサーフ。波打ち際の地形（離岸流・かけ上がり）を読むのがすべて。シロギス、ヒラメ、マゴチ、ワカシ。', scene: { fuji: 285, mount: 1, eboshi: 1 },
    points: [
      { id: 'rip', name: '離岸流の払い出し', type: 'beach', h: 1, depth: [[0, 0.3], [20, 1.4], [45, 2.6], [60, 2.2], [90, 4.5], [140, 6]], bottom: [[200, 'sand']], cur: 1.3, wave: 1, slope: 78, hint: '沖へ払い出す流れ。小魚が溜まりヒラメが待ち伏せる。' },
      { id: 'flat', name: '遠浅の砂浜', type: 'beach', h: 1, depth: [[0, 0.3], [30, 1.3], [60, 2.3], [90, 3.2], [140, 4.8]], bottom: [[200, 'sand']], cur: 0.6, wave: 0.9, slope: 60, hint: 'キスの群れを足で探す。ゆっくりサビいて居場所を特定。' },
      { id: 'tbar', name: 'T字堤の先端', type: 'tetra', h: 3, depth: [[0, 2.5], [15, 3.6], [60, 5.5], [130, 7]], bottom: [[15, 'foot'], [30, 'rock'], [200, 'sand']], cur: 1, wave: 1, hint: '砂浜に突き出た人工物。クロダイや回遊魚も。' }] },
  { id: 'jogashima', name: '城ヶ島', pref: '神奈川県', area: '三浦半島先端の地磯', lat: 35.13, lon: 139.61, face: 190, side: 'pacific', seed: 55, tideAt: '油壺', turb: 0.14, shelter: 0.9, flow: 0.26,
    tide: T(93, 35.84, 146.75, 16.92, 174.38, 23.13, 176.66, 18.14, 158.1), sst: [15.2, 14.2, 14.5, 16.2, 19, 22, 25, 27, 26, 23.2, 20.2, 17.2], air: [6.8, 7.1, 9.8, 14.2, 18.2, 21, 24.7, 26.4, 23.7, 18.9, 14, 9.3],
    desc: '黒潮の分流が当たる三浦の荒磯。メジナ・クロダイのウキフカセ、アオリイカ、冬はヒラスズキ。波の高い日は立ち入らない判断も腕のうち。', scene: { fuji: 300, lighthouse: 'white', mount: 1 },
    points: [
      { id: 'iso', name: '外洋向きの磯', type: 'rock', h: 3, depth: [[0, 3.5], [8, 5], [30, 7], [90, 12]], bottom: [[45, 'rock'], [70, 'weed'], [200, 'sand']], cur: 1.3, wave: 1, hint: 'サラシ（白泡）の切れ目がメジナの喰いどころ。' },
      { id: 'wando', name: 'ワンド（入り江）', type: 'rock', h: 2, depth: [[0, 2], [15, 3.5], [40, 5], [100, 9]], bottom: [[15, 'rock'], [55, 'weed'], [200, 'sand']], cur: 0.4, wave: 0.4, hint: '藻場とシモリ根。春の産卵アオリイカ、クロダイ。' },
      { id: 'port', name: '漁港の岸壁', type: 'bank', h: 2.2, depth: [[0, 4], [20, 6], [70, 9]], bottom: [[5, 'foot'], [22, 'rock'], [200, 'sand']], cur: 0.6, wave: 0.2, light: 1, hint: '足場がよく家族連れ向き。サビキのアジ、夜のメバル。' }] },
  { id: 'numazu', name: '沼津', pref: '静岡県', area: '駿河湾奥の千本浜と静浦', lat: 35.08, lon: 138.85, face: 225, side: 'pacific', seed: 66, tideAt: '内浦', turb: 0.15, shelter: 0.6, flow: 0.18,
    tide: T(100, 40.66, 167.84, 18.67, 192.54, 20.34, 179.47, 14.99, 161.8), sst: [16, 15, 15.2, 17, 20, 23, 26, 28, 27, 24.2, 21, 18], air: [6.8, 7.5, 10.4, 14.9, 18.9, 22, 25.7, 27, 24.1, 19.1, 14, 9.2],
    desc: '日本一深い湾・駿河湾。砂利浜なのに少し投げれば水深10m超の急深地形。夏〜秋のソウダガツオ、夜のタチウオが名物。', scene: { fuji: 5, fujiBig: 1, mount: 2 },
    points: [
      { id: 'surf', name: '急深の砂利浜', type: 'beach', h: 1.6, depth: [[0, 1], [12, 5], [35, 11], [70, 18], [140, 28]], bottom: [[200, 'sand']], cur: 0.9, wave: 0.8, slope: 25, hint: '波打ち際のかけ上がりが急。青物とタチウオが岸に寄る。' },
      { id: 'pier', name: '静浦の堤防', type: 'bank', h: 2.4, depth: [[0, 6], [10, 9], [40, 15], [110, 22]], bottom: [[6, 'foot'], [30, 'rock'], [200, 'sand']], cur: 0.7, wave: 0.3, light: 1, hint: '港内外を釣り分けられる万能堤防。夜は常夜灯のアジ。' },
      { id: 'tetra', name: '消波ブロック帯', type: 'tetra', h: 3.2, depth: [[0, 5], [15, 9], [45, 15], [110, 22]], bottom: [[16, 'foot'], [45, 'rock'], [200, 'sand']], cur: 0.9, wave: 0.8, hint: 'カサゴ・ハタ類とメジナ。根掛かり覚悟で攻める。' }] },
  { id: 'maizuru', name: '舞鶴', pref: '京都府', area: '若狭湾の海釣り公園と岸壁', lat: 35.51, lon: 135.38, face: 10, side: 'japansea', seed: 77, tideAt: '舞鶴', turb: 0.2, shelter: 0.3, flow: 0.12,
    tide: T(19, 6.2, 71.14, 2.27, 89.58, 5.34, 342.14, 5.42, 314.56), sst: [13, 11.5, 11.5, 13, 17, 21, 25, 28, 26.5, 23, 19.5, 16], air: [4, 4.4, 7.6, 12.9, 17.7, 21.6, 26, 27.3, 23, 17.1, 11.4, 6.4],
    desc: '波静かなリアス式の湾。干満差が小さいので潮汐より時間帯と水温がカギ。サビキのアジ、秋のアオリイカ新子、サゴシ。', scene: { mount: 2, islands: 1 },
    points: [
      { id: 'park', name: '海釣り公園の桟橋', type: 'bank', h: 2, rail: 1, depth: [[0, 6], [15, 9], [60, 13], [120, 16]], bottom: [[5, 'foot'], [22, 'rock'], [200, 'mud']], cur: 0.7, wave: 0.3, light: 1, hint: '足場抜群。サビキ、投げ、エギングまで何でもこなせる。' },
      { id: 'weed', name: '藻場の石積み', type: 'rock', h: 1.6, depth: [[0, 1.5], [12, 3], [40, 5], [100, 9]], bottom: [[14, 'rock'], [55, 'weed'], [200, 'sand']], cur: 0.4, wave: 0.3, hint: 'アオリイカの産卵場。クロダイ、メバルも。' },
      { id: 'cape', name: '湾口の岬', type: 'rock', h: 3, depth: [[0, 4], [10, 7], [40, 14], [110, 22]], bottom: [[40, 'rock'], [200, 'sand']], cur: 1.3, wave: 1, hint: '外海からの回遊ルート。青物・サワラ・キジハタ。' }] },
  { id: 'osaka', name: '大阪南港', pref: '大阪府', area: '大阪湾奥の埋立護岸', lat: 34.63, lon: 135.4, face: 250, side: 'inland', seed: 88, tideAt: '大阪', turb: 0.5, shelter: 0.6, flow: 0.16,
    tide: T(95, 29.89, 215.29, 16.85, 227.89, 26.03, 203.66, 19.47, 181.35), sst: [11, 9.5, 10.5, 14, 18.5, 22.5, 26.5, 28.7, 27, 23, 18.8, 14], air: [6.2, 6.6, 9.9, 15.2, 20.1, 23.6, 27.7, 29, 25.2, 19.5, 13.8, 8.7],
    desc: '都市のすぐそばの魚の宝庫。栄養豊富で濁り気味の海にイワシが集まり、ハネ（スズキ）、チヌ、秋はタチウオと青物。', scene: { city: 1, cranes: 1, mount: 1 },
    points: [
      { id: 'sea', name: '沖向き護岸', type: 'bank', h: 3, rail: 1, depth: [[0, 6], [12, 9], [60, 12], [130, 14]], bottom: [[14, 'foot'], [200, 'mud']], cur: 0.9, wave: 0.8, light: 1, hint: '捨て石の際にチヌとガシラ。沖に青物が回る。' },
      { id: 'step', name: '捨て石の張り出し', type: 'tetra', h: 2.6, depth: [[0, 2.5], [12, 5], [25, 9], [100, 12]], bottom: [[24, 'foot'], [200, 'mud']], cur: 0.7, wave: 0.6, hint: '基礎石の斜面が広い。チヌの落とし込み、根魚。' },
      { id: 'river', name: '河口寄りの護岸', type: 'bank', h: 2.4, depth: [[0, 3], [15, 4.5], [60, 7]], bottom: [[5, 'foot'], [200, 'mud']], cur: 0.9, wave: 0.3, light: 1, hint: '淡水が混じり濁りやすい。キビレ、ハネ、ハゼ。' }] },
  { id: 'akashi', name: '明石海峡', pref: '兵庫県', area: '大蔵海岸〜舞子の護岸', lat: 34.64, lon: 135.02, face: 200, side: 'inland', seed: 99, tideAt: '明石', turb: 0.3, shelter: 0.7, flow: 0.95,
    tide: T(70, 15.58, 258.66, 8.81, 242.26, 25.47, 216.73, 19.47, 194.82), sst: [11.2, 9.3, 9.6, 12.4, 16.8, 21, 25, 27.8, 26.8, 23, 18.8, 14.2], air: [5.5, 5.8, 9.1, 14.5, 19.3, 22.9, 26.9, 28.3, 24.7, 18.8, 13, 7.9],
    desc: '川のように潮が走る海峡。重いオモリでも流される急流で育つ魚は引きが強い。潮止まり前後の短い「ゆるむ時間」を狙い撃つ。', scene: { bridge: 'big', awaji: 1 },
    points: [
      { id: 'strait', name: '海峡正面の護岸', type: 'bank', h: 2.8, rail: 1, depth: [[0, 5], [12, 9], [40, 15], [110, 26]], bottom: [[10, 'foot'], [45, 'rock'], [200, 'sand']], cur: 1.3, wave: 0.7, light: 1, hint: '激流。潮が緩むタイミングで一気に喰う。青物、メバル。' },
      { id: 'inside', name: '突堤の内側', type: 'bank', h: 2.2, depth: [[0, 3.5], [20, 5], [70, 8]], bottom: [[6, 'foot'], [28, 'rock'], [200, 'sand']], cur: 0.3, wave: 0.3, light: 1, hint: '本流を避けた魚の休憩所。流れが速い時はここ。' },
      { id: 'beach', name: '人工砂浜', type: 'beach', h: 1.2, depth: [[0, 0.4], [20, 2], [50, 5], [120, 11]], bottom: [[200, 'sand']], cur: 0.6, wave: 0.6, slope: 40, hint: 'キス、カレイ。沖は潮が速いのでオモリを重めに。' }] },
  { id: 'kushimoto', name: '串本', pref: '和歌山県', area: '本州最南端の磯と堤防', lat: 33.47, lon: 135.79, face: 120, side: 'pacific', seed: 110, tideAt: '串本', turb: 0.08, shelter: 0.9, flow: 0.3,
    tide: T(105, 45.8, 173.47, 20.48, 196.46, 21.84, 186.62, 16.38, 166.83), sst: [18, 17, 17.5, 19, 22, 24.2, 27, 28.6, 28, 25.4, 22.8, 20], air: [8.3, 8.7, 11.5, 15.6, 19.3, 22.3, 25.9, 27, 24.7, 20.2, 15.4, 10.6],
    desc: '黒潮が最も近づく本州最南端。澄んだ潮と大型グレ、イシダイ、ヒラマサ。透明度が高いのでハリスの太さが露骨に響く。', scene: { hashigui: 1, islands: 1, tone: 'south' },
    points: [
      { id: 'iso', name: '黒潮洗う荒磯', type: 'rock', h: 3.6, depth: [[0, 5], [8, 8], [30, 12], [90, 20]], bottom: [[80, 'rock'], [200, 'sand']], cur: 1.4, wave: 1, hint: '大物の一発場。足元のサラシから沖の潮目まで狙える。' },
      { id: 'bank', name: '大島側の堤防', type: 'bank', h: 2.6, depth: [[0, 5], [12, 7], [40, 10], [110, 15]], bottom: [[6, 'foot'], [32, 'rock'], [200, 'sand']], cur: 0.8, wave: 0.4, light: 1, hint: '尾長グレ、アジ、アオリイカ。足場よし。' },
      { id: 'bay', name: '内湾の砂浜', type: 'beach', h: 1.2, depth: [[0, 0.4], [25, 2], [60, 4], [130, 8]], bottom: [[90, 'sand'], [120, 'weed'], [200, 'sand']], cur: 0.4, wave: 0.6, slope: 45, hint: '良型ギスとヒラメ、マゴチ。' }] },
  { id: 'hirado', name: '平戸', pref: '長崎県', area: '平戸島の磯と瀬戸', lat: 33.36, lon: 129.55, face: 265, side: 'japansea', seed: 121, tideAt: '平戸瀬戸', turb: 0.12, shelter: 0.75, flow: 0.55,
    tide: T(155, 76.55, 248.54, 35.03, 273.25, 22.3, 221.15, 17.87, 202.46), sst: [15.2, 14.2, 14.3, 16, 18.6, 21.6, 25.2, 28, 26.7, 23.8, 20.6, 17.6], air: [7, 7.6, 10.4, 14.7, 18.6, 22, 26.1, 27.4, 24, 19.2, 14.3, 9.4],
    desc: '干満差が大潮で3m近く、対馬海流が通る大物の聖地。ヒラマサ、ヒラスズキ、クロ（メジナ）、マダイ。満ち引きで足場の高さまで変わる。', scene: { mount: 1, islands: 1, tone: 'south' },
    points: [
      { id: 'iso', name: '外洋の断崖磯', type: 'rock', h: 4.2, depth: [[0, 6], [8, 10], [30, 16], [90, 26]], bottom: [[70, 'rock'], [200, 'sand']], cur: 1.4, wave: 1, hint: '潮が当たる岬。ヒラマサの回遊と足元の底物。' },
      { id: 'sarashi', name: 'サラシの広がる低磯', type: 'rock', h: 2.8, depth: [[0, 2.5], [10, 4], [35, 7], [90, 13]], bottom: [[60, 'rock'], [200, 'sand']], cur: 1, wave: 1.1, hint: '荒れた日にヒラスズキが差す。ただし安全第一。' },
      { id: 'port', name: '漁港の波止', type: 'bank', h: 3.2, depth: [[0, 5], [15, 7], [60, 11], [120, 15]], bottom: [[6, 'foot'], [26, 'rock'], [80, 'sand'], [200, 'mud']], cur: 0.7, wave: 0.25, light: 1, hint: 'アジの入れ食い、泳がせのヒラメ・青物、アオリイカ。' }] },
  { id: 'okinawa', name: '沖縄本島', pref: '沖縄県', area: '西海岸のリーフと漁港', lat: 26.33, lon: 127.74, face: 290, side: 'okinawa', seed: 132, tideAt: '那覇', turb: 0.07, shelter: 0.6, flow: 0.25,
    tide: T(118, 57.5, 198, 24.26, 222.32, 20.72, 210.24, 15.79, 191.1), sst: [22, 21.6, 22, 23.5, 25.6, 27.6, 29.4, 29.6, 29, 27.5, 25.6, 23.4], air: [17.3, 17.5, 19.1, 21.5, 24.2, 27.2, 29.1, 29, 27.9, 25.5, 22.5, 19],
    desc: 'サンゴ礁の海。グルクン、ミーバイ、タマン、そしてガーラ（ロウニンアジ）。干潮で姿を現すリーフの縁を満ち引きに合わせて攻める。', scene: { tone: 'okinawa', islands: 1 },
    points: [
      { id: 'edge', name: 'リーフエッジ', type: 'reef', h: 1.8, depth: [[0, 1.6], [12, 3], [22, 9], [60, 18], [130, 30]], bottom: [[70, 'reef'], [200, 'sand']], cur: 1.3, wave: 0.9, slope: 20, hint: '浅場から一気に落ちるドロップオフ。大型回遊魚。' },
      { id: 'port', name: '漁港の堤防', type: 'bank', h: 2.6, depth: [[0, 5], [15, 8], [60, 12], [120, 16]], bottom: [[8, 'foot'], [36, 'reef'], [200, 'sand']], cur: 0.7, wave: 0.3, light: 1, hint: 'サビキのグルクン、夜のぶっこみでタマン。' },
      { id: 'inoo', name: 'イノー（礁池）', type: 'beach', h: 1, depth: [[0, 0.5], [30, 1.6], [80, 2.4], [140, 3]], bottom: [[25, 'sand'], [200, 'reef']], cur: 0.4, wave: 0.2, slope: 40, hint: '満潮に魚が差してくる浅場。ミナミクロダイ、ミーバイ。' }] },
];
export const spotById = (id) => SPOTS.find((s) => s.id === id);
export function depthAt(pt, d) { const a = pt.depth; if (d <= a[0][0]) return a[0][1]; for (let i = 1; i < a.length; i++) if (d <= a[i][0]) { const t = (d - a[i - 1][0]) / (a[i][0] - a[i - 1][0]); return a[i - 1][1] + (a[i][1] - a[i - 1][1]) * t; } return a[a.length - 1][1]; }
export function bottomAt(pt, d) { for (const [to, b] of pt.bottom) if (d <= to) return b; return pt.bottom[pt.bottom.length - 1][1]; }
SPOTS.forEach((s, i) => { s.idx = i; });
