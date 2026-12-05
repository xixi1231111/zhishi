/* 数据完整性门禁：防止后续扩充菜谱时引入重复 ID、缺字段或未知食材 */

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { loadScripts, ROOT } = require('./load');

const sandbox = loadScripts('js/data.js', 'js/utils.js');
const d = sandbox.__app;

test('菜谱规模与唯一性', () => {
  // 早期要求「1000+ 道」，后来为了清掉「换个叫法」的重复菜（胡萝卜炒鸡蛋 / 胡萝卜炒蛋、
  // 小米南瓜粥 / 南瓜小米粥 等），用户明确表示「数量可以没有那么多，但不要出现明显的重复」。
  // 2026-12-06 按用户要求精简掉不常用菜（同类过密 / 食材少见 / 难度高），保留约 500 道家常菜。
  assert.ok(d.RECIPES.length >= 480, '菜谱数量不应少于 480 道');
  const ids = d.RECIPES.map(r => r.id);
  const names = d.RECIPES.map(r => r.name);
  assert.equal(new Set(ids).size, ids.length, '菜谱 ID 必须唯一');
  assert.equal(new Set(names).size, names.length, '菜名必须唯一');
});

test('菜谱数组不能有空洞（多打一个逗号会造成 undefined 项）', () => {
  // 批量追加菜谱时出现过 `},,` —— 数组长度是 1003，但下标 473 是空洞。
  // forEach / map 会静默跳过空洞，所以常规遍历查不出来；而 find 会拿到 undefined 直接崩。
  const holes = [];
  for (let i = 0; i < d.RECIPES.length; i++) {
    if (!(i in d.RECIPES) || !d.RECIPES[i] || typeof d.RECIPES[i] !== 'object') holes.push(i);
  }
  assert.equal(holes.length, 0, `菜谱数组存在空项，下标：${holes.slice(0, 10).join(', ')}`);
  assert.equal(Object.keys(d.RECIPES).length, d.RECIPES.length, '菜谱数组存在稀疏空位');
  assert.ok(d.RECIPES.every(r => r && r.id), '每道菜都必须有 id');
});

test('食材库规模与营养数据齐全', () => {
  assert.ok(d.COMMON_INGREDIENTS.length >= 150, '食材库不应少于 150 种');
  d.COMMON_INGREDIENTS.forEach(n => {
    assert.ok(d.NUTRITION_DB[n], `食材「${n}」缺少营养数据`);
  });
});

test('每种食材都能被菜谱用到（除纯常备项）', () => {
  const used = new Set();
  d.RECIPES.forEach(r => r.ingredients.forEach(i => used.add(d.normalizeIngredient(i.name))));
  // 馒头、香菜在多数菜谱里只作常备调料出现，不强制被主料引用
  const exempt = new Set(['馒头', '香菜']);
  const unused = d.COMMON_INGREDIENTS.filter(n => !used.has(n) && !exempt.has(n));
  assert.equal(unused.length, 0, `以下食材没有任何菜谱用到：${unused.join('、')}`);
});

test('食材名归一化自反（自身不应被别名改写成别的食材）', () => {
  const broken = d.COMMON_INGREDIENTS.filter(n => d.normalizeIngredient(n) !== n);
  assert.equal(broken.length, 0, `归一化后被改写：${broken.join('、')}`);
});

test('每道菜谱结构完整', () => {
  d.RECIPES.forEach(r => {
    assert.ok(r.id && r.name, `${r.id}: 缺少 id 或 name`);
    assert.ok(Array.isArray(r.ingredients) && r.ingredients.length, `${r.id}: 缺少食材`);
    assert.ok(Array.isArray(r.steps) && r.steps.length, `${r.id}: 缺少步骤`);
    assert.ok(r.nutrition && Number.isFinite(r.nutrition.kcal), `${r.id}: 营养数据异常`);
    assert.ok(r.nutrition.kcal >= 50 && r.nutrition.kcal <= 800, `${r.id}: 热量超出合理区间`);
    assert.ok(r.nutrition.protein >= 0 && r.nutrition.carb >= 0 && r.nutrition.fat >= 0, `${r.id}: 营养素为负`);
    assert.ok(r.emoji && r.tip, `${r.id}: 缺少图标或贴士`);
    assert.ok(Array.isArray(r.taste) && r.taste.length, `${r.id}: 缺少口味标签`);
    assert.ok(Array.isArray(r.goals) && r.goals.length, `${r.id}: 缺少目标标签`);
    assert.ok(d.ZhishiUtils.COVER_RE.test(r.cover), `${r.id}: 封面格式不符合白名单`);
  });
});

test('热量与三大营养素折算自洽（防止批量写死同一个数值）', () => {
  // 4 kcal/g 蛋白与碳水、9 kcal/g 脂肪是营养学通用折算，允许 ±25% 的估算误差
  const bad = d.RECIPES.filter(r => {
    const n = r.nutrition;
    const calc = n.protein * 4 + n.carb * 4 + n.fat * 9;
    return Math.abs(n.kcal - calc) > Math.max(50, calc * 0.25);
  }).map(r => `${r.id} ${r.name}：标称 ${r.nutrition.kcal}，折算 ${Math.round(r.nutrition.protein * 4 + r.nutrition.carb * 4 + r.nutrition.fat * 9)}`);
  assert.equal(bad.length, 0, `热量与营养素明显不符：\n${bad.join('\n')}`);
});

test('热量取值不应出现大规模重复（批量脚本赋值的特征）', () => {
  const counter = new Map();
  d.RECIPES.forEach(r => counter.set(r.nutrition.kcal, (counter.get(r.nutrition.kcal) || 0) + 1));
  const worst = [...counter.entries()].sort((a, b) => b[1] - a[1])[0];
  assert.ok(worst[1] <= 8, `${worst[1]} 道菜共用 ${worst[0]} 千卡，疑似未按食材估算`);
});

test('口味与目标标签不重复且非空', () => {
  d.RECIPES.forEach(r => {
    assert.ok(r.taste.length > 0 && r.goals.length > 0, `${r.id}: 缺少标签`);
    assert.equal(new Set(r.taste).size, r.taste.length, `${r.id}: 口味重复 ${r.taste.join('/')}`);
    assert.equal(new Set(r.goals).size, r.goals.length, `${r.id}: 目标重复 ${r.goals.join('/')}`);
  });
});

test('菜名里提到的食材必须出现在配料表中', () => {
  // 曾出现「麻酱拌面没有麻酱」「上汤娃娃菜用的是白菜」这类批量生成留下的错位
  const vocab = [...new Set([...Object.keys(d.INGREDIENT_ALIASES), ...Object.keys(d.NUTRITION_DB)])]
    .filter(k => k.length >= 2)
    .sort((a, b) => b.length - a.length);
  const bad = [];
  d.RECIPES.forEach(r => {
    const have = new Set(r.ingredients.concat(r.staples || []).map(i => d.normalizeIngredient(i.name)));
    let name = r.name;
    const missing = new Set();
    vocab.forEach(k => {
      const at = name.indexOf(k);
      if (at < 0) return;
      const target = d.INGREDIENT_ALIASES[k] || k;
      if (!have.has(target)) missing.add(k);
      // 用占位符盖住已命中片段，避免「胡萝卜」被更短的「萝卜」二次命中
      name = name.slice(0, at) + '□'.repeat(k.length) + name.slice(at + k.length);
    });
    if (missing.size) bad.push(`${r.id} ${r.name}：缺 ${[...missing].join('、')}`);
  });
  assert.equal(bad.length, 0, bad.join('\n'));
});

test('所有菜谱食材都能归一化到食材库并有营养数据', () => {
  const known = new Set(d.COMMON_INGREDIENTS);
  d.RECIPES.forEach(r => r.ingredients.forEach(i => {
    const n = d.normalizeIngredient(i.name);
    assert.ok(n, `${r.id}: 归一化后为空`);
    assert.ok(known.has(n), `${r.id}: 未知食材「${i.name}」→「${n}」`);
    assert.ok(d.NUTRITION_DB[n], `${r.id}: 食材「${n}」缺少营养数据`);
  }));
});

test('营养日记推荐的口味与目标取值合法', () => {
  const tastes = new Set(d.TASTE_OPTIONS.map(o => o.id));
  const goals = new Set(d.GOAL_OPTIONS.map(o => o.id));
  const extraTastes = new Set(['咸鲜', '酸辣', '甜口']);
  const extraGoals = new Set(['快手', '均衡']);
  d.RECIPES.forEach(r => {
    r.taste.forEach(t => assert.ok(tastes.has(t) || extraTastes.has(t), `${r.id}: 未知口味 ${t}`));
    r.goals.forEach(g => assert.ok(goals.has(g) || extraGoals.has(g), `${r.id}: 未知目标 ${g}`));
  });
});

test('别名词典没有重复键（重复键会被 JS 静默覆盖）', () => {
  const src = fs.readFileSync(path.join(ROOT, 'js/data.js'), 'utf8');
  const block = src.match(/const INGREDIENT_ALIASES = \{([\s\S]*?)\n\};/)[1];
  const keys = [...block.matchAll(/'([^']+)'\s*:/g)].map(m => m[1]);
  assert.equal(new Set(keys).size, keys.length, '别名词典存在重复键');
});

test('食材分类覆盖完整食材库且无重复', () => {
  const flat = d.INGREDIENT_CATEGORIES.flatMap(c => c.items);
  assert.equal(new Set(flat).size, flat.length, '分类中存在重复食材');
  assert.equal(flat.length, d.COMMON_INGREDIENTS.length, '分类展开数与食材库不一致');
});

test('食用油克重折算的热量不得超过声明总热量，脂肪不得少于用油量太多', () => {
  // 曾出现蒜蓉娃娃菜写「食用油 2 勺（30g）」却只声明 124 kcal —— 光油就是 270 kcal。
  // 这里不追求精确，只卡住「物理上不可能」的区间：油全算进热量、脂肪至少是油量减 3g
  //（少量油会留在锅壁，允许小幅损耗）。
  const OILS = new Set(['食用油', '橄榄油', '香油', '黄油', '猪油', '菜籽油', '花生油', '玉米油', '大豆油', '辣椒油', '芝麻油', '调和油']);
  const grams = amount => {
    const s = String(amount).trim();
    const m = s.match(/^([\d.]+)\s*(g|ml|勺|小勺)?$/);
    if (!m) return 0;                                  // 少许 / 适量 不计
    const n = parseFloat(m[1]);
    if (m[2] === '勺') return n * 15;
    if (m[2] === '小勺') return n * 5;
    return n;
  };
  const bad = [];
  d.RECIPES.forEach(r => {
    const oil = r.ingredients.concat(r.staples || []).reduce((s, i) => {
      const n = d.normalizeIngredient(i.name);
      return OILS.has(n) ? s + grams(i.amount) : s;
    }, 0);
    if (!oil) return;
    const kcal = r.nutrition.kcal, fat = r.nutrition.fat;
    if (oil * 9 > kcal) bad.push(`${r.id} ${r.name}：油 ${oil}g = ${oil * 9} kcal，却只声明 ${kcal} kcal`);
    if (fat < oil - 3) bad.push(`${r.id} ${r.name}：油 ${oil}g，脂肪却只有 ${fat}g`);
  });
  assert.equal(bad.length, 0, bad.join('\n'));
});

test('单配料极简菜谱的热量必须与该食材克重折算一致', () => {
  // 蒸紫薯、水煮西兰花只有一个配料，热量就应当等于「食材每 100g × 克重」。
  // 这里只校验克重写成 g 的条目：按「个/根」计的无法用统一换算表校验，
  // 硬套单位重量会引入假阳性。
  const EPS = 0.18;
  const bad = [];
  let checked = 0;
  d.RECIPES.forEach(r => {
    if (r.ingredients.length !== 1) return;
    const hasEnergy = (r.staples || []).some(i => /油|糖|蜂蜜/.test(d.normalizeIngredient(i.name)));
    if (hasEnergy) return;
    const m = String(r.ingredients[0].amount).match(/^([\d.]+)\s*g$/);
    if (!m) return;
    const name = d.normalizeIngredient(r.ingredients[0].name);
    const db = d.NUTRITION_DB[name];
    if (!db || !db.kcal) return;
    checked++;
    const expect = db.kcal * parseFloat(m[1]) / 100;
    if (Math.abs(r.nutrition.kcal - expect) / expect > EPS) {
      bad.push(`${r.id} ${r.name}：声明 ${r.nutrition.kcal}，按 ${name} ${m[1]} 折算为 ${Math.round(expect)}`);
    }
  });
  assert.ok(checked >= 8, `只校验到 ${checked} 道单配料菜谱，覆盖不足`);
  assert.equal(bad.length, 0, bad.join('\n'));
});

test('坚果类营养数据落在合理区间（淀粉型与油籽型各一档）', () => {
  // 坚果是「抓一把就吃」的食材，克重小、热量密度高，数值错一位数不易被肉类菜谱的
  // 自洽校验发现（比如把 600 kcal 写成 60）。这里按形态卡区间：
  // 油脂型坚果 500–800、油籽 450–650、淀粉型（板栗/白果/莲子）150–400。
  const cat = d.INGREDIENT_CATEGORIES.find(c => c.name === '坚果种子');
  assert.ok(cat, '缺少「坚果种子」分类');
  assert.ok(cat.items.includes('开心果') && cat.items.includes('夏威夷果'), '坚果分类漏了常见坚果');
  assert.ok(cat.items.length >= 18, `坚果只有 ${cat.items.length} 种，种类偏少`);
  const STARCH = new Set(['板栗', '白果', '莲子']); // 淀粉型，热量只有油籽的三分之一
  const SEED = new Set(['芝麻', '黑芝麻', '南瓜子', '葵花籽', '西瓜子', '亚麻籽', '奇亚籽']); // 油籽，体积小热量略低
  const bad = [];
  cat.items.forEach(n => {
    const db = d.NUTRITION_DB[n];
    if (!db) { bad.push(`${n}：没有营养数据`); return; }
    const [lo, hi] = STARCH.has(n) ? [150, 400] : SEED.has(n) ? [450, 650] : [500, 800];
    if (!(db.kcal >= lo && db.kcal <= hi)) bad.push(`${n}：热量 ${db.kcal} 不在 ${lo}–${hi}`);
    if (!(db.fat >= 0 && db.fat <= 85)) bad.push(`${n}：脂肪 ${db.fat} 不合理`);
    if (!(db.protein > 0 && db.protein <= 40)) bad.push(`${n}：蛋白 ${db.protein} 不合理`);
  });
  assert.equal(bad.length, 0, bad.join('\n'));
});

// ---------- 菜谱去重门禁 ----------
// 「胡萝卜炒鸡蛋 / 胡萝卜炒蛋」「小米南瓜粥 / 南瓜小米粥」「海带豆腐汤 / 豆腐海带汤」
// 这类同料同做法、只换个叫法的重复，肉眼扫列表很难发现。下面两条断言把去重规则
// 固化下来，以后再批量扩充菜谱时会立刻红灯。
// 注意「卷心菜 / 圆白菜 / 包心菜」归一到「包菜」而不是「白菜」——它们和白菜是
// 两种不同蔬菜，归一化过宽会把「清炒白菜 / 清炒卷心菜」误判成重复。
const NAME_SYNONYMS = [
  [/鸡蛋/g, '蛋'], [/番茄/g, '西红柿'], [/马铃薯|洋芋/g, '土豆'], [/大白菜/g, '白菜'],
  [/卷心菜|圆白菜|包心菜/g, '包菜'], [/红萝卜/g, '胡萝卜'], [/花菜/g, '菜花'],
  [/刀豆|芸豆/g, '四季豆'], [/落花生/g, '花生'], [/青瓜/g, '黄瓜'],
  [/鸡脯肉|鸡胸肉/g, '鸡肉'], [/苞谷|玉蜀黍/g, '玉米'], [/小葱|香葱/g, '葱']
];
const normDishName = n => {
  let x = String(n).replace(/[（(].*?[)）]/g, '').replace(/[\s·、,，\-—]/g, '');
  NAME_SYNONYMS.forEach(([a, b]) => { x = x.replace(a, b); });
  return x;
};
const DISH_METHOD = /(红烧|干煸|宫保|鱼香|糖醋|麻辣|酸辣|清炒|蒜蓉|白灼|凉拌|香煎|油炸|爆炒|滑炒|软炸|油焖|酱烧|葱油|盐水|五香|蜜汁|拔丝|干锅|水煮|清蒸|粉蒸|翻炒|快炒|炒|炖|蒸|煮|烩|焖|煲|烤|炸|煎|拌|腌|卤|烧|汤|粥|羹|沙拉)/g;
const dishMethod = n => (n.match(DISH_METHOD) || []).join('');
const dishIngredients = r =>
  [...new Set(r.ingredients.map(i => d.normalizeIngredient(i.name)))].sort().join('|');
const dishBigrams = t => new Set([...t].slice(0, -1).map((c, i) => c + t[i + 1]));
const dishBigramJaccard = (a, b) => {
  const A = dishBigrams(a), B = dishBigrams(b);
  let hit = 0;
  A.forEach(x => { if (B.has(x)) hit++; });
  return hit / new Set([...A, ...B]).size;
};

test('菜名归一化后不得重复（防止「胡萝卜炒鸡蛋」和「胡萝卜炒蛋」并存）', () => {
  const seen = new Map();
  d.RECIPES.forEach(r => {
    const k = normDishName(r.name);
    assert.ok(!seen.has(k), `「${r.name}」与「${seen.get(k)}」是同一道菜的不同叫法`);
    seen.set(k, r.name);
  });
});

test('同料同做法的菜名不得只是词序颠倒、简称或加个修饰词', () => {
  const groups = new Map();
  d.RECIPES.forEach(r => {
    const k = dishIngredients(r) + '@@' + dishMethod(r.name);
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(r);
  });
  const bad = [];
  groups.forEach(list => {
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
      const a = normDishName(list[i].name), b = normDishName(list[j].name);
      const reversed = [...a].sort().join('') === [...b].sort().join(''); // 「小米南瓜粥 / 南瓜小米粥」
      const contains = a.includes(b) || b.includes(a);                    // 「洋葱圈 / 香脆洋葱圈」
      const similar = dishBigramJaccard(a, b) >= 0.7;                     // 「醋泡花生 / 老醋花生」
      if (reversed || contains || similar) bad.push(`「${list[i].name}」与「${list[j].name}」`);
    }
  });
  assert.equal(bad.length, 0, `以下菜谱疑似同一道菜换了叫法：\n${bad.join('\n')}`);
});
