/* ============================================================
   智食 · 前端交互逻辑
   ============================================================ */

(function () {
  'use strict';

  // 每日营养目标默认值
  const DEFAULT_GOALS = { kcal: 2000, protein: 65, carb: 275, fat: 65 };

  // ---------- 状态 ----------
  const state = {
    ingredients: [],
    taste: 'any',
    goal: 'any',
    maxTime: 30,
    results: [],
    favorites: loadFavorites(),
    libraryQuery: '',
    libraryTaste: 'any',
    libraryGoal: 'any',
    libraryTime: 'any',
    libraryLimit: 12,
    nutritionLog: loadNutritionLog(),
    nutritionGoals: loadNutritionGoals(),
    nutritionDate: todayStr(),
    pickerQuery: '',
    pickerRecipe: null,
    pickerServings: 1
  };

  const $ = id => document.getElementById(id);

  // ---------- 收藏持久化 ----------
  function loadFavorites() {
    try { return JSON.parse(localStorage.getItem('zhishi_favorites') || '[]'); }
    catch (e) { return []; }
  }
  function saveFavorites() {
    try { localStorage.setItem('zhishi_favorites', JSON.stringify(state.favorites)); }
    catch (e) { /* 隐私模式下忽略 */ }
    updateFavCount();
  }
  function isFavorite(id) { return state.favorites.some(r => r.id === id); }
  function toggleFavorite(recipe) {
    const idx = state.favorites.findIndex(r => r.id === recipe.id);
    if (idx >= 0) {
      state.favorites.splice(idx, 1);
      showToast('已取消收藏');
    } else {
      state.favorites.unshift({ ...recipe, favedAt: Date.now() });
      showToast('已加入收藏 ♥');
    }
    saveFavorites();
    renderRecipes($('recipeGrid'), state.results);
    renderFavorites();
    renderLibrary();
  }

  // ---------- 营养日记数据 ----------
  function todayStr(d) {
    const t = d || new Date();
    return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
  }
  function loadNutritionLog() {
    try { return JSON.parse(localStorage.getItem('zhishi_nutrition_log') || '{}'); }
    catch (e) { return {}; }
  }
  function saveNutritionLog() {
    try { localStorage.setItem('zhishi_nutrition_log', JSON.stringify(state.nutritionLog)); }
    catch (e) { /* 隐私模式下忽略 */ }
  }
  function loadNutritionGoals() {
    try { return Object.assign({}, DEFAULT_GOALS, JSON.parse(localStorage.getItem('zhishi_nutrition_goals') || '{}')); }
    catch (e) { return Object.assign({}, DEFAULT_GOALS); }
  }
  function saveNutritionGoals() {
    try { localStorage.setItem('zhishi_nutrition_goals', JSON.stringify(state.nutritionGoals)); }
    catch (e) { /* 隐私模式下忽略 */ }
  }
  function getDayEntries() {
    return state.nutritionLog[state.nutritionDate] || [];
  }
  function calcTotals(entries) {
    return entries.reduce((t, e) => {
      const n = e.nutrition || {};
      t.kcal += (n.kcal || 0) * e.servings;
      t.protein += (n.protein || 0) * e.servings;
      t.carb += (n.carb || 0) * e.servings;
      t.fat += (n.fat || 0) * e.servings;
      return t;
    }, { kcal: 0, protein: 0, carb: 0, fat: 0 });
  }

  // ---------- 提示条 ----------
  let toastTimer = null;
  function showToast(text) {
    const el = $('toast');
    el.textContent = text;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2000);
  }

  // ---------- 初始化选项 ----------
  function initOptions() {
    $('quickChips').innerHTML = COMMON_INGREDIENTS.map(name =>
      `<button class="quick-chip" data-name="${name}">＋ ${name}</button>`).join('');
    $('tasteOptions').innerHTML = TASTE_OPTIONS.map(o =>
      `<button class="option-btn${o.id === state.taste ? ' active' : ''}" data-type="taste" data-id="${o.id}">${o.emoji} ${o.label}</button>`).join('');
    $('goalOptions').innerHTML = GOAL_OPTIONS.map(o =>
      `<button class="option-btn${o.id === state.goal ? ' active' : ''}" data-type="goal" data-id="${o.id}">${o.emoji} ${o.label}</button>`).join('');
    $('statRecipes').textContent = RECIPES.length + '+';
    $('startStatRecipes').textContent = RECIPES.length + '+';
    $('startStatIngredients').textContent = COMMON_INGREDIENTS.length;
    $('libraryTasteFilter').innerHTML = TASTE_OPTIONS.map(o =>
      `<button class="filter-btn${o.id === state.libraryTaste ? ' active' : ''}" data-filter="taste" data-id="${o.id}">${o.label}</button>`).join('');
    $('libraryGoalFilter').innerHTML = GOAL_OPTIONS.map(o =>
      `<button class="filter-btn${o.id === state.libraryGoal ? ' active' : ''}" data-filter="goal" data-id="${o.id}">${o.label}</button>`).join('');
    $('libraryTimeFilter').innerHTML = [
      { id: 'any', label: '不限' }, { id: '15', label: '15 分钟内' },
      { id: '30', label: '30 分钟内' }, { id: '60', label: '60 分钟内' }
    ].map(o => `<button class="filter-btn${o.id === state.libraryTime ? ' active' : ''}" data-filter="time" data-id="${o.id}">${o.label}</button>`).join('');
    renderLibrary();
    updateFavCount();
  }

  function updateFavCount() {
    $('navFavCount').textContent = state.favorites.length;
  }

  // ---------- 食材操作 ----------
  function addIngredient(raw) {
    const name = RecipeEngine.normalizeIngredient(raw);
    if (!name) return;
    if (state.ingredients.includes(name)) { showToast('「' + name + '」已经在列表里了'); return; }
    if (state.ingredients.length >= 12) { showToast('最多选择 12 种食材哦'); return; }
    state.ingredients.push(name);
    renderIngredients();
  }

  function renderIngredients() {
    const box = $('selectedChips');
    $('selectedCount').textContent = state.ingredients.length;
    if (!state.ingredients.length) {
      box.innerHTML = '<p class="chips-empty">还没有添加食材，试试点击上方标签</p>';
      return;
    }
    box.innerHTML = state.ingredients.map(name =>
      `<span class="selected-chip">${name}<button data-remove="${name}" aria-label="移除${name}">×</button></span>`).join('');
  }

  // ---------- 生成食谱 ----------
  function generate() {
    if (!state.ingredients.length) {
      showToast('请先添加至少一种食材');
      $('ingredientInput').focus();
      return;
    }
    const btn = $('generateBtn');
    btn.disabled = true;
    btn.querySelector('.btn-label').textContent = 'AI 正在思考…';
    $('loadingBox').hidden = false;
    $('emptyState').hidden = true;
    $('recipeGrid').innerHTML = '';

    const messages = ['AI 正在分析食材组合…', '计算口味与目标匹配度…', '估算营养结构…', '即将呈上定制食谱 ✦'];
    messages.forEach((msg, i) => setTimeout(() => { $('loadingText').textContent = msg; }, i * 280));

    setTimeout(() => {
      const prefs = { taste: state.taste, goal: state.goal, maxTime: state.maxTime };
      const results = RecipeEngine.recommend(state.ingredients, prefs);
      state.results = results;
      $('loadingBox').hidden = true;
      btn.disabled = false;
      btn.querySelector('.btn-label').textContent = '重新生成食谱';

      $('result').scrollIntoView({ behavior: 'smooth', block: 'start' });
      $('resultSubtitle').textContent = results.length
        ? `根据你选择的 ${state.ingredients.length} 种食材，找到 ${results.length} 个匹配方案（按匹配度排序）`
        : '暂时没有找到合适食谱，换个食材组合试试';

      renderPlan(results);
      if (!results.length) {
        $('emptyState').hidden = false;
        $('emptyState').querySelector('h3').textContent = '没有匹配的食谱';
      } else {
        renderRecipes($('recipeGrid'), results);
      }
    }, 1200);
  }

  // ---------- 食谱图鉴 ----------
  function getFilteredRecipes() {
    const q = state.libraryQuery.trim();
    return RECIPES.filter(r => {
      if (state.libraryTaste !== 'any' && !r.taste.includes(state.libraryTaste)) return false;
      if (state.libraryGoal !== 'any' && !r.goals.includes(state.libraryGoal)) return false;
      if (state.libraryTime !== 'any' && r.time > Number(state.libraryTime)) return false;
      if (q && !r.name.includes(q) && !r.ingredients.some(i => i.name.includes(q))) return false;
      return true;
    });
  }

  function renderLibrary() {
    const list = getFilteredRecipes();
    $('libraryCount').textContent = list.length;
    renderRecipes($('libraryGrid'), list.slice(0, state.libraryLimit));
    $('libraryMoreBtn').hidden = list.length <= state.libraryLimit;
  }

  // ---------- 三餐搭配与购物清单 ----------
  function renderPlan(results) {
    const box = $('planBox');
    if (!results.length) { box.hidden = true; return; }
    const candidates = results.slice().sort((a, b) => a.time - b.time);
    const breakfastKeys = ['粥', '面', '粉', '米线', '蛋', '奶', '豆浆', '麦片', '吐司'];
    const breakfast = candidates.find(r => breakfastKeys.some(k => r.name.includes(k))) || candidates[0];
    const rest = candidates.filter(r => r.id !== breakfast.id);
    const picks = [breakfast, rest[0], rest[1]].filter(Boolean);
    const slots = ['早餐', '午餐', '晚餐'];
    $('mealPlan').innerHTML = picks.map((r, i) => `
      <div class="meal-item">
        <span class="meal-slot">${slots[i]}</span>
        <span class="meal-emoji">${r.emoji}</span>
        <div class="meal-info"><strong>${r.name}</strong><small>约 ${r.nutrition.kcal} 千卡 · ${r.time} 分钟</small></div>
      </div>`).join('');

    const owned = new Set(state.ingredients);
    const need = new Map();
    picks.forEach(r => r.ingredients.forEach(i => {
      const n = RecipeEngine.normalizeIngredient(i.name);
      if (n && !owned.has(n)) need.set(n, i.amount);
    }));
    $('shoppingList').innerHTML = need.size
      ? [...need].map(([name, amount]) =>
          `<label class="shopping-item"><input type="checkbox" /><span>${name}</span><small>${amount}</small></label>`).join('')
      : '<p class="plan-empty">食材都齐了，直接开做吧 🎉</p>';
    box.hidden = false;
  }

  // ---------- 今日随机 ----------
  function luckyPick() {
    let pool = RECIPES;
    if (state.ingredients.length) {
      const matched = RecipeEngine.recommend(state.ingredients, {
        taste: state.taste, goal: state.goal, maxTime: state.maxTime
      });
      if (matched.length >= 3) pool = matched.slice(0, 8);
    }
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (!pick) return;
    state.results = [pick];
    $('loadingBox').hidden = true;
    $('emptyState').hidden = true;
    renderRecipes($('recipeGrid'), state.results);
    renderPlan(state.results);
    $('resultSubtitle').textContent = '🎲 手气不错！为你抽到「' + pick.name + '」，点击查看完整做法';
    $('result').scrollIntoView({ behavior: 'smooth', block: 'start' });
    showToast('今天吃：' + pick.name);
  }

  // ---------- 渲染食谱卡片 ----------
  function renderRecipes(container, recipes) {
    if (!recipes.length) { container.innerHTML = ''; return; }
    container.innerHTML = recipes.map((r, i) => {
      const faved = isFavorite(r.id);
      const tags = [
        ...r.taste.slice(0, 2).map(t => `<span class="tag orange">${t}</span>`),
        r.isCreative ? '<span class="tag">AI 创意</span>' : '',
        `<span class="tag gray">${r.difficulty}</span>`
      ].join('');
      const matched = r.matchedIngredients && r.matchedIngredients.length
        ? '已用食材：' + r.matchedIngredients.join('、')
        : (r.matchScore ? '可使用常备调料' : '点击查看完整食材清单');
      return `
        <article class="recipe-card" style="animation-delay:${i * 60}ms" data-id="${r.id}">
          <div class="card-cover" style="background:${r.cover}">
            <span class="match-badge">${r.matchScore ? '✦ 匹配度 ' + r.matchScore + '%' : '✦ 精选食谱'}</span>
            <button class="fav-btn${faved ? ' active' : ''}" data-fav="${r.id}" title="${faved ? '取消收藏' : '收藏'}">${faved ? '♥' : '♡'}</button>
            <span class="cover-emoji">${r.emoji}</span>
          </div>
          <div class="card-body">
            <div class="card-top"><h3 class="card-title">${r.name}</h3></div>
            <div class="card-tags">${tags}</div>
            <div class="card-meta">
              <span>⏱ ${r.time} 分钟</span>
              <span>🔥 ${r.nutrition.kcal} kcal</span>
              <span>🥩 蛋白 ${r.nutrition.protein}g</span>
            </div>
            <div class="nutrition">
              <div><strong>${r.nutrition.kcal}</strong><small>千卡</small></div>
              <div><strong>${r.nutrition.protein}g</strong><small>蛋白质</small></div>
              <div><strong>${r.nutrition.carb}g</strong><small>碳水</small></div>
              <div><strong>${r.nutrition.fat}g</strong><small>脂肪</small></div>
            </div>
            <div class="card-footer">
              <span class="matched-ing" title="${matched}">${matched}</span>
              <button class="detail-link" data-detail="${r.id}">查看做法 →</button>
            </div>
          </div>
        </article>`;
    }).join('');
  }

  // ---------- 收藏区 ----------
  function renderFavorites() {
    const grid = $('favGrid');
    $('favEmpty').hidden = state.favorites.length > 0;
    if (!state.favorites.length) { grid.innerHTML = ''; return; }
    renderRecipes(grid, state.favorites);
  }

  // ---------- 详情弹窗 ----------
  function openModal(id) {
    const r = state.results.find(x => x.id === id)
      || state.favorites.find(x => x.id === id)
      || RECIPES.find(x => x.id === id);
    if (!r) return;
    const faved = isFavorite(r.id);
    const ingredientsHtml = r.ingredients.map(i => {
      const used = r.matchedIngredients && r.matchedIngredients.includes(RecipeEngine.normalizeIngredient(i.name));
      return `<span class="ingredient-item${used ? '' : ' extra'}">${i.name} · ${i.amount}${used ? ' ✓' : ''}</span>`;
    }).join('');
    const staplesHtml = (r.staples || []).map(i =>
      `<span class="ingredient-item extra">${i.name} · ${i.amount}</span>`).join('');

    $('modalContent').innerHTML = `
      <div class="modal-hero" style="background:${r.cover}"><span>${r.emoji}</span></div>
      <div class="modal-body">
        <h2 id="modalTitle">${r.name}</h2>
        <div class="modal-tags">
          <span class="tag orange">✦ 匹配度 ${r.matchScore || '--'}%</span>
          <span class="tag">⏱ ${r.time} 分钟</span>
          <span class="tag gray">${r.difficulty}</span>
          ${r.taste.map(t => `<span class="tag">${t}</span>`).join('')}
        </div>
        <div class="modal-nutrition">
          <div><strong>${r.nutrition.kcal}</strong><small>千卡</small></div>
          <div><strong>${r.nutrition.protein}g</strong><small>蛋白质</small></div>
          <div><strong>${r.nutrition.carb}g</strong><small>碳水化合物</small></div>
          <div><strong>${r.nutrition.fat}g</strong><small>脂肪</small></div>
        </div>
        <div class="modal-section-title">所需食材</div>
        <div class="ingredient-list">${ingredientsHtml}${staplesHtml}</div>
        <div class="modal-section-title">制作步骤</div>
        <ol class="step-list">${r.steps.map(s => `<li>${s}</li>`).join('')}</ol>
        <div class="tip-box">💡 ${r.tip}</div>
        <div class="modal-actions">
          <button class="btn btn-primary" data-modal-fav="${r.id}">${faved ? '♥ 已收藏' : '♡ 收藏这道菜'}</button>
          <button class="btn btn-ghost" data-close-modal>关闭</button>
        </div>
      </div>`;
    $('recipeModal').hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    $('recipeModal').hidden = true;
    document.body.style.overflow = '';
  }

  // ---------- 营养日记 ----------
  function renderNutrition() {
    $('nutritionDate').value = state.nutritionDate;
    const entries = getDayEntries();
    const totals = calcTotals(entries);
    const goals = state.nutritionGoals;

    $('kcalValue').textContent = Math.round(totals.kcal);
    $('kcalGoalText').textContent = goals.kcal;
    $('kcalBar').style.width = Math.min(100, totals.kcal / goals.kcal * 100) + '%';
    $('kcalBar').classList.toggle('over', totals.kcal > goals.kcal);

    const macros = [
      { key: 'protein', label: '蛋白质', cls: 'protein' },
      { key: 'carb', label: '碳水', cls: 'carb' },
      { key: 'fat', label: '脂肪', cls: 'fat' }
    ];
    $('macroGrid').innerHTML = macros.map(m => {
      const pct = Math.min(100, totals[m.key] / goals[m.key] * 100);
      const over = totals[m.key] > goals[m.key] ? ' over' : '';
      return `<div class="macro-item ${m.cls}">
        <div class="macro-label"><span>${m.label}</span><span>${Math.round(totals[m.key])} / ${goals[m.key]} g</span></div>
        <strong>${Math.round(totals[m.key])} g</strong>
        <div class="progress-track"><div class="progress-fill${over}" style="width:${pct}%"></div></div>
      </div>`;
    }).join('');

    $('logCount').textContent = entries.length + ' 餐';
    $('foodLog').innerHTML = entries.length ? entries.map((e, i) => `
      <div class="food-item">
        <span class="food-emoji">${e.emoji}</span>
        <div class="food-info"><strong>${e.name}</strong><small>${e.time} · ${Math.round(e.nutrition.kcal)} 千卡 / 份</small></div>
        <span class="servings-tag">×${e.servings}</span>
        <button class="food-remove" data-remove-entry="${i}" aria-label="删除${e.name}">×</button>
      </div>`).join('')
      : '<div class="food-log-empty">这一天还没有记录，点击「记录一餐」开始 📝</div>';

    let tip;
    if (!entries.length) {
      tip = '今天还没有记录，先添加一餐吧。';
    } else if (totals.kcal > goals.kcal) {
      tip = `热量已超出 ${Math.round(totals.kcal - goals.kcal)} 千卡，建议选择清淡低卡菜。`;
    } else {
      const gaps = macros.map(m => ({ name: m.label, key: m.key, val: goals[m.key] - totals[m.key] }))
        .filter(g => g.val > 0).sort((a, b) => b.val / goals[b.key] - a.val / goals[a.key]);
      tip = gaps.length
        ? `还剩 ${Math.round(goals.kcal - totals.kcal)} 千卡额度，建议优先补充${gaps[0].name}。`
        : '今日各项营养已达标，保持得很好！';
    }
    $('nutriTip').textContent = tip;

    renderSuggestions(totals, entries);
    renderTrend();
  }

  function suggestCard(r, reason) {
    return `<div class="suggest-card">
      <div class="suggest-top"><span class="suggest-emoji">${r.emoji}</span><h4>${r.name}</h4></div>
      <span class="suggest-reason">${reason}</span>
      <div class="suggest-nutrition">${r.nutrition.kcal} 千卡 · 蛋白 ${r.nutrition.protein}g · ${r.time} 分钟</div>
      <button class="btn btn-primary" data-quick-add="${r.id}" type="button">＋ 记一餐</button>
    </div>`;
  }

  function renderSuggestions(totals, entries) {
    const goals = state.nutritionGoals;
    const eaten = new Set(entries.map(e => e.id));
    const remaining = goals.kcal - totals.kcal;
    const directions = [
      { label: '补充蛋白质', test: r => r.nutrition.protein >= 18, sortKey: r => r.nutrition.protein, urgency: (goals.protein - totals.protein) / goals.protein },
      { label: '补充碳水', test: r => r.nutrition.carb >= 40, sortKey: r => r.nutrition.carb, urgency: (goals.carb - totals.carb) / goals.carb },
      { label: '补充健康脂肪', test: r => r.nutrition.fat >= 12, sortKey: r => r.nutrition.fat, urgency: (goals.fat - totals.fat) / goals.fat },
      { label: '补足能量', test: r => r.nutrition.kcal >= 350, sortKey: r => r.nutrition.kcal, urgency: remaining / goals.kcal },
      { label: '低卡轻食', test: r => r.nutrition.kcal <= 220, sortKey: r => 300 - r.nutrition.kcal, urgency: remaining < 0 ? Math.min(1, -remaining / goals.kcal) : 0 }
    ].filter(d => d.urgency > 0.08).sort((a, b) => b.urgency - a.urgency).slice(0, 2);

    const grid = $('suggestGrid');
    if (!directions.length) {
      $('suggestHint').textContent = '今日营养已达标，以下是几道均衡小菜';
      grid.innerHTML = RECIPES.filter(r => r.nutrition.kcal <= 250).slice(0, 3)
        .map(r => suggestCard(r, '均衡小菜')).join('');
      return;
    }
    $('suggestHint').textContent = '根据营养缺口生成，点击即可记入当日日记';
    const picks = [];
    for (const d of directions) {
      const candidates = RECIPES.filter(r => !eaten.has(r.id) && d.test(r));
      candidates.sort((a, b) => d.sortKey(b) - d.sortKey(a));
      candidates.slice(0, 3).forEach(r => picks.push({ recipe: r, reason: d.label }));
      if (picks.length >= 6) break;
    }
    const unique = [];
    const seen = new Set();
    picks.forEach(p => { if (!seen.has(p.recipe.id)) { seen.add(p.recipe.id); unique.push(p); } });
    grid.innerHTML = unique.length
      ? unique.slice(0, 6).map(p => suggestCard(p.recipe, p.reason)).join('')
      : '<p class="nutri-tip">暂无合适的推荐，换个日期或调整目标试试。</p>';
  }

  function renderTrend() {
    const base = new Date(state.nutritionDate + 'T00:00:00');
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(base);
      d.setDate(d.getDate() - i);
      const key = todayStr(d);
      days.push({
        label: (d.getMonth() + 1) + '/' + d.getDate(),
        kcal: calcTotals(state.nutritionLog[key] || []).kcal
      });
    }
    const max = Math.max(state.nutritionGoals.kcal, ...days.map(d => d.kcal)) * 1.1;
    $('trendChart').innerHTML = days.map(d => {
      const pct = d.kcal ? Math.max(6, d.kcal / max * 100) : 3;
      const cls = !d.kcal ? 'empty' : (d.kcal > state.nutritionGoals.kcal ? ' over' : '');
      return `<div class="trend-day">
        <div class="trend-kcal">${d.kcal ? Math.round(d.kcal) : '—'}</div>
        <div class="trend-bar-wrap"><div class="trend-bar ${cls}" style="height:${pct}%"></div></div>
        <div class="trend-label">${d.label}</div>
      </div>`;
    }).join('');
  }

  function shiftDate(delta) {
    const d = new Date(state.nutritionDate + 'T00:00:00');
    d.setDate(d.getDate() + delta);
    state.nutritionDate = todayStr(d);
    renderNutrition();
  }

  function openFoodPicker() {
    state.pickerQuery = '';
    state.pickerRecipe = null;
    state.pickerServings = 1;
    $('pickerSearch').value = '';
    $('pickerServings').textContent = '1';
    renderPickerList();
    $('foodPickerModal').hidden = false;
    document.body.style.overflow = 'hidden';
    setTimeout(() => $('pickerSearch').focus(), 50);
  }
  function closeFoodPicker() {
    $('foodPickerModal').hidden = true;
    document.body.style.overflow = '';
  }
  function renderPickerList() {
    const q = state.pickerQuery.trim();
    const list = RECIPES.filter(r => !q || r.name.includes(q) || r.ingredients.some(i => i.name.includes(q))).slice(0, 30);
    $('pickerList').innerHTML = list.length ? list.map(r => `
      <div class="picker-item${state.pickerRecipe && state.pickerRecipe.id === r.id ? ' selected' : ''}" data-pick="${r.id}">
        <span class="p-emoji">${r.emoji}</span><span class="p-name">${r.name}</span><span class="p-kcal">${r.nutrition.kcal} kcal</span>
      </div>`).join('') : '<div class="food-log-empty">没有找到相关食谱</div>';
    $('pickerSelected').textContent = state.pickerRecipe
      ? `已选：${state.pickerRecipe.name} ×${state.pickerServings}` : '尚未选择食谱';
  }
  function addFoodEntry(recipe, servings) {
    if (!state.nutritionLog[state.nutritionDate]) state.nutritionLog[state.nutritionDate] = [];
    state.nutritionLog[state.nutritionDate].push({
      id: recipe.id, name: recipe.name, emoji: recipe.emoji,
      time: new Date().toTimeString().slice(0, 5),
      servings: servings,
      nutrition: { ...recipe.nutrition }
    });
    saveNutritionLog();
    renderNutrition();
    showToast('已记录：' + recipe.name + ' ×' + servings);
  }

  function openGoalModal() {
    const fields = [
      { key: 'kcal', label: '热量（千卡）' }, { key: 'protein', label: '蛋白质（克）' },
      { key: 'carb', label: '碳水（克）' }, { key: 'fat', label: '脂肪（克）' }
    ];
    $('goalFields').innerHTML = fields.map(f =>
      `<div class="goal-field"><label>${f.label}</label><input type="number" min="1" max="10000" id="goal_${f.key}" value="${state.nutritionGoals[f.key]}" /></div>`).join('');
    $('goalModal').hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closeGoalModal() {
    $('goalModal').hidden = true;
    document.body.style.overflow = '';
  }
  function saveGoals() {
    ['kcal', 'protein', 'carb', 'fat'].forEach(k => {
      const v = Number($('goal_' + k).value);
      if (v > 0 && v <= 10000) state.nutritionGoals[k] = v;
    });
    saveNutritionGoals();
    closeGoalModal();
    renderNutrition();
    showToast('营养目标已更新');
  }

  // ---------- 事件绑定 ----------
  function bindEvents() {
    // 启动页 → 进入食材与口味选择界面
    $('startBtn').addEventListener('click', () => {
      const screen = $('startScreen');
      screen.classList.add('is-leaving');
      document.body.classList.remove('start-locked');
      $('app').hidden = false;
      // 在启动页淡出期间完成定位，淡出后直接呈现食材与口味选择界面
      $('lab').scrollIntoView({ behavior: 'instant', block: 'start' });
      setTimeout(() => { screen.hidden = true; }, 550);
    });

    $('addIngredientBtn').addEventListener('click', () => {
      addIngredient($('ingredientInput').value);
      $('ingredientInput').value = '';
    });
    $('ingredientInput').addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        addIngredient(e.target.value);
        e.target.value = '';
      }
    });
    $('clearIngredientsBtn').addEventListener('click', () => {
      state.ingredients = [];
      renderIngredients();
      showToast('已清空食材');
    });

    $('quickChips').addEventListener('click', e => {
      const btn = e.target.closest('[data-name]');
      if (btn) addIngredient(btn.dataset.name);
    });
    $('selectedChips').addEventListener('click', e => {
      const btn = e.target.closest('[data-remove]');
      if (!btn) return;
      state.ingredients = state.ingredients.filter(n => n !== btn.dataset.remove);
      renderIngredients();
    });

    [$('tasteOptions'), $('goalOptions')].forEach(box => {
      box.addEventListener('click', e => {
        const btn = e.target.closest('.option-btn');
        if (!btn) return;
        const type = btn.dataset.type;
        state[type] = btn.dataset.id;
        box.querySelectorAll('.option-btn').forEach(b => b.classList.toggle('active', b === btn));
      });
    });

    $('timeRange').addEventListener('input', e => {
      state.maxTime = Number(e.target.value);
      $('timeValue').textContent = state.maxTime + ' 分钟';
    });

    $('generateBtn').addEventListener('click', generate);
    $('luckyBtn').addEventListener('click', luckyPick);

    // 食谱图鉴：搜索、筛选、加载更多
    $('librarySearch').addEventListener('input', e => {
      state.libraryQuery = e.target.value;
      state.libraryLimit = 12;
      renderLibrary();
    });
    ['libraryTasteFilter', 'libraryGoalFilter', 'libraryTimeFilter'].forEach(id => {
      $(id).addEventListener('click', e => {
        const btn = e.target.closest('.filter-btn');
        if (!btn) return;
        const key = 'library' + btn.dataset.filter.charAt(0).toUpperCase() + btn.dataset.filter.slice(1);
        state[key] = btn.dataset.id;
        $(id).querySelectorAll('.filter-btn').forEach(b => b.classList.toggle('active', b === btn));
        state.libraryLimit = 12;
        renderLibrary();
      });
    });
    $('libraryMoreBtn').addEventListener('click', () => {
      state.libraryLimit += 12;
      renderLibrary();
    });

    // 营养日记：日期切换、添加记录、目标设置
    $('prevDayBtn').addEventListener('click', () => shiftDate(-1));
    $('nextDayBtn').addEventListener('click', () => shiftDate(1));
    $('todayBtn').addEventListener('click', () => { state.nutritionDate = todayStr(); renderNutrition(); });
    $('nutritionDate').addEventListener('change', e => {
      if (e.target.value) { state.nutritionDate = e.target.value; renderNutrition(); }
    });
    $('addFoodBtn').addEventListener('click', openFoodPicker);
    $('goalEditBtn').addEventListener('click', openGoalModal);
    $('saveGoalBtn').addEventListener('click', saveGoals);

    $('pickerSearch').addEventListener('input', e => {
      state.pickerQuery = e.target.value;
      renderPickerList();
    });
    $('pickerList').addEventListener('click', e => {
      const item = e.target.closest('[data-pick]');
      if (!item) return;
      state.pickerRecipe = RECIPES.find(r => r.id === item.dataset.pick) || null;
      renderPickerList();
    });
    document.querySelector('.picker-toolbar').addEventListener('click', e => {
      const btn = e.target.closest('[data-servings]');
      if (!btn) return;
      state.pickerServings = Math.max(1, Math.min(10, state.pickerServings + (btn.dataset.servings === '+' ? 1 : -1)));
      $('pickerServings').textContent = state.pickerServings;
      renderPickerList();
    });
    $('confirmFoodBtn').addEventListener('click', () => {
      if (!state.pickerRecipe) { showToast('请先选择一道食谱'); return; }
      addFoodEntry(state.pickerRecipe, state.pickerServings);
      closeFoodPicker();
    });
    $('foodPickerModal').addEventListener('click', e => {
      if (e.target.closest('[data-close-picker]')) closeFoodPicker();
    });
    $('goalModal').addEventListener('click', e => {
      if (e.target.closest('[data-close-goal]')) closeGoalModal();
    });
    $('foodLog').addEventListener('click', e => {
      const btn = e.target.closest('[data-remove-entry]');
      if (!btn) return;
      getDayEntries().splice(Number(btn.dataset.removeEntry), 1);
      saveNutritionLog();
      renderNutrition();
      showToast('已删除记录');
    });
    $('suggestGrid').addEventListener('click', e => {
      const btn = e.target.closest('[data-quick-add]');
      if (!btn) return;
      const r = RECIPES.find(x => x.id === btn.dataset.quickAdd);
      if (r) addFoodEntry(r, 1);
    });

    // 卡片事件委托（结果区、收藏区与图鉴区共用）
    ['recipeGrid', 'favGrid', 'libraryGrid'].forEach(id => {
      $(id).addEventListener('click', e => {
        const favBtn = e.target.closest('[data-fav]');
        if (favBtn) { e.stopPropagation(); toggleFavoriteById(favBtn.dataset.fav); return; }
        const detailBtn = e.target.closest('[data-detail]');
        if (detailBtn) { e.stopPropagation(); openModal(detailBtn.dataset.detail); return; }
        const card = e.target.closest('.recipe-card');
        if (card) openModal(card.dataset.id);
      });
    });

    $('navFavBtn').addEventListener('click', () =>
      $('favorites').scrollIntoView({ behavior: 'smooth' }));

    $('recipeModal').addEventListener('click', e => {
      if (e.target.closest('[data-close-modal]')) { closeModal(); return; }
      const favBtn = e.target.closest('[data-modal-fav]');
      if (favBtn) {
        const r = state.results.find(x => x.id === favBtn.dataset.modalFav)
          || state.favorites.find(x => x.id === favBtn.dataset.modalFav)
          || RECIPES.find(x => x.id === favBtn.dataset.modalFav);
        if (r) { toggleFavorite(r); openModal(r.id); }
      }
    });
    document.addEventListener('keydown', e => {
      if (e.key !== 'Escape') return;
      closeModal();
      closeFoodPicker();
      closeGoalModal();
    });

    window.addEventListener('scroll', () => {
      $('navbar').classList.toggle('scrolled', window.scrollY > 30);
    });
  }

  function toggleFavoriteById(id) {
    const r = state.results.find(x => x.id === id)
      || state.favorites.find(x => x.id === id)
      || RECIPES.find(x => x.id === id);
    if (r) toggleFavorite(r);
  }

  // ---------- 启动 ----------
  initOptions();
  renderIngredients();
  renderFavorites();
  renderNutrition();
  bindEvents();
})();
