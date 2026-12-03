/* ============================================================
   智食 · 用户口味画像（轻量内容型用户建模）
   ------------------------------------------------------------
   推荐引擎原本只看「本次输入的食材 + 本次选择的偏好」，属于
   一次性计算。本模块把用户的历史行为（收藏、下厨评分、饮食
   记录）汇总为一个偏好向量，让推荐结果随使用逐步个性化。

   设计原则：
   1. 纯函数、无 DOM 依赖，可直接在 Node 中单元测试；
   2. 所有维度归一化到 0–1，避免高频行为绝对值压倒低频维度；
   3. 置信度随样本量增长，冷启动阶段不干扰基础推荐。
   ============================================================ */

const TasteProfile = (() => {
  'use strict';

  // 不同行为的信号强度：真实「做过并评分」比「随手收藏」更能代表口味
  const WEIGHT = { favorite: 1, cook: 2, log: 0.4, ingredient: 0.5 };
  // 单道菜最多取前 6 个主料参与统计，防止配料表长的菜主导画像
  const MAX_INGREDIENTS_PER_DISH = 6;
  // 置信度达到 1 所需的信号量（约等于 3 次下厨 + 2 次收藏）
  const CONFIDENCE_FULL = 8;

  function normalizeName(raw) {
    if (typeof normalizeIngredient === 'function') return normalizeIngredient(raw) || '';
    return String(raw == null ? '' : raw).trim();
  }

  /** 把计数表按最大值归一化到 0–1 */
  function normalizeMap(map) {
    const keys = Object.keys(map || {});
    if (!keys.length) return {};
    let max = 0;
    keys.forEach(k => { if (map[k] > max) max = map[k]; });
    const out = {};
    keys.forEach(k => { out[k] = max > 0 ? Number((map[k] / max).toFixed(3)) : 0; });
    return out;
  }

  /** 按权重降序取前 n 个键 */
  function topKeys(map, n) {
    return Object.keys(map || {})
      .sort((a, b) => map[b] - map[a])
      .slice(0, n);
  }

  function bump(map, key, amount) {
    if (!key || !Number.isFinite(amount) || amount <= 0) return;
    map[key] = (map[key] || 0) + amount;
  }

  /**
   * 构建画像
   * @param {object} input { favorites, cookLog, nutritionLog, recipes }
   * @returns {object} 画像向量
   */
  function build(input) {
    const opts = input || {};
    const recipes = opts.recipes || (typeof RECIPES !== 'undefined' ? RECIPES : []);
    const byId = new Map();
    recipes.forEach(r => { if (r && r.id) byId.set(r.id, r); });

    const rawTastes = {};
    const rawGoals = {};
    const rawIngredients = {};
    let signals = 0;

    function addRecipe(recipe, weight) {
      // 必须有主料清单才算有效菜谱；避免把「只有 id/name」的脏数据计入画像
      if (!recipe || !Array.isArray(recipe.ingredients) || !recipe.ingredients.length) return;
      if (!Number.isFinite(weight) || weight <= 0) return;
      signals += weight;
      (recipe.taste || []).forEach(t => bump(rawTastes, t, weight));
      (recipe.goals || []).forEach(g => bump(rawGoals, g, weight));
      (recipe.ingredients || []).slice(0, MAX_INGREDIENTS_PER_DISH)
        .forEach(i => bump(rawIngredients, normalizeName(i && i.name), weight * WEIGHT.ingredient));
    }

    // 1) 收藏：一次收藏记 1 个信号
    (Array.isArray(opts.favorites) ? opts.favorites : []).forEach(item => {
      const recipe = typeof item === 'string'
        ? byId.get(item)
        : (byId.get(item && item.id) || item);
      addRecipe(recipe, WEIGHT.favorite);
    });

    // 2) 下厨记录：权重 = 次数 × 评分系数，未评分按中性 3.5 计
    (Array.isArray(opts.cookLog) ? opts.cookLog : []).forEach(x => {
      if (!x) return;
      const recipe = byId.get(x.id);
      const rating = Number(x.rating) > 0 ? Number(x.rating) : 3.5;
      const times = Math.min(Math.max(Number(x.count) || 1, 1), 3);
      addRecipe(recipe, WEIGHT.cook * (rating / 5) * times);
    });

    // 3) 饮食记录：代表「实际吃下去的选择」，权重较低但覆盖面广
    const log = opts.nutritionLog;
    if (log && typeof log === 'object') {
      Object.keys(log).forEach(date => {
        (Array.isArray(log[date]) ? log[date] : []).forEach(entry => {
          addRecipe(byId.get(entry && entry.id), WEIGHT.log);
        });
      });
    }

    const tastes = normalizeMap(rawTastes);
    const goals = normalizeMap(rawGoals);
    const ingredients = normalizeMap(rawIngredients);

    const tasteTop = topKeys(tastes, 3);
    const goalTop = topKeys(goals, 2);
    const topTaste = tasteTop[0] && tastes[tasteTop[0]] >= 0.3 ? tasteTop[0] : '';
    const topGoal = goalTop[0] && goals[goalTop[0]] >= 0.3 ? goalTop[0] : '';

    const label = [
      topTaste ? topTaste + '偏好' : '',
      topGoal && topGoal !== '均衡' ? topGoal + '倾向' : ''
    ].filter(Boolean).join(' · ') || '尚未形成偏好';

    const summary = signals > 0
      ? `从 ${Math.round(signals)} 个行为信号中学习：${topTaste ? '偏爱' + topTaste + '口味' : '口味中性'}${topGoal ? '，倾向' + topGoal : ''}`
      : '收藏、下厨或记录饮食后，智食会逐渐了解你的口味';

    return {
      signals: Number(signals.toFixed(1)),
      confidence: Math.min(1, signals / CONFIDENCE_FULL),
      empty: signals <= 0,
      tastes,
      goals,
      ingredients,
      topTaste,
      topGoal,
      topTastes: tasteTop,
      topIngredients: topKeys(ingredients, 5),
      label,
      summary
    };
  }

  /**
   * 计算一道菜在三个维度上与画像的贴合度（0–1）
   * 取该菜标签中的最大值：一道菜只要命中用户强偏好的某一口味就应当加分
   */
  function affinity(recipe, profile) {
    if (!recipe || !profile) return { taste: 0, goal: 0, ingredient: 0 };

    const maxOf = (keys, map) => {
      let m = 0;
      (keys || []).forEach(k => { const v = (map || {})[k] || 0; if (v > m) m = v; });
      return m;
    };

    const names = (recipe.ingredients || []).map(i => normalizeName(i && i.name)).filter(Boolean);
    const ingredient = names.length
      ? names.reduce((s, n) => s + ((profile.ingredients || {})[n] || 0), 0) / names.length
      : 0;

    return {
      taste: maxOf(recipe.taste, profile.tastes),
      goal: maxOf(recipe.goals, profile.goals),
      ingredient: Math.min(1, ingredient)
    };
  }

  /** 生成可展示的个性化理由（最多 2 条） */
  function reasons(recipe, profile) {
    if (!recipe || !profile || !profile.signals) return [];
    const out = [];
    const aff = affinity(recipe, profile);

    const tasteHit = (recipe.taste || []).find(t => ((profile.tastes || {})[t] || 0) >= 0.6);
    if (tasteHit) out.push(`你常吃「${tasteHit}」口味`);

    const goalHit = (recipe.goals || []).find(g => ((profile.goals || {})[g] || 0) >= 0.6);
    if (goalHit) out.push(`符合你的「${goalHit}」目标`);

    // 命中「常做食材」且整体贴合度够高时才说明，避免理由噪音
    if (aff.ingredient >= 0.3) {
      const ing = (profile.topIngredients || []).find(n =>
        (recipe.ingredients || []).some(i => normalizeName(i && i.name) === n));
      if (ing) out.push(`你常做含「${ing}」的菜`);
    }

    return out.slice(0, 2);
  }

  return { build, affinity, reasons, WEIGHT, CONFIDENCE_FULL };
})();
