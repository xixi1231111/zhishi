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

test('清淡 + 减脂偏好应显著提升标签命中率，并拉低整体热量', () => {
  // 只拿「鸡肉 + 西兰花」一组做平均热量对比会失真：这类组合的候选池本来就几乎全是
  // 清淡菜（基准前 6 条里 4 条已带标签），基准值已被压到底，没有下降空间。
  // 口味与目标合计权重 0.35，是加权而非硬过滤，命中率不可能恒为 100%，
  // 因此多组取样，分别考察「相对命中率提升」与「样本整体平均热量」。
  const sets = [
    ['鸡肉', '西兰花'],
    ['鸡蛋', '西红柿', '米饭'],
    ['豆腐', '青菜', '香菇'],
    ['猪肉', '白菜', '胡萝卜', '香菇']
  ];
  const LIMIT = 12;
  const prefsBase = { taste: 'any', goal: 'any', maxTime: 90 };
  const prefsLight = { taste: '清淡', goal: '减脂', maxTime: 90 };
  const tagged = r => r.taste.includes('清淡') || r.goals.includes('减脂');
  const avg = arr => arr.reduce((s, r) => s + r.nutrition.kcal, 0) / arr.length;

  let baseAll = [], lightAll = [];
  sets.forEach(ings => {
    const name = ings.join('+');
    const base = d.RecipeEngine.recommend(ings, prefsBase, LIMIT);
    const light = d.RecipeEngine.recommend(ings, prefsLight, LIMIT);
    assert.ok(light.length, `「${name}」在清淡减脂偏好下不应返回空结果`);

    const baseHits = base.filter(tagged).length / base.length;
    const lightHits = light.filter(tagged).length / light.length;
    assert.ok(lightHits > baseHits, `「${name}」清淡减脂命中率应提升：${lightHits.toFixed(2)} vs ${baseHits.toFixed(2)}`);

    baseAll = baseAll.concat(base);
    lightAll = lightAll.concat(light);
  });

  const lightRate = lightAll.filter(tagged).length / lightAll.length;
  assert.ok(lightRate >= 0.9, `清淡减脂结果的整体命中率应不低于 90%，实际 ${(lightRate * 100).toFixed(1)}%`);
  assert.ok(avg(lightAll) < avg(baseAll), `清淡减脂结果整体热量应更低：${avg(lightAll).toFixed(0)} vs ${avg(baseAll).toFixed(0)}`);
});

test('冷门食材组合可触发创意菜兜底', () => {
  const results = d.RecipeEngine.recommend(['未知食材XYZ'], { taste: 'any', goal: 'any', maxTime: 30 });
  assert.ok(results.length >= 1, '应有兜底结果');
  assert.ok(results.some(r => r.isCreative), '应包含创意菜');
  assert.ok(results.some(r => r.nutrition.kcal > 0), '创意菜应有营养估算');
});

test('创意菜在缺少 maxTime 时仍给出有效耗时', () => {
  // 曾出现 Math.min(undefined, 20) → NaN，卡片显示「NaN 分钟」
  const results = d.RecipeEngine.recommend(['柿子'], { taste: 'any', goal: 'any' }, 3);
  const creative = results.find(r => r.isCreative);
  assert.ok(creative, '冷门食材应触发创意菜');
  assert.ok(Number.isFinite(creative.time) && creative.time >= 10, `耗时异常：${creative.time}`);
  assert.ok(Number.isFinite(creative.nutrition.kcal) && creative.nutrition.kcal > 0);
});

test('主料判定：认菜名、认别名、跳过主食', () => {
  // 去重、界面上的「主料」文案都调这一个函数，所以先把规则本身钉死。
  const P = r => d.RecipeEngine.primaryIngredient(r);
  const mk = (name, names) => ({ name, ingredients: names.map(n => ({ name: n })) });
  // 菜名点到的优先于配料表顺序：莴笋炒蛋的主料是莴笋，不是鸡蛋
  assert.equal(P(mk('莴笋炒蛋', ['鸡蛋', '莴笋'])), '莴笋');
  // 菜名写别名：番茄炒蛋 → 西红柿
  assert.equal(P(mk('番茄炒蛋', ['西红柿', '鸡蛋'])), '西红柿');
  // 主食只是载体：蛋炒饭的主料是鸡蛋，不是米饭
  assert.equal(P(mk('蛋炒饭', ['米饭', '鸡蛋'])), '鸡蛋');
  assert.equal(P(mk('腊肠焖饭', ['米饭', '腊肠'])), '腊肠');
  // 纯主食菜（菜名只有米饭）退回主食本身
  assert.equal(P(mk('糙米饭', ['糙米', '米饭'])), '糙米');
});

test('候选充足时限制同一主料的重复度', () => {
  // 蒜蓉莴笋 / 清炒莴笋 / 凉拌莴笋 这类变体不应占满整屏。
  // 主料口径取引擎导出的 primaryIngredient（已被上一条测试钉住），
  // 这里只验证「候选充足时每类主料不超过 2 道」这个行为。
  const primaryOf = r => d.RecipeEngine.primaryIngredient(r);
  const cases = [
    ['鸡蛋', '西红柿', '土豆', '鸡肉'],
    ['鸡蛋', '西红柿', '米饭'],
    ['猪肉', '白菜', '胡萝卜', '香菇']
  ];
  cases.forEach(ings => {
    const results = d.RecipeEngine.recommend(ings, { taste: 'any', goal: 'any', maxTime: 60 }, 12);
    assert.ok(results.length >= 10, `「${ings.join('+')}」候选充足，实际只返回 ${results.length} 条`);
    const perPrimary = new Map();
    results.forEach(r => {
      const key = primaryOf(r);
      perPrimary.set(key, (perPrimary.get(key) || 0) + 1);
    });
    [...perPrimary.entries()].forEach(([k, n]) => {
      assert.ok(n <= 2, `「${ings.join('+')}」主料「${k}」出现 ${n} 次，超过 2 道上限`);
    });
  });
});

test('候选不足时宁可重复主料，也不返回用户没有的食材', () => {
  // 单食材「莴笋」全库只有 7 道，去重后凑不满 6 条，此时应回退到同主料候选，
  // 而不是拿别的东西凑数——用户手上只有莴笋。
  const results = d.RecipeEngine.recommend(['莴笋'], { taste: 'any', goal: 'any', maxTime: 30 }, 6);
  assert.ok(results.length >= 3, '应能给出多条结果');
  results.forEach(r => {
    const names = r.ingredients.map(i => d.normalizeIngredient(i.name));
    assert.ok(names.includes('莴笋'), `结果「${r.name}」不含莴笋`);
  });
});

test('同主料去重要认菜名里的别名：番茄炒蛋算西红柿而非鸡蛋', () => {
  // 番茄炒蛋的菜名写「番茄」、配料表写「西红柿」；若只按配料表首项判定，
  // 它会和番茄鸡蛋盖饭（首项是米饭）算成两种主料，去重形同虚设。
  // 这里在候选充足的上限下校验：同一主料（含别名归一）最多 2 道。
  const A = d.INGREDIENT_ALIASES;
  const keyOf = r => {
    for (const i of r.ingredients) {
      if (r.name.includes(i.name)) return d.normalizeIngredient(i.name);
    }
    for (const i of r.ingredients) {
      const n = d.normalizeIngredient(i.name);
      for (const alias of Object.keys(A)) {
        if (alias.length >= 2 && r.name.includes(alias) && d.normalizeIngredient(alias) === n) return n;
      }
    }
    return d.normalizeIngredient(r.ingredients[0].name);
  };
  const results = d.RecipeEngine.recommend(['鸡蛋', '西红柿', '鸡肉'], { taste: 'any', goal: 'any', maxTime: 60 }, 12);
  assert.ok(results.length >= 10, `候选应充足，实际 ${results.length} 条`);
  const per = new Map();
  results.forEach(r => per.set(keyOf(r), (per.get(keyOf(r)) || 0) + 1));
  [...per.entries()].forEach(([k, n]) => assert.ok(n <= 2, `主料「${k}」出现 ${n} 次`));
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
