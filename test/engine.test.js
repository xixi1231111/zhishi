/* 推荐引擎测试：覆盖归一化边界、评分排序、创意菜兜底 */

const test = require('node:test');
const assert = require('node:assert/strict');
const { loadScripts } = require('./load');

const d = loadScripts('js/data.js', 'js/engine.js', 'js/utils.js').__app;

test('归一化：食材首字不再被量词正则误吞', () => {
  assert.equal(d.normalizeIngredient('三文鱼'), '三文鱼', '「三」不可被当作量词吞掉');
  assert.equal(d.normalizeIngredient('三文鱼炒饭'), '三文鱼');
  assert.equal(d.normalizeIngredient('四季豆'), '四季豆');
  assert.equal(d.normalizeIngredient('鲑鱼'), '三文鱼', '别名词典应生效');
});

test('归一化：量词、别名与花椰菜/西兰花区分', () => {
  assert.equal(d.normalizeIngredient('两个鸡蛋'), '鸡蛋');
  assert.equal(d.normalizeIngredient('300g鸡肉'), '鸡肉');
  assert.equal(d.normalizeIngredient('三两米饭'), '米饭');
  assert.equal(d.normalizeIngredient('番茄'), '西红柿');
  assert.equal(d.normalizeIngredient('花椰菜'), '菜花');
  assert.equal(d.normalizeIngredient('西兰花'), '西兰花');
  assert.equal(d.normalizeIngredient('绿花菜'), '西兰花');
});

test('推荐结果数量、结构与排序', () => {
  const results = d.RecipeEngine.recommend(['鸡蛋', '西红柿', '米饭'], {
    taste: '家常', goal: 'any', maxTime: 30
  });
  assert.ok(results.length >= 3 && results.length <= 6, `结果数量异常：${results.length}`);
  results.forEach(r => {
    assert.ok(r.matchScore >= 0 && r.matchScore <= 100);
    assert.ok(Array.isArray(r.matchedIngredients));
    assert.ok(Array.isArray(r.missingIngredients));
    assert.ok(r.nutrition.kcal > 0);
  });
  for (let i = 1; i < results.length; i++) {
    assert.ok(results[i - 1].matchScore >= results[i].matchScore, '结果应按匹配度降序');
  }
});

test('推荐结果带有五维评分分解，供可解释性展示', () => {
  const r = d.RecipeEngine.recommend(['鸡肉', '西兰花'], { taste: 'any', goal: 'any', maxTime: 40 })[0];
  assert.ok(r, '应有推荐结果');
  ['coverage', 'tasteScore', 'goalScore', 'timeScore', 'difficultyScore'].forEach(k => {
    assert.equal(typeof r[k], 'number', `缺少评分维度 ${k}`);
    assert.ok(r[k] >= 0 && r[k] <= 1, `${k} 超出 0–1 区间`);
  });
});

test('清淡 + 减脂偏好的平均热量不高于不限偏好', () => {
  const prefsBase = { taste: 'any', goal: 'any', maxTime: 90 };
  const prefsLight = { taste: '清淡', goal: '减脂', maxTime: 90 };
  const base = d.RecipeEngine.recommend(['鸡肉', '西兰花'], prefsBase);
  const light = d.RecipeEngine.recommend(['鸡肉', '西兰花'], prefsLight);
  const avg = arr => arr.reduce((s, r) => s + r.nutrition.kcal, 0) / arr.length;
  assert.ok(base.length && light.length);
  assert.ok(avg(light) <= avg(base), '清淡减脂推荐的平均热量应更低');
});

test('冷门食材组合可触发创意菜兜底', () => {
  const results = d.RecipeEngine.recommend(['未知食材XYZ'], { taste: 'any', goal: 'any', maxTime: 30 });
  assert.ok(results.length >= 1, '应有兜底结果');
  assert.ok(results.some(r => r.isCreative), '应包含创意菜');
  assert.ok(results.some(r => r.nutrition.kcal > 0), '创意菜应有营养估算');
});

test('评分权重之和为 1', () => {
  const sum = Object.values(d.RecipeEngine.WEIGHTS).reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(sum - 1) < 1e-9, `权重之和为 ${sum}`);
});

test('推荐条数可按需放大，供一周备餐使用', () => {
  const prefs = { taste: 'any', goal: 'any', maxTime: 60 };
  const def = d.RecipeEngine.recommend(['鸡蛋', '西红柿', '土豆'], prefs);
  assert.ok(def.length <= 6, '默认仍是最多 6 条');

  const many = d.RecipeEngine.recommend(['鸡蛋', '西红柿', '土豆'], prefs, 40);
  assert.ok(many.length > 6, `放大上限后应返回更多候选，实际 ${many.length}`);
  assert.ok(many.length <= 40, '不得超过指定上限');
  for (let i = 1; i < many.length; i++) {
    assert.ok(many[i - 1].matchScore >= many[i].matchScore, '放大候选池后仍应按匹配度降序');
  }
  const weird = d.RecipeEngine.recommend(['鸡蛋'], prefs, -5);
  assert.ok(weird.length >= 1, '非法上限应回退到默认安全值');
});

test('偏好缺 maxTime 时按 90 分钟兜底，结果不为空', () => {
  const partial = { taste: 'any', goal: 'any' };
  const r = d.RecipeEngine.recommend(['紫薯', '糯米'], partial, 4);
  assert.ok(r.length >= 1, '缺少时间偏好不应把全部菜谱过滤成空');
  r.forEach(x => assert.ok(Number.isFinite(x.matchScore), '匹配分不应为 NaN'));
  assert.ok(r.every(x => x.matchScore >= 0 && x.matchScore <= 100), '匹配分应落在 0–100');
});

test('新增食材能命中对应菜谱', () => {
  const prefs = { taste: 'any', goal: 'any', maxTime: 90 };
  const cases = [
    [['紫薯', '糯米'], '紫薯糯米饼'],
    [['腐乳', '空心菜'], '腐乳空心菜'],
    [['芒果', '酸奶'], '芒果酸奶杯'],
    [['五花肉', '蒜苔'], '五花肉炒蒜苔']
  ];
  cases.forEach(([ings, expect]) => {
    const names = d.RecipeEngine.recommend(ings, prefs, 4).map(r => r.name);
    assert.ok(names.includes(expect), `「${ings.join('+')}」应推荐「${expect}」，实际 ${names.join('/')}`);
  });
});
