/* ============================================================
   智食 · 智能推荐引擎
   纯前端启发式推荐算法（多目标加权评分 + 创意食谱合成）

   Score = 0.45 × 食材覆盖率
         + 0.20 × 口味匹配度
         + 0.15 × 健康目标匹配度
         + 0.10 × 时间适配度
         + 0.10 × 难度适配度
   ============================================================ */

const RecipeEngine = (() => {

  const WEIGHTS = { coverage: 0.45, taste: 0.20, goal: 0.15, time: 0.10, difficulty: 0.10 };

  // 个性化加成上限：最多 12 个百分点。
  // 刻意保持较小，保证「本次食材匹配」仍是主导因素，历史行为只做微调。
  const PERSONAL_MAX = 0.12;

  // 「主食」不参与主料判定：蛋炒饭、扬州炒饭、腊肠焖饭的主料分别是鸡蛋、虾仁、腊肠，
  // 米饭只是承载它们的载体。若把米饭当主料，一屏六道里能挤出三道炒饭，
  // 名义上过了去重，实际仍是同一种菜。配额要落在那道菜真正的特征食材上。
  const STAPLES = new Set(['米饭', '糙米', '小米', '面条', '挂面', '面粉', '粉丝', '米粉', '米线',
    '河粉', '意面', '荞麦面', '馒头', '全麦面包', '年糕', '吐司', '面包']);
  const isStaple = name => STAPLES.has(name);

  /**
   * 计算历史行为带来的个性化加成
   * 画像可能来自收藏、下厨评分与饮食记录，冷启动时 confidence 为 0，不产生影响。
   */
  function personalScore(recipe, profile) {
    if (!profile || !profile.signals || typeof TasteProfile === 'undefined') {
      return { boost: 0, reasons: [] };
    }
    const aff = TasteProfile.affinity(recipe, profile);
    // 口味 50% + 目标 30% + 常做食材 20%
    const affTotal = 0.5 * aff.taste + 0.3 * aff.goal + 0.2 * aff.ingredient;
    return {
      boost: profile.confidence * affTotal * PERSONAL_MAX,
      reasons: TasteProfile.reasons(recipe, profile)
    };
  }

  /** 计算一道食谱的综合评分 */
  function scoreRecipe(recipe, userSet, prefs) {
    const recipeNames = recipe.ingredients.map(i => normalizeIngredient(i.name)).filter(Boolean);
    // 偏好缺字段时兜底，避免 maxTime 缺失算出 NaN 把全部结果filter掉
    const maxTime = Number.isFinite(prefs.maxTime) ? prefs.maxTime : 90;

    // —— 食材覆盖率：兼顾「食谱覆盖率」与「用户食材利用率」——
    const matched = recipeNames.filter(name => userSet.has(name));
    const recipeCover = recipeNames.length ? matched.length / recipeNames.length : 0;
    const userUtil = userSet.size ? matched.length / userSet.size : 0;
    const coverage = 0.75 * recipeCover + 0.25 * userUtil;

    // —— 口味匹配 ——
    let tasteScore = 0;
    if (prefs.taste === 'any') {
      tasteScore = 0.7;                       // 不限口味时给中性分
    } else if (recipe.taste.includes(prefs.taste)) {
      tasteScore = 1;
    } else {
      // 相近口味部分得分（家常与咸鲜、酸辣与香辣）
      const nearMap = { '家常': ['咸鲜', '清淡'], '咸鲜': ['家常'], '酸辣': ['香辣'], '香辣': ['酸辣'] };
      tasteScore = (nearMap[prefs.taste] || []).some(t => recipe.taste.includes(t)) ? 0.45 : 0;
    }

    // —— 健康目标匹配 ——
    let goalScore = 0;
    if (prefs.goal === 'any') {
      goalScore = 0.7;
    } else if (recipe.goals.includes(prefs.goal)) {
      goalScore = 1;
    } else {
      goalScore = 0;
    }

    // —— 时间适配 ——
    const timeScore = recipe.time <= maxTime
      ? 1
      : Math.max(0, 1 - (recipe.time - maxTime) / 40);

    // —— 难度适配 ——
    const difficultyMap = { '简单': 2, '中等': 1, '较难': 0 };
    const level = difficultyMap[recipe.difficulty];
    const limit = maxTime <= 15 ? 2 : (maxTime <= 30 ? 1 : 0);
    const difficultyScore = level >= limit ? 1 : (level === limit + 1 ? 0.6 : 0.4);

    // 微小扰动（基于食谱 id 的确定性哈希），让同分食谱有稳定但不同的排序
    const jitter = (hashString(recipe.id) % 7) / 1000;

    const personal = personalScore(recipe, prefs.profile);

    const total = WEIGHTS.coverage * coverage
      + WEIGHTS.taste * tasteScore
      + WEIGHTS.goal * goalScore
      + WEIGHTS.time * timeScore
      + WEIGHTS.difficulty * difficultyScore
      + jitter
      + personal.boost;

    return {
      total: Math.min(1, total),
      coverage, tasteScore, goalScore, timeScore, difficultyScore,
      personalBoost: personal.boost,
      personalReasons: personal.reasons,
      matched,
      missing: recipeNames.filter(n => !userSet.has(n))
    };
  }

  /** 字符串哈希（用于确定性扰动） */
  function hashString(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
    return h;
  }

  /** 根据偏好合成一道创意食谱（当知识库匹配不足时启用） */
  function createCreativeRecipe(userNames, prefs) {
    const names = userNames.slice(0, 6);
    const display = names.join('、');
    // 与 scoreRecipe 同样的兜底：缺 maxTime 时按 30 分钟计，否则 Math.min(undefined, 20) 会算出 NaN
    const maxTime = Number.isFinite(prefs.maxTime) ? prefs.maxTime : 30;

    let method, title, emoji, tasteTags, goals, steps, tip, cover;
    if (prefs.goal === '减脂' || prefs.taste === '清淡') {
      method = '清炒'; title = '轻盈时蔬拼盘'; emoji = '🥗'; cover = 'linear-gradient(135deg,#e8f5e2,#cae8bd)';
      tasteTags = ['清淡', prefs.taste === 'any' ? '咸鲜' : prefs.taste];
      goals = ['减脂', '素食', '快手'];
      steps = [
        `将 ${display} 洗净，按食材特性切成合适大小。`,
        '锅中少油，不易熟的食材先下锅翻炒至变色。',
        '加入其余食材，大火快炒 2~3 分钟，加少许盐调味即可。'
      ];
      tip = '减脂版本建议用橄榄油或不粘锅少油烹饪，保留食材本味。';
    } else if (prefs.goal === '增肌') {
      method = '高蛋白'; title = '能量蛋白碗'; emoji = '💪'; cover = 'linear-gradient(135deg,#f4ead9,#e0cba7)';
      tasteTags = ['咸鲜', '家常']; goals = ['增肌', '均衡'];
      steps = [
        `将 ${display} 处理成适口大小，肉类提前用少许生抽腌制。`,
        '热锅少油先煎熟蛋白质食材，盛出备用。',
        '同锅炒熟其余食材，最后合炒并加盐、黑胡椒调味。'
      ];
      tip = '搭配一份主食（米饭/燕麦）可提升碳水摄入，帮助肌肉恢复。';
    } else if (prefs.taste === '香辣' || prefs.taste === '酸辣') {
      method = '香辣'; title = '智食香辣杂炒'; emoji = '🌶️'; cover = 'linear-gradient(135deg,#ffe2d0,#ffb99f)';
      tasteTags = [prefs.taste, '咸鲜']; goals = ['均衡', '快手'];
      steps = [
        `将 ${display} 洗净切好，沥干水分。`,
        '热油爆香干辣椒与蒜片，下食材大火翻炒。',
        '加生抽、少许醋和盐调味，炒匀出锅。'
      ];
      tip = '喜欢更辣可加入豆瓣酱，但注意豆瓣酱本身有咸味，盐要少放。';
    } else {
      method = '家常'; title = '智食创意杂烩'; emoji = '🍲'; cover = 'linear-gradient(135deg,#ffead6,#ffd2ac)';
      tasteTags = ['家常', '咸鲜']; goals = ['均衡', '快手'];
      steps = [
        `将 ${display} 清洗干净，切成大小相近的块状，便于均匀受热。`,
        '热锅下油，先炒不易熟的食材，再依次加入其余食材翻炒。',
        '加少许清水盖盖焖 3~5 分钟，最后加盐和生抽调味收汁。'
      ];
      tip = '这是一道由 AI 根据现有食材实时合成的创意菜，调味可按个人口味调整。';
    }

    // 营养估算：每种食材按 120g 计，蛋白质食材额外加权
    let kcal = 0, protein = 0, carb = 0, fat = 0;
    names.forEach(name => {
      const n = NUTRITION_DB[name] || { kcal: 45, protein: 2, carb: 8, fat: 1 };
      kcal += n.kcal * 1.2; protein += n.protein * 1.2;
      carb += n.carb * 1.2; fat += n.fat * 1.2;
    });
    kcal = Math.round(kcal + 60); // 烹饪用油
    protein = Math.round(protein); carb = Math.round(carb);
    fat = Math.round(fat + 6);

    return {
      id: 'creative-' + hashString(display + prefs.taste + prefs.goal),
      name: title, emoji, cover,
      ingredients: names.map(name => ({ name, amount: '适量' })),
      staples: [],
      taste: tasteTags, goals,
      time: Math.max(10, Math.min(maxTime, 20)),
      difficulty: '简单',
      nutrition: { kcal, protein, carb, fat },
      steps, tip,
      isCreative: true,
      method
    };
  }

  /**
   * 主推荐函数
   * @param {string[]} ingredients 用户输入的食材（原始名称）
   * @param {object} prefs { taste, goal, maxTime, profile }
   * @param {number} [limit=6] 返回条数上限；一周备餐需要更大的候选池
   * @returns {Array} 推荐结果
   */
  function recommend(ingredients, prefs, limit) {
    const normalized = [...new Set(ingredients.map(normalizeIngredient).filter(Boolean))];
    const userSet = new Set(normalized);
    const take = Number.isFinite(limit) ? Math.max(1, Math.min(200, Math.floor(limit))) : 6;

    const ranked = RECIPES.map(recipe => {
      const s = scoreRecipe(recipe, userSet, prefs);
      return { recipe, ...s };
    })
      .filter(item => item.coverage >= 0.22 && item.total >= 0.28)
      .sort((a, b) => b.total - a.total);

    // 主料去重：知识库里「蒜蓉莴笋 / 清炒莴笋 / 凉拌莴笋」这类同主料变体很多，
    // 如果只按分数排序，前六名可能被同一棵菜占满。这里限制同一主料最多 2 道，
    // 名额没用满时再用溢出的高分项补齐（候选池不够时宁可重复，也不返回空结果）。
    // 注意这是「同一主料的变体」去重，不是「同一对食材」去重：番茄炒蛋、番茄鸡蛋盖饭、
    // 番茄鸡蛋炒面 仍可能同时出现——它们的主料分别落在西红柿与鸡蛋上，且成型方式不同
    //（炒 / 盖饭 / 炒面），强行再压会换成用户没选食材的菜，反而更不相关。
    // 主料的口径统一由 primaryIngredient() 给出，界面与测试都复用同一份实现。
    const primaryKey = primaryIngredient;
    const perPrimary = new Map();
    const picked = [];
    const overflow = [];
    for (const item of ranked) {
      if (picked.length >= take) break;
      const key = primaryKey(item.recipe);
      const used = perPrimary.get(key) || 0;
      if (used < 2) {
        perPrimary.set(key, used + 1);
        picked.push(item);
      } else {
        overflow.push(item);
      }
    }
    const scored = picked.length >= take ? picked : picked.concat(overflow).slice(0, take);

    const results = scored.map(item => ({
      ...item.recipe,
      // 暴露五维分数，供详情页展示「为什么推荐这道菜」
      coverage: item.coverage,
      tasteScore: item.tasteScore,
      goalScore: item.goalScore,
      timeScore: item.timeScore,
      difficultyScore: item.difficultyScore,
      // 个性化加成与理由：供结果卡展示「为你偏好加成」
      personalBoost: item.personalBoost,
      personalReasons: item.personalReasons || [],
      matchScore: Math.round(item.total * 100),
      matchedIngredients: item.matched,
      missingIngredients: item.missing,
      isCreative: false
    }));

    // 匹配不足时，用创意合成补足到至少 3 条
    if (results.length < 3 && normalized.length > 0) {
      const creative = createCreativeRecipe(normalized, prefs);
      results.push({
        ...creative,
        matchScore: Math.min(78, 52 + normalized.length * 4),
        matchedIngredients: normalized,
        missingIngredients: []
      });
      results.sort((a, b) => b.matchScore - a.matchScore);
    }

    return results;
  }

  /** 统计食材营养总量（用于结果页概览） */
  function summarizeNutrition(recipes) {
    if (!recipes.length) return null;
    const avg = key => Math.round(recipes.reduce((s, r) => s + (r.nutrition[key] || 0), 0) / recipes.length);
    return { kcal: avg('kcal'), protein: avg('protein'), carb: avg('carb'), fat: avg('fat') };
  }

  /**
   * 判定一道菜的「主料」，供推荐去重与结果页解释使用。
   * 规则：菜名里点到（含别名）的第一个非主食食材 > 菜名点到的食材 > 配料表里第一个非主食 > 首项。
   * 单列出来是为了让「主料」有唯一口径：去重、测试、界面上的「主料：莴笋」都调这一个函数。
   */
  function primaryIngredient(r) {
    const list = (r && r.ingredients) || [];
    const uniq = [];
    for (const i of list) {
      if (i && i.name && r.name.includes(i.name)) {
        const n = normalizeIngredient(i.name) || i.name;
        if (!uniq.includes(n)) uniq.push(n);
      }
    }
    // 菜名写别名的情况：番茄炒蛋的配料表写的是西红柿
    for (const i of list) {
      if (!i || !i.name) continue;
      const n = normalizeIngredient(i.name);
      if (!n || uniq.includes(n)) continue;
      for (const alias of Object.keys(INGREDIENT_ALIASES)) {
        if (alias.length >= 2 && r.name.includes(alias) && normalizeIngredient(alias) === n) { uniq.push(n); break; }
      }
    }
    const featured = uniq.find(n => !isStaple(n));
    if (featured) return featured;
    if (uniq.length) return uniq[0];
    // 菜名里什么都没提到（蛋炒饭、咖喱饭这类）：取配料里第一个非主食的，再退化到首项
    const all = list.map(i => normalizeIngredient(i && i.name)).filter(Boolean);
    return all.find(n => !isStaple(n)) || all[0] || (r && r.name) || '';
  }

  return { recommend, summarizeNutrition, normalizeIngredient, primaryIngredient, WEIGHTS };
})();
