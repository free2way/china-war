import { buildChishuiScenery, buildCompany } from "./chishuiGame.js";
// 零依赖 WebGL 纪录片级三维地形沙盘引擎（参考《沙盘上的战争》视觉风格）
// 特性：高精树枝状山脉侵蚀地貌（176×144，四渡游戏风 276×226）、卫星浮雕光照与陡壁岩层、
// 盘山公路/河谷/冰湖/海岸真实雕刻、渐进生长的三维带箭头态势大箭头、
// 贴地包围圈光环、以及三维战火火星与极寒飘雪粒子系统。

const MAP_W = 880;
const MAP_H = 720;
const WORLD_W = 2.58;
const WORLD_H = 2.10;
const GRID_X = 176;
const GRID_Y = 144;
const BASE_Z = -0.22;

// 文明5贴地正六边形逻辑网格参数（Pointy-top Hex Grid）
const HEX_R = 0.064;
const HEX_W = Math.sqrt(3) * HEX_R;
const HEX_ROW_H = 1.5 * HEX_R;
const HEX_COLS = 24;
const HEX_ROWS = 22;

export const CIV5_TERRAIN_INFO = {
  water: {
    zh: { name: "河海水道地形", combat: "跨水抢渡修正 -20%（夺取桥梁/登陆滩头后免除）", move: "移动消耗 2 点", yield: "粮食 +2 · 金币 +1" },
    en: { name: "River / Coastal Water", combat: "-20% Crossing Penalty (Negated via Bridgehead)", move: "2 Movement Cost", yield: "+2 Food · +1 Gold" }
  },
  plains: {
    zh: { name: "旱塬农田（平原）", combat: "开阔地形（防御修正 0%，利于装甲与大兵团展开）", move: "移动消耗 1 点", yield: "粮食 +1 · 产能 +1" },
    en: { name: "Cultivated Plains", combat: "Open Terrain (0% Defense Mod · Fast Maneuver)", move: "1 Movement Cost", yield: "+1 Food · +1 Prod" }
  },
  grass: {
    zh: { name: "河谷沃野（草地）", combat: "开阔地形（机动迅速，补给充沛）", move: "移动消耗 1 点", yield: "粮食 +2" },
    en: { name: "Basin Grassland", combat: "Open Terrain · Rapid March", move: "1 Movement Cost", yield: "+2 Food" }
  },
  forest: {
    zh: { name: "山地密林（复杂地形）", combat: "复杂地形防御加成 +25% · 阻挡敌军远视距", move: "移动消耗 2 点", yield: "粮食 +1 · 产能 +1" },
    en: { name: "Forested Hills (Rough)", combat: "+25% Rough Terrain Defense · Blocks LOS", move: "2 Movement Cost", yield: "+1 Food · +1 Prod" }
  },
  hill: {
    zh: { name: "险要丘陵高地", combat: "高地防御加成 +25% · 远程视野 +1", move: "移动消耗 2 点", yield: "产能 +2" },
    en: { name: "Tactical Hills (Rough)", combat: "+25% Defense Bonus · +1 Visibility", move: "2 Movement Cost", yield: "+2 Production" }
  },
  mountain: {
    zh: { name: "崇山峻岭（天险）", combat: "常规重装备不可直越 · 唯有夺取关隘山口穿行", move: "天险屏障", yield: "自然天险" },
    en: { name: "Impassable Mountain", combat: "Chokepoint · Passable via Mountain Passes", move: "Barrier", yield: "Natural Fortress" }
  },
  snow: {
    zh: { name: "极寒冻土雪原", combat: "严寒山地防御加成 +25% · 机械化补给消耗加剧", move: "移动消耗 2 点", yield: "冻土高地" },
    en: { name: "Frozen Alpine Tundra", combat: "+25% Highland Defense · Severe Winter Attrition", move: "2 Movement Cost", yield: "Sub-Arctic Ridge" }
  },
  desert: {
    zh: { name: "风蚀沙丘荒漠", combat: "开阔沙地（无掩蔽加成，山口棱线防御 +25%）", move: "履带/机动消耗 1-2 点", yield: "战略通道" },
    en: { name: "Sinai Desert Dunes", combat: "Open Desert (0% Cover · +25% on Pass Ridges)", move: "1–2 Movement Cost", yield: "Strategic Corridor" }
  }
};

/* ---------------- 确定性域扭曲侵蚀噪声（真实树枝状山脊与沟壑） ---------------- */

function hash2(ix, iy, seed) {
  let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function valueNoise(x, y, seed) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy, seed);
  const b = hash2(ix + 1, iy, seed);
  const c = hash2(ix, iy + 1, seed);
  const d = hash2(ix + 1, iy + 1, seed);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm(x, y, seed, octaves = 4) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += amp * valueNoise(x * freq, y * freq, seed + i * 31);
    norm += amp;
    amp *= 0.5;
    freq *= 2.04;
  }
  return sum / norm;
}

// 域扭曲脊状侵蚀噪声：模拟真实山脉主脊与树枝状支脉沟壑
function erodedMountain(x, y, seed, octaves = 4) {
  const wx = (fbm(x * 0.85, y * 0.85, seed + 17, 2) - 0.5) * 0.9;
  const wy = (fbm(x * 0.85 + 5.2, y * 0.85 + 1.3, seed + 43, 2) - 0.5) * 0.9;
  let sum = 0;
  let amp = 0.55;
  let freq = 1.0;
  let weight = 1.0;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    let n = 1.0 - Math.abs(valueNoise((x + wx) * freq, (y + wy) * freq, seed + i * 59) * 2.0 - 1.0);
    n = n * n * weight;
    weight = Math.max(0.25, Math.min(1.0, n * 1.8));
    sum += n * amp;
    norm += amp;
    amp *= 0.48;
    freq *= 2.12;
  }
  return sum / norm;
}

/* ---------------- 几何工具 ---------------- */

function distToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const len2 = dx * dx + dy * dy;
  if (len2 < 1e-6) return Math.hypot(px - ax, py - ay);
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

function distToPolyline(px, py, pts) {
  let minD = Infinity;
  for (let i = 0; i < pts.length - 1; i++) {
    const d = distToSegment(px, py, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
    if (d < minD) minD = d;
  }
  return minD;
}

function gauss(d, radius) {
  const r = d / radius;
  return Math.exp(-r * r);
}

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function hexToRgb(hex, fallback = [0.85, 0.3, 0.22]) {
  if (!hex || typeof hex !== "string") return fallback;
  const m = hex.trim().match(/^#?([0-9a-f]{6})$/i);
  if (!m) return fallback;
  const n = parseInt(m[1], 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

/* ---------------- 各战役真实地理地貌高程与卫星浮雕色彩配置 ---------------- */

export function getBattleEnvLabel(battleId, lang = "zh") {
  if (lang === "en") {
    switch (battleId) {
      case "changjin-1950":
        return "Kaema Plateau · Elev ~1,300m · -35°C Blizzard";
      case "chishui-1935":
        return "Yunnan–Guizhou Plateau · Dalou Mtns · ~1,100m";
      case "guandu-200":
        return "Yellow River South Bank · Taihang Foothills · 200 AD";
      case "normandy-1944":
        return "English Channel · Normandy Bluffs & Bocage";
      case "market-garden-1944":
        return "Dutch Lowlands · Rhine & Waal Corridor";
      case "sinai-1973":
        return "Suez Canal & Bitter Lakes · Sinai Desert Passes";
      case "stalingrad-1942":
        return "Don–Volga Steppe · Mamayev Kurgan · -30°C Frozen Front";
      case "feishui-383":
        return "Jiang–Huai Plains · Mt. Bagong & Fei River · 383 AD";
      case "chibi-208":
        return "Middle Yangtze · Red Cliffs & Yunmeng Marshes · 208 AD";
      default:
        return "3D Relief Sandtable · Tactical Simulation";
    }
  }
  switch (battleId) {
    case "changjin-1950":
      return "盖马高原 · 海拔 ~1,300m · -35℃ 暴雪";
    case "chishui-1935":
      return "云贵高原 · 大娄山脉 · 峡谷海拔 ~1,100m";
    case "guandu-200":
      return "黄河南岸 · 华北平原与太行余脉 · 官渡古道";
    case "normandy-1944":
      return "英吉利海峡 · 诺曼底悬崖与灌木丘陵";
    case "market-garden-1944":
      return "荷兰低地河网 · 莱茵河与瓦尔河走廊";
    case "sinai-1973":
      return "苏伊士运河与大苦湖 · 西奈荒漠与山口棱线";
    case "stalingrad-1942":
      return "顿河—伏尔加河阶地 · 马马耶夫岗 · -30℃ 冰封雪原";
    case "feishui-383":
      return "江淮平原 · 八公山麓与淝水古津 · 公元383年";
    case "chibi-208":
      return "长江中游 · 赤壁矶头与云梦大泽 · 公元208年冬";
    default:
      return "三维高程地形沙盘 · 实时态势推演";
  }
}

// Catmull–Rom 细分保留所有原始渡口控制点。
function smoothChannel(points) {
  const river = [];
  for (let i=0; i<points.length-1; i++) {
    const a=points[Math.max(0,i-1)], b=points[i], c=points[i+1], d=points[Math.min(points.length-1,i+2)];
    for (let j=0; j<5; j++) {
      const t=j/5;
      river.push(b.map((v,k) => v+.5*t*(c[k]-a[k]+t*(2*a[k]-5*v+4*c[k]-d[k]+t*(-a[k]+3*v-3*c[k]+d[k])))));
    }
  }
  return [...river,points.at(-1)];
}

function getTerrainProfile(battleId, game = false) {
  switch (battleId) {
    case "chishui-1935":
      const channel = [
            [352, 72],
            [334, 148],
            [298, 224],
            [282, 272],
            [300, 292],
            [295, 338],
            [306, 361],
            [348, 386],
            [328, 436],
            [278, 488],
            [235, 538]
          ];
      const river = game ? smoothChannel(channel) : channel;
      return {
        seed: 1935,
        heightScale: game ? 0.325 : 0.46,
        contourStep: 14.0,
        snowLevel: 9.0,
        weather: "none",
        fogColor: [0.07, 0.09, 0.08],
        palette: {
          // 真实卫星浮雕色阶：深林河谷 -> 苍翠喀斯特山坡 -> 暖赭岩脊 -> 灰白高岭
          low: [0.11, 0.20, 0.14],
          mid: [0.22, 0.32, 0.20],
          high: [0.43, 0.41, 0.29],
          peak: [0.64, 0.58, 0.45],
          rock: [0.34, 0.33, 0.28],
          road: [0.68, 0.60, 0.44],
          water: [0.46, 0.28, 0.21], // 赤水河暖赭峡水
          waterDeep: [0.15, 0.30, 0.36],
          skirtTop: [0.24, 0.22, 0.18],
          skirtBottom: [0.06, 0.07, 0.06]
        },
        sample(x, y) {
          const nx = x / MAP_W;
          const ny = y / MAP_H;
          let h = 0.22 + (1 - nx) * 0.12 + ny * 0.12;
          h += erodedMountain(nx * 5.0, ny * 4.2, 1935, 4) * 0.46;
          h += (fbm(nx * 11.0, ny * 9.0, 1937, 3) - 0.5) * 0.08;

          // 大娄山脉（桐梓—娄山关—遵义东侧险峻山脊）
          const dalou = distToPolyline(x, y, [
            [470, 250],
            [535, 335],
            [565, 375],
            [635, 445],
            [730, 520]
          ]);
          h += gauss(dalou, 78) * 0.38;
          h += gauss(Math.hypot(x - 562, y - 370), 42) * 0.18;

          // 乌蒙山脉
          const wumeng = distToPolyline(x, y, [
            [90, 360],
            [140, 480],
            [215, 625]
          ]);
          h += gauss(wumeng, 96) * 0.36;

          // 赤水河深切 S 形蜿蜒大峡谷（精准串联元厚—土城—太平渡—二郎滩—茅台五大渡口）
          const dChishui = distToPolyline(x,y,river);
          if (!game) h *= 1 - gauss(dChishui, 38) * 0.85;

          // 乌江深切峡谷（精准经过乌江渡口 424,592）
          const dWujiang = distToPolyline(x, y, [
            [338, 608],
            [424, 592],
            [512, 588],
            [588, 622],
            [690, 648],
            [810, 620]
          ]);
          if (!game) h *= 1 - gauss(dWujiang, 38) * 0.78;

          // 长江北缘
          const dYangtze = distToPolyline(x, y, [
            [120, 70],
            [340, 68],
            [560, 50],
            [820, 30]
          ]);
          if (!game) h *= 1 - gauss(dYangtze, 28) * 0.72;

          // 遵义、贵阳盆地微平缓台地
          h *= 1 - gauss(Math.hypot(x - 552, y - 410), 26) * 0.30;
          h *= 1 - gauss(Math.hypot(x - 570, y - 535), 28) * 0.32;

          // 川黔滇黄土盘山古道
          const dRoad1 = distToPolyline(x, y, [[570, 535], [552, 410], [555, 372], [533, 344], [505, 250]]);
          const dRoad2 = distToPolyline(x, y, [[552, 410], [470, 438], [420, 416], [348, 386], [306, 361], [295, 338], [300, 292]]);
          const dRoad3 = distToPolyline(x, y, [[282, 272], [232, 239], [185, 188], [172, 384], [208, 345], [295, 338]]);
          const road = Math.max(
            smoothstep(8.0, 2.8, dRoad1),
            smoothstep(8.0, 2.8, dRoad2),
            smoothstep(7.2, 2.4, dRoad3)
          );

          const water = Math.max(
            smoothstep(23, 8.5, dChishui),
            smoothstep(25, 9.5, dWujiang),
            smoothstep(17, 6.0, dYangtze)
          );
          if (game) {
            // 水面、滩地、河谷连续过渡，避免原来在 water=0.12 处截断高程。
            const d = Math.min(dChishui, dWujiang - 1, dYangtze + 4);
            const ridges = erodedMountain(nx*22, ny*18, 1941, 3);
            h = h*.80 + ridges*.23 + .035*(fbm(x*.055,y*.055,88,2)-.5);
            for (const [cx,cy] of [[552,410],[555,372],[570,535],[276,658]]) {
              const weight = 1 - smoothstep(13,36,Math.hypot(x-cx,y-cy));
              h += (.51-h)*weight;
            }
            const bench = .036 + .07*smoothstep(11,28,d);
            const cut = smoothstep(15,100,d + 21*(ridges-.5)*smoothstep(20,54,d));
            h = bench + (h-bench)*cut;
            return {h: Math.min(.98,h), water, road: road*(1-water)};
          }
          if (water > 0.12) h = Math.min(h, 0.032 + (1 - water) * 0.045);
          return { h: Math.max(0.02, Math.min(1.0, h)), water, road: road * (1 - water) };
        }
      };

    case "guandu-200":
      return {
        seed: 200,
        heightScale: 0.36,
        contourStep: 12.0,
        snowLevel: 9.0,
        weather: "none",
        fogColor: [0.09, 0.08, 0.06],
        palette: {
          // 中原沃野林带与太行/嵩山黄土岩层自然地貌色阶
          low: [0.17, 0.24, 0.13],
          mid: [0.30, 0.36, 0.19],
          high: [0.48, 0.42, 0.26],
          peak: [0.66, 0.58, 0.43],
          rock: [0.43, 0.37, 0.29],
          road: [0.82, 0.70, 0.46],
          water: [0.68, 0.52, 0.26], // 黄河浊金泥沙水色
          waterDeep: [0.22, 0.40, 0.46], // 官渡水/鸿沟苍碧运河
          skirtTop: [0.28, 0.23, 0.16],
          skirtBottom: [0.07, 0.06, 0.05]
        },
        sample(x, y) {
          const nx = x / MAP_W;
          const ny = y / MAP_H;
          let h = 0.17 + (fbm(nx * 6.5, ny * 5.5, 200, 3) - 0.5) * 0.09;

          // 太行山巍峨余脉（邺城西侧断层抬升）
          const taihang = distToPolyline(x, y, [
            [45, 35],
            [115, 115],
            [158, 185],
            [125, 240]
          ]);
          h += gauss(taihang, 120) * 0.78 * (0.55 + 0.55 * erodedMountain(nx * 6.2, ny * 5.8, 202, 4));

          // 西南嵩山/伏牛余脉
          const songshan = distToPolyline(x, y, [
            [45, 515],
            [125, 610],
            [205, 685]
          ]);
          h += gauss(songshan, 108) * 0.54 * (0.6 + 0.45 * erodedMountain(nx * 5.2, ny * 5.2, 205, 3));

          // 官渡沙丘高岗（袁绍依沙堆连营数十里）
          h += gauss(Math.hypot(x - 408, y - 412), 46) * 0.12;

          // 乌巢低洼湖泽
          const dWuchaoMarsh = Math.hypot((x - 505) * 0.85, (y - 420) * 1.4);
          h -= gauss(dWuchaoMarsh, 40) * 0.09;

          // 黄河宽阔古河道
          const dYellow = distToPolyline(x, y, [
            [50, 262],
            [200, 258],
            [360, 246],
            [510, 228],
            [650, 226],
            [845, 178]
          ]);
          h *= 1 - gauss(dYellow, 38) * 0.78;

          // 鸿沟/官渡水
          const dCanal = distToPolyline(x, y, [
            [360, 246],
            [355, 345],
            [372, 462],
            [440, 560],
            [620, 628],
            [830, 660]
          ]);
          h *= 1 - gauss(dCanal, 24) * 0.62;

          // 中原驿道（邺城—黎阳—延津—阳武—官渡—许都 & 官渡—乌巢）
          const dRoad1 = distToPolyline(x, y, [
            [250, 110],
            [440, 175],
            [352, 262],
            [400, 330],
            [372, 466],
            [350, 630]
          ]);
          const dRoad2 = distToPolyline(x, y, [[372, 466], [445, 438], [505, 420]]);
          const road = Math.max(smoothstep(8.0, 2.8, dRoad1), smoothstep(7.0, 2.4, dRoad2));

          const water = Math.max(
            smoothstep(23, 8.5, dYellow),
            smoothstep(13, 5.0, dCanal) * 0.90,
            smoothstep(26, 10, dWuchaoMarsh) * 0.62
          );
          if (water > 0.16) h = Math.min(h, 0.036 + (1 - water) * 0.045);
          return { h: Math.max(0.02, Math.min(1.0, h)), water, road: road * (1 - water) };
        }
      };

    case "changjin-1950":
      return {
        seed: 1950,
        heightScale: 0.46,
        contourStep: 15.0,
        snowLevel: 0.44, // 盖马高原广袤极寒积雪
        weather: "snow",
        fogColor: [0.05, 0.09, 0.13],
        palette: {
          // 真实冬日雪山卫星地貌：暗松林山谷 -> 冰灰山坡 -> 冻土雪原 -> 刺目雪峰
          low: [0.10, 0.16, 0.20],
          mid: [0.22, 0.29, 0.34],
          high: [0.58, 0.68, 0.78],
          peak: [0.92, 0.96, 1.0],
          rock: [0.26, 0.30, 0.35], // 陡崖深灰岩石，和白雪形成电影级对比
          road: [0.85, 0.74, 0.48], // 唯一盘山生命线公路
          water: [0.48, 0.76, 0.90], // 冰封长津湖
          waterDeep: [0.08, 0.22, 0.36], // 东海深海
          skirtTop: [0.24, 0.33, 0.42],
          skirtBottom: [0.05, 0.08, 0.12]
        },
        sample(x, y) {
          const nx = x / MAP_W;
          const ny = y / MAP_H;

          // 东南角东海（日本海）
          const coastLineY = 548 + (844 - x) * 0.52;
          const coastDist = coastLineY - y;
          const landMask = smoothstep(-26, 40, coastDist);
          if (landMask < 0.02) {
            return { h: 0.01, water: 1.0, road: 0 };
          }

          // 盖马高原北高南低 + 真实树枝状高山侵蚀脊线
          const plateau = smoothstep(615, 435, y) * 0.36 + 0.11;
          let h = plateau + erodedMountain(nx * 4.8, ny * 4.4, 1950, 4) * 0.40;
          h += (fbm(nx * 10.5, ny * 9.5, 1951, 3) - 0.5) * 0.08;

          // 狼林山脉（西侧险峰）
          const langlin = distToPolyline(x, y, [
            [105, 105],
            [138, 270],
            [185, 425],
            [248, 535]
          ]);
          h += gauss(langlin, 108) * 0.44;

          // 赴战岭山脉（东侧雪脊）
          const fuzhan = distToPolyline(x, y, [
            [635, 110],
            [662, 260],
            [630, 415],
            [540, 515]
          ]);
          h += gauss(fuzhan, 102) * 0.42;

          // 死鹰岭山口险要高地
          h += gauss(Math.hypot(x - 340, y - 325), 34) * 0.17;

          // 冰封长津湖高山冰盆
          const dLakeMain = distToPolyline(x, y, [
            [442, 132],
            [446, 210],
            [434, 285],
            [416, 355]
          ]);
          const dLakeEast = distToSegment(x, y, 445, 225, 505, 248);
          const dLakeWest = distToSegment(x, y, 426, 270, 356, 272);
          const dLake = Math.min(dLakeMain, dLakeEast * 1.15, dLakeWest * 1.15);

          const basin = gauss(dLake, 46);
          h = h * (1 - basin * 0.62) + 0.18 * basin;

          // 唯一盘山补给公路（柳潭里—死鹰岭—下碣隅里—古土里—水门桥—黄草岭—真兴里—咸兴—兴南港）
          const dHighway = distToPolyline(x, y, [
            [270, 275],
            [340, 325],
            [415, 365],
            [430, 460],
            [445, 520],
            [436, 566],
            [458, 605],
            [565, 645],
            [625, 668]
          ]);
          // 水门桥—黄草岭峡谷深切
          const dGorge = distToPolyline(x, y, [
            [415, 365],
            [430, 460],
            [445, 520],
            [436, 566],
            [458, 605]
          ]);
          h *= 1 - gauss(dGorge, 24) * 0.40;
          h *= landMask;

          const lakeWater = smoothstep(26, 11, dLake);
          const seaWater = 1 - smoothstep(-10, 20, coastDist);
          const water = Math.max(lakeWater * 0.92, seaWater);
          // 平滑过渡冰封长津湖岸坡与东海海面，避免陡峭台阶拉伸
          h = h * (1 - lakeWater) + 0.18 * lakeWater;
          h = h * (1 - seaWater) + 0.015 * seaWater;
          const road = smoothstep(8.5, 3.0, dHighway) * (1 - water);
          return { h: Math.max(0.01, Math.min(1.0, h)), water, road };
        }
      };

    case "normandy-1944":
      return {
        seed: 1944,
        heightScale: 0.32,
        contourStep: 12.0,
        snowLevel: 9.0,
        weather: "none",
        fogColor: [0.06, 0.10, 0.12],
        palette: {
          low: [0.15, 0.27, 0.14],
          mid: [0.25, 0.39, 0.18],
          high: [0.40, 0.47, 0.25],
          peak: [0.58, 0.56, 0.44],
          rock: [0.60, 0.57, 0.49], // 诺曼底海岸白垩石灰岩悬崖
          road: [0.82, 0.70, 0.48],
          water: [0.22, 0.47, 0.56],
          waterDeep: [0.08, 0.22, 0.35],
          skirtTop: [0.22, 0.25, 0.22],
          skirtBottom: [0.06, 0.08, 0.09]
        },
        sample(x, y) {
          const nx = x / MAP_W;
          const ny = y / MAP_H;

          // 北岸英格兰南海岸（朴次茅斯启航港 460,74）
          const engCoastY = 92 + Math.sin(nx * 7.5) * 7;
          const engLand = 1 - smoothstep(engCoastY - 12, engCoastY + 12, y);

          // 南岸法国诺曼底海岸与科唐坦半岛（精准贴合瑟堡、犹他、奥马哈、金、朱诺、宝剑五滩）
          let frCoastY;
          if (x < 108) {
            frCoastY = 442 - (x / 108) * 24;
          } else if (x < 262) {
            // 科唐坦半岛向北突出至瑟堡(178,232)
            const t = (x - 184) / 78;
            frCoastY = 222 + t * t * 118;
          } else if (x < 425) {
            // 犹他海滩(278,342) -> 奥马哈海滩(392,368)
            frCoastY = 340 + smoothstep(262, 365, x) * 28;
          } else {
            // 金滩(496,358) -> 朱诺(568,352) -> 宝剑(638,352) -> 勒阿弗尔方向
            frCoastY = 368 - smoothstep(425, 535, x) * 16 - smoothstep(680, 860, x) * 34;
          }

          const frLand = smoothstep(frCoastY - 14, frCoastY + 16, y);
          const landMask = Math.max(engLand, frLand);
          if (landMask < 0.02) return { h: 0.015, water: 1.0, road: 0 };

          let h = 0.15 + smoothstep(frCoastY, frCoastY + 170, y) * 0.24 + engLand * 0.16;
          h += erodedMountain(nx * 4.8, ny * 4.4, 1944, 4) * 0.30;
          // 奥马哈与奥克角海岸险峻悬崖抬升
          h += gauss(Math.abs(y - (frCoastY + 18)), 16) * frLand * 0.18;

          // 奥恩河（卡昂—飞马桥入海）与维尔河（圣洛—卡朗唐入海）
          const dOrne = distToPolyline(x, y, [[638, 352], [664, 408], [622, 472], [616, 555], [650, 625]]);
          const dVire = distToPolyline(x, y, [[316, 362], [292, 438], [344, 526], [332, 650]]);
          const dRivers = Math.min(dOrne, dVire);
          h *= 1 - gauss(dRivers, 20) * 0.58;
          h *= landMask;

          // 诺曼底内陆公路网（瑟堡—卡朗唐—巴约—卡昂—法莱斯 & 卡朗唐—圣洛—阿夫朗什）
          const dRoad1 = distToPolyline(x, y, [[178, 232], [236, 342], [278, 438], [478, 424], [622, 472], [650, 588]]);
          const dRoad2 = distToPolyline(x, y, [[278, 438], [344, 526], [268, 628]]);
          const road = Math.max(smoothstep(7.5, 2.6, dRoad1), smoothstep(7.5, 2.6, dRoad2)) * frLand;

          const seaWater = 1 - landMask;
          const riverWater = smoothstep(11.5, 4.2, dRivers) * frLand * 0.88;
          const water = Math.max(seaWater, riverWater);
          if (water > 0.2) h = Math.min(h, 0.028 + (1 - water) * 0.035);
          return { h: Math.max(0.015, Math.min(0.95, h)), water, road: road * (1 - water) };
        }
      };

    case "market-garden-1944":
      return {
        seed: 1945,
        heightScale: 0.28,
        contourStep: 11.0,
        snowLevel: 9.0,
        weather: "none",
        fogColor: [0.07, 0.09, 0.08],
        palette: {
          low: [0.14, 0.26, 0.14],
          mid: [0.25, 0.38, 0.19],
          high: [0.39, 0.45, 0.25],
          peak: [0.55, 0.53, 0.42],
          rock: [0.38, 0.36, 0.31],
          road: [0.86, 0.73, 0.45],
          water: [0.24, 0.46, 0.57],
          waterDeep: [0.12, 0.27, 0.38],
          skirtTop: [0.23, 0.24, 0.19],
          skirtBottom: [0.06, 0.08, 0.07]
        },
        sample(x, y) {
          const nx = x / MAP_W;
          const ny = y / MAP_H;
          let h = 0.15 + fbm(nx * 5.8, ny * 5.2, 1945, 3) * 0.16;
          // 阿纳姆北岸高地与奈梅亨东南格罗斯贝克高地
          h += gauss(Math.hypot(x - 455, y - 118), 96) * 0.36;
          h += gauss(Math.hypot(x - 575, y - 305), 68) * 0.28;
          // 精准对齐阿纳姆大桥(526,160)、奈梅亨大桥(508,266)、赫拉弗大桥(476,344)、桑镇运河桥(428,492)
          const dRhine = distToPolyline(x, y, [[48, 168], [320, 156], [450, 156], [526, 160], [680, 182], [846, 238]]);
          const dWaal = distToPolyline(x, y, [[48, 282], [350, 264], [508, 266], [712, 222], [846, 238]]);
          const dMaas = distToPolyline(x, y, [[48, 378], [336, 350], [476, 344], [598, 378], [646, 690]]);
          const dCanal = distToPolyline(x, y, [[180, 518], [428, 492], [612, 508]]);
          const dMajorRiver = Math.min(dRhine, dWaal, dMaas);
          h *= 1 - gauss(dMajorRiver, 28) * 0.74;
          h *= 1 - gauss(dCanal, 16) * 0.55;

          // 69号“地狱公路”高出低地圩田的路基长堤
          const dHwy = distToPolyline(x, y, [
            [390, 640],
            [412, 550],
            [428, 492],
            [448, 426],
            [476, 344],
            [508, 266],
            [510, 214],
            [526, 160]
          ]);
          const water = Math.max(smoothstep(18, 6.5, dMajorRiver), smoothstep(10.5, 4.0, dCanal) * 0.85);
          h += smoothstep(12, 3, dHwy) * 0.045 * (1 - water);
          if (water > 0.18) h = Math.min(h, 0.034 + (1 - water) * 0.03);
          return { h: Math.max(0.02, Math.min(0.88, h)), water, road: smoothstep(8.5, 3.0, dHwy) * (1 - water) };
        }
      };

    case "sinai-1973":
      return {
        seed: 1973,
        heightScale: 0.34,
        contourStep: 13.0,
        snowLevel: 9.0,
        weather: "none",
        fogColor: [0.11, 0.09, 0.06],
        palette: {
          low: [0.38, 0.31, 0.21],
          mid: [0.58, 0.46, 0.30],
          high: [0.73, 0.59, 0.39],
          peak: [0.85, 0.74, 0.55],
          rock: [0.46, 0.36, 0.25],
          road: [0.88, 0.76, 0.48],
          water: [0.11, 0.46, 0.56],
          waterDeep: [0.05, 0.25, 0.38],
          skirtTop: [0.33, 0.26, 0.18],
          skirtBottom: [0.10, 0.08, 0.06]
        },
        sample(x, y) {
          const nx = x / MAP_W;
          const ny = y / MAP_H;
          // 北部地中海海岸与南部苏伊士湾
          const medY = 58 + Math.sin(nx * 4.2) * 12 + (nx > 0.55 ? (nx - 0.55) * 48 : 0);
          if (y < medY - 10) return { h: 0.015, water: 1.0, road: 0 };
          const medWater = 1 - smoothstep(medY - 8, medY + 12, y);

          const inGulf = y > 598 && x > 380 - (y - 598) * 0.05 && x < 448 + (y - 598) * 0.52;
          const dGulfEdge = Math.min(
            Math.abs(x - (380 - Math.max(0, y - 598) * 0.05)),
            Math.abs(x - (448 + Math.max(0, y - 598) * 0.52))
          );
          const gulfWater = inGulf ? smoothstep(0, 14, y - 598) * smoothstep(0, 12, dGulfEdge) : 0;

          // 苏伊士运河与提姆萨赫湖、大苦湖、小苦湖
          const dCanal = distToPolyline(x, y, [
            [388, 56],
            [394, 162],
            [396, 228],
            [392, 292],
            [396, 344],
            [405, 398],
            [416, 474],
            [422, 604]
          ]);
          const timsah = Math.hypot((x - 391) / 15, (y - 292) / 13);
          const greatBitter = Math.hypot((x - 405) / 26, (y - 396) / 49);
          const littleBitter = Math.hypot((x - 416) / 13, (y - 474) / 16);
          const lakeDist = Math.min(timsah, greatBitter, littleBitter);
          const canalWater = Math.max(smoothstep(10.5, 4.2, dCanal), smoothstep(1.08, 0.78, lakeDist));

          // 地形起伏：西岸尼罗河三角洲边缘平缓，东岸西奈沙丘与吉迪/米特拉山脊高耸
          const eastBias = smoothstep(400, 560, x);
          let h = 0.14 + fbm(nx * 6.2, ny * 5.6, 1973, 3) * (0.14 + eastBias * 0.18);
          h += erodedMountain(nx * 4.8, ny * 4.4, 1973, 4) * eastBias * 0.34;
          // 吉迪与米特拉南北山体 + 两条东西向山口走廊切谷
          h += gauss(Math.hypot((x - 632) * 0.85, y - 395), 58) * 0.34;
          h += gauss(Math.hypot((x - 636) * 0.85, y - 482), 48) * 0.36;
          h += gauss(Math.hypot((x - 644) * 0.85, y - 574), 56) * 0.32;
          // 吉奈法西岸高地
          h += gauss(Math.hypot(x - 324, y - 486), 44) * 0.18;
          // 吉迪山口（y≈438）与米特拉山口（y≈526）切开峡谷通道
          const dGidi = distToPolyline(x, y, [[520, 444], [618, 438], [725, 432]]);
          const dMitla = distToPolyline(x, y, [[520, 520], [628, 526], [735, 532]]);
          const dTasaRoad = distToPolyline(x, y, [[396, 344], [548, 286], [686, 326]]);
          const dCairoRoad = distToPolyline(x, y, [[110, 502], [212, 566], [420, 592]]);
          h *= 1 - gauss(Math.min(dGidi, dMitla), 15) * 0.42;

          const water = Math.max(medWater, gulfWater, canalWater);
          h *= 1 - smoothstep(0.05, 0.65, water) * 0.88;
          if (water > 0.35) h = Math.min(h, 0.03);

          const dRoad = Math.min(dGidi, dMitla, dTasaRoad, dCairoRoad);
          const road = smoothstep(7.5, 2.8, dRoad) * (1 - water);
          return { h: Math.max(0.02, Math.min(0.96, h)), water: Math.min(1, water), road };
        }
      };

    case "stalingrad-1942":
      return {
        seed: 1942,
        heightScale: 0.34,
        contourStep: 13.0,
        snowLevel: 0.28,
        weather: "snow",
        fogColor: [0.06, 0.08, 0.11],
        palette: {
          low: [0.22, 0.25, 0.27],
          mid: [0.42, 0.46, 0.50],
          high: [0.68, 0.74, 0.80],
          peak: [0.88, 0.92, 0.96],
          rock: [0.33, 0.35, 0.38],
          road: [0.68, 0.60, 0.45],
          water: [0.48, 0.68, 0.82],
          waterDeep: [0.20, 0.38, 0.54],
          skirtTop: [0.24, 0.27, 0.31],
          skirtBottom: [0.07, 0.09, 0.12]
        },
        sample(x, y) {
          const nx = x / MAP_W;
          const ny = y / MAP_H;
          const dVolga = distToPolyline(x, y, [
            [676, 34],
            [620, 192],
            [598, 256],
            [584, 324],
            [578, 372],
            [588, 448],
            [726, 588],
            [836, 686]
          ]);
          const dDon = distToPolyline(x, y, [
            [135, 38],
            [208, 128],
            [278, 186],
            [416, 234],
            [408, 282],
            [372, 348],
            [332, 428],
            [238, 602],
            [194, 686]
          ]);
          const dChir = distToPolyline(x, y, [[92, 388], [212, 408], [332, 428]]);
          const dMyshkova = distToPolyline(x, y, [[312, 562], [442, 526], [538, 548]]);

          // 伏尔加河西岸陡峭高地与东岸低缓阶地对比
          const westPlateau = 1 - smoothstep(555, 620, x);
          let h = 0.14 + westPlateau * 0.11 + fbm(nx * 5.6, ny * 5.2, 1942, 3) * 0.20;
          h += erodedMountain(nx * 4.4, ny * 4.2, 1942, 3) * westPlateau * 0.18;
          // 马马耶夫岗 102.0 制高点与顿河右岸白垩高地、叶尔格尼高地北端
          h += gauss(Math.hypot(x - 568, y - 322), 34) * 0.34;
          h += gauss(Math.hypot(x - 326, y - 204), 64) * 0.26;
          h += gauss(Math.hypot(x - 468, y - 504), 68) * 0.22;

          h *= 1 - gauss(dVolga, 30) * 0.78;
          h *= 1 - gauss(dDon, 20) * 0.68;
          h *= 1 - gauss(Math.min(dChir, dMyshkova), 13) * 0.45;

          const water = Math.max(
            smoothstep(21.0, 8.0, dVolga),
            smoothstep(13.0, 4.8, dDon) * 0.94,
            smoothstep(8.5, 3.2, Math.min(dChir, dMyshkova)) * 0.78
          );
          if (water > 0.22) h = Math.min(h, 0.032 + (1 - water) * 0.03);

          const dKalachRail = distToPolyline(x, y, [[180, 344], [372, 348], [468, 338], [508, 308], [574, 372]]);
          const dSouthRail = distToPolyline(x, y, [[374, 628], [442, 526], [588, 448], [574, 372]]);
          const road = smoothstep(8.0, 2.8, Math.min(dKalachRail, dSouthRail)) * (1 - water);
          return { h: Math.max(0.02, Math.min(0.95, h)), water: Math.min(1, water), road };
        }
      };

    case "feishui-383":
      return {
        seed: 383,
        heightScale: 0.37,
        contourStep: 13.5,
        snowLevel: 9.0,
        weather: "none",
        fogColor: [0.06, 0.09, 0.11],
        palette: {
          low: [0.15, 0.27, 0.17],
          mid: [0.27, 0.38, 0.21],
          high: [0.44, 0.45, 0.29],
          peak: [0.62, 0.59, 0.48],
          rock: [0.38, 0.37, 0.33],
          road: [0.74, 0.64, 0.45],
          water: [0.21, 0.47, 0.56],
          waterDeep: [0.10, 0.26, 0.36],
          skirtTop: [0.23, 0.24, 0.20],
          skirtBottom: [0.07, 0.09, 0.08]
        },
        sample(x, y) {
          const nx = x / MAP_W;
          const ny = y / MAP_H;
          const dHuai = distToPolyline(x, y, [
            [44, 266],
            [226, 274],
            [316, 264],
            [386, 252],
            [442, 244],
            [532, 266],
            [744, 244],
            [844, 228]
          ]);
          const dFei = distToPolyline(x, y, [[462, 548], [426, 442], [406, 352], [396, 298], [386, 252]]);
          const dYangtze = distToPolyline(x, y, [[578, 694], [712, 594], [844, 514]]);
          const dYing = distToPolyline(x, y, [[108, 86], [176, 178], [226, 274]]);
          const dLuojian = distToPolyline(x, y, [[562, 412], [536, 322], [532, 266]]);

          let h = 0.15 + fbm(nx * 5.4, ny * 5.0, 383, 3) * 0.18;
          // 八公山连绵翠嶂（淝水东北侧）与硖石夹岸、大别余脉、建康钟山
          h += gauss(Math.hypot((x - 456) * 0.9, y - 288), 40) * 0.44;
          h += gauss(Math.hypot(x - 436, y - 242), 26) * 0.26;
          h += erodedMountain(nx * 4.6, ny * 4.2, 383, 4) * smoothstep(380, 560, y) * (1 - smoothstep(320, 480, x)) * 0.42;
          h += gauss(Math.hypot(x - 766, y - 590), 42) * 0.28;

          h *= 1 - gauss(Math.min(dHuai, dYangtze), 24) * 0.72;
          h *= 1 - gauss(dFei, 17) * 0.65;
          h *= 1 - gauss(Math.min(dYing, dLuojian), 13) * 0.52;

          const water = Math.max(
            smoothstep(19.0, 7.2, dYangtze),
            smoothstep(14.5, 5.2, dHuai) * 0.95,
            smoothstep(12.0, 4.4, dFei) * 0.92,
            smoothstep(8.5, 3.2, Math.min(dYing, dLuojian)) * 0.80
          );
          if (water > 0.2) h = Math.min(h, 0.032 + (1 - water) * 0.03);

          const dPostRoad = distToPolyline(x, y, [[176, 178], [258, 312], [344, 352], [536, 322], [708, 458], [748, 598]]);
          const road = smoothstep(8.0, 2.8, dPostRoad) * (1 - water);
          return { h: Math.max(0.02, Math.min(0.95, h)), water: Math.min(1, water), road };
        }
      };

    case "chibi-208":
      return {
        seed: 208,
        heightScale: 0.41,
        contourStep: 14.0,
        snowLevel: 9.0,
        weather: "none",
        fogColor: [0.09, 0.07, 0.06],
        palette: {
          low: [0.13, 0.25, 0.15],
          mid: [0.24, 0.37, 0.19],
          high: [0.43, 0.44, 0.26],
          peak: [0.60, 0.54, 0.42],
          rock: [0.52, 0.27, 0.20],
          road: [0.74, 0.62, 0.44],
          water: [0.19, 0.45, 0.54],
          waterDeep: [0.09, 0.24, 0.34],
          skirtTop: [0.25, 0.21, 0.18],
          skirtBottom: [0.08, 0.06, 0.06]
        },
        sample(x, y) {
          const nx = x / MAP_W;
          const ny = y / MAP_H;
          // 浩瀚长江水道：精准穿过江陵南侧、乌林(396,396)与赤壁(436,456)之间、夏口樊口、柴桑北侧
          const dYangtze = distToPolyline(x, y, [
            [42, 304],
            [142, 334],
            [248, 398],
            [326, 432],
            [416, 426],
            [526, 372],
            [618, 318],
            [736, 408],
            [846, 394]
          ]);
          const dHan = distToPolyline(x, y, [[342, 42], [368, 92], [448, 198], [608, 286], [618, 318]]);
          const dXiang = distToPolyline(x, y, [[298, 432], [272, 548], [214, 646]]);
          const dongting = Math.hypot((x - 238) / 56, (y - 578) / 30);

          // 江南丘陵赤矶陡立 vs 江北云梦泽低湿平畴
          const southHills = smoothstep(390, 520, y);
          let h = 0.13 + fbm(nx * 5.2, ny * 4.8, 208, 3) * 0.18;
          h += erodedMountain(nx * 4.5, ny * 4.2, 208, 4) * southHills * 0.38;
          // 赤壁南岸丹崖矶头、幕阜山余脉、柴桑庐山北麓及荆山当阳丘陵
          h += gauss(Math.hypot(x - 442, y - 468), 36) * 0.38;
          h += gauss(Math.hypot(x - 596, y - 526), 68) * 0.34;
          h += gauss(Math.hypot(x - 764, y - 472), 54) * 0.34;
          h += gauss(Math.hypot(x - 186, y - 148), 64) * 0.32;
          // 云梦泽（华容道一带）低洼湿地压平
          h *= 1 - gauss(Math.hypot(x - 274, y - 344), 68) * 0.42;

          h *= 1 - gauss(dYangtze, 32) * 0.78;
          h *= 1 - gauss(Math.min(dHan, dXiang), 18) * 0.64;

          const water = Math.max(
            smoothstep(21.5, 8.5, dYangtze),
            smoothstep(12.0, 4.4, dHan) * 0.90,
            smoothstep(11.0, 4.0, dXiang) * 0.85,
            smoothstep(1.06, 0.72, dongting) * 0.88
          );
          if (water > 0.2) h = Math.min(h, 0.030 + (1 - water) * 0.03);

          const dHuarongRoad = distToPolyline(x, y, [[396, 396], [268, 334], [142, 318], [242, 206], [368, 92]]);
          const road = smoothstep(8.0, 2.8, dHuarongRoad) * (1 - water);
          return { h: Math.max(0.02, Math.min(0.95, h)), water: Math.min(1, water), road };
        }
      };

    default:
      return {
        seed: 777,
        heightScale: 0.34,
        contourStep: 13.0,
        snowLevel: 9.0,
        weather: "none",
        fogColor: [0.07, 0.08, 0.07],
        palette: {
          low: [0.13, 0.19, 0.14],
          mid: [0.25, 0.31, 0.22],
          high: [0.43, 0.41, 0.31],
          peak: [0.62, 0.58, 0.46],
          rock: [0.36, 0.35, 0.31],
          road: [0.72, 0.64, 0.46],
          water: [0.24, 0.40, 0.48],
          waterDeep: [0.13, 0.26, 0.34],
          skirtTop: [0.24, 0.23, 0.20],
          skirtBottom: [0.08, 0.08, 0.08]
        },
        sample(x, y) {
          const nx = x / MAP_W;
          const ny = y / MAP_H;
          const h = 0.18 + erodedMountain(nx * 4.5, ny * 4.0, 777, 4) * 0.48;
          return { h: Math.max(0.03, Math.min(0.95, h)), water: 0, road: 0 };
        }
      };
  }
}

/* ---------------- 轻量 4x4 矩阵数学库 ---------------- */

function mat4Multiply(a, b) {
  const out = new Float32Array(16);
  for (let col = 0; col < 4; col++) {
    for (let row = 0; row < 4; row++) {
      out[col * 4 + row] =
        a[0 * 4 + row] * b[col * 4 + 0] +
        a[1 * 4 + row] * b[col * 4 + 1] +
        a[2 * 4 + row] * b[col * 4 + 2] +
        a[3 * 4 + row] * b[col * 4 + 3];
    }
  }
  return out;
}

function mat4Perspective(fovRad, aspect, near, far) {
  const f = 1 / Math.tan(fovRad / 2);
  const nf = 1 / (near - far);
  const out = new Float32Array(16);
  out[0] = f / aspect;
  out[5] = f;
  out[10] = (far + near) * nf;
  out[11] = -1;
  out[14] = 2 * far * near * nf;
  return out;
}

function mat4LookAt(eye, target, up) {
  let zx = eye[0] - target[0];
  let zy = eye[1] - target[1];
  let zz = eye[2] - target[2];
  const zLen = Math.hypot(zx, zy, zz) || 1;
  zx /= zLen;
  zy /= zLen;
  zz /= zLen;

  let xx = up[1] * zz - up[2] * zy;
  let xy = up[2] * zx - up[0] * zz;
  let xz = up[0] * zy - up[1] * zx;
  const xLen = Math.hypot(xx, xy, xz) || 1;
  xx /= xLen;
  xy /= xLen;
  xz /= xLen;

  const yx = zy * xz - zz * xy;
  const yy = zz * xx - zx * xz;
  const yz = zx * xy - zy * xx;

  const out = new Float32Array(16);
  out[0] = xx; out[1] = yx; out[2] = zx; out[3] = 0;
  out[4] = xy; out[5] = yy; out[6] = zy; out[7] = 0;
  out[8] = xz; out[9] = yz; out[10] = zz; out[11] = 0;
  out[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
  out[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
  out[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
  out[15] = 1;
  return out;
}

/* ---------------- WebGL 着色器源码 ---------------- */

const TERRAIN_VS = `
  precision mediump float;
  attribute vec3 aPos;
  attribute vec3 aNormal;
  attribute vec3 aMeta; // x: height, y: water, z: road
  attribute vec2 aUv;
  uniform mat4 uMvp;
  varying vec3 vNormal;
  varying vec3 vMeta;
  varying vec2 vUv;
  varying vec3 vWorldPos;
  void main() {
    vNormal = aNormal;
    vMeta = aMeta;
    vUv = aUv;
    vWorldPos = aPos;
    gl_Position = uMvp * vec4(aPos, 1.0);
  }
`;

const TERRAIN_FS = `
  precision mediump float;
  varying vec3 vNormal;
  varying vec3 vMeta;
  varying vec2 vUv;
  varying vec3 vWorldPos;

  uniform vec3 uColorLow;
  uniform vec3 uColorMid;
  uniform vec3 uColorHigh;
  uniform vec3 uColorPeak;
  uniform vec3 uColorRock;
  uniform vec3 uColorRoad;
  uniform vec3 uColorWater;
  uniform vec3 uColorWaterDeep;
  uniform vec3 uFogColor;
  uniform vec3 uLightDir;
  uniform vec3 uEyePos;
  uniform float uContourStep;
  uniform float uSnowLevel;
  uniform float uTime;
  uniform float uCiv5Mode;
  uniform float uGameMode;
  uniform float uShowHex;
  uniform float uShowClouds;
  uniform vec2 uSelectedHex;
  uniform float uBattleCode;
  uniform float uShowCombat;
  uniform vec2 uRedUnits[8];
  uniform vec2 uBlueUnits[8];
  uniform int uRedCount;
  uniform int uBlueCount;
  uniform vec3 uAccentColor;
  uniform vec3 uOpposingColor;

  vec3 boostSat(vec3 c, float s) {
    float l = dot(c, vec3(0.299, 0.587, 0.114));
    return mix(vec3(l), c, s);
  }

  float grain(vec2 p) {
    vec3 n=fract(p.xyx*vec3(.1031,.1030,.0973));
    n+=dot(n,n.yzx+33.33);
    return fract((n.x+n.y)*n.z);
  }
  float brush(vec2 p){
    vec2 i=floor(p),f=fract(p);
    f=f*f*(3.0-2.0*f);
    return mix(mix(grain(i),grain(i+vec2(1,0)),f.x),
               mix(grain(i+vec2(0,1)),grain(i+vec2(1,1)),f.x),f.y);
  }

  // Pointy-top 精确六边形中心与边棱距离场：xy=所属六角格世界中心，z=边缘距离(0=中心..1=六边形边线)
  vec3 hexInfo(vec2 wp) {
    vec2 p = wp / 0.064;
    float q = 0.57735027 * p.x - 0.33333333 * p.y;
    float r = 0.66666667 * p.y;
    float s = -q - r;
    float rq = floor(q + 0.5);
    float rr = floor(r + 0.5);
    float rs = floor(s + 0.5);
    float dq = abs(rq - q);
    float dr = abs(rr - r);
    float ds = abs(rs - s);
    if (dq > dr && dq > ds) rq = -rr - rs;
    else if (dr > ds) rr = -rq - rs;
    vec2 center = vec2(1.7320508 * (rq + rr * 0.5), 1.5 * rr) * 0.064;
    vec2 d = abs(wp - center) / 0.064;
    float edge = max(d.x * 1.1547005, d.x * 0.57735027 + d.y);
    return vec3(center, edge);
  }

  void main() {
    float h = clamp(vMeta.x, 0.0, 1.0);
    float water = clamp(vMeta.y, 0.0, 1.0);
    float road = clamp(vMeta.z, 0.0, 1.0);
    vec3 N = normalize(vNormal);
    vec3 L = normalize(uLightDir);
    vec3 V = normalize(uEyePos - vWorldPos);
    float slope = 1.0 - clamp(N.z, 0.0, 1.0);

    // ================ 分支一：《文明 5》写实六角网 + 双色文化疆域 + 翻涌白银云海迷雾风格 ================
    if (uCiv5Mode > 0.5) {
      vec3 hInf = hexInfo(vWorldPos.xy);
      vec2 hCenter = hInf.xy;
      float hDist = hInf.z;

      float fieldPatch = step(0.0, sin(vWorldPos.x * 34.0 + sin(vWorldPos.y * 12.0)) * cos(vWorldPos.y * 38.0));
      float strataBand = 0.86 + 0.14 * sin(h * 128.0 + vWorldPos.x * 19.0);
      float cliffMask = smoothstep(0.14, 0.40, slope);
      vec3 land;

      if (abs(uBattleCode - 1.0) < 0.2) {
        float northPlains = 1.0 - smoothstep(0.24, 0.50, vUv.y);
        vec3 baseLow = mix(vec3(0.19, 0.29, 0.14), vec3(0.42, 0.37, 0.23), northPlains * 0.78);
        baseLow = mix(baseLow, baseLow * 1.10 + vec3(0.03, 0.025, 0.01), fieldPatch * 0.24 * (1.0 - smoothstep(0.12, 0.28, h)));
        land = mix(baseLow, vec3(0.24, 0.35, 0.17), smoothstep(0.06, 0.34, h));
        land = mix(land, vec3(0.43, 0.44, 0.28), smoothstep(0.34, 0.64, h));
        land = mix(land, vec3(0.62, 0.61, 0.56), smoothstep(0.64, 0.92, h));
        land = mix(land, vec3(0.39, 0.38, 0.35) * strataBand, cliffMask * 0.84);
      } else if (abs(uBattleCode - 2.0) < 0.2) {
        vec3 baseLow = mix(vec3(0.24, 0.32, 0.16), vec3(0.45, 0.39, 0.24), 0.62);
        baseLow = mix(baseLow, vec3(0.52, 0.45, 0.27), fieldPatch * 0.30 * (1.0 - smoothstep(0.14, 0.30, h)));
        land = mix(baseLow, vec3(0.33, 0.38, 0.20), smoothstep(0.06, 0.34, h));
        land = mix(land, vec3(0.49, 0.44, 0.30), smoothstep(0.34, 0.65, h));
        land = mix(land, vec3(0.64, 0.60, 0.52), smoothstep(0.65, 0.94, h));
        land = mix(land, vec3(0.42, 0.37, 0.31) * strataBand, cliffMask * 0.84);
      } else if (abs(uBattleCode - 3.0) < 0.2) {
        vec3 baseLow = vec3(0.16, 0.22, 0.24);
        land = mix(baseLow, vec3(0.28, 0.34, 0.38), smoothstep(0.05, 0.32, h));
        land = mix(land, vec3(0.58, 0.66, 0.74), smoothstep(0.32, 0.62, h));
        land = mix(land, vec3(0.88, 0.92, 0.96), smoothstep(0.62, 0.92, h));
        float snow = smoothstep(uSnowLevel - 0.10, uSnowLevel + 0.14, h - slope * 0.40);
        land = mix(land, vec3(0.87, 0.91, 0.96), snow * 0.88);
        land = mix(land, vec3(0.27, 0.30, 0.35) * strataBand, cliffMask * 0.86);
      } else if (abs(uBattleCode - 4.0) < 0.2) {
        vec3 baseLow = mix(vec3(0.21, 0.33, 0.16), vec3(0.38, 0.36, 0.22), fieldPatch * 0.38);
        land = mix(baseLow, vec3(0.27, 0.39, 0.19), smoothstep(0.06, 0.35, h));
        land = mix(land, vec3(0.43, 0.46, 0.29), smoothstep(0.35, 0.68, h));
        land = mix(land, vec3(0.60, 0.59, 0.52), smoothstep(0.68, 0.95, h));
        float beachBand = smoothstep(0.32, 0.44, vUv.y) * (1.0 - smoothstep(0.44, 0.50, vUv.y)) * smoothstep(0.02, 0.28, water + (0.19 - h));
        land = mix(land, vec3(0.76, 0.69, 0.50), clamp(beachBand, 0.0, 1.0) * 0.72);
        land = mix(land, vec3(0.62, 0.60, 0.54) * strataBand, cliffMask * 0.82);
      } else if (abs(uBattleCode - 5.0) < 0.2) {
        vec3 baseLow = mix(vec3(0.20, 0.33, 0.16), vec3(0.36, 0.37, 0.21), fieldPatch * 0.46);
        land = mix(baseLow, vec3(0.26, 0.38, 0.19), smoothstep(0.06, 0.34, h));
        land = mix(land, vec3(0.41, 0.45, 0.28), smoothstep(0.34, 0.68, h));
        land = mix(land, vec3(0.57, 0.56, 0.48), smoothstep(0.68, 0.94, h));
        land = mix(land, vec3(0.40, 0.39, 0.35) * strataBand, cliffMask * 0.78);
      } else if (abs(uBattleCode - 7.0) < 0.2) {
        vec3 steppeLow = mix(vec3(0.28, 0.30, 0.27), vec3(0.42, 0.40, 0.34), fieldPatch * 0.34);
        land = mix(steppeLow, vec3(0.48, 0.53, 0.58), smoothstep(0.05, 0.30, h));
        land = mix(land, vec3(0.74, 0.79, 0.85), smoothstep(0.30, 0.60, h));
        land = mix(land, vec3(0.90, 0.93, 0.97), smoothstep(0.60, 0.92, h));
        float snow = smoothstep(uSnowLevel - 0.10, uSnowLevel + 0.14, h - slope * 0.36);
        land = mix(land, vec3(0.88, 0.91, 0.96), snow * 0.86);
        float urbanRubble = 1.0 - smoothstep(0.03, 0.11, length(vUv - vec2(0.655, 0.455)));
        land = mix(land, vec3(0.26, 0.25, 0.26), urbanRubble * 0.58 * (1.0 - water));
        land = mix(land, vec3(0.34, 0.36, 0.40) * strataBand, cliffMask * 0.84);
      } else if (abs(uBattleCode - 8.0) < 0.2) {
        float huaiNorth = 1.0 - smoothstep(0.28, 0.44, vUv.y);
        vec3 baseLow = mix(vec3(0.20, 0.33, 0.16), vec3(0.43, 0.39, 0.23), huaiNorth * 0.56);
        baseLow = mix(baseLow, vec3(0.39, 0.40, 0.22), fieldPatch * 0.32 * (1.0 - smoothstep(0.14, 0.30, h)));
        land = mix(baseLow, vec3(0.26, 0.38, 0.18), smoothstep(0.06, 0.35, h));
        land = mix(land, vec3(0.43, 0.45, 0.29), smoothstep(0.35, 0.66, h));
        land = mix(land, vec3(0.61, 0.59, 0.52), smoothstep(0.66, 0.94, h));
        land = mix(land, vec3(0.41, 0.39, 0.35) * strataBand, cliffMask * 0.82);
      } else if (abs(uBattleCode - 9.0) < 0.2) {
        float yunmengMarsh = (1.0 - smoothstep(0.38, 0.56, vUv.y)) * (1.0 - smoothstep(0.20, 0.36, h));
        vec3 baseLow = mix(vec3(0.19, 0.32, 0.15), vec3(0.28, 0.34, 0.18), yunmengMarsh * 0.65);
        baseLow = mix(baseLow, vec3(0.36, 0.38, 0.21), fieldPatch * 0.28 * (1.0 - smoothstep(0.14, 0.30, h)));
        land = mix(baseLow, vec3(0.25, 0.37, 0.18), smoothstep(0.06, 0.34, h));
        land = mix(land, vec3(0.44, 0.44, 0.27), smoothstep(0.34, 0.66, h));
        land = mix(land, vec3(0.60, 0.55, 0.46), smoothstep(0.66, 0.94, h));
        land = mix(land, vec3(0.56, 0.29, 0.21) * strataBand, cliffMask * 0.88);
      } else {
        float westOasis = (1.0 - smoothstep(0.39, 0.44, vUv.x)) * (1.0 - smoothstep(0.24, 0.45, h));
        vec3 oasisField = mix(vec3(0.19, 0.32, 0.15), vec3(0.33, 0.36, 0.19), fieldPatch * 0.42);
        vec3 duneLow = mix(vec3(0.52, 0.42, 0.28), oasisField, westOasis * 0.86);
        float sandRipple = 0.97 + 0.03 * sin(vWorldPos.x * 92.0 + vWorldPos.y * 40.0);
        land = mix(duneLow, vec3(0.64, 0.52, 0.35), smoothstep(0.05, 0.34, h)) * sandRipple;
        land = mix(land, vec3(0.75, 0.62, 0.44), smoothstep(0.34, 0.68, h));
        land = mix(land, vec3(0.84, 0.74, 0.58), smoothstep(0.68, 0.95, h));
        land = mix(land, vec3(0.47, 0.36, 0.26) * strataBand, cliffMask * 0.84);
      }

      float micro = sin(vWorldPos.x * 110.0 + vWorldPos.y * 84.0) * cos(vWorldPos.y * 116.0 - vWorldPos.x * 74.0);
      land += vec3(micro * 0.009);

      if (road > 0.02) {
        vec3 roadCol = abs(uBattleCode - 5.0) < 0.2 ? vec3(0.74, 0.66, 0.50) : vec3(0.69, 0.60, 0.44);
        land = mix(land, roadCol, smoothstep(0.12, 0.68, road) * 0.80);
      }

      bool isWinterMap = abs(uBattleCode - 3.0) < 0.2 || abs(uBattleCode - 7.0) < 0.2;
      if (uShowHex > 0.5) {
        float hexLine = smoothstep(0.932, 0.985, hDist);
        float terrainFade = (1.0 - smoothstep(0.26, 0.55, slope)) * (1.0 - smoothstep(0.62, 0.86, h)) * (1.0 - water * 0.86);
        vec3 hexTint = isWinterMap ? vec3(0.22, 0.28, 0.34) : vec3(0.86, 0.80, 0.64);
        float hexStrength = isWinterMap ? 0.22 : 0.25;
        land = mix(land, hexTint, hexLine * hexStrength * terrainFade);
      }

      if (uShowCombat > 0.5 && water < 0.48 && (uRedCount > 0 || uBlueCount > 0)) {
        float redInf = 0.0;
        float blueInf = 0.0;
        for (int i = 0; i < 8; i++) {
          if (i < uRedCount) {
            float d = length(hCenter - uRedUnits[i]);
            redInf += exp(-d * d * 10.5);
          }
          if (i < uBlueCount) {
            float d = length(hCenter - uBlueUnits[i]);
            blueInf += exp(-d * d * 10.5);
          }
        }
        float net = redInf - blueInf;
        float maxInf = max(redInf, blueInf);
        if (maxInf > 0.20 && abs(net) > 0.08) {
          bool isRedHex = net > 0.0;
          vec3 outerC = isRedHex ? mix(uAccentColor, vec3(0.82, 0.19, 0.15), 0.55) : mix(uOpposingColor, vec3(0.20, 0.46, 0.76), 0.55);
          vec3 innerC = isRedHex ? vec3(0.96, 0.83, 0.48) : vec3(0.84, 0.92, 0.99);
          float outerBand = smoothstep(0.89, 0.96, hDist);
          float innerBand = smoothstep(0.81, 0.87, hDist) * (1.0 - smoothstep(0.88, 0.93, hDist));
          land = mix(land, outerC, 0.11);
          land = mix(land, innerC, innerBand * 0.56);
          land = mix(land, outerC, outerBand * 0.74);
        }
      }

      if (length(vWorldPos.xy - uSelectedHex) < 0.064) {
        float selRing = smoothstep(0.79, 0.95, hDist);
        float pulse = 0.76 + 0.24 * sin(uTime * 4.0);
        land = mix(land, vec3(0.97, 0.85, 0.48), (0.14 + selRing * 0.80) * pulse);
      }

      vec3 wShallow = uColorWater;
      vec3 wDeep = uColorWaterDeep;
      if (abs(uBattleCode - 1.0) < 0.2) {
        float isWuOrYangtze = max(smoothstep(0.72, 0.78, vUv.y) * smoothstep(0.32, 0.42, vUv.x), 1.0 - smoothstep(0.08, 0.14, vUv.y));
        wShallow = mix(vec3(0.62, 0.34, 0.24), vec3(0.20, 0.42, 0.52), isWuOrYangtze);
        wDeep    = mix(vec3(0.40, 0.19, 0.14), vec3(0.10, 0.23, 0.33), isWuOrYangtze);
      } else if (abs(uBattleCode - 2.0) < 0.2) {
        float isCanal = smoothstep(0.39, 0.46, vUv.y);
        wShallow = mix(vec3(0.68, 0.51, 0.27), vec3(0.22, 0.43, 0.52), isCanal);
        wDeep    = mix(vec3(0.46, 0.33, 0.16), vec3(0.11, 0.25, 0.34), isCanal);
      } else if (abs(uBattleCode - 3.0) < 0.2) {
        float isSea = smoothstep(0.60, 0.72, vUv.y);
        wShallow = mix(vec3(0.66, 0.84, 0.95), vec3(0.18, 0.39, 0.54), isSea);
        wDeep    = mix(vec3(0.44, 0.67, 0.84), vec3(0.08, 0.20, 0.33), isSea);
      } else if (abs(uBattleCode - 7.0) < 0.2) {
        wShallow = vec3(0.58, 0.76, 0.89);
        wDeep    = vec3(0.24, 0.44, 0.62);
      } else if (abs(uBattleCode - 6.0) < 0.2) {
        wShallow = vec3(0.16, 0.52, 0.64);
        wDeep    = vec3(0.07, 0.27, 0.41);
      } else {
        wShallow = vec3(0.22, 0.45, 0.56);
        wDeep    = vec3(0.10, 0.24, 0.36);
      }

      vec3 waterCol = mix(wShallow, wDeep, smoothstep(0.32, 0.94, water));
      float ripple = sin(vWorldPos.x * 40.0 + uTime * 1.5) * cos(vWorldPos.y * 34.0 - uTime * 1.1) * 0.032;
      float shoreline = smoothstep(0.10, 0.32, water) * (1.0 - smoothstep(0.32, 0.64, water));
      vec3 baseCol = mix(land, waterCol + ripple, smoothstep(0.14, 0.54, water));
      baseCol += vec3(0.86, 0.82, 0.74) * shoreline * 0.56;

      float diff = max(dot(N, L), 0.0);
      float fill = max(dot(N, normalize(vec3(-0.65, -0.45, 0.55))), 0.0) * 0.32;
      float ao = 0.56 + 0.44 * smoothstep(0.0, 0.48, h);
      vec3 sunTint = isWinterMap ? vec3(1.14, 1.16, 1.22) : vec3(1.18, 1.09, 0.94);
      vec3 skyTint = isWinterMap ? vec3(0.58, 0.69, 0.82) : vec3(0.54, 0.65, 0.76);
      vec3 lit = baseCol * (skyTint * 0.38 + sunTint * diff * 0.95 + skyTint * fill) * ao;

      vec3 H = normalize(L + V);
      float spec = pow(max(dot(N, H), 0.0), 34.0);
      lit += vec3(0.95, 0.90, 0.78) * spec * (water * 0.86 + 0.03);

      float camDist = length(uEyePos - vWorldPos);
      lit = mix(lit, vec3(0.64, 0.70, 0.77), smoothstep(3.0, 6.2, camDist) * 0.20);

      if (uShowClouds > 0.5) {
        float ex = max(0.0, abs(vUv.x - 0.5) - 0.37) / 0.13;
        float ey = max(0.0, abs(vUv.y - 0.50) - 0.36) / 0.14;
        float rad = length((vUv - vec2(0.50, 0.50)) * vec2(1.04, 1.10));
        float baseFog = clamp(max(max(ex, ey), smoothstep(0.45, 0.57, rad)), 0.0, 1.0);

        if (baseFog > 0.005) {
          float c1 = 0.5 + 0.5 * sin(vWorldPos.x * 5.8 + uTime * 0.16) * cos(vWorldPos.y * 5.2 - uTime * 0.12);
          float c2 = 0.5 + 0.5 * sin(vWorldPos.x * 12.5 - uTime * 0.22 + c1 * 2.0) * cos(vWorldPos.y * 11.4 + uTime * 0.15);
          float puff = 0.62 * c1 + 0.38 * c2;
          float cloudMask = smoothstep(0.08, 0.68, baseFog + (puff - 0.45) * 0.26);
          float cloudShadow = smoothstep(0.02, 0.26, baseFog) * (1.0 - cloudMask);
          lit *= 1.0 - cloudShadow * 0.30;
          vec3 cloudLit = abs(uBattleCode - 6.0) < 0.2 ? vec3(0.97, 0.95, 0.91) : vec3(0.95, 0.96, 0.98);
          vec3 cloudShd = abs(uBattleCode - 6.0) < 0.2 ? vec3(0.79, 0.77, 0.74) : vec3(0.73, 0.78, 0.84);
          vec3 cloudCol = mix(cloudShd, cloudLit, smoothstep(0.28, 0.82, puff));
          lit = mix(lit, cloudCol, cloudMask);
        }
      }

      lit = lit / (vec3(1.0) + lit * 0.14);
      gl_FragColor = vec4(lit, 1.0);
      return;
    }

    // 游戏风
    vec3 land = mix(uColorLow, uColorMid, smoothstep(0.05, 0.34, h));
    land = mix(land, uColorHigh, smoothstep(0.34, 0.66, h));
    land = mix(land, uColorPeak, smoothstep(0.66, 0.94, h));
    land = mix(land, uColorRock, smoothstep(0.14, 0.44, slope) * 0.68);

    float strataBand = 0.85 + 0.15 * sin(h * 135.0 + vWorldPos.x * 22.0);
    float cliffMask = smoothstep(0.13, 0.38, slope);
    if (abs(uBattleCode - 1.0) < 0.2) {
      vec2 uv = vWorldPos.xy;
      float patchwork=brush(uv*16.0);
      float textureDetail=brush(uv*90.0)*.62+brush(uv*231.0)*.38;
      vec3 grass=mix(vec3(.15,.34,.23),vec3(.68,.65,.32),patchwork*.88+h*.18);
      float fields=(1.0-smoothstep(.04,.19,slope))*(1.0-smoothstep(.27,.49,h))*smoothstep(.25,.55,patchwork);
      float bund=smoothstep(.65,.94,fract(h*37.0+patchwork*.8));
      grass=mix(grass,mix(vec3(.77,.65,.27),vec3(.44,.48,.19),bund),fields*.88);
      vec3 stone=mix(vec3(.35,.29,.21),vec3(.85,.76,.53),textureDetail);
      float rocky=smoothstep(.18,.58,slope+textureDetail*.15)+smoothstep(.67,.94,h)*.42;
      land=mix(grass,stone,clamp(rocky,0.0,1.0))*(.84+.32*textureDetail);
      land=mix(land,vec3(.82,.71,.46),smoothstep(.035,.22,water)*.84);
    } else if (abs(uBattleCode - 6.0) < 0.2) {
      float westOasis = (1.0 - smoothstep(0.39, 0.44, vUv.x)) * (1.0 - smoothstep(0.24, 0.45, h));
      vec3 duneLow  = mix(vec3(0.45, 0.35, 0.22), vec3(0.19, 0.33, 0.16), westOasis * 0.82);
      vec3 duneMid  = vec3(0.62, 0.49, 0.32);
      vec3 duneHigh = vec3(0.75, 0.61, 0.42);
      vec3 dunePeak = vec3(0.85, 0.74, 0.56);
      float sandRipple = 0.96 + 0.04 * sin(vWorldPos.x * 95.0 + vWorldPos.y * 42.0);
      land = mix(duneLow, duneMid, smoothstep(0.05, 0.34, h)) * sandRipple;
      land = mix(land, duneHigh, smoothstep(0.34, 0.68, h));
      land = mix(land, dunePeak, smoothstep(0.68, 0.95, h));
      land = mix(land, vec3(0.48, 0.35, 0.24) * strataBand, cliffMask * 0.84);
    } else {
      land = boostSat(land, 1.16) * 1.06;
      land = mix(land, uColorRock * strataBand, cliffMask * 0.82);
      if (abs(uBattleCode - 4.0) < 0.2) {
        float beachBand = smoothstep(0.32, 0.44, vUv.y) * (1.0 - smoothstep(0.44, 0.50, vUv.y)) * smoothstep(0.02, 0.28, water + (0.18 - h));
        land = mix(land, vec3(0.78, 0.70, 0.50), clamp(beachBand, 0.0, 1.0) * 0.65);
      } else if (abs(uBattleCode - 7.0) < 0.2) {
        float urbanRubble = 1.0 - smoothstep(0.03, 0.11, length(vUv - vec2(0.655, 0.455)));
        land = mix(land, vec3(0.24, 0.23, 0.25), urbanRubble * 0.62 * (1.0 - water));
      } else if (abs(uBattleCode - 9.0) < 0.2) {
        land = mix(land, vec3(0.58, 0.27, 0.19) * strataBand, cliffMask * 0.86);
      }
    }

    float microG = sin(vWorldPos.x * 110.0 + vWorldPos.y * 84.0) * cos(vWorldPos.y * 116.0 - vWorldPos.x * 74.0);
    land += vec3(microG * 0.010);

    if (uSnowLevel < 2.0) {
      float snow = smoothstep(uSnowLevel - 0.10, uSnowLevel + 0.14, h - slope * 0.42);
      land = mix(land, vec3(0.84, 0.90, 0.96), snow * 0.92);
    }

    if (road > 0.02) {
      land = mix(land, vec3(0.84, 0.70, 0.46) * 0.96, smoothstep(0.10, 0.68, road) * 0.92);
    }

    float subtleTer = fract(h * 16.0);
    float terLine = 1.0 - smoothstep(0.0, 0.035, min(subtleTer, 1.0 - subtleTer));
    land = mix(land, land * 0.87, terLine * 0.10 * (1.0 - water));

    vec3 wShallow = uColorWater;
    vec3 wDeep = uColorWaterDeep;
    if (abs(uBattleCode - 1.0) < 0.2) {
      float isWujiangOrYangtze = max(smoothstep(0.72, 0.78, vUv.y) * smoothstep(0.32, 0.42, vUv.x), 1.0 - smoothstep(0.08, 0.14, vUv.y));
      wShallow = mix(vec3(.35,.82,.71),vec3(.43,.74,.77),isWujiangOrYangtze);
      wDeep = mix(vec3(.07,.46,.47),vec3(.10,.36,.48),isWujiangOrYangtze);
    } else if (abs(uBattleCode - 2.0) < 0.2) {
      float isCanal = smoothstep(0.39, 0.46, vUv.y);
      wShallow = mix(vec3(0.72, 0.54, 0.28), vec3(0.25, 0.46, 0.54), isCanal);
      wDeep    = mix(vec3(0.49, 0.35, 0.16), vec3(0.13, 0.28, 0.36), isCanal);
    } else if (abs(uBattleCode - 3.0) < 0.2) {
      float isSea = smoothstep(0.60, 0.72, vUv.y);
      wShallow = mix(vec3(0.64, 0.83, 0.95), vec3(0.18, 0.40, 0.56), isSea);
      wDeep    = mix(vec3(0.42, 0.66, 0.84), vec3(0.07, 0.19, 0.32), isSea);
    } else if (abs(uBattleCode - 7.0) < 0.2) {
      wShallow = vec3(0.58, 0.77, 0.90);
      wDeep    = vec3(0.22, 0.42, 0.60);
    } else if (abs(uBattleCode - 6.0) < 0.2) {
      wShallow = vec3(0.17, 0.54, 0.66);
      wDeep    = vec3(0.07, 0.28, 0.43);
    } else {
      wShallow = vec3(0.24, 0.47, 0.58);
      wDeep    = vec3(0.10, 0.25, 0.37);
    }

    vec3 waterCol = mix(wShallow, wDeep, smoothstep(0.32, 0.94, water));
    float ripple = sin(vWorldPos.x * 36.0 + uTime * 1.6) * cos(vWorldPos.y * 32.0 - uTime * 1.2) * 0.042;
    float shoreline = smoothstep(0.10, 0.34, water) * (1.0 - smoothstep(0.34, 0.68, water));
    float foamWave = 0.68 + 0.32 * sin(uTime * 2.4 + water * 20.0 + vWorldPos.x * 18.0);
    if (water > 0.2) {
      float rapids = smoothstep(0.46, 0.92, sin(vWorldPos.x * 48.0 - vWorldPos.y * 42.0 + uTime * 1.8) * cos(vWorldPos.y * 54.0 + uTime * 0.9));
      waterCol = mix(waterCol, vec3(0.94, 0.91, 0.87), rapids * 0.24);
    }
    vec3 baseCol = mix(land, waterCol + ripple, smoothstep(0.14, 0.54, water));
    baseCol += vec3(0.92, 0.88, 0.82) * foamWave * shoreline * 0.82;

    float diff = max(dot(N, L), 0.0);
    float fill = max(dot(N, normalize(vec3(-0.65, -0.45, 0.55))), 0.0) * 0.32;
    float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0) * (0.26 + 0.42 * h);
    float ao = 0.54 + 0.46 * smoothstep(0.0, 0.50, h);
    float crDiff = mix(diff, smoothstep(0.08, 0.84, diff), 0.42);
    bool isWinterGame = abs(uBattleCode - 3.0) < 0.2 || abs(uBattleCode - 7.0) < 0.2;
    vec3 crSun = isWinterGame ? vec3(1.14, 1.16, 1.22) : vec3(1.22, 1.11, 0.93);
    vec3 crSky = isWinterGame ? vec3(0.56, 0.68, 0.82) : vec3(0.52, 0.62, 0.66);
    vec3 lit = baseCol * (crSky * 0.42 + crSun * crDiff * 0.98 + crSky * fill) * ao;
    lit += vec3(0.46, 0.44, 0.38) * rim * (1.0 - water * 0.45);

    float mistScale = abs(uBattleCode - 6.0) < 0.2 ? 0.07 : 0.18;
    float mistNoise = 0.5 + 0.5 * sin(vWorldPos.x * 4.2 + uTime * 0.24) * cos(vWorldPos.y * 3.6 - uTime * 0.18);
    float valleyMist = (1.0 - smoothstep(0.08, 0.42, h)) * (1.0 - water * 0.75) * smoothstep(0.38, 0.88, mistNoise);
    lit = mix(lit, vec3(0.88, 0.88, 0.85), valleyMist * mistScale);

    vec3 H = normalize(L + V);
    float spec = pow(max(dot(N, H), 0.0), 28.0);
    lit += vec3(0.82, 0.92, 1.0) * spec * (water * 0.82 + 0.05);

    if (abs(uBattleCode-1.0)<.2) {
      float sun=clamp(length(vNormal),.56,1.0);
      vec3 daylight=vec3(.38,.47,.54)+vec3(1.05,.92,.66)*diff*sun;
      lit=land*daylight*(.9+.15*h)+vec3(.09,.10,.08)*rim;
      if(water>.01){
        float wave=brush(vWorldPos.xy*vec2(74.0,205.0)+vec2(.55,-2.5)*uTime);
        vec3 flow=waterCol+vec3(.7,.90,.83)*smoothstep(.72,.96,wave)*.36+ripple;
        lit=mix(lit,flow*(.76+.24*sun),smoothstep(.22,.44,water));
        lit+=vec3(.32,.43,.38)*shoreline*(.25+.75*wave);
      }
    }

    if (uShowCombat > 0.5 && (uRedCount > 0 || uBlueCount > 0)) {
      float redInf = 0.0;
      float blueInf = 0.0;
      for (int i = 0; i < 8; i++) {
        if (i < uRedCount) {
          float d = length(vWorldPos.xy - uRedUnits[i]);
          redInf += exp(-d * d * 7.8);
        }
        if (i < uBlueCount) {
          float d = length(vWorldPos.xy - uBlueUnits[i]);
          blueInf += exp(-d * d * 7.8);
        }
      }
      float totalInf = redInf + blueInf;
      if (totalInf > 0.14) {
        float redDom = smoothstep(0.06, 0.55, redInf - blueInf) * smoothstep(0.14, 0.65, redInf);
        float blueDom = smoothstep(0.06, 0.55, blueInf - redInf) * smoothstep(0.14, 0.65, blueInf);
        float tintStr = (abs(uBattleCode-1.0)<.2 ? .11 : .24) * (1.0 - water * 0.65);
        vec3 redCol = uAccentColor * 1.15;
        vec3 blueCol = uOpposingColor * 1.15;
        lit = mix(lit, mix(lit, redCol, 0.68), redDom * tintStr);
        lit = mix(lit, mix(lit, blueCol, 0.68), blueDom * tintStr);

        float contest = min(redInf, blueInf);
        float seam = (1.0 - smoothstep(0.0, 0.22, abs(redInf - blueInf))) * smoothstep(0.08, 0.34, contest);
        float seamPulse = 0.65 + 0.35 * sin(uTime * 4.2 + (vWorldPos.x - vWorldPos.y) * 18.0);
        lit += vec3(1.0, 0.62, 0.22) * seam * seamPulse * 0.58 * (1.0 - water * 0.5);
      }
    }

    float dist = length(uEyePos - vWorldPos);
    lit = mix(lit, uFogColor * 1.35, smoothstep(3.2, 6.4, dist) * 0.16);
    lit = lit / (vec3(1.0) + lit * 0.20);
    gl_FragColor = vec4(lit, 1.0);
  }
`;

const SKIRT_VS = `
  attribute vec3 aPos;
  attribute float aShade;
  uniform mat4 uMvp;
  varying float vShade;
  varying float vZ;
  void main() {
    vShade = aShade;
    vZ = aPos.z;
    gl_Position = uMvp * vec4(aPos, 1.0);
  }
`;

const SKIRT_FS = `
  precision mediump float;
  varying float vShade;
  varying float vZ;
  uniform vec3 uSkirtTop;
  uniform vec3 uSkirtBottom;
  void main() {
    float t = smoothstep(-0.22, 0.28, vZ);
    // 全战役统一无木框、无金属描边，采用纯粹深色岩层地质自然切面
    vec3 col = mix(uSkirtBottom, uSkirtTop, t) * vShade;
    float strata = smoothstep(0.90, 1.0, abs(sin(vZ * 58.0)));
    col += vec3(0.042) * strata;
    gl_FragColor = vec4(col, 1.0);
  }
`;

// 带渐进生长与 V 形脉冲波的三维态势大箭头着色器
const RIBBON_VS = `
  attribute vec3 aPos;
  attribute vec3 aUv; // x: along (0..len), y: across (-1..1), z: normT (0..1)
  uniform mat4 uMvp;
  varying vec3 vUv;
  void main() {
    vUv = aUv;
    gl_Position = uMvp * vec4(aPos, 1.0);
  }
`;

const RIBBON_FS = `
  precision mediump float;
  varying vec3 vUv;
  uniform vec3 uColor;
  uniform float uAlpha;
  uniform float uTime;
  uniform float uDashScale;
  uniform float uSpeed;
  uniform float uProgress;
  uniform float uHasArrow;
  void main() {
    if (vUv.z > uProgress + 0.004) discard;
    float across = 1.0 - abs(vUv.y);

    // 生长动画进行中：最前端自动收尖为锐利矛头，时刻指示推进方向
    if (uHasArrow > 0.5 && uProgress < 0.96 && vUv.z > uProgress - 0.085) {
      float frontSpan = max(0.001, (uProgress - vUv.z) / 0.085);
      if (abs(vUv.y) > frontSpan) discard;
      float spearRim = 1.0 - smoothstep(0.0, 0.28, frontSpan - abs(vUv.y));
      vec3 spearCol = mix(uColor * 1.12, vec3(1.0, 0.97, 0.88), 0.35 + spearRim * 0.55);
      gl_FragColor = vec4(spearCol, min(1.0, uAlpha * 1.08));
      return;
    }

    // 末端实体几何三角箭簇（vUv.z >= 0.845）：实心锐利轮廓 + 亮白描边，绝不虚化发散
    if (uHasArrow > 0.5 && vUv.z >= 0.845) {
      float headEdge = smoothstep(0.0, 0.08, across);
      if (headEdge <= 0.01) discard;
      float neckEdge = 1.0 - smoothstep(0.845, 0.868, vUv.z);
      float outerRim = (1.0 - smoothstep(0.08, 0.28, across)) * headEdge;
      float rim = max(outerRim, neckEdge * step(0.38, abs(vUv.y)));
      vec3 headCol = mix(uColor * 1.10, vec3(1.0, 0.97, 0.88), 0.18 + rim * 0.72);
      gl_FragColor = vec4(headCol, headEdge * min(1.0, uAlpha * 1.12));
      return;
    }

    // 箭杆主体：双侧清晰边线 + 沿运动方向排列的高对比 V 形方向纹（>>>），静态或暂停时同样一眼辨明去向
    float bodyEdge = smoothstep(0.0, 0.14, across);
    if (bodyEdge <= 0.01) discard;
    if (uHasArrow > 0.5) {
      float sideRail = smoothstep(0.04, 0.15, across) * (1.0 - smoothstep(0.15, 0.30, across));
      float chevCoord = fract(vUv.x * uDashScale - abs(vUv.y) * 0.68 - uTime * uSpeed);
      float chevron = smoothstep(0.50, 0.68, chevCoord) * (1.0 - smoothstep(0.82, 0.95, chevCoord));
      vec3 col = mix(uColor, vec3(1.0, 0.97, 0.88), chevron * 0.68 + sideRail * 0.42);
      float alpha = bodyEdge * (0.52 + chevron * 0.46 + sideRail * 0.32) * uAlpha;
      gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.98));
      return;
    }

    // 防御圈/包围圈光环与无箭头辅助线
    float edgeGlow = smoothstep(0.0, 0.42, across);
    float wave = smoothstep(0.18, 0.85, fract(vUv.x * uDashScale - uTime * uSpeed));
    vec3 col = mix(uColor, vec3(1.0, 0.97, 0.88), wave * 0.22);
    gl_FragColor = vec4(col, edgeGlow * (0.56 + 0.44 * wave) * uAlpha);
  }
`;

// 三维粒子与微缩林木（0 = 飘雪, 1 = 战火火星, 2 = 微缩松林, 3 = 茂密阔叶山林）
const PARTICLE_VS = `
  precision mediump float;
  attribute vec3 aSeed; // x, y, z/phase
  attribute float aKind; // 0 = snow, 1 = ember, 2 = tree, 3 = lush broadleaf tree
  uniform mat4 uMvp;
  uniform float uTime;
  uniform float uPointScale;
  uniform float uGameMode;
  varying float vAlpha;
  varying float vKind;
  void main() {
    vKind = aKind;
    vec3 pos = aSeed;
    if (aKind < 0.5) {
      float fall = fract(aSeed.z - uTime * 0.12);
      pos.x = aSeed.x + sin(uTime * 0.9 + aSeed.z * 18.0) * 0.08;
      pos.y = aSeed.y + cos(uTime * 0.7 + aSeed.x * 9.0) * 0.06;
      pos.z = 0.04 + fall * 0.78;
      vAlpha = sin(fall * 3.14159) * 0.72;
      gl_PointSize = 3.2 * uPointScale;
    } else if (aKind < 1.5) {
      float stagger = fract(sin(aSeed.x * 127.1 + aSeed.y * 311.7) * 43758.5453);
      float rise = fract(stagger + uTime * 0.42);
      pos = vec3(
        aSeed.x + sin(uTime * 3.1 + stagger * 28.0) * 0.036 * rise,
        aSeed.y + cos(uTime * 2.5 + stagger * 21.0) * 0.036 * rise,
        aSeed.z + rise * 0.28
      );
      vAlpha = (1.0 - rise) * 0.94;
      gl_PointSize = (5.2 - rise * 2.4) * uPointScale;
    } else {
      // 全战役文明5风格自然微缩森林群落
      float sizeVar = 0.84 + 0.40 * fract(sin(aSeed.x * 91.7 + aSeed.y * 173.3) * 43758.5);
      pos = vec3(aSeed.x, aSeed.y, aSeed.z + 0.011);
      vAlpha = 0.94;
      gl_PointSize = 11.8 * sizeVar * uPointScale;
    }
    gl_Position = uMvp * vec4(pos, 1.0);
  }
`;

const PARTICLE_FS = `
  precision mediump float;
  varying float vAlpha;
  varying float vKind;
  uniform float uSnowLevel;
  uniform mediump float uGameMode;
  void main() {
    if (vAlpha <= 0.01) discard;
    if (vKind > 1.5) {
      vec2 p = gl_PointCoord;
      if (vKind > 2.5) {
        vec2 d1 = (p - vec2(0.50, 0.44)) * vec2(1.05, 1.22);
        vec2 d2 = (p - vec2(0.34, 0.58)) * vec2(1.35, 1.45);
        vec2 d3 = (p - vec2(0.66, 0.58)) * vec2(1.35, 1.45);
        float m = min(length(d1), min(length(d2), length(d3)));
        if (m > 0.44) discard;
        float shade = (1.0 - smoothstep(0.20, 0.75, p.y)) * 0.65 + (1.0 - smoothstep(0.25, 0.68, p.x)) * 0.35;
        vec3 darkLeaf = vec3(0.09, 0.20, 0.08);
        vec3 litLeaf  = vec3(0.29, 0.46, 0.19);
        gl_FragColor = vec4(mix(darkLeaf, litLeaf, shade), vAlpha);
        return;
      }
      // 针叶松树剪影（双层松冠 + 树干）
      float cx = abs(p.x - 0.5);
      bool topCone = p.y >= 0.08 && p.y <= 0.52 && cx < (p.y - 0.08) * 0.68;
      bool botCone = p.y >= 0.36 && p.y <= 0.80 && cx < (p.y - 0.32) * 0.85;
      bool trunk = p.y > 0.80 && p.y <= 0.95 && cx < 0.09;
      if (!topCone && !botCone && !trunk) discard;
      if (trunk) {
        gl_FragColor = vec4(0.28, 0.19, 0.12, vAlpha);
        return;
      }
      float litSide = smoothstep(0.35, 0.72, 1.0 - p.x);
      vec3 pineDark = uSnowLevel < 2.0 ? vec3(0.14, 0.30, 0.28) : vec3(0.10, 0.26, 0.12);
      vec3 pineLit = uSnowLevel < 2.0 ? vec3(0.76, 0.89, 0.96) : vec3(0.27, 0.48, 0.20);
      vec3 col = mix(pineDark, pineLit, litSide * 0.75 + (topCone ? 0.22 : 0.0));
      gl_FragColor = vec4(col, vAlpha);
      return;
    }
    vec2 c = gl_PointCoord - 0.5;
    float r = length(c);
    if (r > 0.5) discard;
    float soft = 1.0 - smoothstep(0.15, 0.5, r);
    vec3 col = vKind < 0.5 ? vec3(0.90, 0.96, 1.0) : mix(vec3(1.0, 0.42, 0.12), vec3(1.0, 0.90, 0.55), soft);
    gl_FragColor = vec4(col, soft * vAlpha);
  }
`;

// 真实 3D 挤出微缩城池/关隘建筑模型着色器
const FORT_VS = `
  attribute vec3 aPos;
  attribute vec3 aColor;
  attribute float aShade;
  uniform mat4 uMvp;
  uniform vec3 uOffset;
  uniform float uWind;
  uniform float uSize;
  varying vec3 vColor;
  varying float vShade;
  void main() {
    vColor = aColor;
    vShade = aShade;
    vec3 p = aPos;
    if (uSize > 0.0) {
      if (p.z > .042) p.y += .14*p.x*sin(uWind-p.x*97.0);
      p *= uSize;
    }
    gl_Position = uMvp * vec4(p+uOffset,1.0);
  }
`;

const FORT_FS = `
  precision mediump float;
  varying vec3 vColor;
  varying float vShade;
  void main() {
    gl_FragColor = vec4(vColor * vShade, 1.0);
  }
`;

// 真实 3D 抛物线弹道（箭雨 / 霹雳车巨石 / 炮火曳光弹弧线）着色器
const ARC_VS = `
  attribute vec3 aPos;
  attribute vec3 aMeta; // x: t (0..1), y: seedPhase, z: across (-1..1)
  uniform mat4 uMvp;
  varying vec3 vMeta;
  void main() {
    vMeta = aMeta;
    gl_Position = uMvp * vec4(aPos, 1.0);
  }
`;

const ARC_FS = `
  precision mediump float;
  varying vec3 vMeta;
  uniform vec3 uColor;
  uniform float uTime;
  void main() {
    float t = vMeta.x;
    float phase = fract(uTime * 0.62 + vMeta.y);
    // 亮曳光弹头 + 拖尾渐隐弧线
    float distBehind = phase - t;
    float trail = (distBehind >= 0.0 && distBehind < 0.34)
      ? pow(1.0 - distBehind / 0.34, 1.8)
      : 0.0;
    float baseGuide = 0.09 * sin(t * 3.14159);
    float across = 1.0 - abs(vMeta.z);
    float core = smoothstep(0.0, 0.6, across);
    float head = exp(-pow((t - phase) * 26.0, 2.0));
    float intensity = (trail * 0.92 + head * 1.45 + baseGuide) * core;
    if (intensity < 0.02) discard;
    vec3 col = mix(uColor, vec3(1.0, 0.98, 0.85), clamp(head + trail * 0.45, 0.0, 1.0));
    gl_FragColor = vec4(col, clamp(intensity, 0.0, 0.98));
  }
`;

function compileShader(gl, type, src) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(sh);
    gl.deleteShader(sh);
    throw new Error("WebGL shader error: " + info);
  }
  return sh;
}

function createProgram(gl, vsSrc, fsSrc) {
  const prog = gl.createProgram();
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    throw new Error("WebGL link error: " + gl.getProgramInfoLog(prog));
  }
  return prog;
}

/* ---------------- 主引擎类：Terrain3DEngine ---------------- */

export class Terrain3DEngine {
  constructor(canvas) {
    this.canvas = canvas;
    this.gl = null;
    this.ready = false;
    this.profile = null;
    this.heightGrid = null;
    this.waterGrid = null;
    this.roadGrid = null;
    this.mvp = new Float32Array(16);
    this.eyePos = [0, -2.2, 1.6];
    this.width = 880;
    this.height = 720;
    this.dpr = 1;
    this.ribbons = [];
    this.rings = [];
    this.combatArcs = [];
    this.terrainBuf = null;
    this.skirtBuf = null;
    this.fortBuf = null;
    this.unitModelBuf = null;
    this.particleBuf = null;
    this.particleCount = 0;
    this.renderStyle = "civ5"; // "civ5"（文明5写实六角云海风） | "game"（纯净自然地形）
    this.showHex = true;
    this.showClouds = true;
    this.selectedHex = null;
    this.hexTiles = [];
    this.redUnitsFlat = new Float32Array(16);
    this.blueUnitsFlat = new Float32Array(16);
    this.redUnitCount = 0;
    this.blueUnitCount = 0;
    this.accentColor = [0.88, 0.30, 0.24];
    this.opposingColor = [0.46, 0.65, 0.78];

    if (!canvas) return;
    const gl =
      canvas.getContext("webgl", { antialias: true, alpha: true, premultipliedAlpha: false }) ||
      canvas.getContext("webgl", { alpha: true, premultipliedAlpha: false }) ||
      canvas.getContext("experimental-webgl", { alpha: true, premultipliedAlpha: false });
    if (!gl) {
      console.warn("[Terrain3D] WebGL context unavailable, falling back to CSS 3D");
      return;
    }
    this.gl = gl;

    try {
      this.terrainProg = createProgram(gl, TERRAIN_VS, TERRAIN_FS);
      this.skirtProg = createProgram(gl, SKIRT_VS, SKIRT_FS);
      this.ribbonProg = createProgram(gl, RIBBON_VS, RIBBON_FS);
      this.particleProg = createProgram(gl, PARTICLE_VS, PARTICLE_FS);
      this.fortProg = createProgram(gl, FORT_VS, FORT_FS);
      this.arcProg = createProgram(gl, ARC_VS, ARC_FS);
      this.ready = true;
    } catch (err) {
      console.error("[Terrain3D] WebGL shader/program init failed:", err?.message || String(err));
      this.ready = false;
    }
  }

  mapToWorldXY(x, y) {
    return [(x / MAP_W - 0.5) * WORLD_W, -(y / MAP_H - 0.5) * WORLD_H];
  }

  worldToMapXY(wx, wy) {
    return [(wx / WORLD_W + 0.5) * MAP_W, (-wy / WORLD_H + 0.5) * MAP_H];
  }

  snapToHexCenter(wx, wy) {
    const px = wx / HEX_R;
    const py = wy / HEX_R;
    const q = 0.57735027 * px - 0.33333333 * py;
    const r = 0.66666667 * py;
    const s = -q - r;
    let rq = Math.round(q);
    let rr = Math.round(r);
    const rs = Math.round(s);
    const dq = Math.abs(rq - q);
    const dr = Math.abs(rr - r);
    const ds = Math.abs(rs - s);
    if (dq > dr && dq > ds) rq = -rr - rs;
    else if (dr > ds) rr = -rq - rs;
    return {
      q: rq,
      r: rr,
      wx: Math.sqrt(3) * (rq + rr * 0.5) * HEX_R,
      wy: 1.5 * rr * HEX_R
    };
  }

  sampleElevation(x, y) {
    const { gridX: cols, gridY: rows } = this;
    if (!this.heightGrid || !this.profile) return 0;
    const gx = Math.max(0, Math.min(cols - 1, (x / MAP_W) * (cols - 1)));
    const gy = Math.max(0, Math.min(rows - 1, (y / MAP_H) * (rows - 1)));
    const ix = Math.min(cols - 2, Math.floor(gx));
    const iy = Math.min(rows - 2, Math.floor(gy));
    const fx = gx - ix;
    const fy = gy - iy;
    const idx = (c, r) => r * cols + c;
    const h00 = this.heightGrid[idx(ix, iy)];
    const h10 = this.heightGrid[idx(ix + 1, iy)];
    const h01 = this.heightGrid[idx(ix, iy + 1)];
    const h11 = this.heightGrid[idx(ix + 1, iy + 1)];
    const h = h00 * (1 - fx) * (1 - fy) + h10 * fx * (1 - fy) + h01 * (1 - fx) * fy + h11 * fx * fy;
    return h * this.profile.heightScale;
  }

  loadBattle(battle) {
    if (!this.ready) return;
    this.battleId = battle.id;
    this.chishuiGame = battle.id === "chishui-1935" && this.renderStyle === "game";
    this.profile = getTerrainProfile(battle.id, this.chishuiGame);
    // Keep indices within WebGL 1 UNSIGNED_SHORT.
    this.gridX = this.chishuiGame ? 276 : GRID_X;
    this.gridY = this.chishuiGame ? 226 : GRID_Y;
    const { gridX: cols, gridY: rows } = this;
    const gl = this.gl;

    const count = cols * rows;
    this.heightGrid = new Float32Array(count);
    this.waterGrid = new Float32Array(count);
    this.roadGrid = new Float32Array(count);

    for (let r = 0; r < rows; r++) {
      const y = (r / (rows - 1)) * MAP_H;
      for (let c = 0; c < cols; c++) {
        const x = (c / (cols - 1)) * MAP_W;
        const s = this.profile.sample(x, y);
        const i = r * cols + c;
        this.heightGrid[i] = s.h;
        this.waterGrid[i] = s.water || 0;
        this.roadGrid[i] = s.road || 0;
      }
    }

    // 顶点布局：pos(3) + normal(3) + meta(3: h, water, road) + uv(2) = 11 floats
    const verts = new Float32Array(count * 11);
    const dxW = WORLD_W / (cols - 1);
    const dyW = WORLD_H / (rows - 1);
    const hs = this.profile.heightScale;

    for (let r = 0; r < rows; r++) {
      const v = r / (rows - 1);
      const wy = -(v - 0.5) * WORLD_H;
      for (let c = 0; c < cols; c++) {
        const u = c / (cols - 1);
        const wx = (u - 0.5) * WORLD_W;
        const i = r * cols + c;
        const h = this.heightGrid[i];
        const z = h * hs;

        const hL = this.heightGrid[r * cols + Math.max(0, c - 1)] * hs;
        const hR = this.heightGrid[r * cols + Math.min(cols - 1, c + 1)] * hs;
        const hU = this.heightGrid[Math.max(0, r - 1) * cols + c] * hs;
        const hD = this.heightGrid[Math.min(rows - 1, r + 1) * cols + c] * hs;

        const dzdx = (hR - hL) / (2 * dxW);
        const dzdy = (hU - hD) / (2 * dyW);
        let nx = -dzdx;
        let ny = -dzdy;
        let nz = 1.0;
        const nLen = Math.hypot(nx, ny, nz) || 1;
        nx /= nLen;
        ny /= nLen;
        nz /= nLen;

        const o = i * 11;
        verts[o] = wx;
        verts[o + 1] = wy;
        verts[o + 2] = z;
        // 将朝向日光的遮蔽量编码在法线长度中，避免逐帧采样高度图。
        let sun = 1;
        if (this.chishuiGame) {
          for (let k=1; k<=32; k++) {
            const row = r-Math.round(k*.58);
            if (row<0 || c+k>=cols) break;
            const rise = this.heightGrid[row*cols+c+k]*hs-z;
            sun = Math.min(sun,1-.42*smoothstep(.72,1.52,rise/(k*dxW)));
          }
        }
        verts[o + 3] = nx*sun;
        verts[o + 4] = ny*sun;
        verts[o + 5] = nz*sun;
        verts[o + 6] = h;
        verts[o + 7] = this.waterGrid[i];
        verts[o + 8] = this.roadGrid[i];
        verts[o + 9] = u;
        verts[o + 10] = v;
      }
    }

    const indices = new Uint16Array((cols - 1) * (rows - 1) * 6);
    let ptr = 0;
    for (let r = 0; r < rows - 1; r++) {
      for (let c = 0; c < cols - 1; c++) {
        const a = r * cols + c;
        const b = a + 1;
        const d = a + cols;
        const e = d + 1;
        indices[ptr++] = a;
        indices[ptr++] = d;
        indices[ptr++] = b;
        indices[ptr++] = b;
        indices[ptr++] = d;
        indices[ptr++] = e;
      }
    }

    if (this.terrainBuf) {
      gl.deleteBuffer(this.terrainBuf.vbo);
      gl.deleteBuffer(this.terrainBuf.ibo);
    }
    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);

    const ibo = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

    this.terrainBuf = { vbo, ibo, count: indices.length };
    this.selectedHex = null;
    this.buildLogicalHexGrid(battle);
    this.buildSkirt(hs);
  }

  buildLogicalHexGrid(battle) {
    this.hexTiles = [];
    const locs = battle?.mapConfig?.locations || [];
    const bId = battle?.id || "";
    for (let r = -12; r <= 12; r++) {
      for (let q = -16; q <= 16; q++) {
        const wx = Math.sqrt(3) * (q + r * 0.5) * HEX_R;
        const wy = 1.5 * r * HEX_R;
        if (Math.abs(wx) > WORLD_W * 0.52 || Math.abs(wy) > WORLD_H * 0.52) continue;
        const [mx, my] = this.worldToMapXY(wx, wy);
        const s = this.profile.sample(mx, my);
        let kind = "grass";
        if (s.water > 0.36) kind = "water";
        else if ((bId === "changjin-1950" || bId === "stalingrad-1942") && s.h > 0.34) kind = "snow";
        else if (bId === "sinai-1973" && mx > 410 && s.h < 0.56) kind = "desert";
        else if (s.h > 0.62) kind = "mountain";
        else if (s.h > 0.38) kind = "hill";
        else if (fbm(mx * 0.014, my * 0.014, (this.profile.seed || 100) + 55, 2) > 0.44 && !(bId === "sinai-1973" && mx > 390)) {
          kind = "forest";
        } else if (my < 320 || bId === "guandu-200" || bId === "stalingrad-1942") {
          kind = "plains";
        }

        let nearLoc = null;
        let minLD = 28;
        for (const loc of locs) {
          const d = Math.hypot(mx - loc.x, my - loc.y);
          if (d < minLD) {
            minLD = d;
            nearLoc = loc;
          }
        }
        this.hexTiles.push({
          id: `${q}_${r}`,
          col: q + 14,
          row: r + 11,
          wx,
          wy,
          mx,
          my,
          h: s.h,
          water: s.water,
          kind,
          loc: nearLoc
        });
      }
    }
  }

  findHexAtMap(mx, my) {
    const [wx, wy] = this.mapToWorldXY(mx, my);
    const snap = this.snapToHexCenter(wx, wy);
    return (
      this.hexTiles.find((h) => Math.hypot(h.wx - snap.wx, h.wy - snap.wy) < 0.04) || {
        id: "0_0",
        col: 0,
        row: 0,
        wx: snap.wx,
        wy: snap.wy,
        mx,
        my,
        kind: "grass",
        loc: null
      }
    );
  }

  pickHexAtScreen(sx, sy) {
    let best = null;
    let bestD = 38;
    for (const tile of this.hexTiles) {
      const p = this.project(tile.mx, tile.my, 0.01);
      if (!p.visible) continue;
      const d = Math.hypot(p.sx - sx, p.sy - sy);
      if (d < bestD) {
        bestD = d;
        best = tile;
      }
    }
    return best;
  }

  build2DStrategicHexSvg() {
    if (this.renderStyle !== "civ5" || !this.hexTiles.length) return "";
    const rx = (HEX_R / WORLD_W) * MAP_W;
    const ry = (HEX_R / WORLD_H) * MAP_H;
    const fills = {
      water: "#9cb5c2",
      plains: "#c6b788",
      grass: "#8da670",
      forest: "#6d8c59",
      hill: "#a39d78",
      mountain: "#94928c",
      snow: "#dce5ee",
      desert: "#d4bc8c"
    };
    const hexPts = (cx, cy) => {
      const p = [];
      for (let k = 0; k < 6; k++) {
        const a = ((60 * k + 30) * Math.PI) / 180;
        p.push(`${(cx + Math.cos(a) * rx).toFixed(1)},${(cy - Math.sin(a) * ry).toFixed(1)}`);
      }
      return p.join(" ");
    };

    const parts = [];
    for (const t of this.hexTiles) {
      const rad = Math.hypot((t.mx - 440) / 405, (t.my - 360) / 330);
      const inCloud = this.showClouds && rad > 0.98;
      let redInf = 0;
      let blueInf = 0;
      for (let i = 0; i < this.redUnitCount; i++) {
        const d = Math.hypot(t.wx - this.redUnitsFlat[i * 2], t.wy - this.redUnitsFlat[i * 2 + 1]);
        redInf += Math.exp(-d * d * 10.5);
      }
      for (let i = 0; i < this.blueUnitCount; i++) {
        const d = Math.hypot(t.wx - this.blueUnitsFlat[i * 2], t.wy - this.blueUnitsFlat[i * 2 + 1]);
        blueInf += Math.exp(-d * d * 10.5);
      }
      const net = redInf - blueInf;
      const owned = !inCloud && t.water < 0.48 && Math.max(redInf, blueInf) > 0.20 && Math.abs(net) > 0.08;
      const fill = inCloud ? "#e5eaee" : fills[t.kind] || "#8da670";
      const stroke = owned ? (net > 0 ? "#b82921" : "#2f6699") : "rgba(52, 58, 64, 0.26)";
      const sw = owned ? 2.1 : this.showHex ? 0.85 : 0.25;
      const fo = inCloud ? "0.86" : "0.72";
      parts.push(
        `<polygon data-civ5-hex="${t.id}" points="${hexPts(t.mx, t.my)}" fill="${fill}" fill-opacity="${fo}" stroke="${stroke}" stroke-width="${sw}"/>`
      );
      if (!inCloud && t.kind === "mountain") {
        parts.push(
          `<path d="M${(t.mx - 7).toFixed(1)},${(t.my + 4).toFixed(1)} L${(t.mx - 1).toFixed(1)},${(t.my - 6).toFixed(1)} L${(t.mx + 5).toFixed(1)},${(t.my + 4).toFixed(1)}" fill="none" stroke="rgba(60,62,64,0.55)" stroke-width="1.3" pointer-events="none"/>`
        );
      }
    }
    return parts.join("");
  }

  buildSkirt(hs) {
    const { gridX: cols, gridY: rows } = this;
    const gl = this.gl;
    const data = [];
    const pushQuad = (x1, y1, z1, x2, y2, z2, shade) => {
      data.push(
        x1, y1, z1, shade,
        x1, y1, BASE_Z, shade,
        x2, y2, z2, shade,
        x2, y2, z2, shade,
        x1, y1, BASE_Z, shade,
        x2, y2, BASE_Z, shade
      );
    };
    const wx = (c) => (c / (cols - 1) - 0.5) * WORLD_W;
    const wy = (r) => -(r / (rows - 1) - 0.5) * WORLD_H;

    for (let c = 0; c < cols - 1; c++) {
      const r = rows - 1;
      pushQuad(wx(c), wy(r), this.heightGrid[r * cols + c] * hs, wx(c + 1), wy(r), this.heightGrid[r * cols + c + 1] * hs, 1.0);
    }
    for (let c = 0; c < cols - 1; c++) {
      pushQuad(wx(c + 1), wy(0), this.heightGrid[c + 1] * hs, wx(c), wy(0), this.heightGrid[c] * hs, 0.55);
    }
    for (let r = 0; r < rows - 1; r++) {
      pushQuad(wx(0), wy(r), this.heightGrid[r * cols] * hs, wx(0), wy(r + 1), this.heightGrid[(r + 1) * cols] * hs, 0.78);
    }
    for (let r = 0; r < rows - 1; r++) {
      const c = cols - 1;
      pushQuad(wx(c), wy(r + 1), this.heightGrid[(r + 1) * cols + c] * hs, wx(c), wy(r), this.heightGrid[r * cols + c] * hs, 0.65);
    }

    if (this.skirtBuf) gl.deleteBuffer(this.skirtBuf.vbo);
    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    this.skirtBuf = { vbo, count: data.length / 4 };
  }

  // 构建带精准三维等腰三角箭簇与行进方向纹的贴地态势路线
  setRoutes(routeSpecs) {
    if (!this.ready) return;
    const gl = this.gl;
    this.ribbons.forEach((r) => gl.deleteBuffer(r.vbo));
    this.ribbons = [];

    for (const spec of routeSpecs) {
      const pts = spec.points;
      if (!pts || pts.length < 2) continue;
      const baseHalfW = (spec.width || 0.022) * (this.chishuiGame ? .76 : 1);
      const hover = spec.hover || 0.022;
      const hasArrow = spec.arrow !== false;

      // 转换世界坐标并计算精确弧长表，支持任意短/长折线平滑重采样与独立几何箭簇生成
      const nodes = [];
      let totalLen = 0;
      for (let i = 0; i < pts.length; i++) {
        const [mx, my] = pts[i];
        const [wx, wy] = this.mapToWorldXY(mx, my);
        if (i > 0) {
          const prev = nodes[nodes.length - 1];
          const seg = Math.hypot(wx - prev.wx, wy - prev.wy);
          if (seg < 1e-5) continue;
          totalLen += seg;
        }
        nodes.push({ mx, my, wx, wy, d: totalLen });
      }
      if (nodes.length < 2 || totalLen < 0.012) continue;

      const sampleAt = (dist) => {
        const clamped = Math.max(0, Math.min(totalLen, dist));
        let idx = 0;
        while (idx < nodes.length - 2 && nodes[idx + 1].d < clamped) idx++;
        const a = nodes[idx];
        const b = nodes[idx + 1];
        const span = Math.max(1e-6, b.d - a.d);
        const t = (clamped - a.d) / span;
        return {
          mx: a.mx + (b.mx - a.mx) * t,
          my: a.my + (b.my - a.my) * t,
          wx: a.wx + (b.wx - a.wx) * t,
          wy: a.wy + (b.wy - a.wy) * t
        };
      };

      const tangentAt = (dist) => {
        const p0 = sampleAt(dist - 0.022);
        const p1 = sampleAt(dist + 0.022);
        let tx = p1.wx - p0.wx;
        let ty = p1.wy - p0.wy;
        const len = Math.hypot(tx, ty) || 1;
        return [tx / len, ty / len];
      };

      // 在沿线邻域平滑高程。路线略高于山脊，不随每一块小岩石折断。
      const routeHeight = d => {
        if (!this.chishuiGame) {
          const p = sampleAt(d);
          return this.sampleElevation(p.mx,p.my)+hover;
        }
        let sum=0;
        for (let k=-5;k<=5;k++) {
          const p = sampleAt(d+k*.016);
          sum += (6-Math.abs(k))*this.sampleElevation(p.mx,p.my);
        }
        return sum/36+hover+.016;
      };
      const verts = [];
      const headLen = hasArrow ? Math.min(totalLen * 0.38, Math.max(0.056, baseHalfW * 4.0)) : 0;
      const shaftLen = Math.max(0.004, totalLen - headLen);
      const shaftSteps = Math.max(12, Math.min(72, Math.ceil(shaftLen / 0.018)));

      // 1. 箭杆段（0 .. shaftLen，normT 映射至 0 .. 0.84）
      for (let i = 0; i <= shaftSteps; i++) {
        const frac = i / shaftSteps;
        const d = frac * shaftLen;
        const p = sampleAt(d);
        const [tx, ty] = tangentAt(d);
        const wz = routeHeight(d);
        const widthFactor = 0.74 + 0.26 * smoothstep(0.0, 0.25, frac);
        const hw = Math.max(0.001, baseHalfW * widthFactor);
        const perpX = -ty * hw;
        const perpY = tx * hw;
        const normT = hasArrow ? frac * 0.84 : frac;
        verts.push(p.wx + perpX, p.wy + perpY, wz, d, 1, normT);
        verts.push(p.wx - perpX, p.wy - perpY, wz, d, -1, normT);
      }

      // 2. 末端独立锁向等腰三角箭簇（2.75 倍宽倒刺两翼 -> 锐利针尖，永不因采样稀疏丢失或随弯道扭曲）
      if (hasArrow && headLen > 0.004) {
        const neck = sampleAt(shaftLen);
        const tip = nodes[nodes.length - 1];
        let htx = tip.wx - neck.wx;
        let hty = tip.wy - neck.wy;
        let chord = Math.hypot(htx, hty);
        if (chord < 1e-4) {
          [htx, hty] = tangentAt(totalLen);
          chord = headLen;
        } else {
          htx /= chord;
          hty /= chord;
        }
        const wingHalfW = baseHalfW * 2.75;
        const headProfile = [
          { f: 0.0, hw: baseHalfW, nt: 0.846 },
          { f: 0.02, hw: wingHalfW, nt: 0.855 },
          { f: 0.36, hw: wingHalfW * 0.65, nt: 0.905 },
          { f: 0.70, hw: wingHalfW * 0.31, nt: 0.955 },
          { f: 1.0, hw: 0.0005, nt: 1.0 }
        ];
        for (const step of headProfile) {
          const wx = neck.wx + htx * chord * step.f;
          const wy = neck.wy + hty * chord * step.f;
          const wz = routeHeight(shaftLen+headLen*step.f)+.003;
          const perpX = -hty * step.hw;
          const perpY = htx * step.hw;
          const d = shaftLen + headLen * step.f;
          verts.push(wx + perpX, wy + perpY, wz, d, 1, step.nt);
          verts.push(wx - perpX, wy - perpY, wz, d, -1, step.nt);
        }
      }

      const vbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
      this.ribbons.push({
        vbo,
        count: verts.length / 6,
        color: this.chishuiGame ? (spec.side === "red" ? [1,.19,.075] : [.19,.65,1]) : hexToRgb(spec.color, [0.9, 0.3, 0.2]),
        alpha: spec.alpha ?? 0.94,
        dashScale: spec.dashScale ?? 6.5,
        speed: spec.speed ?? 1.5,
        animateDraw: spec.animateDraw ?? false,
        hasArrow,
        side: spec.side || "red"
      });
    }
  }

  // 构建贴地三维包围圈/防御圈光环
  setRings(ringSpecs) {
    if (!this.ready) return;
    const gl = this.gl;
    this.rings.forEach((r) => gl.deleteBuffer(r.vbo));
    this.rings = [];

    const segs = 40;
    for (const spec of ringSpecs) {
      const verts = [];
      const rx = spec.radius || 34;
      const hw = spec.width || 0.011;
      const hover = 0.018;
      for (let i = 0; i <= segs; i++) {
        const ang = (i / segs) * Math.PI * 2;
        const x = spec.x + Math.cos(ang) * rx;
        const y = spec.y + Math.sin(ang) * rx;
        const [wx, wy] = this.mapToWorldXY(x, y);
        const wz = this.sampleElevation(x, y) + hover;
        const outX = Math.cos(ang) * hw;
        const outY = -Math.sin(ang) * hw;
        verts.push(wx + outX, wy + outY, wz, (i / segs) * 2.4, 1, 0.5);
        verts.push(wx - outX, wy - outY, wz, (i / segs) * 2.4, -1, 0.5);
      }
      const vbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
      this.rings.push({
        vbo,
        count: verts.length / 6,
        color: hexToRgb(spec.color, [0.92, 0.35, 0.22]),
        alpha: spec.alpha ?? 0.72
      });
    }
  }

  setRenderStyle(style) {
    this.renderStyle = style === "game" ? "game" : "civ5";
  }

  // 双风格 3D 城池关隘微缩模型：文明5风为聚落群与栈桥，原版游戏风为经典城堡箭楼高塔
  buildFortresses(locations = []) {
    if (!this.ready) return;
    const gl = this.gl;
    const data = [];

    const pushBox = (cx, cy, z0, z1, hx, hy, col) => {
      const x0 = cx - hx, x1 = cx + hx;
      const y0 = cy - hy, y1 = cy + hy;
      const [r, g, b] = col;
      const quad = (ax, ay, az, bx, by, bz, cx2, cy2, cz2, dx, dy, dz, shade) => {
        data.push(
          ax, ay, az, r, g, b, shade,
          bx, by, bz, r, g, b, shade,
          cx2, cy2, cz2, r, g, b, shade,
          ax, ay, az, r, g, b, shade,
          cx2, cy2, cz2, r, g, b, shade,
          dx, dy, dz, r, g, b, shade
        );
      };
      quad(x0, y0, z1, x1, y0, z1, x1, y1, z1, x0, y1, z1, 1.08);
      quad(x0, y0, z0, x1, y0, z0, x1, y0, z1, x0, y0, z1, 0.94);
      quad(x1, y0, z0, x1, y1, z0, x1, y1, z1, x1, y0, z1, 0.80);
      quad(x0, y1, z0, x0, y0, z0, x0, y0, z1, x0, y1, z1, 0.72);
      quad(x1, y1, z0, x0, y1, z0, x0, y1, z1, x1, y1, z1, 0.62);
    };

    const pushPyramid = (cx, cy, z0, zPeak, hx, hy, col) => {
      const x0 = cx - hx, x1 = cx + hx;
      const y0 = cy - hy, y1 = cy + hy;
      const [r, g, b] = col;
      const tri = (ax, ay, az, bx, by, bz, tx, ty, tz, shade) => {
        data.push(ax, ay, az, r, g, b, shade, bx, by, bz, r, g, b, shade, tx, ty, tz, r, g, b, shade);
      };
      tri(x0, y0, z0, x1, y0, z0, cx, cy, zPeak, 1.05);
      tri(x1, y0, z0, x1, y1, z0, cx, cy, zPeak, 0.86);
      tri(x1, y1, z0, x0, y1, z0, cx, cy, zPeak, 0.68);
      tri(x0, y1, z0, x0, y0, z0, cx, cy, zPeak, 0.78);
    };

    this._pushBox = pushBox;

    if (this.chishuiGame) {
      buildChishuiScenery(this,locations,data,pushBox,hash2,valueNoise);
      if (!this.companies) {
        this.companies = {};
        for (const side of ["red","blue"]) {
          const mesh = buildCompany(side === "red");
          const vbo = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER,vbo);
          gl.bufferData(gl.ARRAY_BUFFER,mesh,gl.STATIC_DRAW);
          this.companies[side] = {vbo,count:mesh.length/7};
        }
      }
    } else if (this.renderStyle === "game") {
      locations.forEach((loc) => {
        if (loc.kind !== "capital" && loc.kind !== "fortress" && loc.kind !== "city") return;
        const [wx, wy] = this.mapToWorldXY(loc.x, loc.y);
        const wz = this.sampleElevation(loc.x, loc.y) - 0.008;
        const isCap = loc.kind === "capital";
        const isFort = loc.kind === "fortress";
        const wallCol = [0.68, 0.64, 0.56];
        const roofCol = isCap ? [0.84, 0.62, 0.24] : isFort ? [0.76, 0.30, 0.22] : [0.46, 0.52, 0.58];
        const baseH = isCap ? 0.026 : 0.018;
        const baseW = isCap ? 0.036 : isFort ? 0.028 : 0.022;
        pushBox(wx, wy, wz, wz + baseH, baseW, baseW, wallCol);
        const towerH = isCap ? 0.056 : isFort ? 0.044 : 0.032;
        const towerW = baseW * 0.56;
        pushBox(wx, wy, wz + baseH, wz + towerH, towerW, towerW, [0.80, 0.76, 0.68]);
        pushPyramid(wx, wy, wz + towerH, wz + towerH + (isCap ? 0.028 : 0.020), towerW * 1.25, towerW * 1.25, roofCol);
      });
    } else {
      const isEast =
        this.battleId === "chishui-1935" ||
        this.battleId === "guandu-200" ||
        this.battleId === "feishui-383" ||
        this.battleId === "chibi-208";
      const isSnow = this.battleId === "changjin-1950" || this.battleId === "stalingrad-1942";
      const isDesert = this.battleId === "sinai-1973";
      const wallCol = isDesert ? [0.80, 0.72, 0.58] : [0.74, 0.71, 0.65];
      const roofMain = isSnow
        ? [0.78, 0.84, 0.90]
        : isDesert
          ? [0.76, 0.64, 0.46]
          : isEast
            ? [0.28, 0.30, 0.33]
            : [0.58, 0.31, 0.24];
      const roofCap = isDesert ? [0.86, 0.72, 0.42] : [0.74, 0.28, 0.21];

      locations.forEach((loc, idx) => {
        if (!loc.kind) return;
        const [wx, wy] = this.mapToWorldXY(loc.x, loc.y);
        const wz = this.sampleElevation(loc.x, loc.y) - 0.005;

        if (loc.kind === "capital" || loc.kind === "city" || loc.kind === "port") {
          const count = loc.kind === "capital" ? 8 : 5;
          pushBox(wx, wy, wz, wz + 0.022, 0.012, 0.010, wallCol);
          pushPyramid(wx, wy, wz + 0.022, wz + 0.035, 0.015, 0.013, loc.kind === "capital" ? roofCap : roofMain);
          for (let k = 0; k < count; k++) {
            const ang = (k / count) * Math.PI * 2 + idx * 0.7;
            const dist = 0.020 + (k % 2) * 0.011;
            const hx = wx + Math.cos(ang) * dist;
            const hy = wy + Math.sin(ang) * dist;
            const [mx, my] = this.worldToMapXY(hx, hy);
            const hz = this.sampleElevation(mx, my) - 0.004;
            pushBox(hx, hy, hz, hz + 0.013, 0.0075, 0.0065, wallCol);
            pushPyramid(hx, hy, hz + 0.013, hz + 0.021, 0.0095, 0.0082, roofMain);
          }
        } else if (loc.kind === "fortress") {
          pushBox(wx, wy, wz, wz + 0.020, 0.024, 0.009, [0.52, 0.50, 0.47]);
          pushBox(wx - 0.017, wy, wz, wz + 0.032, 0.008, 0.010, [0.46, 0.44, 0.42]);
          pushBox(wx + 0.017, wy, wz, wz + 0.032, 0.008, 0.010, [0.46, 0.44, 0.42]);
          pushPyramid(wx, wy, wz + 0.020, wz + 0.038, 0.014, 0.012, roofCap);
        } else if (loc.kind === "ford" || loc.kind === "bridge") {
          const bridgeCol = loc.kind === "bridge" ? [0.44, 0.47, 0.50] : [0.55, 0.39, 0.23];
          pushBox(wx, wy, wz + 0.002, wz + 0.009, 0.026, 0.0065, bridgeCol);
          if (loc.kind === "bridge") {
            pushBox(wx, wy - 0.005, wz + 0.009, wz + 0.018, 0.024, 0.0018, [0.58, 0.61, 0.65]);
            pushBox(wx, wy + 0.005, wz + 0.009, wz + 0.018, 0.024, 0.0018, [0.58, 0.61, 0.65]);
          }
        } else if (loc.kind === "beach") {
          pushBox(wx, wy, wz + 0.001, wz + 0.007, 0.018, 0.005, [0.56, 0.53, 0.46]);
        }
      });
    }

    if (this.fortBuf) gl.deleteBuffer(this.fortBuf.vbo);
    if (data.length === 0) {
      this.fortBuf = null;
      return;
    }
    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    this.fortBuf = { vbo, count: data.length / 7 };
  }

  // 更新实时阵营六角文化疆域中心 + 生成文明5标志性「6人散兵/装甲/舰艇微缩列队」
  updateInfluence(formations) {
    this.redUnitCount = 0;
    this.blueUnitCount = 0;
    for (const u of formations) {
      const [wx, wy] = this.mapToWorldXY(u.x, u.y);
      if (u.side === "red" && this.redUnitCount < 8) {
        this.redUnitsFlat[this.redUnitCount * 2] = wx;
        this.redUnitsFlat[this.redUnitCount * 2 + 1] = wy;
        this.redUnitCount++;
      } else if (u.side === "blue" && this.blueUnitCount < 8) {
        this.blueUnitsFlat[this.blueUnitCount * 2] = wx;
        this.blueUnitsFlat[this.blueUnitCount * 2 + 1] = wy;
        this.blueUnitCount++;
      }
    }
  }

  setFrontlineUnits(formations = [], theme = {}) {
    this.accentColor = hexToRgb(theme.accentBright || theme.accent, [0.88, 0.30, 0.24]);
    this.opposingColor = hexToRgb(theme.opposing, [0.46, 0.65, 0.78]);
    this.updateInfluence(formations);
    if (this.chishuiGame) return;

    if (!this.ready || !this._pushBox) return;
    const gl = this.gl;
    if (this.unitModelBuf) {
      gl.deleteBuffer(this.unitModelBuf.vbo);
      this.unitModelBuf = null;
    }
    const data = [];
    const box = (cx, cy, z0, z1, hx, hy, col) => {
      const x0 = cx - hx, x1 = cx + hx;
      const y0 = cy - hy, y1 = cy + hy;
      const [r, g, b] = col;
      const q = (ax, ay, az, bx, by, bz, cx2, cy2, cz2, dx, dy, dz, sh) => {
        data.push(
          ax, ay, az, r, g, b, sh, bx, by, bz, r, g, b, sh, cx2, cy2, cz2, r, g, b, sh,
          ax, ay, az, r, g, b, sh, cx2, cy2, cz2, r, g, b, sh, dx, dy, dz, r, g, b, sh
        );
      };
      q(x0, y0, z1, x1, y0, z1, x1, y1, z1, x0, y1, z1, 1.08);
      q(x0, y0, z0, x1, y0, z0, x1, y0, z1, x0, y0, z1, 0.92);
      q(x1, y0, z0, x1, y1, z0, x1, y1, z1, x1, y0, z1, 0.78);
      q(x0, y1, z0, x0, y0, z0, x0, y0, z1, x0, y1, z1, 0.72);
      q(x1, y1, z0, x0, y1, z0, x0, y1, z1, x1, y1, z1, 0.62);
    };

    const offsets = [
      [-0.015, -0.009], [0.0, -0.011], [0.015, -0.009],
      [-0.011, 0.008], [0.006, 0.009], [0.018, 0.006]
    ];
    for (const u of formations) {
      const [wx, wy] = this.mapToWorldXY(u.x, u.y);
      const coat = u.side === "red" ? this.accentColor : this.opposingColor;
      const isArmor = /装甲|坦克|机械化|陆战/.test(`${u.label || ""} ${u.sub || ""}`) || u.kind === "armor";
      const isNavy = /舰|船|登陆/.test(`${u.label || ""} ${u.sub || ""}`) || u.kind === "navy";
      const count = isArmor || isNavy ? 3 : 6;
      for (let k = 0; k < count; k++) {
        const [ox, oy] = offsets[k];
        const fx = wx + ox * (isArmor || isNavy ? 1.35 : 1.0);
        const fy = wy + oy * (isArmor || isNavy ? 1.35 : 1.0);
        const [mx, my] = this.worldToMapXY(fx, fy);
        const fz = this.sampleElevation(mx, my);
        if (isNavy) {
          box(fx, fy, fz, fz + 0.006, 0.0085, 0.0035, coat);
          box(fx, fy, fz + 0.006, fz + 0.012, 0.0032, 0.0024, [0.88, 0.90, 0.92]);
        } else if (isArmor) {
          box(fx, fy, fz, fz + 0.007, 0.0065, 0.0045, coat);
          box(fx, fy, fz + 0.007, fz + 0.012, 0.0036, 0.0032, [0.25, 0.27, 0.28]);
        } else {
          box(fx, fy, fz, fz + 0.011, 0.0028, 0.0028, coat);
          box(fx, fy, fz + 0.011, fz + 0.015, 0.0023, 0.0023, [0.90, 0.82, 0.72]);
        }
      }
    }
    if (data.length > 0) {
      const vbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
      this.unitModelBuf = { vbo, count: data.length / 7 };
    }
  }

  // 自动在交战前线的敌我部队间生成 3D 抛物线交火弹道（炮火 / 箭雨 / 霹雳车巨石）
  setCombatArcs(formations = [], markers = [], theme = {}) {
    if (!this.ready) return;
    const gl = this.gl;
    this.combatArcs.forEach((a) => gl.deleteBuffer(a.vbo));
    this.combatArcs = [];

    const reds = formations.filter((u) => u.side === "red");
    const blues = formations.filter((u) => u.side === "blue");
    const pairs = [];

    // 1. 寻找距离最近的前线交火部队对
    for (const r of reds) {
      let best = null;
      let bestD = 220;
      for (const b of blues) {
        const d = Math.hypot(r.x - b.x, r.y - b.y);
        if (d > 22 && d < bestD) {
          bestD = d;
          best = b;
        }
      }
      if (best) {
        pairs.push({ from: r, to: best, color: hexToRgb(theme.accentBright || "#ff7b3a"), seed: pairs.length * 0.27 });
        pairs.push({ from: best, to: r, color: hexToRgb(theme.opposing || "#7ec8f2"), seed: pairs.length * 0.33 + 0.45 });
      }
      if (pairs.length >= 8) break;
    }

    // 2. 围绕火攻/激战战事点增加齐射抛物线
    markers.forEach((m, idx) => {
      if (m.type !== "fire" && m.type !== "clash") return;
      for (let k = 0; k < 2; k++) {
        const ang = idx * 1.9 + k * 2.5;
        const src = { x: m.x + Math.cos(ang) * 78, y: m.y + Math.sin(ang) * 62 };
        pairs.push({
          from: src,
          to: m,
          color: m.type === "fire" ? [1.0, 0.56, 0.16] : [1.0, 0.80, 0.34],
          seed: (idx * 0.37 + k * 0.51) % 1
        });
      }
    });

    const segs = 28;
    for (const pair of pairs) {
      const [ax, ay] = this.mapToWorldXY(pair.from.x, pair.from.y);
      const [bx, by] = this.mapToWorldXY(pair.to.x, pair.to.y);
      const az = this.sampleElevation(pair.from.x, pair.from.y) + 0.025;
      const bz = this.sampleElevation(pair.to.x, pair.to.y) + 0.022;
      const span = Math.hypot(bx - ax, by - ay);
      const arcH = Math.max(0.11, Math.min(0.30, span * 0.42));

      // 垂直于水平航向的法线，构成极细发光三维抛物带
      let px = -(by - ay);
      let py = bx - ax;
      const pLen = Math.hypot(px, py) || 1;
      px = (px / pLen) * 0.0075;
      py = (py / pLen) * 0.0075;

      const verts = [];
      for (let i = 0; i <= segs; i++) {
        const t = i / segs;
        const x = ax + (bx - ax) * t;
        const y = ay + (by - ay) * t;
        const z = az + (bz - az) * t + Math.sin(t * Math.PI) * arcH;
        verts.push(x + px, y + py, z, t, pair.seed, 1);
        verts.push(x - px, y - py, z, t, pair.seed, -1);
      }
      const vbo = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
      this.combatArcs.push({ vbo, count: verts.length / 6, color: pair.color });
    }
  }

  // 构建三维环境、战火火星与游戏风微缩林木
  setParticles(markers = []) {
    if (!this.ready || !this.profile) return;
    const gl = this.gl;
    const data = [];

    // 1. 全战役地域自适应微缩山林（自动避开水域、公路与荒漠，按温带/寒带区分阔叶团簇林与寒带针叶松）
    const seed = this.profile.seed || 100;
    const bId = this.battleId || "";
    const isSnow = bId === "changjin-1950" || bId === "stalingrad-1942";
    const isDesert = bId === "sinai-1973";
    const treeSamples = this.chishuiGame ? 0 : isDesert ? 260 : bId === "stalingrad-1942" ? 520 : bId === "chishui-1935" || bId === "chibi-208" ? 960 : 820;
    for (let i = 0; i < treeSamples; i++) {
      const mx = 34 + hash2(i, 11, seed) * (MAP_W - 68);
      const my = 34 + hash2(i, 17, seed) * (MAP_H - 68);
      if (isDesert && mx > 372) continue; // 西奈半岛仅在苏伊士运河西岸尼罗河绿洲带生长林木
      if (bId === "stalingrad-1942" && Math.hypot(mx - 580, my - 336) < 48) continue; // 斯大林格勒核心废墟区不生长林木
      if (bId === "chishui-1935") {
        if (Math.hypot(mx - 552, my - 410) < 34 || Math.hypot(mx - 570, my - 535) < 36 || Math.hypot(mx - 276, my - 658) < 32) {
          continue;
        }
      }
      const s = this.profile.sample(mx, my);
      if (s.water > 0.06 || (s.road || 0) > 0.12) continue;
      if (s.h < (isDesert ? 0.06 : 0.11) || s.h > (isSnow ? 0.64 : 0.78)) continue;
      if (fbm(mx * 0.012, my * 0.012, seed + 88, 2) < (isDesert ? 0.42 : 0.37)) continue;
      const [wx, wy] = this.mapToWorldXY(mx, my);
      const wz = s.h * this.profile.heightScale;
      const treeKind = isSnow ? 2 : (i % 3 !== 0 ? 3 : 2);
      data.push(wx, wy, wz, treeKind);
    }

    // 2. 极寒雪景飘雪粒子
    if (this.profile.weather === "snow") {
      for (let i = 0; i < 180; i++) {
        const sx = (hash2(i, 1, 901) - 0.5) * WORLD_W * 1.15;
        const sy = (hash2(i, 2, 901) - 0.5) * WORLD_H * 1.15;
        const sp = hash2(i, 3, 901);
        data.push(sx, sy, sp, 0);
      }
    }

    // 3. 战火/火攻节点上升火星
    markers.forEach((m, mIdx) => {
      if (m.type !== "fire" && m.type !== "clash") return;
      const [wx, wy] = this.mapToWorldXY(m.x, m.y);
      const wz = this.sampleElevation(m.x, m.y) + 0.02;
      const count = m.type === "fire" ? 28 : 16;
      for (let i = 0; i < count; i++) {
        const jx = (hash2(i + mIdx * 50, 4, 777) - 0.5) * 0.05;
        const jy = (hash2(i + mIdx * 50, 5, 777) - 0.5) * 0.05;
        const jz = wz + hash2(i + mIdx * 50, 6, 777) * 0.04;
        data.push(wx + jx, wy + jy, jz, 1);
      }
    });

    if (this.particleBuf) gl.deleteBuffer(this.particleBuf);
    this.particleCount = data.length / 4;
    if (this.particleCount === 0) {
      this.particleBuf = null;
      return;
    }
    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    this.particleBuf = vbo;
  }

  resize() {
    if (!this.ready || !this.canvas) return;
    const rect = this.canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = w;
    this.height = h;
    this.dpr = dpr;
    if (this.canvas.width !== Math.round(w * dpr) || this.canvas.height !== Math.round(h * dpr)) {
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
    }
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }

  updateCamera(cam) {
    if (!this.ready) return;
    const pitchRad = (Math.max(14, Math.min(82, cam.pitch)) * Math.PI) / 180;
    const yawRad = (cam.yaw * Math.PI) / 180;
    const dist = 2.40 / Math.max(0.65, Math.min(2.3, cam.zoom || 1));

    const targetX = -(cam.panX || 0) * 0.0025;
    const targetY = (cam.panY || 0) * 0.0025;
    const targetZ = 0.08;

    const horiz = Math.cos(pitchRad) * dist;
    const eyeX = targetX + Math.sin(yawRad) * horiz;
    const eyeY = targetY - Math.cos(yawRad) * horiz;
    const eyeZ = targetZ + Math.sin(pitchRad) * dist;

    this.eyePos = [eyeX, eyeY, eyeZ];
    const aspect = Math.max(0.5, this.width / Math.max(1, this.height));
    const proj = mat4Perspective((40 * Math.PI) / 180, aspect, 0.1, 25.0);
    const view = mat4LookAt(this.eyePos, [targetX, targetY, targetZ], [0, 0, 1]);
    this.mvp = mat4Multiply(proj, view);
  }

  project(x, y, zOffset = 0) {
    const [wx, wy] = this.mapToWorldXY(x, y);
    const wz = this.sampleElevation(x, y) + zOffset;
    const m = this.mvp;
    const cx = m[0] * wx + m[4] * wy + m[8] * wz + m[12];
    const cy = m[1] * wx + m[5] * wy + m[9] * wz + m[13];
    const cz = m[2] * wx + m[6] * wy + m[10] * wz + m[14];
    const cw = m[3] * wx + m[7] * wy + m[11] * wz + m[15];
    if (cw <= 0.001) return { sx: -999, sy: -999, depth: 1, visible: false };
    const ndcX = cx / cw;
    const ndcY = cy / cw;
    const ndcZ = cz / cw;
    return {
      sx: (ndcX * 0.5 + 0.5) * this.width,
      sy: (0.5 - ndcY * 0.5) * this.height,
      depth: ndcZ,
      visible: ndcX > -1.15 && ndcX < 1.15 && ndcY > -1.15 && ndcY < 1.15 && ndcZ > -1 && ndcZ < 1
    };
  }

  render(timeSec, { showEnemy = true, showCombat = true, companies = [], phaseElapsed = 10 } = {}) {
    if (!this.ready || !this.terrainBuf || !this.profile) return;
    const gl = this.gl;
    if (this.chishuiGame) this.updateInfluence(companies);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.disable(gl.BLEND);

    const pal = this.profile.palette;

    // 1. 起伏地形表面（含实时阵营控制区与动态战线）
    gl.useProgram(this.terrainProg);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.terrainBuf.vbo);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.terrainBuf.ibo);

    const stride = 11 * 4;
    const bindAttr = (prog, name, size, offset) => {
      const loc = gl.getAttribLocation(prog, name);
      if (loc >= 0) {
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride, offset);
      }
    };
    bindAttr(this.terrainProg, "aPos", 3, 0);
    bindAttr(this.terrainProg, "aNormal", 3, 12);
    bindAttr(this.terrainProg, "aMeta", 3, 24);
    bindAttr(this.terrainProg, "aUv", 2, 36);

    gl.uniformMatrix4fv(gl.getUniformLocation(this.terrainProg, "uMvp"), false, this.mvp);
    gl.uniform3fv(gl.getUniformLocation(this.terrainProg, "uColorLow"), pal.low);
    gl.uniform3fv(gl.getUniformLocation(this.terrainProg, "uColorMid"), pal.mid);
    gl.uniform3fv(gl.getUniformLocation(this.terrainProg, "uColorHigh"), pal.high);
    gl.uniform3fv(gl.getUniformLocation(this.terrainProg, "uColorPeak"), pal.peak);
    gl.uniform3fv(gl.getUniformLocation(this.terrainProg, "uColorRock"), pal.rock);
    gl.uniform3fv(gl.getUniformLocation(this.terrainProg, "uColorRoad"), pal.road);
    gl.uniform3fv(gl.getUniformLocation(this.terrainProg, "uColorWater"), pal.water);
    gl.uniform3fv(gl.getUniformLocation(this.terrainProg, "uColorWaterDeep"), pal.waterDeep);
    gl.uniform3fv(gl.getUniformLocation(this.terrainProg, "uFogColor"), this.profile.fogColor);
    gl.uniform3fv(gl.getUniformLocation(this.terrainProg, "uLightDir"), [0.62, 0.36, 0.68]);
    gl.uniform3fv(gl.getUniformLocation(this.terrainProg, "uEyePos"), this.eyePos);
    const isCiv5 = this.renderStyle === "civ5" ? 1.0 : 0.0;
    const isGame = 1.0;
    const battleCodeMap = {
      "chishui-1935": 1.0,
      "guandu-200": 2.0,
      "changjin-1950": 3.0,
      "normandy-1944": 4.0,
      "market-garden-1944": 5.0,
      "sinai-1973": 6.0,
      "stalingrad-1942": 7.0,
      "feishui-383": 8.0,
      "chibi-208": 9.0
    };
    const battleCode = battleCodeMap[this.battleId] || 1.0;
    gl.uniform1f(gl.getUniformLocation(this.terrainProg, "uContourStep"), this.profile.contourStep);
    gl.uniform1f(gl.getUniformLocation(this.terrainProg, "uSnowLevel"), this.profile.snowLevel);
    gl.uniform1f(gl.getUniformLocation(this.terrainProg, "uTime"), timeSec);
    gl.uniform1f(gl.getUniformLocation(this.terrainProg, "uCiv5Mode"), isCiv5);
    gl.uniform1f(gl.getUniformLocation(this.terrainProg, "uGameMode"), isGame);
    gl.uniform1f(gl.getUniformLocation(this.terrainProg, "uShowHex"), this.showHex ? 1.0 : 0.0);
    gl.uniform1f(gl.getUniformLocation(this.terrainProg, "uShowClouds"), this.showClouds ? 1.0 : 0.0);
    gl.uniform2fv(
      gl.getUniformLocation(this.terrainProg, "uSelectedHex"),
      this.selectedHex ? [this.selectedHex.wx, this.selectedHex.wy] : [99.0, 99.0]
    );
    gl.uniform1f(gl.getUniformLocation(this.terrainProg, "uBattleCode"), battleCode);
    gl.uniform1f(gl.getUniformLocation(this.terrainProg, "uShowCombat"), showCombat ? 1.0 : 0.0);
    gl.uniform2fv(gl.getUniformLocation(this.terrainProg, "uRedUnits"), this.redUnitsFlat);
    gl.uniform2fv(gl.getUniformLocation(this.terrainProg, "uBlueUnits"), this.blueUnitsFlat);
    gl.uniform1i(gl.getUniformLocation(this.terrainProg, "uRedCount"), this.redUnitCount);
    gl.uniform1i(gl.getUniformLocation(this.terrainProg, "uBlueCount"), this.blueUnitCount);
    gl.uniform3fv(gl.getUniformLocation(this.terrainProg, "uAccentColor"), this.accentColor);
    gl.uniform3fv(gl.getUniformLocation(this.terrainProg, "uOpposingColor"), this.opposingColor);

    gl.drawElements(gl.TRIANGLES, this.terrainBuf.count, gl.UNSIGNED_SHORT, 0);

    // 2. 四周实体地质切面底座
    if (this.skirtBuf) {
      gl.useProgram(this.skirtProg);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.skirtBuf.vbo);
      const posLoc = gl.getAttribLocation(this.skirtProg, "aPos");
      const shadeLoc = gl.getAttribLocation(this.skirtProg, "aShade");
      gl.enableVertexAttribArray(posLoc);
      gl.vertexAttribPointer(posLoc, 3, gl.FLOAT, false, 16, 0);
      gl.enableVertexAttribArray(shadeLoc);
      gl.vertexAttribPointer(shadeLoc, 1, gl.FLOAT, false, 16, 12);
      gl.uniformMatrix4fv(gl.getUniformLocation(this.skirtProg, "uMvp"), false, this.mvp);
      gl.uniform3fv(gl.getUniformLocation(this.skirtProg, "uSkirtTop"), pal.skirtTop);
      gl.uniform3fv(gl.getUniformLocation(this.skirtProg, "uSkirtBottom"), pal.skirtBottom);
      gl.drawArrays(gl.TRIANGLES, 0, this.skirtBuf.count);
    }

    // 地景、城池与微缩部队
    const showUnitFigures = isCiv5 > 0.5 && showCombat && this.unitModelBuf;
    if (this.fortBuf || showUnitFigures) {
      gl.useProgram(this.fortProg);
      const posLoc = gl.getAttribLocation(this.fortProg, "aPos");
      const colLoc = gl.getAttribLocation(this.fortProg, "aColor");
      const shadeLoc = gl.getAttribLocation(this.fortProg, "aShade");
      gl.enableVertexAttribArray(posLoc);
      gl.enableVertexAttribArray(colLoc);
      gl.enableVertexAttribArray(shadeLoc);
      gl.uniformMatrix4fv(gl.getUniformLocation(this.fortProg, "uMvp"), false, this.mvp);
      const offsetLoc = gl.getUniformLocation(this.fortProg,"uOffset");
      const sizeLoc = gl.getUniformLocation(this.fortProg,"uSize");
      gl.uniform3f(offsetLoc,0,0,0);
      gl.uniform1f(sizeLoc,0);
      gl.uniform1f(gl.getUniformLocation(this.fortProg,"uWind"),timeSec*3.4);
      const draw = buf => {
        if (!buf) return;
        gl.bindBuffer(gl.ARRAY_BUFFER, buf.vbo);
        gl.vertexAttribPointer(posLoc, 3, gl.FLOAT, false, 28, 0);
        gl.vertexAttribPointer(colLoc, 3, gl.FLOAT, false, 28, 12);
        gl.vertexAttribPointer(shadeLoc, 1, gl.FLOAT, false, 28, 24);
        gl.drawArrays(gl.TRIANGLES, 0, buf.count);
      };
      draw(this.fortBuf);
      if (showUnitFigures) draw(this.unitModelBuf);
      if (this.chishuiGame) {
        // 战棋略优先于路线和地景，保持棋子内部的深度测试。
        gl.depthRange(0,.989);
        for (const unit of companies) {
          const [x,y] = this.mapToWorldXY(unit.x,unit.y);
          gl.uniform3f(offsetLoc,x,y,this.sampleElevation(unit.x,unit.y)+.004);
          gl.uniform1f(sizeLoc,unit.focused ? 1 : .68);
          draw(this.companies[unit.side]);
        }
        gl.depthRange(0,1);
      }
    }

    // 3. 贴地三维包围圈光环与态势大箭头
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);

    if (this.rings.length > 0 || this.ribbons.length > 0) {
      gl.useProgram(this.ribbonProg);
      gl.uniformMatrix4fv(gl.getUniformLocation(this.ribbonProg, "uMvp"), false, this.mvp);
      gl.uniform1f(gl.getUniformLocation(this.ribbonProg, "uTime"), timeSec);

      const posLoc = gl.getAttribLocation(this.ribbonProg, "aPos");
      const uvLoc = gl.getAttribLocation(this.ribbonProg, "aUv");
      const colLoc = gl.getUniformLocation(this.ribbonProg, "uColor");
      const alphaLoc = gl.getUniformLocation(this.ribbonProg, "uAlpha");
      const dashLoc = gl.getUniformLocation(this.ribbonProg, "uDashScale");
      const speedLoc = gl.getUniformLocation(this.ribbonProg, "uSpeed");
      const progLoc = gl.getUniformLocation(this.ribbonProg, "uProgress");
      const hasArrowLoc = gl.getUniformLocation(this.ribbonProg, "uHasArrow");

      for (const ring of this.rings) {
        gl.bindBuffer(gl.ARRAY_BUFFER, ring.vbo);
        gl.enableVertexAttribArray(posLoc);
        gl.vertexAttribPointer(posLoc, 3, gl.FLOAT, false, 24, 0);
        gl.enableVertexAttribArray(uvLoc);
        gl.vertexAttribPointer(uvLoc, 3, gl.FLOAT, false, 24, 12);
        gl.uniform3fv(colLoc, ring.color);
        gl.uniform1f(alphaLoc, ring.alpha * (0.7 + 0.3 * Math.sin(timeSec * 3.0)));
        gl.uniform1f(dashLoc, 8.0);
        gl.uniform1f(speedLoc, 0.9);
        gl.uniform1f(progLoc, 1.0);
        gl.uniform1f(hasArrowLoc, 0.0);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, ring.count);
      }

      const safeElapsed = Math.max(0, Number.isFinite(phaseElapsed) ? phaseElapsed : 10);
      const drawProg = Math.min(1.0, safeElapsed / 1.15);
      const easedProg = 1 - Math.pow(1 - drawProg, 3);

      for (const r of this.ribbons) {
        if (!showEnemy && r.side === "blue") continue;
        gl.bindBuffer(gl.ARRAY_BUFFER, r.vbo);
        gl.enableVertexAttribArray(posLoc);
        gl.vertexAttribPointer(posLoc, 3, gl.FLOAT, false, 24, 0);
        gl.enableVertexAttribArray(uvLoc);
        gl.vertexAttribPointer(uvLoc, 3, gl.FLOAT, false, 24, 12);
        gl.uniform3fv(colLoc, r.color);
        gl.uniform1f(alphaLoc, r.alpha);
        gl.uniform1f(dashLoc, r.dashScale);
        gl.uniform1f(speedLoc, r.speed);
        gl.uniform1f(progLoc, r.animateDraw ? easedProg : 1.0);
        gl.uniform1f(hasArrowLoc, r.hasArrow ? 1.0 : 0.0);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, r.count);
      }
    }

    // 3.5 三维抛物线前线交火弹道（箭雨 / 霹雳车巨石 / 炮火曳光弹）
    if (showCombat && this.combatArcs.length > 0) {
      gl.useProgram(this.arcProg);
      gl.uniformMatrix4fv(gl.getUniformLocation(this.arcProg, "uMvp"), false, this.mvp);
      gl.uniform1f(gl.getUniformLocation(this.arcProg, "uTime"), timeSec);
      const posLoc = gl.getAttribLocation(this.arcProg, "aPos");
      const metaLoc = gl.getAttribLocation(this.arcProg, "aMeta");
      const colLoc = gl.getUniformLocation(this.arcProg, "uColor");
      for (const arc of this.combatArcs) {
        gl.bindBuffer(gl.ARRAY_BUFFER, arc.vbo);
        gl.enableVertexAttribArray(posLoc);
        gl.vertexAttribPointer(posLoc, 3, gl.FLOAT, false, 24, 0);
        gl.enableVertexAttribArray(metaLoc);
        gl.vertexAttribPointer(metaLoc, 3, gl.FLOAT, false, 24, 12);
        gl.uniform3fv(colLoc, arc.color);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, arc.count);
      }
    }

    // 4. 三维雪花与战火上升火星粒子
    if (this.particleBuf && this.particleCount > 0 && (!this.chishuiGame || showCombat)) {
      gl.useProgram(this.particleProg);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.particleBuf);
      const seedLoc = gl.getAttribLocation(this.particleProg, "aSeed");
      const kindLoc = gl.getAttribLocation(this.particleProg, "aKind");
      gl.enableVertexAttribArray(seedLoc);
      gl.vertexAttribPointer(seedLoc, 3, gl.FLOAT, false, 16, 0);
      gl.enableVertexAttribArray(kindLoc);
      gl.vertexAttribPointer(kindLoc, 1, gl.FLOAT, false, 16, 12);
      gl.uniformMatrix4fv(gl.getUniformLocation(this.particleProg, "uMvp"), false, this.mvp);
      gl.uniform1f(gl.getUniformLocation(this.particleProg, "uTime"), timeSec);
      gl.uniform1f(gl.getUniformLocation(this.particleProg, "uPointScale"), this.dpr);
      gl.uniform1f(gl.getUniformLocation(this.particleProg, "uGameMode"), isGame);
      gl.uniform1f(gl.getUniformLocation(this.particleProg, "uSnowLevel"), this.profile.snowLevel);
      gl.drawArrays(gl.POINTS, 0, this.particleCount);
    }

    gl.depthMask(true);
    gl.disable(gl.BLEND);
  }
}
