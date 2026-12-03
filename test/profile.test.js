/* 用户画像测试：覆盖冷启动、信号权重、归一化、推荐联动与解释 */

const test = require('node:test');
const assert = require('node:assert/strict');
const { loadScripts } = require('./load');

const d = loadScripts('js/data.js', 'js/profile.js', 'js/engine.js', 'js/utils.js').__app;
const { TasteProfile, RECIPES } = d;

test('冷启动：无行为数据时画像为空且置信度为 0', () => {
  const p = TasteProfile.build({ favorites: [], cookLog: [], nutritionLog: {} });
  assert.equal(p.empty, true);
  assert.equal(p.signals, 0);
  assert.equal(p.confidence, 0);
  assert.equal(p.label, '尚未形成偏好');
  assert.equal(p.topIngredients.length, 0);
});

test('收藏与下厨记录能改变画像标签', () => {
  // 找一道家常口味、且目标含「均衡」的菜，连续收藏并高分下厨
  const dish = RECIPES.find(r => r.taste.includes('家常') && r.goals.includes('均衡'));
  assert.ok(dish, '知识库应存在家常菜');

  const p = TasteProfile.build({
    favorites: [{ id: dish.id }],
    cookLog: [{ id: dish.id, rating: 5, count: 2 }],
    nutritionLog: {}
  });

  assert.equal(p.empty, false);
  assert.ok(p.signals > 0, '应累计信号');
  assert.ok(p.confidence > 0 && p.confidence <= 1, '置信度应在 0–1');
  assert.equal(p.topTaste, '家常');
  assert.match(p.label, /家常/);
  assert.ok(p.topIngredients.length > 0, '应提取常做食材');
});

test('画像各维度归一化到 0–1，最大值恒为 1', () => {
  const dishes = RECIPES.filter(r => r.taste.length).slice(0, 8);
  const p = TasteProfile.build({
    favorites: dishes.map(r => ({ id: r.id })),
    cookLog: [],
    nutritionLog: {}
  });
  Object.keys(p.tastes).forEach(k => {
    assert.ok(p.tastes[k] >= 0 && p.tastes[k] <= 1, `口味 ${k} 越界：${p.tastes[k]}`);
  });
  const maxTaste = Math.max(...Object.values(p.tastes));
  assert.equal(maxTaste, 1, '归一化后最大值应为 1');
});

test('评分高的菜比评分低的菜对画像影响更大', () => {
  const good = RECIPES.find(r => r.taste.includes('香辣'));
  const meh = RECIPES.find(r => r.taste.includes('清淡'));
  assert.ok(good && meh);

  const p = TasteProfile.build({
    favorites: [],
    cookLog: [{ id: good.id, rating: 5, count: 1 }, { id: meh.id, rating: 1, count: 1 }],
    nutritionLog: {}
  });
  assert.ok((p.tastes['香辣'] || 0) > (p.tastes['清淡'] || 0), '高分菜的口味权重应更高');
});

test('无法匹配到知识库的记录被安全忽略', () => {
  const p = TasteProfile.build({
    favorites: [{ id: 'not-exist', name: '不存在的菜' }],
    cookLog: [{ id: 'ghost', rating: 5, count: 1 }],
    nutritionLog: { '2026-12-01': [{ id: 'ghost' }] }
  });
  assert.equal(p.empty, true);
  assert.equal(p.signals, 0);
});

test('画像加成受置信度约束，冷启动不影响排序', () => {
  const prefs = { taste: 'any', goal: 'any', maxTime: 60 };
  const ingredients = ['鸡肉', '西兰花'];
  const base = d.RecipeEngine.recommend(ingredients, prefs);
  const cold = d.RecipeEngine.recommend(ingredients, {
    ...prefs,
    profile: TasteProfile.build({ favorites: [], cookLog: [], nutritionLog: {} })
  });
  assert.deepEqual(
    base.map(r => r.id),
    cold.map(r => r.id),
    '空画像不应改变推荐顺序'
  );
  cold.forEach(r => assert.equal(r.personalBoost, 0));
});

test('画像加成上限为 12 分，且总分不超过 100', () => {
  const dishes = RECIPES.slice(0, 20).map(r => ({ id: r.id }));
  const profile = TasteProfile.build({ favorites: dishes, cookLog: [], nutritionLog: {} });
  assert.equal(profile.confidence, 1, '足够信号后置信度应饱和');

  const results = d.RecipeEngine.recommend(['鸡肉', '西兰花', '米饭'], {
    taste: 'any', goal: 'any', maxTime: 90, profile
  });
  results.forEach(r => {
    assert.ok(r.personalBoost >= 0 && r.personalBoost <= 0.12 + 1e-9, `加成越界：${r.personalBoost}`);
    assert.ok(r.matchScore <= 100, `匹配度不得超 100：${r.matchScore}`);
  });
});

test('个性化理由可解释且不超过两条', () => {
  const dish = RECIPES.find(r => r.taste.includes('家常') && r.goals.includes('均衡'));
  const profile = TasteProfile.build({
    favorites: [{ id: dish.id }],
    cookLog: [{ id: dish.id, rating: 5, count: 3 }],
    nutritionLog: {}
  });
  const reasons = TasteProfile.reasons(dish, profile);
  assert.ok(Array.isArray(reasons));
  assert.ok(reasons.length <= 2, '理由最多两条');
  reasons.forEach(r => assert.equal(typeof r, 'string'));
  assert.ok(reasons.length > 0, '自评高分菜应给出至少一条理由');
});

test('亲和度计算在 0–1 区间并对未知菜返回 0', () => {
  const dish = RECIPES[0];
  const profile = TasteProfile.build({ favorites: [{ id: dish.id }], cookLog: [], nutritionLog: {} });
  const aff = TasteProfile.affinity(dish, profile);
  ['taste', 'goal', 'ingredient'].forEach(k => {
    assert.ok(aff[k] >= 0 && aff[k] <= 1, `${k} 越界：${aff[k]}`);
  });
  const none = TasteProfile.affinity({ taste: [], goals: [], ingredients: [] }, profile);
  assert.equal(none.taste, 0);
  assert.equal(none.goal, 0);
  assert.equal(none.ingredient, 0);
});
