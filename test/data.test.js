/* 数据完整性门禁：防止后续扩充菜谱时引入重复 ID、缺字段或未知食材 */

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { loadScripts, ROOT } = require('./load');

const sandbox = loadScripts('js/data.js', 'js/utils.js');
const d = sandbox.__app;

test('菜谱规模与唯一性', () => {
  assert.ok(d.RECIPES.length >= 460, '菜谱数量不应少于 460 道');
  const ids = d.RECIPES.map(r => r.id);
  const names = d.RECIPES.map(r => r.name);
  assert.equal(new Set(ids).size, ids.length, '菜谱 ID 必须唯一');
  assert.equal(new Set(names).size, names.length, '菜名必须唯一');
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
