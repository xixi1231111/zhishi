/* ============================================================
   智食 · 前端交互逻辑
   ============================================================ */

(function () {
  'use strict';

  // 每日营养目标默认值
  const DEFAULT_GOALS = { kcal: 2250, protein: 65, carb: 309, fat: 63 };

  // 成人每日能量需要量（kcal），《中国居民膳食营养素参考摄入量（2023 版）》18–49 岁
  const DRI_ENERGY = {
    male: { light: 2250, moderate: 2600, heavy: 3000 },
    female: { light: 1800, moderate: 2100, heavy: 2400 }
  };
  const DRI_PROTEIN = { male: 65, female: 55 };
  const ACTIVITY_LABELS = { light: '轻体力', moderate: '中体力', heavy: '重体力' };
  const MEALS = ['早餐', '午餐', '晚餐', '加餐'];

  const $ = id => document.getElementById(id);
  // 通用纯函数来自 utils.js，独立可测；必须在 state 初始化之前声明
  const esc = ZhishiUtils.esc;
  const safeCover = ZhishiUtils.safeCover;
  const safeParse = ZhishiUtils.safeParse;
  const isNutritionEntry = ZhishiUtils.isNutritionEntry;
  const auditStore = ZhishiUtils.auditStore;
  // 步骤细化层（步骤拆分 + 火候/时长/成熟判断）；缺失时降级为原始步骤，不影响主流程
  const Steps = (typeof window !== 'undefined' && window.ZhishiSteps) || null;

  function buildPlan(recipe) {
    if (!Steps) {
      const raw = (recipe && recipe.steps) || [];
      return { steps: raw.map((t, i) => ({ no: i + 1, text: String(t), heat: null, minutes: null, sec: 0, cue: null, pitfall: null })), prep: [], total: recipe && recipe.time };
    }
    return Steps.plan(recipe);
  }

  // ---------- 启动自检 ----------
  // 必须在 state 初始化之前执行：先隔离损坏的本地数据，后续读取才能拿到干净值
  const STORAGE_KEYS = ['zhishi_favorites', 'zhishi_nutrition_log', 'zhishi_nutrition_goals',
    'zhishi_ref_profile', 'zhishi_avoid', 'zhishi_cook_log', 'zhishi_week_plan',
    'zhishi_week_config', 'zhishi_personalize', 'zhishi_speech', 'zhishi_theme'];
  let corruptKeys = [];
  try { corruptKeys = auditStore(localStorage, STORAGE_KEYS); } catch (e) { corruptKeys = []; }
  let pendingRepairNotice = corruptKeys.length;

  // ---------- 全局错误兜底 ----------
  // 未捕获异常会让页面「静悄悄地坏掉」，这里给出可操作的降级界面而不是白屏
  let fatalShown = false;
  function showFatalError(detail) {
    if (fatalShown) return;
    fatalShown = true;
    try {
      const layer = document.createElement('div');
      layer.className = 'fatal-layer';
      layer.setAttribute('role', 'alertdialog');
      layer.setAttribute('aria-label', '页面运行异常');
      layer.innerHTML = `
        <div class="fatal-card">
          <div class="fatal-icon" aria-hidden="true">⚠️</div>
          <h2>页面遇到未预期的问题</h2>
          <p>收藏、营养日记等下厨数据都保存在本机，不会因此丢失。</p>
          <p class="fatal-detail">${esc(String(detail && detail.message || detail || '未知错误')).slice(0, 200)}</p>
          <div class="fatal-actions">
            <button type="button" class="btn btn-primary" data-fatal-reload>重新加载页面</button>
            <button type="button" class="btn btn-ghost" data-fatal-reset>清除本地缓存并重启</button>
          </div>
          <p class="fatal-hint">若反复出现，可先导出备份（厨房 → 数据备份），再清除缓存。</p>
        </div>`;
      document.body.appendChild(layer);
      layer.addEventListener('click', ev => {
        if (ev.target.closest('[data-fatal-reload]')) { location.reload(); return; }
        if (!ev.target.closest('[data-fatal-reset]')) return;
        if (!window.confirm('将清除本机保存的收藏、营养日记与下厨记录，确定继续？此操作不可撤销。')) return;
        try {
          STORAGE_KEYS.forEach(k => localStorage.removeItem(k));
          Object.keys(localStorage).filter(k => k.startsWith('zhishi_corrupt_')).forEach(k => localStorage.removeItem(k));
        } catch (e) { /* 存储不可用时直接重启 */ }
        location.reload();
      });
      const btn = layer.querySelector('[data-fatal-reload]');
      if (btn) btn.focus();
    } catch (e) {
      // 连兜底界面都建不起来时，至少让原始错误可见
      document.body.textContent = '页面加载失败，请刷新重试。';
    }
  }
  window.addEventListener('error', e => {
    if (e.target && e.target !== window && e.target.tagName) return; // 忽略图片等资源加载失败
    showFatalError(e.error || e.message);
  });
  window.addEventListener('unhandledrejection', e => showFatalError(e.reason));

  // ---------- 状态 ----------
  const state = {
    ingredients: [],
    ingCat: 'hot',        // 食材池当前分类页签：hot = 高频食材
    ingQuery: '',         // 食材搜索关键词，与分类互斥
    taste: 'any',
    goal: 'any',
    maxTime: 30,
    results: [],
    resultReady: 'all',
    favorites: loadFavorites(),
    libraryQuery: '',
    libraryTaste: 'any',
    libraryGoal: 'any',
    libraryTime: 'any',
    libraryKcal: 'any',
    librarySort: 'default',
    libraryLimit: 12,
    nutritionLog: loadNutritionLog(),
    nutritionGoals: loadNutritionGoals(),
    nutritionDate: todayStr(),
    pickerQuery: '',
    pickerRecipe: null,
    pickerServings: 1,
    pickerMeal: '早餐',
    // 记录方式：食谱（整道菜） or 食材（单样东西按克重记，如蒸紫薯、水煮蛋、一杯牛奶）
    pickerMode: 'recipe',
    pickerFoodQuery: '',
    pickerFoodCat: 'all',
    pickerFood: null,
    pickerGrams: 100,
    refProfile: loadRefProfile(),
    avoid: loadAvoid(),
    cookLog: loadCookLog(),
    weekPlan: loadWeekPlan(),
    weekConfig: loadWeekConfig(),
    weekCat: '全部',
    weekEditOpen: false,
    modalServings: 1,
    modalRecipe: null,
    personalize: loadPersonalize(),
    profile: null,
    speech: loadSpeech(),
    cook: { recipe: null, step: 0 },
    timer: { total: 0, remain: 0, running: false, interval: null },
    note: { recipe: null, rating: 5, query: '' }
  };

  // 常见忌口候选（过敏原 / 常见不吃食材）
  const AVOID_CANDIDATES = ['鸡蛋', '牛奶', '花生', '虾', '猪肉', '牛肉', '香菜', '干辣椒'];

  // 清理历史版本遗留的非核心忌口，避免出现看不到却仍在生效的选项
  state.avoid = state.avoid.filter(name => AVOID_CANDIDATES.includes(name));

  // 独立页面视图（对应 index.html 中的 id）
  const VIEW_IDS = ['top', 'lab', 'result', 'mealplan', 'favorites', 'library', 'nutrition', 'kitchen', 'about'];

  // ---------- 分页面视图切换 ----------
  function viewFromHash() {
    const id = (location.hash || '').replace(/^#/, '');
    return VIEW_IDS.includes(id) ? id : 'lab';
  }

  function switchView(id, opts = {}) {
    const target = VIEW_IDS.includes(id) ? id : 'lab';
    VIEW_IDS.forEach(view => {
      const el = $(view);
      if (el) el.hidden = view !== target;
    });

    document.querySelectorAll('.nav-links a').forEach(link => {
      const active = link.getAttribute('href') === '#' + target;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });

    if (opts.updateHash !== false && location.hash !== '#' + target) {
      try {
        if (opts.replace) history.replaceState({ view: target }, '', '#' + target);
        else history.pushState({ view: target }, '', '#' + target);
      } catch (e) {
        location.hash = target;
      }
    }
    window.scrollTo(0, 0);
  }

  // ---------- 忌口 / 下厨记录持久化 ----------
  function loadAvoid() {
    return safeParse('zhishi_avoid', [], v => Array.isArray(v) && v.every(x => typeof x === 'string'));
  }

  // ---------- 个性化推荐开关 ----------
  function loadPersonalize() {
    const v = safeParse('zhishi_personalize', true, x => typeof x === 'boolean');
    return v !== false;
  }
  function savePersonalize() {
    try { localStorage.setItem('zhishi_personalize', JSON.stringify(state.personalize)); }
    catch (e) { /* 隐私模式写入失败时静默降级 */ }
  }

  // ---------- 烹饪语音播报开关 ----------
  function loadSpeech() {
    const v = safeParse('zhishi_speech', false, x => typeof x === 'boolean');
    return v === true; // 默认关闭，避免打开页面就突然出声
  }
  function saveSpeech() {
    try { localStorage.setItem('zhishi_speech', JSON.stringify(state.speech)); }
    catch (e) { /* 隐私模式下忽略 */ }
  }
  function saveAvoid() {
    try { localStorage.setItem('zhishi_avoid', JSON.stringify(state.avoid)); }
    catch (e) { /* 隐私模式下忽略 */ }
  }
  function loadCookLog() {
    const raw = safeParse('zhishi_cook_log', [], v =>
      Array.isArray(v) && v.length <= 2000 &&
      v.every(x => x && typeof x.id === 'string' && typeof x.name === 'string'));
    // 补齐字段：缺 count 会让「累计下厨次数」算成 NaN，缺 lastAt 会渲染出 Invalid Date
    return raw.map(x => {
      const count = Math.floor(Number(x.count));
      const rating = Math.round(Number(x.rating));
      const lastAt = Number(x.lastAt);
      return Object.assign({}, x, {
        count: Number.isFinite(count) && count > 0 ? Math.min(count, 999) : 1,
        rating: Number.isFinite(rating) ? Math.max(0, Math.min(5, rating)) : 0,
        lastAt: Number.isFinite(lastAt) && lastAt > 0 ? lastAt : Date.now(),
        note: typeof x.note === 'string' ? x.note : '',
        emoji: typeof x.emoji === 'string' ? x.emoji : '🍽️'
      });
    });
  }
  function saveCookLog() {
    try { localStorage.setItem('zhishi_cook_log', JSON.stringify(state.cookLog)); }
    catch (e) { /* 隐私模式下忽略 */ }
    refreshProfile(); // 下厨与评分是画像最强的信号，保存后立即更新
  }
  // 忌口过滤：主料中含忌口食材的菜一律排除
  function isAvoided(r) {
    return r.ingredients.some(i => state.avoid.includes(RecipeEngine.normalizeIngredient(i.name)))
      || (r.staples || []).some(i => state.avoid.includes(RecipeEngine.normalizeIngredient(i.name)));
  }
  function withoutAvoided(list) { return list.filter(r => !isAvoided(r)); }

  // ---------- 收藏持久化 ----------
  function loadFavorites() {
    const raw = safeParse('zhishi_favorites', [], v =>
      Array.isArray(v) && v.every(x => x && typeof x.id === 'string' && typeof x.name === 'string'));
    // 以知识库最新数据为准重建收藏项：旧版本导出、手工编辑或字段缺失时也能正常渲染
    return raw.map(item => {
      const base = RECIPES.find(r => r.id === item.id);
      if (!base) return null;
      return Object.assign({}, base, { favedAt: item.favedAt || Date.now() });
    }).filter(Boolean);
  }
  function saveFavorites() {
    try { localStorage.setItem('zhishi_favorites', JSON.stringify(state.favorites)); }
    catch (e) { /* 隐私模式下忽略 */ }
    updateFavCount();
    refreshProfile();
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
    const isValid = v => v && typeof v === 'object' && !Array.isArray(v) &&
      Object.keys(v).every(k => /^\d{4}-\d{2}-\d{2}$/.test(k) && Array.isArray(v[k]) && v[k].every(isNutritionEntry));
    const log = safeParse('zhishi_nutrition_log', {}, isValid);
    // 单条记录补齐 servings 与四个营养字段：旧版本备份或手工编辑可能缺字段，
    // 缺 servings 会让当天合计变成 NaN，缺 kcal 会渲染出「NaN 千卡」
    const num = v => (Number.isFinite(Number(v)) ? Number(v) : 0);
    Object.keys(log).forEach(date => {
      log[date] = log[date].map(e => Object.assign({}, e, {
        servings: num(e.servings) > 0 ? num(e.servings) : 1,
        time: typeof e.time === 'string' && /^\d{1,2}:\d{2}$/.test(e.time) ? e.time : '',
        nutrition: {
          kcal: num(e.nutrition && e.nutrition.kcal),
          protein: num(e.nutrition && e.nutrition.protein),
          carb: num(e.nutrition && e.nutrition.carb),
          fat: num(e.nutrition && e.nutrition.fat)
        }
      }));
    });
    return log;
  }
  function saveNutritionLog() {
    try { localStorage.setItem('zhishi_nutrition_log', JSON.stringify(state.nutritionLog)); }
    catch (e) { /* 隐私模式下忽略 */ }
    refreshProfile();
  }
  function loadNutritionGoals() {
    const saved = safeParse('zhishi_nutrition_goals', {}, v => v && typeof v === 'object' && !Array.isArray(v));
    const goals = Object.assign({}, DEFAULT_GOALS);
    ['kcal', 'protein', 'carb', 'fat'].forEach(k => {
      const n = Number(saved[k]);
      if (Number.isFinite(n) && n > 0 && n <= 10000) goals[k] = n;
    });
    return goals;
  }
  function saveNutritionGoals() {
    try { localStorage.setItem('zhishi_nutrition_goals', JSON.stringify(state.nutritionGoals)); }
    catch (e) { /* 隐私模式下忽略 */ }
  }
  function loadRefProfile() {
    const p = safeParse('zhishi_ref_profile', {}, v => v && typeof v === 'object' && !Array.isArray(v));
    const gender = p.gender === 'female' ? 'female' : 'male';
    return {
      gender,
      activity: DRI_ENERGY[gender][p.activity] ? p.activity : 'light'
    };
  }
  function saveRefProfile() {
    try { localStorage.setItem('zhishi_ref_profile', JSON.stringify(state.refProfile)); }
    catch (e) { /* 隐私模式下忽略 */ }
  }
  // 按性别与活动水平给出成人参考摄入量；碳水/脂肪按供能比中值换算为克
  function getReference() {
    const { gender, activity } = state.refProfile;
    const kcal = DRI_ENERGY[gender][activity];
    const protein = DRI_PROTEIN[gender];
    const carb = Math.round(kcal * 0.55 / 4);
    const fat = Math.round(kcal * 0.25 / 9);
    return {
      kcal, protein, carb, fat,
      carbMin: Math.round(kcal * 0.50 / 4), carbMax: Math.round(kcal * 0.65 / 4),
      fatMin: Math.round(kcal * 0.20 / 9), fatMax: Math.round(kcal * 0.30 / 9),
      fiber: '25–30 g',
      water: gender === 'male' ? '1700 ml' : '1500 ml',
      oil: '25–30 g', salt: '＜5 g',
      meals: { '早餐': Math.round(kcal * 0.3), '午餐': Math.round(kcal * 0.4), '晚餐': Math.round(kcal * 0.3) }
    };
  }
  function mealOf(entry) {
    if (MEALS.includes(entry.meal)) return entry.meal;
    // 兼容「9:05」这种一位数小时，切片取前两位会得到「9:」→ NaN → 全落到加餐
    const h = parseInt(String(entry.time || '12:00').split(':')[0], 10);
    const hour = Number.isFinite(h) ? h : 12;
    if (hour < 10) return '早餐';
    if (hour < 15) return '午餐';
    if (hour < 21) return '晚餐';
    return '加餐';
  }
  function mealFromNow() {
    const h = new Date().getHours();
    if (h < 10) return '早餐';
    if (h < 15) return '午餐';
    if (h < 21) return '晚餐';
    return '加餐';
  }
  function getDayEntries() {
    return state.nutritionLog[state.nutritionDate] || [];
  }
  function calcTotals(entries) {
    return entries.reduce((t, e) => {
      const n = e.nutrition || {};
      // servings 缺失或非法时按 1 份计，否则整天的合计会变成 NaN
      const s = Number(e.servings) > 0 ? Number(e.servings) : 1;
      t.kcal += (Number(n.kcal) || 0) * s;
      t.protein += (Number(n.protein) || 0) * s;
      t.carb += (Number(n.carb) || 0) * s;
      t.fat += (Number(n.fat) || 0) * s;
      return t;
    }, { kcal: 0, protein: 0, carb: 0, fat: 0 });
  }

  // ---------- 弹窗焦点管理（无障碍） ----------
  const FOCUSABLE_SELECTOR = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  const MODAL_IDS = ['recipeModal', 'foodPickerModal', 'goalModal', 'cookModal', 'cookNoteModal'];
  let lastFocused = null;

  // 弹窗打开时把背后的整页设为 inert：键盘和读屏都无法进入背景内容
  function setAppInert(on) {
    const app = $('app');
    if (app && 'inert' in app) app.inert = on;
  }

  function rememberFocus() {
    if (!lastFocused || !document.activeElement || document.activeElement === document.body) {
      lastFocused = document.activeElement;
    }
  }
  function focusFirst(modal) {
    const target = modal && modal.querySelector(FOCUSABLE_SELECTOR);
    if (target) setTimeout(() => target.focus(), 0);
  }
  function restoreFocus() {
    // 仍有其他弹窗开着时保持背景 inert，否则先解除再回焦
    const stillOpen = MODAL_IDS.some(id => { const m = $(id); return m && !m.hidden; });
    if (!stillOpen) setAppInert(false);
    if (lastFocused && document.contains(lastFocused)) {
      try { lastFocused.focus(); } catch (e) { /* 元素已不可聚焦 */ }
    }
    lastFocused = null;
  }
  function trapTab(e) {
    if (e.key !== 'Tab') return;
    const open = MODAL_IDS.map(id => $(id)).find(m => m && !m.hidden);
    if (!open) return;
    const items = [...open.querySelectorAll(FOCUSABLE_SELECTOR)].filter(el => el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  // ---------- 提示条 ----------
  let toastTimer = null;
  function showToast(text, ms) {
    const el = $('toast');
    el.textContent = text;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), ms || 2000);
  }

  // ---------- 初始化选项 ----------

  // 「常备」页签：按食材在食谱中的出现频次取前 24 个，自动贴合最常用的一批。
  // 一屏内不滚动也能看全，数量与右侧偏好卡的高度相匹配，两栏底部自然对齐。
  const HOT_INGREDIENTS = (() => {
    const freq = new Map();
    RECIPES.forEach(r => (r.ingredients || []).forEach(i => {
      const name = typeof i === 'string' ? i : i.name;
      freq.set(name, (freq.get(name) || 0) + 1);
    }));
    return [...freq.entries()]
      .filter(([name]) => COMMON_INGREDIENTS.includes(name))
      .sort((a, b) => b[1] - a[1])
      .slice(0, 24)
      .map(([name]) => name);
  })();

  // 页签顺序：常备 → 各分类 → 全部；标签压到两个字，保证一行放得下
  // 页签标签统一压到两个字：7 个分类一行放得下，手机上也不会挤成两行
  const CAT_SHORT = { '主食谷物': '主食', '肉蛋水产': '肉蛋', '豆奶制品': '豆奶', '坚果种子': '坚果', '蔬菜菌菇': '蔬菜', '水果': '水果', '调味配菜': '调味' };
  const ING_TABS = [
    { id: 'hot', label: '🔥 常备', items: HOT_INGREDIENTS },
    ...INGREDIENT_CATEGORIES.map(c => ({ id: c.name, label: `${c.icon} ${CAT_SHORT[c.name] || c.name}`, items: c.items })),
    { id: 'all', label: '全部', items: COMMON_INGREDIENTS }
  ];

  function renderIngCatTabs() {
    $('ingCatTabs').innerHTML = ING_TABS.map(t => {
      const active = state.ingCat === t.id;
      // roving tabindex：整组页签在 Tab 顺序里只占一格，组内用方向键移动
      return `<button class="cat-tab${active ? ' active' : ''}" type="button" role="tab"
        id="ingTab-${esc(t.id)}" aria-controls="quickChips" aria-selected="${active}"
        tabindex="${active ? '0' : '-1'}" data-cat="${esc(t.id)}">${t.label}</button>`;
    }).join('');
  }

  // 页签组的方向键 / Home / End 导航（WAI-ARIA Tabs 模式）
  function bindTablistKeys(container, selector) {
    container.addEventListener('keydown', e => {
      const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (step == null && e.key !== 'Home' && e.key !== 'End') return;
      const tabs = [...container.querySelectorAll(selector)];
      const i = tabs.indexOf(document.activeElement);
      if (i < 0) return;
      e.preventDefault();
      let next = i;
      if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = tabs.length - 1;
      else next = (i + step + tabs.length) % tabs.length;
      tabs[next].focus();
      tabs[next].click(); // 焦点移动即选中，减少一次额外操作
      // 切换会重建页签 DOM，按 data 标记把焦点还回同一个页签
      const key = tabs[next].dataset.cat || tabs[next].dataset.weekCat;
      if (key) {
        const again = container.querySelector(`[data-cat="${key}"], [data-week-cat="${key}"]`);
        if (again) again.focus();
      }
    });
  }

  function renderQuickChips() {
    const q = state.ingQuery.trim();
    let items;
    let emptyText = '没有匹配的食材，点「添加」直接加入清单';
    if (q) {
      items = COMMON_INGREDIENTS.filter(n => n.includes(q) || q.includes(n));
    } else {
      const tab = ING_TABS.find(t => t.id === state.ingCat) || ING_TABS[0];
      items = tab.items;
      emptyText = '这一类还没有收录食材';
    }
    $('quickChips').innerHTML = items.length
      ? items.map(name => `<button class="quick-chip" data-name="${esc(name)}" type="button">${esc(name)}</button>`).join('')
      : `<p class="chips-empty">${emptyText}</p>`;
    $('ingCatTabs').classList.toggle('is-searching', !!q);
    renderIngCatTabs();    syncQuickChipStates();
    renderChipsFoot();
  }

  function clearIngQuery() {
    if (!state.ingQuery) return;
    state.ingQuery = '';
    renderQuickChips();
  }

  // 食材池底部的一行说明：告诉用户「现在在哪个范围里挑」
  function renderChipsFoot() {
    const q = state.ingQuery.trim();
    if (q) {
      $('chipsFoot').textContent = `搜索「${q}」· 回车可把「${q}」直接加入清单`;
      return;
    }
    const tab = ING_TABS.find(t => t.id === state.ingCat) || ING_TABS[0];
    // 池子限高约 4 行，超过就要提示可滚动，否则用户以为只收录了这些
    const overflow = tab.items.length > 32 ? ' · 上下滚动查看全部' : '';
    $('chipsFoot').textContent = state.ingCat === 'hot'
      ? `常备 ${HOT_INGREDIENTS.length} 种 · 按食谱使用频率排序，其余见上方分类`
      : `共 ${tab.items.length} 种${overflow}`;
  }

  // 图鉴的筛选按钮直接取自数据中真实出现的标签。
  // 实验室的口味/目标选项刻意保持精简（四个），但数据里还有「咸鲜 / 甜口 / 酸辣 / 快手」，
  // 若图鉴沿用同一份选项，这些菜只能靠「不限」翻页找到，等于没有入口。
  function tagOptions(key) {
    const count = new Map();
    RECIPES.forEach(r => (r[key] || []).forEach(t => count.set(t, (count.get(t) || 0) + 1)));
    const order = [...count.keys()].sort((a, b) => count.get(b) - count.get(a) || a.localeCompare(b, 'zh'));
    return [{ id: 'any', label: '不限' }].concat(order.map(t => ({ id: t, label: t })));
  }

  // 图鉴四个筛选组各有一个「不限」，光看文字读屏分不清属于哪一组，
  // 因此按钮补 aria-pressed 表示选中态，分组语境由容器的 aria-label 提供。
  function filterBtn(filter, o, active) {
    return `<button class="filter-btn${active ? ' active' : ''}" data-filter="${filter}" data-id="${esc(o.id)}" aria-pressed="${active ? 'true' : 'false'}">${esc(o.label)}</button>`;
  }

  function initOptions() {
    renderQuickChips();
    $('tasteOptions').innerHTML = TASTE_OPTIONS.map(o =>
      `<button class="option-btn${o.id === state.taste ? ' active' : ''}" data-type="taste" data-id="${o.id}">${o.emoji} ${o.label}</button>`).join('');
    $('goalOptions').innerHTML = GOAL_OPTIONS.map(o =>
      `<button class="option-btn${o.id === state.goal ? ' active' : ''}" data-type="goal" data-id="${o.id}">${o.emoji} ${o.label}</button>`).join('');
    $('statRecipes').textContent = RECIPES.length + '+';
    $('startStatRecipes').textContent = RECIPES.length + '+';
    $('startStatIngredients').textContent = COMMON_INGREDIENTS.length;
    $('libraryTasteFilter').innerHTML = tagOptions('taste').map(o => filterBtn('taste', o, o.id === state.libraryTaste)).join('');
    $('libraryGoalFilter').innerHTML = tagOptions('goals').map(o => filterBtn('goal', o, o.id === state.libraryGoal)).join('');
    $('libraryTimeFilter').innerHTML = [
      { id: 'any', label: '不限' }, { id: '15', label: '15 分钟内' },
      { id: '30', label: '30 分钟内' }, { id: '60', label: '60 分钟内' }
    ].map(o => filterBtn('time', o, o.id === state.libraryTime)).join('');
    // 热量区间：减脂人群按 300/500 kcal 分档最直观
    $('libraryKcalFilter').innerHTML = [
      { id: 'any', label: '不限' }, { id: 'light', label: '300 kcal 以下' },
      { id: 'mid', label: '300–500 kcal' }, { id: 'high', label: '500 kcal 以上' }
    ].map(o => filterBtn('kcal', o, o.id === state.libraryKcal)).join('');
    renderAvoidOptions();
    renderPrefSummary();
    renderLibrary();
    updateFavCount();
  }

  function updateFavCount() {
    $('navFavCount').textContent = state.favorites.length;
  }

  function renderAvoidOptions() {
    $('avoidOptions').innerHTML = AVOID_CANDIDATES.map(name =>
      `<button class="avoid-chip${state.avoid.includes(name) ? ' active' : ''}" data-avoid="${name}" title="点击切换忌口">${name}</button>`).join('');
    $('avoidCount').textContent = state.avoid.length + ' 种';
  }

  function renderPrefSummary() {
    const taste = TASTE_OPTIONS.find(o => o.id === state.taste);
    const goal = GOAL_OPTIONS.find(o => o.id === state.goal);
    const tasteText = state.taste === 'any' ? '不限口味' : taste.label;
    const goalText = state.goal === 'any' ? '均衡饮食' : goal.label;
    const avoidText = state.avoid.length ? ` · 忌口 ${state.avoid.length} 种` : '';
    $('prefSummaryText').textContent = `${tasteText} · ${goalText} · ${state.maxTime} 分钟${avoidText}`;
  }

  // ---------- 个性化口味画像 ----------
  function buildProfile() {
    if (typeof TasteProfile === 'undefined') return null;
    return TasteProfile.build({
      favorites: state.favorites,
      cookLog: state.cookLog,
      nutritionLog: state.nutritionLog,
      recipes: RECIPES
    });
  }

  function renderProfile() {
    const strip = $('profileStrip');
    if (!strip) return;

    const profile = buildProfile();
    state.profile = profile;

    $('personalizeToggle').checked = state.personalize;
    strip.classList.toggle('off', !state.personalize);
    $('profileLabel').textContent = profile && !profile.empty ? profile.label : '尚未形成偏好';
    $('profileSummary').textContent = profile ? profile.summary : '画像模块未加载';

    const box = $('profileMetrics');
    if (!profile || profile.empty) {
      box.innerHTML = '<span class="profile-empty">暂无行为数据 · 收藏或下厨后自动生成</span>';
      return;
    }

    const bars = profile.topTastes.slice(0, 3).map(t => {
      const pct = Math.round((profile.tastes[t] || 0) * 100);
      return `<span class="profile-bar" title="偏好度 ${pct}%">
        <span class="profile-bar-label">${esc(t)}</span>
        <span class="profile-bar-track"><span class="profile-bar-fill" style="width:${pct}%"></span></span>
      </span>`;
    }).join('');
    const ings = profile.topIngredients.slice(0, 3)
      .map(n => `<span class="profile-ing">${esc(n)}</span>`).join('');
    box.innerHTML = bars + ings;
  }

  // 行为数据变化后刷新画像；DOM 未就绪时静默跳过
  function refreshProfile() {
    try { renderProfile(); } catch (e) { /* 忽略渲染期异常，不阻断主流程 */ }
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

  function syncQuickChipStates() {
    document.querySelectorAll('#quickChips .quick-chip').forEach(btn => {
      const active = state.ingredients.includes(btn.dataset.name);
      btn.classList.toggle('active', active);
      // 文本始终是纯食材名，对勾由 CSS ::before 渲染，避免「＋ 名字」重复几十次的噪音
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.title = active ? `已选中：${btn.dataset.name}，点击移除` : `添加${btn.dataset.name}`;
    });
  }

  // 预计算每道菜主料的归一化集合，用于「现在就能做 N 道」的即时统计
  const RECIPE_ING_SETS = RECIPES.map(r => new Set(
    (r.ingredients || []).map(i => RecipeEngine.normalizeIngredient(i.name)).filter(Boolean)
  ));

  function renderCtaReady() {
    const el = $('ctaReady');
    if (!el) return;
    if (!state.ingredients.length) {
      el.textContent = '· 先选 1–2 种食材';
      el.classList.add('is-empty');
      return;
    }
    const picked = state.ingredients;
    let ready = 0;
    let hit = 0;
    RECIPE_ING_SETS.forEach(s => {
      if (s.size === 0) return;
      const matched = picked.filter(n => s.has(n)).length;
      if (!matched) return;
      hit++;
      if (matched === s.size) ready++;
    });
    el.classList.remove('is-empty');
    el.textContent = ready ? `· ${ready} 道菜现在就能做` : `· ${hit} 道菜用得上这些食材`;
  }

  function renderIngredients() {
    const box = $('selectedChips');
    $('selectedCount').textContent = state.ingredients.length;
    $('selectedBar').classList.toggle('is-empty', !state.ingredients.length);
    $('clearIngredientsBtn').hidden = !state.ingredients.length;
    if (!state.ingredients.length) {
      box.innerHTML = '<p class="chips-empty">还没有选食材，从下面挑几个，或直接输入名称</p>';
      syncQuickChipStates();
      renderCtaReady();
      return;
    }
    box.innerHTML = state.ingredients.map(name =>
      `<span class="selected-chip">${esc(name)}<button data-remove="${esc(name)}" aria-label="移除${esc(name)}">×</button></span>`).join('');
    syncQuickChipStates();
    renderCtaReady();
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
    switchView('result');
    $('loadingBox').hidden = false;
    $('emptyState').hidden = true;
    $('recipeGrid').innerHTML = '';

    const messages = ['AI 正在分析食材组合…', '计算口味与目标匹配度…', '估算营养结构…', '即将呈上定制食谱 ✦'];
    messages.forEach((msg, i) => setTimeout(() => { $('loadingText').textContent = msg; }, i * 280));

    setTimeout(() => {
      const prefs = {
        taste: state.taste,
        goal: state.goal,
        maxTime: state.maxTime,
        // 个性化关闭时传 null，引擎退化为纯本次偏好推荐
        profile: state.personalize ? buildProfile() : null
      };
      const results = withoutAvoided(RecipeEngine.recommend(state.ingredients, prefs));
      state.results = results;
      $('loadingBox').hidden = true;
      btn.disabled = false;
      btn.querySelector('.btn-label').textContent = '重新生成食谱';

      $('resultSubtitle').textContent = results.length
        ? `根据你选择的 ${state.ingredients.length} 种食材，找到 ${results.length} 个匹配方案（按匹配度排序）`
        : '暂时没有找到合适食谱，换个食材组合试试';

      renderPlan(results);
      if (!results.length) {
        $('emptyState').hidden = false;
        $('emptyState').querySelector('h3').textContent = '没有匹配的食谱';
        $('resultToolbar').hidden = true;
      } else {
        state.resultReady = 'all';
        $('resultToolbar').hidden = false;
        renderResultToolbar();
        renderVisibleResults();
      }
    }, 1200);
  }

  // ---------- 结果筛选 ----------
  function getVisibleResults() {
    if (state.resultReady === 'all') return state.results;
    return state.results.filter(r => {
      if (typeof r.matchScore !== 'number') return false;
      const missing = (r.missingIngredients || []).length;
      return state.resultReady === 'cookable' ? missing === 0 : (missing >= 1 && missing <= 2);
    });
  }
  function renderVisibleResults() { renderRecipes($('recipeGrid'), getVisibleResults()); }
  function renderResultToolbar() {
    document.querySelectorAll('#resultToolbar .filter-btn').forEach(b => {
      const on = b.dataset.ready === state.resultReady;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    const all = state.results;
    const missingOf = r => (r.missingIngredients || []).length;
    const scored = all.filter(r => typeof r.matchScore === 'number');
    const cookable = scored.filter(r => missingOf(r) === 0).length;
    const near = scored.filter(r => missingOf(r) >= 1 && missingOf(r) <= 2).length;
    $('resultToolbarHint').textContent = `共 ${all.length} 道 · 食材齐全 ${cookable} 道 · 缺 1–2 样 ${near} 道`;
  }

  // ---------- 食谱图鉴 ----------
  function getFilteredRecipes() {
    const q = state.libraryQuery.trim();
    const list = RECIPES.filter(r => {
      if (isAvoided(r)) return false;
      if (state.libraryTaste !== 'any' && !r.taste.includes(state.libraryTaste)) return false;
      if (state.libraryGoal !== 'any' && !r.goals.includes(state.libraryGoal)) return false;
      if (state.libraryTime !== 'any' && r.time > Number(state.libraryTime)) return false;
      if (state.libraryKcal !== 'any') {
        const k = r.nutrition.kcal;
        if (state.libraryKcal === 'light' && k >= 300) return false;
        if (state.libraryKcal === 'mid' && (k < 300 || k > 500)) return false;
        if (state.libraryKcal === 'high' && k <= 500) return false;
      }
      if (q && !r.name.includes(q) && !r.ingredients.some(i => i.name.includes(q))) return false;
      return true;
    });

    // 排序只在用户显式选择时生效，默认保留知识库原始顺序
    const sorters = {
      time: (a, b) => a.time - b.time,
      kcalAsc: (a, b) => a.nutrition.kcal - b.nutrition.kcal,
      kcalDesc: (a, b) => b.nutrition.kcal - a.nutrition.kcal,
      protein: (a, b) => b.nutrition.protein - a.nutrition.protein
    };
    const sorter = sorters[state.librarySort];
    return sorter ? list.sort(sorter) : list;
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
        <span class="meal-emoji">${dishIcon(r)}</span>
        <div class="meal-info"><strong>${esc(r.name)}</strong><small>约 ${r.nutrition.kcal} 千卡 · ${r.time} 分钟</small></div>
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
    let pool = withoutAvoided(RECIPES);
    if (state.ingredients.length) {
      const matched = withoutAvoided(RecipeEngine.recommend(state.ingredients, {
        taste: state.taste, goal: state.goal, maxTime: state.maxTime,
        profile: state.personalize ? buildProfile() : null
      }));
      if (matched.length >= 3) pool = matched.slice(0, 8);
    }
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (!pick) return;
    state.results = [pick];
    $('loadingBox').hidden = true;
    $('emptyState').hidden = true;
    state.resultReady = 'all';
    $('resultToolbar').hidden = false;
    renderResultToolbar();
    renderVisibleResults();
    renderPlan(state.results);
    $('resultSubtitle').textContent = '🎲 手气不错！为你抽到「' + pick.name + '」，点击查看完整做法';
    switchView('result');
    showToast('今天吃：' + pick.name);
  }

  // ---------- 渲染食谱卡片 ----------
  function renderRecipes(container, recipes) {
    // 防御：缺字段的记录（旧版本数据/手工导入）不应让整个列表渲染中断
    const list = (recipes || []).filter(r =>
      r && r.nutrition && Array.isArray(r.taste) && Array.isArray(r.steps));
    if (!list.length) { container.innerHTML = ''; return; }
    container.innerHTML = list.map((r, i) => {
      const faved = isFavorite(r.id);
      const tags = [
        ...r.taste.slice(0, 2).map(t => `<span class="tag orange">${esc(t)}</span>`),
        // 个性化加成只在推荐结果页展示，收藏快照中的旧加成不重复显示
        (container.id === 'recipeGrid' && r.personalBoost >= 0.01)
          ? `<span class="personal-chip" title="${esc((r.personalReasons || []).join('；'))}">✦ 偏好加成 +${Math.round(r.personalBoost * 100)}</span>`
          : '',
        r.isCreative ? '<span class="tag">AI 创意</span>' : '',
        `<span class="tag gray">${esc(r.difficulty)}</span>`
      ].join('');
      const used = r.matchedIngredients || [];
      const missing = r.missingIngredients || [];
      // 缺料时优先提示可替代食材，让「差一样」不再等于「做不了」
      const missingText = missing.slice(0, 2).map(name => {
        const subs = typeof getSubstitutes === 'function' ? getSubstitutes(name) : [];
        return subs.length ? `${name}（可换${subs[0].name}）` : name;
      }).join('、');
      const matched = r.matchScore
        ? (missing.length
            ? `已用 ${used.length} 种 · 还缺 ${missingText}${missing.length > 2 ? ` 等 ${missing.length} 种` : ''}`
            : `已用 ${used.length} 种 · 食材齐全 ✓`)
        : '点击查看完整食材清单';
      return `
        <article class="recipe-card" style="animation-delay:${i * 60}ms" data-id="${esc(r.id)}">
          <div class="card-cover" style="background:${safeCover(r.cover)}">
            <span class="match-badge">${r.matchScore ? '✦ 匹配度 ' + r.matchScore + '%' : '✦ 精选食谱'}</span>
            <button class="fav-btn${faved ? ' active' : ''}" data-fav="${esc(r.id)}" title="${faved ? '取消收藏' : '收藏'}">${faved ? '♥' : '♡'}</button>
            <span class="cover-emoji">${dishIcon(r)}</span>
          </div>
          <div class="card-body">
            <div class="card-top"><h3 class="card-title">${esc(r.name)}</h3></div>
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
              <span class="matched-ing" title="${esc(matched)}">${esc(matched)}</span>
              <button class="detail-link" data-detail="${esc(r.id)}">查看做法 →</button>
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
  // 份量换算：把 "2个" / "150g" / "1勺" 中的数字按倍数缩放
  function scaleAmount(amount, factor) {
    const m = String(amount).match(/^(\d+(?:\.\d+)?)\s*(.*)$/);
    if (!m) return amount; // "少许"、"适量" 等保持不变
    const scaled = Number(m[1]) * factor;
    const num = Number.isInteger(scaled) ? String(scaled) : String(Number(scaled.toFixed(1)));
    return num + m[2];
  }

  function openModal(id) {
    const r = state.results.find(x => x.id === id)
      || state.favorites.find(x => x.id === id)
      || RECIPES.find(x => x.id === id);
    if (!r) return;
    state.modalRecipe = r;
    state.modalServings = 1;
    renderModalContent();
    rememberFocus();
    $('recipeModal').hidden = false;
    setAppInert(true);
    document.body.style.overflow = 'hidden';
    focusFirst($('recipeModal'));
  }

  function renderModalContent() {
    const r = state.modalRecipe;
    if (!r) return;
    const faved = isFavorite(r.id);
    const factor = state.modalServings;
    const plan = buildPlan(r);
    const nu = {
      kcal: Math.round(r.nutrition.kcal * factor),
      protein: Math.round(r.nutrition.protein * factor),
      carb: Math.round(r.nutrition.carb * factor),
      fat: Math.round(r.nutrition.fat * factor)
    };
    const ingredientsHtml = r.ingredients.map(i => {
      const name = RecipeEngine.normalizeIngredient(i.name);
      const used = r.matchedIngredients && r.matchedIngredients.includes(name);
      // 只有来自推荐结果（有匹配信息）且确实缺少的食材，才提示可替代项
      const subs = (!used && r.matchScore && typeof getSubstitutes === 'function')
        ? getSubstitutes(name) : [];
      const subLabel = subs.length
        ? ` <span class="ingredient-sub" title="可用「${esc(subs[0].name)}」替代：${esc(subs[0].note)}">→ ${esc(subs[0].name)}</span>`
        : '';
      return `<span class="ingredient-item${used ? '' : ' extra'}">${esc(i.name)} · ${esc(scaleAmount(i.amount, factor))}${used ? ' ✓' : subLabel}</span>`;
    }).join('');
    const staplesHtml = (r.staples || []).map(i =>
      `<span class="ingredient-item extra">${esc(i.name)} · ${esc(scaleAmount(i.amount, factor))}</span>`).join('');

    // 评分分解：仅推荐结果带有各维度分数，图鉴/收藏中的食谱不显示
    const scoreDims = [
      { key: 'coverage', label: '食材覆盖' }, { key: 'tasteScore', label: '口味匹配' },
      { key: 'goalScore', label: '目标匹配' }, { key: 'timeScore', label: '时间适配' },
      { key: 'difficultyScore', label: '难度适配' }
    ];
    const scoreHtml = typeof r.coverage === 'number' ? (() => {
      const missing = r.missingIngredients || [];
      const used = (r.matchedIngredients || []).length;
      const note = missing.length
        ? `你已有的 ${used} 种食材覆盖了该菜的主要原料，再补 ${missing.slice(0, 3).map(esc).join('、')} 即可下厨。`
        : `你选择的食材已覆盖这道菜的全部主料，可以直接开做。`;
      return `<div class="score-breakdown">
        <div class="score-head"><strong>🔍 为什么推荐这道菜</strong><small>加权总分 ${r.matchScore || '--'}%</small></div>
        ${scoreDims.map(d => {
          const val = Math.round((r[d.key] || 0) * 100);
          return `<div class="score-row"><span>${d.label}</span><span class="score-track"><i style="width:${val}%"></i></span><b>${val}%</b></div>`;
        }).join('')}
        ${r.personalBoost >= 0.01 ? (() => {
          // 个性化加成上限 12 分，按比例填充进度条
          const pct = Math.round(r.personalBoost / 0.12 * 100);
          const reasons = (r.personalReasons || []).join(' · ');
          return `<div class="score-row personal"><span>个性化偏好</span><span class="score-track"><i style="width:${pct}%"></i></span><b>+${Math.round(r.personalBoost * 100)}</b></div>
            ${reasons ? `<div class="score-note personal-note">🧠 ${esc(reasons)}</div>` : ''}`;
        })() : ''}
        <div class="score-note">${note}</div>
      </div>`;
    })() : '';

    $('modalContent').innerHTML = `
      <div class="modal-hero" style="background:${safeCover(r.cover)}"><span>${dishIcon(r)}</span></div>
      <div class="modal-body">
        <h2 id="modalTitle">${esc(r.name)}</h2>
        <div class="modal-tags">
          <span class="tag orange">✦ 匹配度 ${r.matchScore || '--'}%</span>
          <span class="tag">⏱ ${r.time} 分钟</span>
          <span class="tag gray">${esc(r.difficulty)}</span>
          ${r.taste.map(t => `<span class="tag">${esc(t)}</span>`).join('')}
        </div>
        ${scoreHtml}
        <div class="serving-control">
          <span>👥 用餐人数</span>
          <button class="servings-btn" data-modal-servings="-" aria-label="减少人数">−</button>
          <strong id="modalServings">${factor}</strong>
          <button class="servings-btn" data-modal-servings="+" aria-label="增加人数">＋</button>
          <span class="serving-note">食材与营养已按 ${factor} 人份换算</span>
        </div>
        <div class="modal-nutrition">
          <div><strong>${nu.kcal}</strong><small>千卡</small></div>
          <div><strong>${nu.protein}g</strong><small>蛋白质</small></div>
          <div><strong>${nu.carb}g</strong><small>碳水化合物</small></div>
          <div><strong>${nu.fat}g</strong><small>脂肪</small></div>
        </div>
        <div class="modal-section-title">所需食材</div>
        <div class="ingredient-list">${ingredientsHtml}${staplesHtml}</div>
        ${plan.prep.length ? `<div class="prep-box">
          <div class="prep-box-title">🔪 下锅前先处理（${plan.prep.length} 样）</div>
          <ul>${plan.prep.map(x => `<li><b>${esc(x.name)}</b>${esc(x.method)}${x.warn ? `<em class="prep-warn">⚠ ${esc(x.warn)}</em>` : ''}</li>`).join('')}</ul>
        </div>` : ''}
        <div class="modal-section-title">制作步骤<small class="title-note">共 ${plan.steps.length} 步 · 约 ${r.time} 分钟</small></div>
        <ol class="step-list detailed">${plan.steps.map(st => `
          <li>
            <span class="step-txt">${esc(st.text)}</span>
            ${(st.heat || st.minutes) ? `<span class="step-tags">${st.heat ? `<i class="step-tag heat">🔥 ${esc(st.heat)}</i>` : ''}${st.minutes ? `<i class="step-tag time">⏱ ${esc(st.minutes)}</i>` : ''}</span>` : ''}
            ${st.cue ? `<span class="step-cue">✅ ${esc(st.cue)}</span>` : ''}
            ${st.pitfall ? `<span class="step-pit">⚠ ${esc(st.pitfall)}</span>` : ''}
          </li>`).join('')}</ol>
        <div class="tip-box">💡 ${esc(r.tip)}</div>
        <div class="modal-actions">
          <button class="btn btn-primary" data-cook-start="${esc(r.id)}">🍳 进入烹饪模式</button>
          <button class="btn btn-ghost" data-modal-fav="${esc(r.id)}">${faved ? '♥ 已收藏' : '♡ 收藏这道菜'}</button>
          <button class="btn btn-ghost" data-close-modal>关闭</button>
        </div>
      </div>`;
  }

  function closeModal() {
    if ($('recipeModal').hidden) return;
    $('recipeModal').hidden = true;
    restoreFocus();
    document.body.style.overflow = '';
  }

  // ---------- 营养日记 ----------
  function renderReference() {
    const ref = getReference();
    document.querySelectorAll('#refGender button').forEach(b =>
      b.classList.toggle('active', b.dataset.gender === state.refProfile.gender));
    document.querySelectorAll('#refActivity button').forEach(b =>
      b.classList.toggle('active', b.dataset.activity === state.refProfile.activity));

    const cards = [
      { label: '能量', num: ref.kcal + ' kcal', range: '三餐分配 ' + ref.meals['早餐'] + ' / ' + ref.meals['午餐'] + ' / ' + ref.meals['晚餐'] + ' kcal' },
      { label: '蛋白质', num: ref.protein + ' g', range: 'RNI 推荐摄入量' },
      { label: '碳水化合物', num: ref.carb + ' g', range: '供能比 50–65% · ' + ref.carbMin + '–' + ref.carbMax + ' g' },
      { label: '脂肪', num: ref.fat + ' g', range: '供能比 20–30% · ' + ref.fatMin + '–' + ref.fatMax + ' g' }
    ];
    $('referenceGrid').innerHTML = cards.map(c =>
      `<div class="ref-card"><span class="ref-label">${c.label}</span><strong class="ref-num">${c.num}</strong><span class="ref-range">${c.range}</span></div>`).join('');
    $('referenceNotes').innerHTML = [
      '膳食纤维 ' + ref.fiber, '饮水 ' + ref.water, '烹调油 ' + ref.oil,
      '食盐 ' + ref.salt, '三餐能量比 3 : 4 : 3', '参考值不适用于孕期/哺乳期及疾病人群'
    ].map(t => `<span>${t}</span>`).join('');
  }

  function applyReference() {
    const ref = getReference();
    state.nutritionGoals = { kcal: ref.kcal, protein: ref.protein, carb: ref.carb, fat: ref.fat };
    saveNutritionGoals();
    renderNutrition();
    showToast('已应用 ' + (state.refProfile.gender === 'male' ? '男性' : '女性') + ' · ' + ACTIVITY_LABELS[state.refProfile.activity] + ' 推荐目标');
  }

  function renderMealSplit(entries, goals) {
    const ref = getReference();
    const actual = { '早餐': 0, '午餐': 0, '晚餐': 0, '加餐': 0 };
    entries.forEach(e => {
      const n = e.nutrition || {};
      actual[mealOf(e)] += (n.kcal || 0) * (e.servings || 1);
    });
    const goalKcal = goals.kcal || ref.kcal;
    const ratio = goalKcal / ref.kcal;
    const rows = ['早餐', '午餐', '晚餐'].map(name => {
      const target = Math.round(ref.meals[name] * ratio);
      const val = Math.round(actual[name]);
      const pct = target ? Math.min(100, val / target * 100) : 0;
      return `<div class="meal-split-row">
        <span class="m-name">${name}</span>
        <span class="m-track"><span class="m-fill${val > target ? ' over' : ''}" style="width:${pct}%"></span></span>
        <span class="m-val">${val} / ${target} kcal</span>
      </div>`;
    }).join('');
    const snack = Math.round(actual['加餐']);
    $('mealSplit').innerHTML = '<div class="meal-split-title">🍴 三餐热量分配（建议 3 : 4 : 3）</div>' + rows +
      (snack ? `<div class="meal-split-row"><span class="m-name">加餐</span><span class="m-track"></span><span class="m-val">${snack} kcal</span></div>` : '');
  }

  function renderNutrition() {
    $('nutritionDate').value = state.nutritionDate;
    const entries = getDayEntries();
    const totals = calcTotals(entries);
    const goals = state.nutritionGoals;
    renderReference();

    $('kcalValue').textContent = Math.round(totals.kcal);
    $('kcalGoalText').textContent = goals.kcal;
    $('kcalBar').style.width = Math.min(100, totals.kcal / goals.kcal * 100) + '%';
    $('kcalBar').classList.toggle('over', totals.kcal > goals.kcal);
    const kcalLeft = Math.round(goals.kcal - totals.kcal);
    $('kcalRemain').textContent = kcalLeft >= 0
      ? `今日还可摄入 ${kcalLeft} 千卡（已完成 ${Math.round(totals.kcal / goals.kcal * 100)}%）`
      : `已超出目标 ${-kcalLeft} 千卡（已完成 ${Math.round(totals.kcal / goals.kcal * 100)}%）`;
    $('kcalRemain').classList.toggle('over', kcalLeft < 0);

    const macros = [
      { key: 'protein', label: '蛋白质', cls: 'protein' },
      { key: 'carb', label: '碳水', cls: 'carb' },
      { key: 'fat', label: '脂肪', cls: 'fat' }
    ];
    $('macroGrid').innerHTML = macros.map(m => {
      const pct = Math.min(100, totals[m.key] / goals[m.key] * 100);
      const over = totals[m.key] > goals[m.key] ? ' over' : '';
      const gap = Math.round(goals[m.key] - totals[m.key]);
      const gapText = gap >= 0 ? `还差 ${gap} g` : `超出 ${-gap} g`;
      return `<div class="macro-item ${m.cls}">
        <div class="macro-label"><span>${m.label}</span><span>${Math.round(totals[m.key])} / ${goals[m.key]} g</span></div>
        <strong>${Math.round(totals[m.key])} g</strong>
        <div class="progress-track"><div class="progress-fill${over}" style="width:${pct}%"></div></div>
        <div class="macro-gap${over}">${gapText}</div>
      </div>`;
    }).join('');
    renderMealSplit(entries, goals);

    $('logCount').textContent = entries.length + ' 餐';
    $('foodLog').innerHTML = entries.length ? entries.map((e, i) => {
      // 食材条目按克重显示，菜谱条目按份数显示；热量统一显示这一条的合计
      const isIng = e.kind === 'ingredient';
      const serv = Number(e.servings) > 0 ? Number(e.servings) : 1;
      const kcalTotal = Math.round((Number(e.nutrition && e.nutrition.kcal) || 0) * serv);
      const amount = isIng ? `${Number(e.grams) || 0} 克` : `×${serv}`;
      return `
      <div class="food-item">
        <span class="food-emoji" style="--h:${foodHue(e.name)}">${isIng ? foodIcon(e.name) : dishIconFor(e.id, e.emoji)}</span>
        <div class="food-info"><strong>${esc(e.name)}</strong><small>${esc(mealOf(e))} · ${esc(e.time)} · ${kcalTotal} 千卡</small></div>
        <span class="servings-tag">${esc(amount)}</span>
        <button class="food-remove" data-remove-entry="${i}" aria-label="删除${esc(e.name)}">×</button>
      </div>`;
    }).join('')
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
    renderHealthReport();
  }

  function suggestCard(r, reason) {
    return `<div class="suggest-card">
      <div class="suggest-top"><span class="suggest-emoji">${dishIcon(r)}</span><h4>${esc(r.name)}</h4></div>
      <span class="suggest-reason">${esc(reason)}</span>
      <div class="suggest-nutrition">${r.nutrition.kcal} 千卡 · 蛋白 ${r.nutrition.protein}g · ${r.time} 分钟</div>
      <button class="btn btn-primary" data-quick-add="${esc(r.id)}" type="button">＋ 记一餐</button>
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
      grid.innerHTML = RECIPES.filter(r => r.nutrition.kcal <= 250 && !isAvoided(r)).slice(0, 3)
        .map(r => suggestCard(r, '均衡小菜')).join('');
      return;
    }
    $('suggestHint').textContent = '根据营养缺口生成，点击即可记入当日日记';
    const picks = [];
    for (const d of directions) {
      const candidates = RECIPES.filter(r => !eaten.has(r.id) && !isAvoided(r) && d.test(r));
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
      const entries = state.nutritionLog[key] || [];
      days.push({
        label: (d.getMonth() + 1) + '/' + d.getDate(),
        kcal: calcTotals(entries).kcal,
        recorded: entries.length > 0
      });
    }
    const recorded = days.filter(d => d.recorded);
    const inRange = recorded.filter(d => d.kcal >= state.nutritionGoals.kcal * 0.9 && d.kcal <= state.nutritionGoals.kcal * 1.1).length;
    const avg = recorded.length ? Math.round(recorded.reduce((s, d) => s + d.kcal, 0) / recorded.length) : 0;
    $('trendSummary').textContent = recorded.length
      ? `已记录 ${recorded.length} 天 · 日均 ${avg} 千卡 · ${inRange} 天在目标 ±10% 内`
      : '近 7 天暂无记录，柱高为实际摄入';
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
    state.pickerMeal = mealFromNow();
    state.pickerMode = 'recipe';
    state.pickerFoodQuery = '';
    state.pickerFoodCat = 'all';
    state.pickerFood = null;
    state.pickerGrams = 100;
    $('pickerSearch').value = '';
    $('ingredientSearch').value = '';
    $('pickerGrams').value = 100;
    $('pickerServings').textContent = '1';
    renderPickerMeals();
    renderPickerMode();
    rememberFocus();
    $('foodPickerModal').hidden = false;
    setAppInert(true);
    document.body.style.overflow = 'hidden';
    setTimeout(() => (state.pickerMode === 'recipe' ? $('pickerSearch') : $('ingredientSearch')).focus(), 50);
  }
  function closeFoodPicker() {
    if ($('foodPickerModal').hidden) return;
    $('foodPickerModal').hidden = true;
    restoreFocus();
    document.body.style.overflow = '';
  }
  function renderPickerMeals() {
    document.querySelectorAll('#pickerMeals button').forEach(b =>
      b.classList.toggle('active', b.dataset.meal === state.pickerMeal));
  }
  // ---------- 记录一餐：按食材 ----------
  // 营养库里除纯调料外都可以当作「一顿里的某样东西」直接记录。
  // 这样「一个水煮蛋 + 200g 蒸紫薯 + 一杯牛奶」不必先被写成一道菜谱才能进日记。
  const PICKER_SEASONINGS = new Set(['大蒜', '蒜', '葱', '姜', '干辣椒', '香菜']);
  // 图标分四层，按优先级取：
  // 1) NUT_ART —— 坚果手绘 SVG。Unicode 里能表示坚果的只有 🥜 和 🌰 两个，
  //    十九种坚果全挤在 🌰 上，一排看下来全是同一颗栗子，只能自己画。
  // 2) FOOD_ART —— 其余「emoji 里根本没有这种东西」的食材，见下方说明。
  // 3) FOOD_EMOJI —— 有贴切 emoji 的食材，直接取。
  // 4) CAT_ICON —— 兜底按分类给，绝不再让所有没登记的食材一起变成同一个碗。
  const NUT_ART = {
    花生: '<path d="M12 3.2c2.9 0 4.8 2 4.8 4.6 0 1.6-.9 2.4-.9 3.6s.9 1.9.9 3.5c0 2.6-1.9 4.6-4.8 4.6s-4.8-2-4.8-4.6c0-1.6.9-2.3.9-3.5s-.9-2-.9-3.6C7.2 5.2 9.1 3.2 12 3.2z" fill="#D9A05B"/><path d="M9.5 7.4c1.4.4 1.4 2 0 2.4M14.5 7.4c-1.4.4-1.4 2 0 2.4M9.5 13.9c1.4.4 1.4 2 0 2.4M14.5 13.9c-1.4.4-1.4 2 0 2.4" stroke="#B67C3F" stroke-width="1.1" fill="none" stroke-linecap="round"/>',
    核桃: '<circle cx="12" cy="12" r="8.4" fill="#A9743F"/><path d="M12 4.4v15.2" stroke="#7E5028" stroke-width="1.2" stroke-linecap="round"/><path d="M8.7 7.8c1.3 1.1 1.3 3.1 0 4.2M15.3 7.8c-1.3 1.1-1.3 3.1 0 4.2M8.7 13.4c1.3 1.1 1.3 3.1 0 4.2M15.3 13.4c-1.3 1.1-1.3 3.1 0 4.2" stroke="#C99B63" stroke-width="1.2" fill="none" stroke-linecap="round"/>',
    腰果: '<path d="M18.2 4.3c1.3 1.5 1.8 3.5 1.5 5.8-.4 3.3-2.5 6.2-5.2 8.1-1.9 1.3-4 1.9-5.5 1.7-1.1-.1-1.8-.8-1.9-1.7-.1-1.2.8-2.3 2.3-3.2 1.6-.9 3.2-1.7 4.4-3 1.6-1.8 2.4-4.1 2.6-6.2.1-1 .6-1.5 1.8-1.5z" fill="#EBD3A6" stroke="#C7A46A" stroke-width=".9" stroke-linejoin="round"/>',
    杏仁: '<path d="M12 3.1c3.5 3.3 5.3 7.1 5.3 10.5 0 4.1-2.3 6.9-5.3 6.9s-5.3-2.8-5.3-6.9c0-3.4 1.8-7.2 5.3-10.5z" fill="#CB9052"/><path d="M12 6.6c1.5 2.1 2.2 4.3 2.2 6.3 0 2.6-1 4.4-2.2 5.2" stroke="#E7C193" stroke-width="1.1" fill="none" stroke-linecap="round"/>',
    开心果: '<ellipse cx="12" cy="12.4" rx="4.2" ry="5.6" fill="#8FAE4A"/><path d="M11.6 3.6c-3.4.7-5.8 4.3-5.8 8.7 0 4.4 2.4 8 5.8 8.7" stroke="#E3D2A6" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M12.4 3.6c3.4.7 5.8 4.3 5.8 8.7 0 4.4-2.4 8-5.8 8.7" stroke="#D3BE8D" stroke-width="3.2" fill="none" stroke-linecap="round"/>',
    榛子: '<path d="M12 4.8c4 0 7 3.3 7 7.4s-3 7.4-7 7.4-7-3.3-7-7.4 3-7.4 7-7.4z" fill="#B5793C"/><path d="M5.6 8.9c1.8-1.3 4-2.1 6.4-2.1s4.6.8 6.4 2.1" stroke="#DFBF8F" stroke-width="1.7" fill="none" stroke-linecap="round"/><path d="M12 4.9c-.6-1.2-.4-2.1.6-2.7" stroke="#8C5527" stroke-width="1.2" fill="none" stroke-linecap="round"/>',
    松子: '<g transform="rotate(16 12 12)"><path d="M12 3.3c1.9 3.3 2.7 6.6 2.7 9.3 0 3.2-1 5.8-2.7 7.6-1.7-1.8-2.7-4.4-2.7-7.6 0-2.7.8-6 2.7-9.3z" fill="#E8D3A2"/><path d="M12 6.2c.9 2.2 1.2 4.7 1.2 6.8 0 2-.4 3.6-1.2 4.8" stroke="#D6C295" stroke-width=".9" fill="none" stroke-linecap="round"/></g>',
    板栗: '<path d="M5.4 16.4c-.9-1.4-1.2-3.1-1-4.9C4.9 7.4 8.2 4.4 12 4.4s7.1 3 7.6 7.1c.2 1.8-.1 3.5-1 4.9z" fill="#8B4B2A"/><path d="M5.4 16.4h13.2c-.9 1.9-3.4 3.2-6.6 3.2s-5.7-1.3-6.6-3.2z" fill="#E2CDA9"/><path d="M12 4.5c.5-1.1 1.2-1.8 2.1-2.2" stroke="#8B4B2A" stroke-width="1.2" fill="none" stroke-linecap="round"/>',
    白果: '<path d="M12 3.2c3.2 0 5.7 3.7 5.7 8.2 0 4.4-2.6 7.5-5.7 7.5s-5.7-3.1-5.7-7.5c0-4.5 2.5-8.2 5.7-8.2z" fill="#E7CD80"/><path d="M12 3.4c.2-1 .8-1.7 1.5-2.1" stroke="#C6A94F" stroke-width="1.1" fill="none" stroke-linecap="round"/><path d="M12 5.6c-.7 4.2-.7 8.8 0 12.4" stroke="#C6A94F" stroke-width=".9" fill="none" stroke-linecap="round"/><path d="M9.4 9.4c-.5 2.2-.5 4.6 0 6.6" stroke="#D8BC5F" stroke-width=".8" fill="none" stroke-linecap="round"/>',
    莲子: '<ellipse cx="12" cy="13.4" rx="4.9" ry="6.2" fill="#EDE0C3" stroke="#D8C8A2" stroke-width=".7"/><path d="M12 7.4c-.6-1.4-.4-2.5.5-3.3.9.8 1.1 1.9.5 3.3z" fill="#A9C08A"/><path d="M9.1 11.8c1.6.8 1.6 2.4 0 3.2" stroke="#DCCDB0" stroke-width=".9" fill="none" stroke-linecap="round"/>',
    南瓜子: '<g transform="rotate(-14 12 12)"><ellipse cx="12" cy="12" rx="6.1" ry="7.9" fill="#F4ECDC"/><ellipse cx="12" cy="12" rx="4.3" ry="6.3" fill="#6E9A48"/><path d="M12 6c-1 3.4-1 8.6 0 12" stroke="#5C8639" stroke-width=".8" fill="none"/></g>',
    葵花籽: '<path d="M12 3.3c3.4 3.1 4.9 6.9 4.9 9.8 0 3.7-2.1 6.6-4.9 8-2.8-1.4-4.9-4.3-4.9-8 0-2.9 1.5-6.7 4.9-9.8z" fill="#463829"/><path d="M9.7 8.1c-1 2.4-1.2 5.4-.3 7.8M12 6.2c-.7 3.6-.7 8.7 0 12.2M14.3 8.1c1 2.4 1.2 5.4.3 7.8" stroke="#F1E8D4" stroke-width="1" fill="none" stroke-linecap="round"/>',
    夏威夷果: '<circle cx="12" cy="12" r="8.2" fill="#D6AF76"/><circle cx="12" cy="12" r="3" fill="#F3E5C8"/><path d="M6.6 8.3c1.4-1.9 3.3-3 5.4-3.2" stroke="#EACDA0" stroke-width="1.3" fill="none" stroke-linecap="round"/>',
    芝麻: '<g stroke="#D5BE92" stroke-width=".7"><ellipse cx="8.3" cy="8.5" rx="1.9" ry="2.7" fill="#F4E9D2" transform="rotate(-22 8.3 8.5)"/><ellipse cx="15.7" cy="9.6" rx="1.9" ry="2.7" fill="#E8DAB9" transform="rotate(20 15.7 9.6)"/><ellipse cx="9.6" cy="15.6" rx="1.9" ry="2.7" fill="#E8DAB9" transform="rotate(26 9.6 15.6)"/><ellipse cx="15.4" cy="16.2" rx="1.9" ry="2.7" fill="#F4E9D2" transform="rotate(-16 15.4 16.2)"/></g>',
    黑芝麻: '<ellipse cx="8.3" cy="8.5" rx="1.9" ry="2.7" fill="#3E342A" transform="rotate(-22 8.3 8.5)"/><ellipse cx="15.7" cy="9.6" rx="1.9" ry="2.7" fill="#4A3E32" transform="rotate(20 15.7 9.6)"/><ellipse cx="9.6" cy="15.6" rx="1.9" ry="2.7" fill="#4A3E32" transform="rotate(26 9.6 15.6)"/><ellipse cx="15.4" cy="16.2" rx="1.9" ry="2.7" fill="#3E342A" transform="rotate(-16 15.4 16.2)"/>',
    碧根果: '<g transform="rotate(-14 12 12)"><ellipse cx="12" cy="12" rx="5.3" ry="8.3" fill="#B87241"/><path d="M12 4c1.4 4.2 1.4 11.8 0 16" stroke="#8E5227" stroke-width="1.1" fill="none"/><path d="M9.2 6.6c-.9 3.5-.9 7.4 0 10.8M14.8 6.6c.9 3.5.9 7.4 0 10.8" stroke="#CE8E5C" stroke-width=".8" fill="none"/></g>',
    西瓜子: '<g transform="rotate(14 12 12)"><path d="M12 3.4c2.9 2.4 4.3 5.2 4.3 8.6s-1.4 6.2-4.3 8.6c-2.9-2.4-4.3-5.2-4.3-8.6s1.4-6.2 4.3-8.6z" fill="#33302C"/><path d="M9.5 7.3c-1 2.6-1 7.1 0 9.7" stroke="#6E6862" stroke-width=".8" fill="none" stroke-linecap="round"/></g>',
    亚麻籽: '<ellipse cx="8.7" cy="8.9" rx="2.4" ry="3.3" fill="#8A5230" transform="rotate(-26 8.7 8.9)"/><ellipse cx="15.6" cy="10.4" rx="2.4" ry="3.3" fill="#9C6238" transform="rotate(20 15.6 10.4)"/><ellipse cx="11.7" cy="16.1" rx="2.4" ry="3.3" fill="#7B4828" transform="rotate(6 11.7 16.1)"/>',
    奇亚籽: '<ellipse cx="8.8" cy="9" rx="1.8" ry="2.4" fill="#57505E" transform="rotate(-18 8.8 9)"/><ellipse cx="15.4" cy="9.6" rx="1.8" ry="2.4" fill="#4B4453" transform="rotate(16 15.4 9.6)"/><ellipse cx="9.6" cy="15.8" rx="1.8" ry="2.4" fill="#4B4453" transform="rotate(22 9.6 15.8)"/><ellipse cx="15.2" cy="16.2" rx="1.8" ry="2.4" fill="#57505E" transform="rotate(-12 15.2 16.2)"/>'
  };
  // 有一批食材在 Unicode 里压根没有对应字符，只能借一个「长得像」的东西：
  // 豆腐借冰块 🧊、腐竹借筷子 🥢、红枣借樱桃 🍒、腐乳也借冰块、海带紫菜借海浪 🌊、
  // 竹笋莴笋茭白借七夕竹 🎋、木耳借褐蘑菇 🍄‍🟫、银耳借鱼板 🍥、酸奶借清酒瓶 🍶、
  // 腊肠借热狗 🌭、皮蛋借鸡蛋、四色豆子共用 🫘。借来的图标指的都是另一样东西，
  // 点「红枣」看到樱桃、点「腐竹」看到筷子，比没有图标更让人困惑，所以这些都自己画。
  const FOOD_ART = {
    // 菌菇六种各分一形：emoji 只有一朵褐色圆盖蘑菇和一朵红伞，六种菇全挤在上面。
    // 香菇是深褐圆盖带裂纹 + 粗白柄；口蘑是白圆盖短柄；平菇是偏灰的扇形耳片带菌褶；
    // 杏鲍菇是粗白柱身配小褐盖；金针菇是一把细白杆顶小盖、根部扎成一束；茶树菇柄细长偏褐。
    香菇: '<path d="M9.8 11.2h4.4l.5 6.6c.1 1.1-.8 1.8-2.7 1.8s-2.8-.7-2.7-1.8z" fill="#F1E3C6" stroke="#D3BE99" stroke-width=".7" stroke-linejoin="round"/><path d="M12 3.4c4.5 0 7.8 3.1 7.8 6.4 0 2.2-2.1 3.4-7.8 3.4S4.2 12 4.2 9.8c0-3.3 3.3-6.4 7.8-6.4z" fill="#7C5233"/><path d="M9.2 5.6l1.3 1.7M14.8 5.6l-1.3 1.7M12 3.9v2.2M6.7 7.9l1.7.9M17.3 7.9l-1.7.9" stroke="#A98056" stroke-width=".9" stroke-linecap="round" fill="none"/><path d="M4.6 10.2c2.6 1.5 12.2 1.5 14.8 0" stroke="#5F3D24" stroke-width=".9" fill="none"/>',
    口蘑: '<path d="M10.2 12h3.6l.4 4.8c.1 1.2-.8 1.9-2.2 1.9s-2.3-.7-2.2-1.9z" fill="#F6EFDD" stroke="#D2C6AC" stroke-width=".7" stroke-linejoin="round"/><path d="M12 4.8c4.2 0 7.4 3.2 7.4 6.4 0 1.8-1.6 2.6-7.4 2.6s-7.4-.8-7.4-2.6c0-3.2 3.2-6.4 7.4-6.4z" fill="#FDFAF1" stroke="#D2C6AC" stroke-width=".8"/><path d="M6.2 10.4c1.8 1.1 9.8 1.1 11.6 0" stroke="#DCD0B6" stroke-width=".8" fill="none"/><path d="M9 6.6c.9-.8 1.9-1.2 3-1.3" stroke="#FFFDF8" stroke-width="1.3" stroke-linecap="round" fill="none"/>',
    平菇: '<path d="M13.4 12.6c.2-3.4 2.9-6.2 6.3-6.6 1.8-.2 2.9.8 2.6 2.3-.3 2.2-2.5 4.2-5.5 5.2-.8.3-1.6.4-2.2.2z" fill="#DCD2CA" stroke="#B8A79D" stroke-width=".6"/><path d="M3.8 14.4c-.3-4.4 2.8-8.4 7.2-9.7 3.2-.9 5.6.5 5.9 2.9.3 2-1 3.8-3.3 5-2.4 1.3-5.4 2-7.8 2.1-1 .1-1.7 0-2-.3z" fill="#CFC0B6" stroke="#AE9D93" stroke-width=".7" stroke-linejoin="round"/><path d="M9.2 15.4c-.4 1.4-.3 2.6.2 3.6M15.6 13.6c.4 1.4.6 2.6.4 3.6" stroke="#C6B5AA" stroke-width="1.7" stroke-linecap="round" fill="none"/>',
    杏鲍菇: '<path d="M9.8 9.4h4.4c.9 0 1.6.8 1.5 1.7l-.9 6.9c-.3 2.3-1.6 3.8-2.8 3.8s-2.5-1.5-2.8-3.8l-.9-6.9c-.1-.9.6-1.7 1.5-1.7z" fill="#FBF6EA" stroke="#D6CBB2" stroke-width=".8" stroke-linejoin="round"/><path d="M11.2 10.8c-.7 2.2-.9 4.8-.6 7.4" stroke="#FFFDF6" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M7.2 9.4c.3-3.4 2.2-5.6 5.2-5.6s4.9 2.2 5.2 5.6z" fill="#A97B4E"/><path d="M7.4 9.4c2.9.9 5.5.9 8.4 0" stroke="#EFE2C8" stroke-width="1.1" fill="none" stroke-linecap="round"/><path d="M9.4 6.6c1.6-.8 3.3-.9 4.8-.4" stroke="#C2965F" stroke-width=".85" fill="none" stroke-linecap="round"/>',
    金针菇: '<g stroke-linecap="round" fill="none"><path d="M9 16.6c-.3-3.8.1-7 1.2-9.8" stroke="#F1E9D4" stroke-width="1.1"/><path d="M10.8 17c-.1-4.2.4-7.6 1.7-10.6" stroke="#FBF5E4" stroke-width="1.1"/><path d="M12.8 17c.2-4.2.9-7.6 2.2-10.4" stroke="#F1E9D4" stroke-width="1.1"/><path d="M14.8 16.6c.4-3.8 1.2-6.8 2.4-9.4" stroke="#FBF5E4" stroke-width="1.1"/></g><g fill="#D9C69C" stroke="#C7B189" stroke-width=".5"><ellipse cx="10.1" cy="5.5" rx="1.9" ry="1.4"/><ellipse cx="12.6" cy="4.9" rx="2" ry="1.5"/><ellipse cx="15.3" cy="5.6" rx="1.9" ry="1.4"/><ellipse cx="17.4" cy="7.3" rx="1.7" ry="1.3"/></g><path d="M8.2 16.8c4-1.1 8-1.1 12 0" stroke="#DCC9A2" stroke-width="1.2" fill="none" stroke-linecap="round"/>',
    茶树菇: '<g stroke-linecap="round" fill="none"><path d="M8 18c-1.2-4.4-.6-8.6 1.8-12.4" stroke="#B08056" stroke-width="1.5"/><path d="M11.4 19.4c-.8-5.2-.2-10 1.8-14.4" stroke="#C49264" stroke-width="1.5"/><path d="M15 19.2c.4-4.8 1.8-8.8 4.2-12" stroke="#B08056" stroke-width="1.5"/></g><g fill="#8A5F3B"><ellipse cx="9.6" cy="5.4" rx="2.6" ry="1.7" transform="rotate(-30 9.6 5.4)"/><ellipse cx="13.3" cy="4.9" rx="2.7" ry="1.8" transform="rotate(-6 13.3 4.9)"/><ellipse cx="19.4" cy="6.8" rx="2.5" ry="1.7" transform="rotate(28 19.4 6.8)"/></g><path d="M10.4 6.4c1.2-.5 2.5-.3 3.4.5" stroke="#A87A50" stroke-width=".8" fill="none" stroke-linecap="round"/>',
    // 豆制品：豆腐是白方块，腐竹是淡黄皱皮条，腐乳是红方块 + 一点辣椒
    豆腐: '<path d="M5.2 9.4l6.8-3 6.8 3-6.8 3z" fill="#FCF8EE" stroke="#D8C9A8" stroke-width=".7" stroke-linejoin="round"/><path d="M5.2 9.4v6.6l6.8 3v-6.6z" fill="#F2EADA" stroke="#D8C9A8" stroke-width=".7" stroke-linejoin="round"/><path d="M18.8 9.4v6.6l-6.8 3v-6.6z" fill="#E2D7BE" stroke="#D8C9A8" stroke-width=".7" stroke-linejoin="round"/>',
    腐竹: '<g transform="rotate(-16 12 12)"><rect x="3.8" y="7" width="16.4" height="3.2" rx="1.6" fill="#EFD48E"/><rect x="4.6" y="11.1" width="14.8" height="3.1" rx="1.55" fill="#E7C173"/><rect x="5.4" y="15.1" width="13.2" height="3" rx="1.5" fill="#DFB662"/><path d="M7.4 8.6h9.2M7.8 12.6h8.8M8.4 16.6h7.6" stroke="#C79B48" stroke-width=".8" stroke-linecap="round" fill="none"/></g>',
    腐乳: '<path d="M4.8 12.2l6.2-2.8 6.2 2.8-6.2 2.8z" fill="#C64B3D"/><path d="M4.8 12.2v4.4l6.2 2.8v-4.4z" fill="#A93A2F"/><path d="M17.2 12.2v4.4l-6.2 2.8v-4.4z" fill="#8C2C24"/><path d="M8.4 6.6c1.6-1.4 3.4-1.3 5 .4-1.2 1.8-3 2.1-5 .6" fill="#D8553F"/><path d="M13.4 6.8c.6-.9 1.4-1.4 2.4-1.6" stroke="#6F8F3C" stroke-width="1.2" fill="none" stroke-linecap="round"/>',
    // 干果与菌类：红枣是深红皱皮小枣，木耳是黑褐色耳片，银耳是奶白皱瓣
    红枣: '<path d="M12 6.4c3 0 5 2.6 5 6.2s-2 6.6-5 6.6-5-3-5-6.6 2-6.2 5-6.2z" fill="#8E2F2A"/><path d="M12 6.4c.2-1.4.9-2.4 2-3" stroke="#7E8F42" stroke-width="1.2" fill="none" stroke-linecap="round"/><path d="M9.8 10.4c.8 2 .8 4.6 0 6.6M14.2 10.4c-.8 2-.8 4.6 0 6.6" stroke="#A64A40" stroke-width=".9" fill="none" stroke-linecap="round"/><path d="M12 8.2c-.7 3.4-.7 6.8 0 10" stroke="#6D211D" stroke-width=".8" fill="none"/>',
    木耳: '<path d="M11.8 3.8c4.6 0 8.2 3.2 8.2 7 0 2.2-1 4-2.8 5.2-1.2.8-1.8 1.4-1.8 2.6 0 .8.2 1.4.7 2-2-.2-3.4-1-4.3-2.4-1.8.6-3.6 0-4.7-1.6-1-1.4-.8-3.2.3-4.4-1.7-1.1-2.5-2.8-2.1-4.5.5-2.4 3.2-4.1 6.5-4.1z" fill="#3A2E29"/><path d="M7.6 9.6C8.6 6.9 10.4 5.2 12.6 5" stroke="#6B5648" stroke-width="1.1" fill="none" stroke-linecap="round"/><path d="M9.6 8.6c2.5-1 5.1-.5 6.5 1.1 1.2 1.5.8 3.5-.7 4.7" stroke="#5C4A3F" stroke-width="1.2" fill="none" stroke-linecap="round"/><path d="M13.4 15.2c.8 1 1.2 2 1.3 3.2" stroke="#2A211D" stroke-width="1" fill="none" stroke-linecap="round"/>',
    银耳: '<path d="M12 4.4c2.6 0 4.8 1.8 5.6 4.2.5 1.6.2 3-.9 4-1.2 1-1.2 2-1 3.4-1.1-.6-1.8-.4-2.6.2-.8.6-1.6.6-2.2 0-.8-.6-1.4-.8-2.6-.2.2-1.4.2-2.4-1-3.4-1.1-1-1.4-2.4-.9-4C7.2 6.2 9.4 4.4 12 4.4z" fill="#FBF3E2" stroke="#DCCBA8" stroke-width=".8"/><path d="M12 6.6c-1.4 1.8-2 4.2-1.6 6.8M12 6.6c1.4 1.8 2 4.2 1.6 6.8" stroke="#E4D3B0" stroke-width=".9" fill="none"/>',
    // 六种辛香绿叶：都挤在一根 🌿 上。韭菜深绿扁叶、韭黄同形但淡黄扎成一把、
    // 葱是白葱头接两根空心绿管、芹菜三根带棱的梗顶小叶、香菜细梗配三片圆齿叶、茼蒿叶缘深锯
    韭菜: '<g fill="none" stroke-linecap="round"><path d="M8.2 20.4c-.7-5 .4-9.4 3.1-13.4" stroke="#3F6B31" stroke-width="2.5"/><path d="M11.2 20.6c-.2-5.4.9-10 3.3-14" stroke="#4E7F3D" stroke-width="2.5"/><path d="M14.2 20.4c.7-4.8 1.9-8.8 4.1-12.2" stroke="#3F6B31" stroke-width="2.5"/></g><path d="M7.4 19.8c4.2 1 8.4 1 12.2-.2" stroke="#2E5224" stroke-width="1.4" fill="none" stroke-linecap="round"/>',
    韭黄: '<g fill="none" stroke-linecap="round"><path d="M8.2 20.4c-.7-5 .4-9.4 3.1-13.4" stroke="#DFC96B" stroke-width="2.4"/><path d="M11.2 20.6c-.2-5.4.9-10 3.3-14" stroke="#EFDC93" stroke-width="2.4"/><path d="M14.2 20.4c.7-4.8 1.9-8.8 4.1-12.2" stroke="#DFC96B" stroke-width="2.4"/></g><path d="M7.6 15.6c4.1 1 8.1 1 12-.2" stroke="#C9AE52" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
    葱: '<g fill="none" stroke-linecap="round"><path d="M10.6 13.4c.7-3.8 1.5-6.9 2.6-9.6" stroke="#5C8C3A" stroke-width="2.2"/><path d="M13 13c.3-3.6.9-6.6 1.9-9.2" stroke="#6D9C48" stroke-width="2.2"/></g><path d="M10.9 20.8c-1 0-1.7-.8-1.6-1.8l.5-4.4c.1-.8.4-1.2 1-1.5h2.4c.6.3.9.7 1 1.5l.4 4.4c.1 1-.6 1.8-1.6 1.8z" fill="#F7F3E6" stroke="#D9D0B6" stroke-width=".8"/><path d="M9.4 15.4c1.7.6 3.5.6 5.2 0" stroke="#E4DBC2" stroke-width=".9" fill="none"/>',
    芹菜: '<g fill="none" stroke-linecap="round"><path d="M8.8 20.4c-.6-4.6-.3-8.8 1-12.6" stroke="#8FBE62" stroke-width="2.1"/><path d="M12 20.6c-.2-4.9.2-9.3 1.3-13.2" stroke="#7FAE56" stroke-width="2.1"/><path d="M15.2 20.2c.4-4.4 1.4-8.2 2.9-11.6" stroke="#8FBE62" stroke-width="2.1"/></g><g fill="#5F8F3E"><path d="M9.4 8.4c-1.7-1.4-2-3-1-4.8 1.8.7 2.7 2.1 2.7 4.3z"/><path d="M13.6 7.8c1-1.9 2.5-2.8 4.3-2.6-.4 2-1.7 3.2-3.9 3.6z"/><path d="M18 10c1.7-1 3.1-.9 4.2.4-1.3 1.3-2.8 1.5-4.5.8z"/></g>',
    香菜: '<path d="M12.2 20.6c-.2-4.4.2-8 1.4-11" stroke="#7FA84E" stroke-width="1.5" fill="none" stroke-linecap="round"/><g fill="#6E9A45"><path d="M13.4 9.6c-2.4-.4-3.6-1.6-3.8-3.8 2.2-.2 3.6.9 4.2 3.4z"/><path d="M13.6 9.4c1.6-1.8 3.4-2.3 5.2-1.4-1 1.9-2.7 2.6-5.2 2.4z"/><path d="M13 10c-1.9.8-3.5.5-4.6-1 1.6-1.1 3.2-.9 4.8.2z"/><path d="M13.6 11.4c1.2 1 1.8 2.3 1.7 4-1.7-.3-2.6-1.4-2.9-3.2z"/></g>',
    茼蒿: '<path d="M12 20.6c-.1-4.5.1-8.2.9-11.2" stroke="#84A655" stroke-width="1.6" fill="none" stroke-linecap="round"/><g fill="#6E9A45"><path d="M12.4 9.6c-2-1.2-3-3-3-5.4 2.2.4 3.5 1.9 3.9 4.5zM12.6 9.4c1.6-1.9 3.4-2.7 5.4-2.3-.8 2-2.4 3.1-4.8 3.4zM12.2 10.2c-2.2-.3-3.8.5-4.6 2.3 2 .7 3.6.2 4.8-1.4z"/><path d="M12.6 11.6c1.4 1 2 2.4 1.8 4.2-1.8-.5-2.7-1.7-3-3.4z"/></g><g fill="#5B8438"><path d="M9.4 5.6l1.6 1.4M15.4 7.6l1.8-.8M8.6 12.6l1.8.4"/></g>',
    // 四种叶菜：菠菜是深绿箭头叶带红根，生菜是浅绿荷叶边，油菜是厚梗圆叶，空心菜是长空梗窄叶
    菠菜: '<g fill="#3F6E30"><path d="M12 9c-3 1.4-4.4 3.6-4.2 6.6.1 1.6 1 2.6 2.6 2.8l1.6-3.2-1.4-1.4z"/><path d="M12 9c3 1.4 4.4 3.6 4.2 6.6-.1 1.6-1 2.6-2.6 2.8l-1.6-3.2 1.4-1.4z"/><path d="M12 4.8c1.8 1.4 2.6 3.2 2.4 5.4-.1 1.4-1 2.4-2.4 2.8-1.4-.4-2.3-1.4-2.4-2.8-.2-2.2.6-4 2.4-5.4z"/></g><path d="M12 18c0 1.4-.3 2.6-1 3.6" stroke="#B65B4A" stroke-width="1.7" fill="none" stroke-linecap="round"/><path d="M8.6 15.6c2.2.9 4.6.9 6.8 0" stroke="#5C8A42" stroke-width=".9" fill="none"/>',
    生菜: '<path d="M12 4.4c1.9 0 3.4 1.1 3.8 2.8 1.8.2 3 1.4 3.2 3 .2 1.8-.8 3.2-2.4 3.9.2 1.6-.6 2.8-2 3.2-1.2.3-2.2-.2-2.9-1.2-.7 1-1.7 1.5-2.9 1.2-1.4-.4-2.2-1.6-2-3.2-1.6-.7-2.6-2.1-2.4-3.9.2-1.6 1.4-2.8 3.2-3C8.6 5.5 10.1 4.4 12 4.4z" fill="#A8CE7C" stroke="#8CB964" stroke-width=".7"/><path d="M12 5.6c-1.6.9-2.4 2.3-2.4 4.3 0 1.7.4 3.3 1.2 4.9M12 5.6c1.6.9 2.4 2.3 2.4 4.3 0 1.7-.4 3.3-1.2 4.9" fill="none" stroke="#93BC6A" stroke-width=".8"/>',
    油菜: '<g fill="#7FB04E"><path d="M12 8.2c-2.4.2-4.4 1.4-5.8 3.6 2.2.6 4.2 0 5.8-1.8z"/><path d="M12 8.2c2.4.2 4.4 1.4 5.8 3.6-2.2.6-4.2 0-5.8-1.8z"/><path d="M12 5.4c1.6 1 2.4 2.2 2.4 3.8 0 1.4-.9 2.4-2.4 3-1.5-.6-2.4-1.6-2.4-3 0-1.6.8-2.8 2.4-3.8z"/></g><path d="M10.6 13.4h2.8l.6 5.6c.1.8-.5 1.3-2 1.3s-2.1-.5-2-1.3z" fill="#E8F2D2" stroke="#BBD39A" stroke-width=".7"/><path d="M12 13.6v6.6" stroke="#CDE2AC" stroke-width=".8"/>',
    空心菜: '<g fill="none" stroke-linecap="round"><path d="M9.6 20.6c.6-4.4 1.8-7.8 3.6-10.2" stroke="#6E9A45" stroke-width="1.8"/><path d="M13 20.6c-.2-4.2.4-7.6 1.8-10.2" stroke="#7FA84E" stroke-width="1.8"/></g><g fill="#5F8F3E"><path d="M13.4 11.2c-2.4-1.4-3.6-3.4-3.6-6 2.4.4 3.9 2.1 4.4 5z"/><path d="M14 10.6c1.2-2.2 3-3.3 5.2-3.3-.4 2.3-1.8 3.8-4.2 4.4z"/><path d="M14.6 11.4c2.2.6 3.6 2 4.2 4-2.3.4-4-.4-5-2.4z"/></g>',
    包菜: '<circle cx="12" cy="12.4" r="8.2" fill="#CFE0A8"/><path d="M12 4.2c4.5 0 8.2 3.7 8.2 8.2S16.5 20.6 12 20.6" fill="none" stroke="#A9C57D" stroke-width="1.5"/><path d="M12 6.6c3.2 0 5.8 2.6 5.8 5.8s-2.6 5.8-5.8 5.8" fill="none" stroke="#9EBB72" stroke-width="1.2"/><path d="M12 9c1.9 0 3.4 1.5 3.4 3.4S13.9 15.8 12 15.8" fill="none" stroke="#B3CE87" stroke-width="1"/><path d="M4 11.4c3.4-1.6 8.2-2 12.6-.6" stroke="#E4F0C6" stroke-width=".9" fill="none"/>',
    娃娃菜: '<path d="M12 20.6c-3.6 0-5.4-2.4-5.2-6.4.2-3.4 1.6-6.2 4-8.4 1 .8 1.6 1.8 1.8 3 1.4-1.2 2.6-2.2 3.6-3 2.4 2.2 3.8 5 4 8.4.2 4-1.6 6.4-5.2 6.4z" fill="#EFF5DC" stroke="#C4D3A0" stroke-width=".8" stroke-linejoin="round"/><path d="M12 20.4c-1.6-3-2-6.4-1.2-10.2M12 20.4c1.6-3 2-6.4 1.2-10.2M8.2 14.4c2.4.8 5.2.8 7.6 0" stroke="#D6E4B8" stroke-width=".9" fill="none"/><path d="M9.4 8.2c1-1.2 2-1.8 3.2-1.8M14.6 8.2c-1-1.2-2-1.8-3.2-1.8" stroke="#9BC46C" stroke-width="1.1" fill="none" stroke-linecap="round"/>',
    白萝卜: '<path d="M11.9 6.4c1.9 0 3.1 1.1 3 2.5l-1 9.8c-.1 1.3-1 2.3-2 2.3s-1.9-1-2-2.3l-1-9.8c-.1-1.4 1.1-2.5 3-2.5z" fill="#F8F4E9" stroke="#DCD2BC" stroke-width=".8"/><path d="M10.6 12.4c-.5 2.4-.5 4.8 0 7.2M13.4 12.4c.5 2.4.5 4.8 0 7.2" stroke="#EBE3D0" stroke-width=".8" fill="none"/><path d="M11.6 6.2c-1.6-1.2-2.2-2.8-1.9-4.8 1.8.5 2.9 1.9 3.3 4" fill="#7FA84E"/><path d="M12.6 6.2c1.6-1.2 2.2-2.8 1.9-4.8-1.8.5-2.9 1.9-3.3 4" fill="#8FB85C"/>',
    莲藕: '<circle cx="12" cy="12" r="8.2" fill="#F3E6CD" stroke="#DCC9A6" stroke-width=".9"/><g fill="#D6C09B"><circle cx="12" cy="12" r="1.5"/><circle cx="12" cy="7.9" r="1.3"/><circle cx="15.6" cy="9.9" r="1.3"/><circle cx="15.6" cy="14.1" r="1.3"/><circle cx="12" cy="16.1" r="1.3"/><circle cx="8.4" cy="14.1" r="1.3"/><circle cx="8.4" cy="9.9" r="1.3"/></g>',
    竹笋: '<path d="M12 3.6c2.8 3.4 4.4 6.8 4.4 10 0 3.6-2 6.4-4.4 6.4s-4.4-2.8-4.4-6.4c0-3.2 1.6-6.6 4.4-10z" fill="#EEDFBC"/><path d="M8.1 11.6c2.4-1.1 5.4-1.1 7.8 0M9.4 15.4c1.7-.8 3.5-.8 5.2 0" stroke="#C8AE74" stroke-width="1" fill="none" stroke-linecap="round"/><path d="M12 4.4c.9 2.6 1.3 5.4 1.2 8" stroke="#DCC793" stroke-width=".8" fill="none"/>',
    莴笋: '<path d="M10.4 7.2h3.2c1 0 1.7.8 1.6 1.8l-1 9.2c-.1 1-.8 1.7-1.7 1.7s-1.6-.7-1.7-1.7l-1-9.2c-.1-1 .6-1.8 1.6-1.8z" fill="#B3CE85" stroke="#93B065" stroke-width=".7"/><path d="M12 7c-2-.3-3.4-1.4-4.2-3.2 2 .1 3.6 1.2 4.2 3.2z" fill="#5F8C3E"/><path d="M12 7c2-.3 3.4-1.4 4.2-3.2-2 .1-3.6 1.2-4.2 3.2z" fill="#6F9C4A"/>',
    茭白: '<path d="M12 7.6c2.4 0 3.9 2.6 3.9 5.9 0 3.7-1.7 6.1-3.9 6.1s-3.9-2.4-3.9-6.1c0-3.3 1.5-5.9 3.9-5.9z" fill="#F2F3DE" stroke="#CBD0AC" stroke-width=".8"/><path d="M8.6 11c2.3.8 4.5.8 6.8 0M9 14.4c2 .7 4 .7 6 0" stroke="#D8DCBC" stroke-width=".9" fill="none"/><path d="M12 7.8c-.5-2.4.1-4.2 1.8-5.4.7 2 0 3.9-1.8 5.4z" fill="#8FAF5A"/>',
    冬瓜: '<ellipse cx="12" cy="13.4" rx="5.6" ry="7.4" fill="#B6D3A9"/><path d="M12 6c.6-1.4 1.6-2.2 3-2.4-.2 1.6-1.2 2.6-3 2.4z" fill="#7C9A45"/><path d="M8.2 10.6c-.6 3.2-.2 6.4 1.2 9.2" stroke="#CBDCC0" stroke-width="1.4" fill="none" stroke-linecap="round"/>',
    南瓜: '<ellipse cx="12" cy="13.8" rx="7.2" ry="5.7" fill="#E07B2E"/><path d="M12 8.2v11.2M8.4 8.8c-.9 3-.9 6.2 0 9.2M15.6 8.8c.9 3 .9 6.2 0 9.2" stroke="#BE6120" stroke-width=".85" fill="none"/><path d="M12 8.4c-.2-1.7.5-3 1.9-3.8.6 1.5.1 2.8-1.9 3.8z" fill="#6E8A3A"/>',
    紫甘蓝: '<circle cx="12" cy="12.2" r="7.9" fill="#5F3F77"/><path d="M12 4.3c4.4 0 7.9 3.5 7.9 7.9s-3.5 7.9-7.9 7.9" fill="none" stroke="#8F6BA8" stroke-width="1.5"/><path d="M12 7.1c2.9 0 5.1 2.3 5.1 5.1s-2.2 5.1-5.1 5.1" fill="none" stroke="#7A5493" stroke-width="1.2"/><path d="M12 9.5c1.6 0 2.8 1.2 2.8 2.7s-1.2 2.7-2.8 2.7" fill="none" stroke="#8F6BA8" stroke-width="1.1"/><path d="M12 4.3c-2.7 1.1-4.4 3.4-4.4 6.2 0 2.6 1.7 4.8 4.4 5.6" fill="none" stroke="#4B2F5B" stroke-width="1.2"/>',
    蒜苔: '<path d="M9.4 20.6c-1 0-1.6-.8-1.4-1.8l1.5-11.2c.2-1.3.9-2.2 2.1-2.8" stroke="#77A64A" stroke-width="2.8" fill="none" stroke-linecap="round"/><path d="M14.4 20.6c1 0 1.6-.8 1.4-1.8l-1.4-9.6c-.2-1.3-.9-2.2-2-2.8" stroke="#5F8C3A" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M12.6 5.4c1.5-1.8 3.3-1.9 4.7-.3-1.4 1.1-3 1.2-4.7.3z" fill="#8FBF5E"/>',
    // 海藻：海带是深绿厚条，紫菜是墨紫薄片
    海带: '<g fill="none" stroke-linecap="round"><path d="M6.6 4.2c2.2 3.4 2.2 6.8 0 10.2" stroke="#3C6B3D" stroke-width="3"/><path d="M12 3.2c2.6 3.8 2.6 7.8 0 11.6" stroke="#4C7F45" stroke-width="3.4"/><path d="M17.4 4.2c2.2 3.4 2.2 6.8 0 10.2" stroke="#3C6B3D" stroke-width="3"/></g><path d="M6.4 16.4c3.9 1.4 7.3 1.4 11.2 0" stroke="#3C6B3D" stroke-width="2.6" fill="none" stroke-linecap="round"/>',
    紫菜: '<path d="M4.8 7.4c2.6-1.4 5-1.4 7.4 0s4.8 1.4 6.8 0v9.2c-2 1.4-4.4 1.4-6.8 0s-4.8-1.4-7.4 0z" fill="#2F2B36"/><path d="M5.4 9.8c2.4-1.2 4.8-1.2 7.2.1s4.4 1.3 6.2.3M5.6 12.8c2.4-1.2 4.8-1.2 7.2.1s4.2 1.3 6 .3" stroke="#514A5C" stroke-width=".8" fill="none"/>',
    // 肉蛋：腊肠是红褐色肠段带绳结，猪肝是暗红肝叶，皮蛋是墨灰蛋
    腊肠: '<g transform="rotate(-30 12 12)"><rect x="4.2" y="9.4" width="15.6" height="5.2" rx="2.6" fill="#A83E31"/><path d="M9 9.6v4.8M15 9.6v4.8" stroke="#7A271F" stroke-width="1.3"/><g fill="#EBD3B4"><circle cx="10.8" cy="11.2" r=".55"/><circle cx="12.8" cy="13" r=".5"/><circle cx="13.4" cy="10.9" r=".45"/><circle cx="7.6" cy="12.4" r=".45"/></g></g>',
    猪肝: '<path d="M7.8 6.4c3.6-1.8 7.6-1.2 9.6 1.6 2 2.8 1 6.8-2.2 8.8-3.2 2-6.6 1.6-8.2-.4-1.6-2-.6-8.4.8-10z" fill="#7A3336"/><path d="M9.4 8.2c1.6 2 2.2 4.6 1.8 7.4" stroke="#9A4C4C" stroke-width="1.2" fill="none" stroke-linecap="round"/><path d="M12.6 7c1.6 1.4 2.2 3.4 2 5.8" stroke="#5E2326" stroke-width="1" fill="none" stroke-linecap="round"/>',
    皮蛋: '<ellipse cx="12" cy="12.4" rx="5.7" ry="7.4" fill="#414A4B"/><ellipse cx="10.4" cy="10.4" rx="2" ry="1.1" fill="#5F6E6F" opacity=".55" transform="rotate(-24 10.4 10.4)"/><path d="M9.4 8.4c1.6 1.2 2.1 3 1.6 5.2M14.6 11c-1.4.9-2 2.4-1.9 4.4" stroke="#6B7A7B" stroke-width=".9" fill="none" stroke-linecap="round"/><path d="M8.6 16.6c1.9 1.2 4.4 1.3 6.6.2" stroke="#2F3839" stroke-width="1" fill="none" stroke-linecap="round"/>',
    // 乳品：酸奶是带盖的杯，和牛奶的玻璃杯分开
    酸奶: '<path d="M7.4 8.2h9.2l-1.1 9.8c-.1 1.1-.9 1.8-2 1.8h-3c-1.1 0-1.9-.7-2-1.8z" fill="#FCF8F0" stroke="#DCD1BC" stroke-width=".8"/><path d="M6.4 6.4h11.2c.6 0 1 .5 1 1.1s-.4 1.1-1 1.1H6.4c-.6 0-1-.5-1-1.1s.4-1.1 1-1.1z" fill="#E8DDC7"/><path d="M9.4 12.4c1.7.7 3.5.7 5.2 0" stroke="#E4D9C2" stroke-width=".9" fill="none"/>',
    // 四色豆：同一个豆形，四种本色，别再共用一颗 🫘
    黄豆: '<g transform="rotate(-14 12 12)"><ellipse cx="9.6" cy="10.6" rx="2.9" ry="3.7" fill="#E3C264"/><ellipse cx="14.4" cy="12.4" rx="2.7" ry="3.5" fill="#D3B04F"/><ellipse cx="10.8" cy="16.2" rx="2.7" ry="3.4" fill="#DDBB5A"/></g>',
    红豆: '<g transform="rotate(-14 12 12)"><ellipse cx="9.6" cy="10.6" rx="2.9" ry="3.7" fill="#A4453D"/><ellipse cx="14.4" cy="12.4" rx="2.7" ry="3.5" fill="#96382F"/><ellipse cx="10.8" cy="16.2" rx="2.7" ry="3.4" fill="#AE4E43"/></g>',
    绿豆: '<g transform="rotate(-14 12 12)"><ellipse cx="9.6" cy="10.6" rx="2.9" ry="3.7" fill="#7FA84E"/><ellipse cx="14.4" cy="12.4" rx="2.7" ry="3.5" fill="#6E9642"/><ellipse cx="10.8" cy="16.2" rx="2.7" ry="3.4" fill="#89B257"/></g>',
    黑豆: '<g transform="rotate(-14 12 12)"><ellipse cx="9.6" cy="10.6" rx="2.9" ry="3.7" fill="#403A34"/><ellipse cx="14.4" cy="12.4" rx="2.7" ry="3.5" fill="#332E29"/><ellipse cx="10.8" cy="16.2" rx="2.7" ry="3.4" fill="#4A433B"/></g>',
    // 主食：馒头是圆顶白馍，饺子皮是摞起来的圆皮，粉丝是一把细丝，河粉是宽粉带
    馒头: '<path d="M4.8 16.4c0-4.4 3.2-7.6 7.2-7.6s7.2 3.2 7.2 7.6c0 1.6-3.2 2.8-7.2 2.8s-7.2-1.2-7.2-2.8z" fill="#FBF6E9" stroke="#DCD0B8" stroke-width=".9" stroke-linejoin="round"/><path d="M12 8.8c-.9 2.4-1.2 4.8-.9 7.6" stroke="#EADFC8" stroke-width="1.1" fill="none" stroke-linecap="round"/><path d="M6.6 13.2c1.4-1.4 3.2-2.2 5.4-2.4" stroke="#FFFDF6" stroke-width="1.2" fill="none" stroke-linecap="round"/><path d="M4.8 16.4c2.4 1 4.8 1.5 7.2 1.5s4.8-.5 7.2-1.5" stroke="#E4D9C2" stroke-width=".8" fill="none"/>',
    饺子皮: '<path d="M12 4.6c4.4 0 7.8 3.4 7.8 7.6 0 3.4-2.2 6.2-5.2 7.2-1 .3-1.6.3-2.6 0-3-1-5.2-3.8-5.2-7.2 0-4.2 3.4-7.6 7.8-7.6z" fill="#FCF6E6" stroke="#D9C9A8" stroke-width=".9"/><path d="M6.6 15.6c1.2 1.8 3.1 2.9 5.4 2.9s4.2-1.1 5.4-2.9" fill="none" stroke="#E4D7B9" stroke-width="1"/><path d="M8.8 10c1-1 2.1-1.5 3.2-1.5s2.2.5 3.2 1.5" fill="none" stroke="#EFE4CC" stroke-width="1" stroke-linecap="round"/><g fill="#E9DCC0"><circle cx="9" cy="13.6" r=".7"/><circle cx="14.6" cy="12.8" r=".6"/><circle cx="12.4" cy="16.2" r=".5"/></g>',
    粉丝: '<g fill="none" stroke-linecap="round"><path d="M7.4 4.4c-1.4 4.6-1.6 9.6-.6 14.8" stroke="#D6C09A" stroke-width="1.1"/><path d="M9.2 3.8c-1 5.2-1.1 10.4-.3 15.6" stroke="#F2E7CE" stroke-width="1.1"/><path d="M11 3.6c-.6 5.4-.7 10.8-.2 16" stroke="#E1D1AE" stroke-width="1.1"/><path d="M12.8 3.6c.3 5.4.4 10.8 0 16" stroke="#F5EBD7" stroke-width="1.1"/><path d="M14.6 3.8c.9 5.2 1 10.4.3 15.6" stroke="#E1D1AE" stroke-width="1.1"/><path d="M16.4 4.4c1.4 4.6 1.6 9.6.6 14.8" stroke="#D6C09A" stroke-width="1.1"/></g><path d="M7.2 10.6c3-1 6.4-1 9.6 0l-.4 2.6c-3-1-6-1-8.8 0z" fill="#C8B184" stroke="#A9926A" stroke-width=".6" stroke-linejoin="round"/>',
    河粉: '<g transform="rotate(-10 12 12)"><path d="M4.2 6.8c2.8-1.1 5.2-1.1 7.6 0 2.4 1.1 4.8 1.1 7.6 0v3c-2.8 1.1-5.2 1.1-7.6 0-2.4-1.1-4.8-1.1-7.6 0z" fill="#F7EFDC" stroke="#E0D3B5" stroke-width=".7"/><path d="M4.2 11c2.8-1.1 5.2-1.1 7.6 0 2.4 1.1 4.8 1.1 7.6 0v3c-2.8 1.1-5.2 1.1-7.6 0-2.4-1.1-4.8-1.1-7.6 0z" fill="#F2E8D1" stroke="#DCCEB0" stroke-width=".7"/><path d="M4.2 15.2c2.8-1.1 5.2-1.1 7.6 0 2.4 1.1 4.8 1.1 7.6 0v3c-2.8 1.1-5.2 1.1-7.6 0-2.4-1.1-4.8-1.1-7.6 0z" fill="#EDE2C9" stroke="#D8C9A9" stroke-width=".7"/></g>',
    // 水果：火龙果粉皮绿鳞，石榴带冠，柿子扁圆带蒂，李子紫圆，百香果紫褐带籽斑
    火龙果: '<ellipse cx="12" cy="13" rx="6" ry="7.4" fill="#D4497F"/><g fill="#8FBF5E"><path d="M12 5c1.6.4 2.8 1.4 3.4 2.8-1.7-.1-2.9-.9-3.4-2.8z"/><path d="M6.6 9.2c1.3-1 2.8-1.4 4.4-1-1 1.3-2.4 1.8-4.4 1z"/><path d="M17.4 9.2c-1.3-1-2.8-1.4-4.4-1 1 1.3 2.4 1.8 4.4 1z"/><path d="M6.2 14.4c1.5-.6 3-.6 4.4.2-1.2 1.2-2.7 1.4-4.4-.2z"/><path d="M17.8 14.4c-1.5-.6-3-.6-4.4.2 1.2 1.2 2.7 1.4 4.4-.2z"/><path d="M12 20.4c-1.5-.6-2.5-1.6-2.9-3 1.6.2 2.7 1.1 2.9 3z"/></g>',
    石榴: '<circle cx="12" cy="13.6" r="6.8" fill="#B23A3C"/><path d="M12 6.8l-2.4-1.6 1 2.2-2.4.2 2 1.4-1.2 2.2 2.2-1 2.2 1-1.2-2.2 2-1.4-2.4-.2 1-2.2z" fill="#7E2A2C"/><path d="M8.4 11c-.8 2.6-.4 5.2 1.2 7" stroke="#D06A5E" stroke-width="1.2" fill="none" stroke-linecap="round"/>',
    柿子: '<ellipse cx="12" cy="14" rx="7" ry="5.6" fill="#E8802F"/><path d="M12 9.4l-3.6-2.2 1.6 2.6-3 .3 2.8 1.2L12 13.8l2.2-2.5 2.8-1.2-3-.3 1.6-2.6z" fill="#7E9A45"/><path d="M7.6 13c-.4 1.8.4 3.4 2 4.2" stroke="#F5A65E" stroke-width="1.3" fill="none" stroke-linecap="round"/>',
    李子: '<g transform="rotate(-8 12 12)"><ellipse cx="12" cy="13.2" rx="5.5" ry="6.7" fill="#6F4382"/><path d="M12 6.5c1.1.3 1.9.9 2.4 1.7" stroke="#6E9A45" stroke-width=".9" fill="none"/><path d="M12 6.6c.3-1.6 1.2-2.7 2.7-3.3.3 1.8-.6 3-2.7 3.3z" fill="#6E9A45"/><path d="M11.7 7.2c-.9 3.8-.9 7.6 0 11.4" stroke="#573266" stroke-width="1"/><path d="M8.4 10.8c-.7 2.2-.4 4.4 1 6" stroke="#9A70AB" stroke-width="1.2" fill="none" stroke-linecap="round"/></g>',
    百香果: '<circle cx="12" cy="12" r="8" fill="#513547"/><circle cx="12" cy="12" r="6.2" fill="#EFBE4C"/><circle cx="12" cy="12" r="4.5" fill="#FBDE8C"/><g fill="#3B2A30"><ellipse cx="10.4" cy="10.4" rx=".9" ry="1.3" transform="rotate(-24 10.4 10.4)"/><ellipse cx="14" cy="10.6" rx=".85" ry="1.25" transform="rotate(18 14 10.6)"/><ellipse cx="11.6" cy="14.2" rx=".85" ry="1.25" transform="rotate(8 11.6 14.2)"/><ellipse cx="14.4" cy="14" rx=".8" ry="1.2" transform="rotate(-30 14.4 14)"/></g>',
    // 四种瓜：黄瓜留 🥒，苦瓜带瘤、丝瓜细长带棱、西葫芦短胖带斑点
    苦瓜: '<g transform="rotate(-10 12 12)"><path d="M10.1 3.4c1.9 0 3.1 1.3 3 3.2l-.6 12.4c-.1 1.9-1.1 3-2.7 3s-2.6-1.1-2.7-3l-.6-12.4c-.1-1.9 1.1-3.2 3.6-3.2z" fill="#A9C878" stroke="#88AE5A" stroke-width=".7"/><g fill="#93B566"><circle cx="9.4" cy="6.4" r="1.1"/><circle cx="11.4" cy="8.4" r="1"/><circle cx="9.2" cy="10.4" r="1.1"/><circle cx="11.4" cy="12.6" r="1"/><circle cx="9.4" cy="14.8" r="1.1"/><circle cx="11.2" cy="17" r="1"/></g></g>',
    丝瓜: '<g transform="rotate(-14 12 12)"><path d="M11.5 3.4c1.9 0 3.1 1.3 3 3.2l-1 12.6c-.1 1.9-1.1 3-2.7 3s-2.6-1.1-2.7-3L7.1 6.6c-.1-1.9 1.1-3.2 3.4-3.2z" fill="#C6DCA0" stroke="#A3BE79" stroke-width=".7"/><path d="M9.6 5.8c-.4 4.6-.4 9.2 0 13.8M11.8 5.8c.4 4.6.4 9.2 0 13.8" stroke="#B2CD8A" stroke-width=".8" fill="none"/><path d="M11.8 3.2c.4-1.2 1.2-1.9 2.4-2.2" stroke="#7C9A45" stroke-width="1" fill="none" stroke-linecap="round"/></g>',
    西葫芦: '<g transform="rotate(-14 12 12)"><ellipse cx="12" cy="12.6" rx="4.5" ry="7.8" fill="#B9D48F" stroke="#96B36C" stroke-width=".8"/><g fill="#A3C079"><circle cx="10.4" cy="9" r=".6"/><circle cx="13.4" cy="10.8" r=".55"/><circle cx="10.8" cy="13.6" r=".6"/><circle cx="13.6" cy="15.6" r=".55"/><circle cx="11.4" cy="17.6" r=".5"/></g><path d="M12 4.8c.4-1.3 1.3-2.1 2.6-2.4" stroke="#7C9A45" stroke-width=".9" fill="none" stroke-linecap="round"/></g>',
    // 豆荚：豆角细长下垂、四季豆三根短粗、扁豆宽扁、荷兰豆薄透、毛豆鼓粒带毛
    豆角: '<g fill="none" stroke-linecap="round"><path d="M7.6 3.6c3.1 3.9 4.6 8.3 4.4 13.1-.1 2.4-.6 4.2-1.4 5.4" stroke="#6E9A45" stroke-width="2.5"/><path d="M12.6 4.2c2.5 4 3.5 8.4 2.9 13-.3 2.1-.8 3.7-1.6 4.7" stroke="#7FA84E" stroke-width="2.5"/><path d="M16.8 6.6c1.5 3.8 1.9 7.6 1.1 11.2" stroke="#6E9A45" stroke-width="2.3"/></g><g fill="#5C8638"><circle cx="9.4" cy="7.8" r=".7"/><circle cx="10.4" cy="12.2" r=".7"/><circle cx="14" cy="8.8" r=".7"/><circle cx="17.4" cy="10.4" r=".65"/></g>',
    四季豆: '<g fill="none" stroke-linecap="round"><path d="M5.8 18.6c1.9-5.6 5.5-10 10.9-12.7" stroke="#6FA243" stroke-width="4"/><path d="M9 20.2c1.2-5 4-8.8 8.4-11.3" stroke="#7FB04E" stroke-width="3.8"/><path d="M12.8 20c1-4 3-7 6.1-9.1" stroke="#6FA243" stroke-width="3.6"/></g><g fill="#527A32"><ellipse cx="9.8" cy="14.4" rx=".8" ry="1.2" transform="rotate(-32 9.8 14.4)"/><ellipse cx="12.6" cy="11.4" rx=".8" ry="1.2" transform="rotate(-32 12.6 11.4)"/><ellipse cx="12.4" cy="16.2" rx=".8" ry="1.2" transform="rotate(-32 12.4 16.2)"/></g>',
    扁豆: '<g transform="rotate(-18 12 12)"><path d="M4.4 10.2c4.6-2.4 10-2.8 15.2-1.2v4.8c-5.2-1.6-10.6-1.2-15.2 1.2z" fill="#A9CE7C" stroke="#86AE5C" stroke-width=".8"/><path d="M4.4 10.2c4.6-1.2 10-1.4 15.2-.4" stroke="#C6E1A4" stroke-width=".9" fill="none"/><path d="M17.8 11.4c1-.4 1.8-.2 2.4.6" stroke="#86AE5C" stroke-width=".9" fill="none" stroke-linecap="round"/></g>',
    荷兰豆: '<g transform="rotate(-22 12 12)"><path d="M3.8 11.4C9 8.6 15 8.2 20.2 10.6c.6.3.6 1.4 0 1.9-5.2 2.5-11 2.8-16.2.5-.6-.3-.6-1.3-.2-1.6z" fill="#BCDD92" stroke="#94BE68" stroke-width=".7"/><path d="M6.6 11.2c3.6-1 7.2-1 10.8 0" stroke="#D6EDB6" stroke-width="1" fill="none"/><path d="M20 11.8c.9-.4 1.6-.2 2 .6" stroke="#94BE68" stroke-width=".9" fill="none" stroke-linecap="round"/></g>',
    毛豆: '<g transform="rotate(-16 12 12)"><path d="M4.6 12.4c1.6-3.4 5.2-5.4 9.2-4.8 3.4.5 5.8 2.9 5.8 5.8 0 2.5-2 4.2-4.6 4.2-4.6 0-9.4-2.4-10.4-5.2z" fill="#8FBF5E" stroke="#6E9A45" stroke-width=".7"/><g fill="#6FA045"><circle cx="9" cy="13.4" r="2.1"/><circle cx="13.6" cy="12.2" r="2.1"/><circle cx="16.4" cy="15.4" r="1.9"/></g><path d="M5.6 11.6c.9-1.6 2.2-2.7 3.8-3.3" stroke="#ACD184" stroke-width=".9" fill="none" stroke-linecap="round"/></g>',
    // 根茎：土豆留 🥔，山药是细长白棍、芋头是带毛的褐色球茎
    山药: '<g transform="rotate(-24 12 12)"><path d="M4.4 10.6c0-1.5 1.1-2.6 2.6-2.6l10.6.5c1.3.1 2.2 1 2.2 2.1s-.9 2-2.2 2.1l-10.6.5c-1.5 0-2.6-1.1-2.6-2.6z" fill="#E9DCC4" stroke="#CBBA9A" stroke-width=".8"/><path d="M8 8.4c.6 2.2.6 4.4 0 6.6M14.4 8.6c.6 2 .6 4 0 6" stroke="#D5C4A4" stroke-width=".8" fill="none"/><path d="M5 10.4c1.6.6 3.2.6 4.8 0" stroke="#F4ECD9" stroke-width=".9" fill="none"/></g>',
    芋头: '<path d="M12 4c3.2 0 5.8 2.4 5.8 5.6 0 2-.9 3.5-2.4 4.4-1.4.9-2 1.6-2 2.8 0 1.4-.6 2.2-1.6 2.6-1-.4-1.7-1.2-1.7-2.6 0-1.2-.6-1.9-2-2.8-1.5-.9-2.4-2.4-2.4-4.4C5.7 6.4 8.8 4 12 4z" fill="#8B7457"/><path d="M9 7.2c1.2-1 2.6-1.5 4.2-1.5" stroke="#A08A6C" stroke-width="1" fill="none" stroke-linecap="round"/><path d="M10 18.6c-.6 1-1.4 1.6-2.4 1.8M13.8 18.8c.6 1 1.4 1.6 2.4 1.8" stroke="#6B5741" stroke-width=".9" fill="none" stroke-linecap="round"/><path d="M7.4 8.4c1.4-1.4 3.2-2.2 5.2-2.2" stroke="#9E8768" stroke-width=".8" fill="none"/>',
    // 谷物：面粉是纸袋、小米细密黄粒、糙米带麸线、藜麦是杂色小圆片
    面粉: '<path d="M5.4 9h13.2l-1 10.2c-.1 1-1 1.7-2 1.7H8.4c-1 0-1.9-.7-2-1.7z" fill="#F6EFDF" stroke="#C8B894" stroke-width=".8" stroke-linejoin="round"/><path d="M5.6 8.4l1.2-1.6h10.4l1.2 1.6z" fill="#E9DCC0" stroke="#C8B894" stroke-width=".7"/><path d="M7 6.8l1-1.4h8l1 1.4" fill="#FBF5E8" stroke="#C8B894" stroke-width=".6"/><path d="M12 18.2v-6" stroke="#C9A65B" stroke-width=".9" fill="none" stroke-linecap="round"/><g fill="#D9B65E"><ellipse cx="10.8" cy="13.2" rx="1" ry="1.7" transform="rotate(-32 10.8 13.2)"/><ellipse cx="13.2" cy="13.2" rx="1" ry="1.7" transform="rotate(32 13.2 13.2)"/><ellipse cx="10.9" cy="15.4" rx="1" ry="1.6" transform="rotate(-32 10.9 15.4)"/><ellipse cx="13.1" cy="15.4" rx="1" ry="1.6" transform="rotate(32 13.1 15.4)"/></g>',
    小米: '<path d="M4.4 17.2c0-3.3 3.4-6 7.6-6s7.6 2.7 7.6 6c0 1.4-3.4 2.2-7.6 2.2s-7.6-.8-7.6-2.2z" fill="#E7C349"/><g fill="#F1D269"><circle cx="8.2" cy="14.8" r="1"/><circle cx="11.2" cy="13.4" r="1"/><circle cx="14.4" cy="14.2" r="1"/><circle cx="9.8" cy="16.4" r="1"/><circle cx="13.2" cy="16.6" r="1"/><circle cx="16.2" cy="16" r=".9"/><circle cx="6.4" cy="16.6" r=".9"/></g><path d="M13.8 11.6c1.6-1.4 3.2-2.2 4.8-2.4-.8 1.8-2.2 3-4.2 3.6z" fill="#D3AC38"/>',
    糙米: '<path d="M4.6 17c0-3.2 3.3-5.8 7.4-5.8s7.4 2.6 7.4 5.8c0 1.4-3.3 2.2-7.4 2.2s-7.4-.8-7.4-2.2z" fill="#C9A776"/><g fill="#B08D5C"><ellipse cx="8.4" cy="14.8" rx="1.5" ry="2.1" transform="rotate(-24 8.4 14.8)"/><ellipse cx="12" cy="13.6" rx="1.5" ry="2.1" transform="rotate(6 12 13.6)"/><ellipse cx="15.4" cy="15" rx="1.5" ry="2.1" transform="rotate(24 15.4 15)"/><ellipse cx="10.2" cy="16.8" rx="1.4" ry="2" transform="rotate(-10 10.2 16.8)"/><ellipse cx="13.8" cy="17" rx="1.4" ry="2" transform="rotate(14 13.8 17)"/></g><path d="M12 11.8c-.2 1.6-.2 3.2 0 4.6" stroke="#8E6C40" stroke-width=".7" fill="none"/>',
    藜麦: '<path d="M4.4 17.2c0-3.3 3.4-6 7.6-6s7.6 2.7 7.6 6c0 1.4-3.4 2.2-7.6 2.2s-7.6-.8-7.6-2.2z" fill="#DCD0B4"/><g><circle cx="8.6" cy="15" r="1.6" fill="#EDE4CC"/><circle cx="12" cy="13.6" r="1.6" fill="#C98C6A"/><circle cx="15.4" cy="15" r="1.6" fill="#EDE4CC"/><circle cx="10.4" cy="17" r="1.6" fill="#5C4B44"/><circle cx="13.8" cy="17" r="1.6" fill="#C98C6A"/><circle cx="6.6" cy="17.2" r="1.5" fill="#5C4B44"/><circle cx="17.2" cy="17" r="1.5" fill="#EDE4CC"/></g><g fill="#FBF5E6"><circle cx="8.6" cy="15" r=".5"/><circle cx="15.4" cy="15" r=".5"/><circle cx="17.2" cy="17" r=".45"/></g>',
    // 主食：面条留 🍜，米粉是扁白宽带、米线是极细丝、荞麦面是褐色细面扎成一束、黑米是黑紫短粒、吐司是方片
    米粉: '<g fill="none" stroke-linecap="round"><path d="M6 7.6c3.4-.7 6.2 1 8 4.6M5.4 11.6c3.8-.5 6.8 1.3 8.6 5.2M7.2 16c3-.5 5.4.7 7 3.3" stroke="#F2EBD8" stroke-width="2.2"/><path d="M13.6 5.4c1.4 3 1.4 6 .2 8.8" stroke="#E6DCC2" stroke-width="2.2"/></g>',
    米线: '<g fill="none" stroke-linecap="round"><path d="M5.4 8.2c3-1.6 5.8-.6 7.6 2.6M5.2 12.2c3.4-1.2 6.2.2 7.8 3.8M7 16.4c2.8-.8 5.2.2 6.8 2.6M13.6 5.6c1.2 3.2 1 6.2-.4 8.8" stroke="#F8F3E6" stroke-width="1"/><path d="M16.6 8.6c1 2.4.8 4.8-.4 6.8M10.6 5.4c.8 2.8.6 5.6-.6 8" stroke="#EFE7D4" stroke-width="1"/></g>',
    荞麦面: '<path d="M4.4 12.4c.4 4.6 3.2 7.4 7.6 7.4s7.2-2.8 7.6-7.4z" fill="#E8DCC0" stroke="#C4B391" stroke-width=".8" stroke-linejoin="round"/><path d="M4.6 12.4c2.6-1.2 5-1.2 7.4 0 2.4 1.2 4.8 1.2 7.4 0" fill="none" stroke="#9C8560" stroke-width="1.4"/><g fill="none" stroke="#8B7554" stroke-width="1.1" stroke-linecap="round"><path d="M7.2 10.8c.6-2.4 1.6-4.4 3-6"/><path d="M9.9 10.4c.3-2.6 1-4.8 2.2-6.6"/><path d="M12.7 10.4c0-2.6.4-4.8 1.2-6.6"/><path d="M15.4 10.8c.6-2.4 1.2-4.4 2-6"/></g><path d="M4 19.8c5.3 1.3 10.7 1.3 16 0" stroke="#C4B391" stroke-width="1" fill="none" stroke-linecap="round"/>',
    黑米: '<path d="M4.6 17.4c0-3.4 3.3-6.2 7.4-6.2s7.4 2.8 7.4 6.2c0 1.4-3.3 2.2-7.4 2.2s-7.4-.8-7.4-2.2z" fill="#3E3145" stroke="#2B2132" stroke-width=".6"/><g fill="#6B5470"><ellipse cx="8.4" cy="14.6" rx="1.1" ry="1.8" transform="rotate(-26 8.4 14.6)"/><ellipse cx="12" cy="13.4" rx="1.1" ry="1.8" transform="rotate(6 12 13.4)"/><ellipse cx="15.4" cy="14.8" rx="1.1" ry="1.8" transform="rotate(28 15.4 14.8)"/><ellipse cx="10.2" cy="16.8" rx="1" ry="1.7" transform="rotate(-10 10.2 16.8)"/><ellipse cx="13.8" cy="16.9" rx="1" ry="1.7" transform="rotate(14 13.8 16.9)"/></g><g fill="#8A6F91"><ellipse cx="6.8" cy="12.2" rx=".8" ry="1.3" transform="rotate(-30 6.8 12.2)"/><ellipse cx="17" cy="12.4" rx=".8" ry="1.3" transform="rotate(30 17 12.4)"/></g>',
    吐司: '<g transform="rotate(-6 12 12)"><path d="M8.2 6.4c1.4-.7 2.9-1 4.4-1 1.6 0 3.1.3 4.4 1l.7 1c.6.9.9 1.9.9 3v6.4c0 1.3-1 2.3-2.3 2.3h-6.6c-1.3 0-2.3-1-2.3-2.3v-6.4c0-1.1.3-2.1.9-3z" fill="#F3DCB0" stroke="#D6B87E" stroke-width=".8"/><path d="M9.6 8.8c1.4-.8 3-1.2 4.8-1.2 1.4 0 2.6.3 3.6.8" stroke="#FBF0D8" stroke-width="1.4" fill="none" stroke-linecap="round"/></g>',
    // 肉蛋：鸡腿留 🍗，鸡肉是淡粉鱼柳状、鸡翅是两节翅；培根留 🥓，猪肉瘦、五花分层；
    //       羊肉留 🍖，火腿是粉红火腿块；鹌鹑蛋是带斑小蛋
    鸡肉: '<path d="M6.4 13.6c-.8-2.6.6-5.4 3.4-6.4 2.6-1 5.4-.2 6.8 1.8 1.2 1.8.8 4-1 5.4-1.6 1.2-2.6 2.6-3 4.2-.4 1.6-2 2.2-3.4 1.4-1.4-.8-2.2-3.4-2.8-6.4z" fill="#F4CDBC" stroke="#D8A794" stroke-width=".8"/><path d="M9.2 9.6c1.4 1 2.2 2.6 2.4 4.8" stroke="#E7B6A4" stroke-width=".9" fill="none" stroke-linecap="round"/>',
    鸡翅: '<path d="M5.6 5.8c2-1.4 4.4-.8 5.2 1.2.5 1.3.2 2.6-.8 3.6l3.8 4.2c1.4 1.5 1.2 3.6-.4 4.6-1.4.9-3.2.2-4-1.5l-2.6-5.2c-1.7-.1-2.9-1.3-2.8-3 .1-1.6 1.1-2.9 2.6-4.3z" fill="#EEC6A4" stroke="#C9926E" stroke-width=".8" stroke-linejoin="round"/><circle cx="5.2" cy="7.2" r="1.5" fill="#F7E5D2" stroke="#C9926E" stroke-width=".7"/><path d="M10.2 10.6l3.4 3.8" stroke="#D8A781" stroke-width=".9" fill="none" stroke-linecap="round"/><path d="M8.2 8.2c1.2.6 2.4.7 3.6.3" stroke="#F8DFC6" stroke-width="1" fill="none" stroke-linecap="round"/>',
    猪肉: '<path d="M4.6 9.4c1.2-2 3.4-3.2 6-3.4 3.2-.2 5.8 1 7.4 3.4 1.2 1.8 1 4.2-.6 5.8-1.8 1.8-4.2 2.8-7.2 2.8-3.4 0-5.8-1.4-6.6-4-.4-1.6-.2-3.2 1-4.6z" fill="#E9A6A2" stroke="#C47976" stroke-width=".8" stroke-linejoin="round"/><path d="M4.8 9c1.4-1.8 3.6-2.8 6.4-2.8 2.6 0 4.8 1 6.2 2.8-1.6-.6-3.4-.9-6.2-.9-2.8 0-4.8.3-6.4.9z" fill="#F7E4DE"/><path d="M7.2 12.8c2.2.9 5.2.9 7.4 0" stroke="#F3C1BC" stroke-width="1.1" fill="none" stroke-linecap="round"/><circle cx="14.8" cy="14.4" r="1.5" fill="#FBF1EC" stroke="#C47976" stroke-width=".6"/>',
    五花肉: '<path d="M4.6 8.8c0-1.2 1-2.2 2.2-2.2h10.4c1.2 0 2.2 1 2.2 2.2v6.6c0 1.2-1 2.2-2.2 2.2H6.8c-1.2 0-2.2-1-2.2-2.2z" fill="#E49793" stroke="#C1706D" stroke-width=".8"/><path d="M4.6 10.4h14.8M4.6 12.8h14.8M4.6 15.2h14.8" stroke="#F9DFD4" stroke-width="1.5" fill="none"/>',
    火腿: '<path d="M7.6 9c0-2 1.5-3.6 3.4-3.6h2c1.9 0 3.4 1.6 3.4 3.6v6c0 2-1.5 3.6-3.4 3.6h-2c-1.9 0-3.4-1.6-3.4-3.6z" fill="#E9958E" stroke="#C0706A" stroke-width=".8"/><path d="M7.6 14.4c3-.9 6.6-.9 9.6 0" stroke="#F8DFD8" stroke-width="1.2" fill="none"/><path d="M7.4 10.2h10" stroke="#8B4B46" stroke-width="1" fill="none"/><path d="M9.6 5.4c.5 4.6.5 9 0 13.2" stroke="#D07F78" stroke-width=".9" fill="none"/>',
    鹌鹑蛋: '<ellipse cx="12" cy="12.6" rx="4.6" ry="5.9" fill="#F4EBD8" stroke="#D9CDB2" stroke-width=".8"/><g fill="#8A7355"><ellipse cx="10.4" cy="10" rx="1.3" ry=".9" transform="rotate(-20 10.4 10)"/><ellipse cx="14" cy="11.6" rx="1.1" ry=".8" transform="rotate(24 14 11.6)"/><ellipse cx="10.8" cy="14.6" rx="1.2" ry=".85" transform="rotate(-8 10.8 14.6)"/><ellipse cx="14.2" cy="15.4" rx=".9" ry=".65" transform="rotate(16 14.2 15.4)"/></g>',
    // 水产：鲈鱼留 🐟，鱼肉是白鱼柳、三文鱼是橙色带白纹、带鱼是银白长条、扇贝是扇形壳
    鱼肉: '<path d="M4.6 14.8c1.4-3 4.4-5.1 8-5.6 2-.3 3.6.1 4.7 1.1 1 1 1 2.4-.2 3.6-1.6 1.6-4 2.7-6.6 3.2-2.4.4-4.4 0-5.5-1-.6-.6-.8-1-.4-1.3z" fill="#FCF3EE" stroke="#DCC4BC" stroke-width=".8"/><path d="M8 12.6c1.9 1.7 3.2 3.6 3.6 5.6" stroke="#E7D2C9" stroke-width=".9" fill="none" stroke-linecap="round"/><path d="M17.2 10c.9.6 1.4 1.4 1.4 2.4" stroke="#E7D2C9" stroke-width=".8" fill="none"/>',
    三文鱼: '<path d="M4.6 15.2c1.4-3 4.4-5.1 8-5.6 2-.3 3.6.1 4.7 1.1 1 1 1 2.4-.2 3.6-1.6 1.6-4 2.7-6.6 3.2-2.4.4-4.4 0-5.5-1-.6-.6-.8-1-.4-1.3z" fill="#EF8A5A" stroke="#CF6739" stroke-width=".8"/><path d="M7.4 12.4c2 1.4 3.4 3.3 4 5.6M10 11.2c1.8 1.6 3 3.5 3.6 5.7M12.8 10.6c1.6 1.6 2.6 3.4 3.2 5.4" stroke="#FCE2D0" stroke-width="1" fill="none" stroke-linecap="round"/>',
    带鱼: '<path d="M3.4 13.4c4-2.6 9-3.4 14-2.2 1.6.4 2.6 1.2 3 2.4.4 1.2-.2 2.2-1.6 2.6-4.8 1.4-9.8 1-14.4-1.2-.8-.4-1.2-.8-1-1.6z" fill="#E6EAEE" stroke="#B9BFC8" stroke-width=".8"/><path d="M6.2 12.4c3.6-1.2 7.2-1.5 10.8-.7M5.6 15.4c3.4 1 6.8 1 10.2 0" stroke="#CCD2D9" stroke-width=".8" fill="none"/><path d="M17.6 11.4c.6-1.2 1.6-1.9 3-1.9" stroke="#B9BFC8" stroke-width=".9" fill="none" stroke-linecap="round"/>',
    扇贝: '<path d="M12 4.2c4.4 0 8 3.6 8 8 0 4-3 6.4-8 6.4s-8-2.4-8-6.4c0-4.4 3.6-8 8-8z" fill="#EADDC7" stroke="#C8B394" stroke-width=".8"/><path d="M12 18.4c-3.6-1.4-6-4.4-6-8.2M12 18.4c3.6-1.4 6-4.4 6-8.2M12 18.4V6.6M12 18.4c-1.4-1.6-2.2-4-2.4-7.4M12 18.4c1.4-1.6 2.2-4 2.4-7.4" stroke="#D2BFA0" stroke-width=".8" fill="none" stroke-linecap="round"/><path d="M8.4 18.2h7.2" stroke="#C8B394" stroke-width="1.2" stroke-linecap="round"/>',
    虾皮: '<g fill="#E2947C"><path d="M7 12.6c1.6-1.8 3.6-2 5-.8 1 1 1 2.4 0 3.4-1 1-2.4 1.2-3.6.6z"/><path d="M12.6 7.6c1.6-1.4 3.4-1.3 4.4.2.8 1.2.4 2.6-.8 3.2-1.2.6-2.4.2-3.2-.8z"/><path d="M13.4 15.6c1.4-.8 2.8-.6 3.6.6.6 1 .2 2-1 2.4-1.2.4-2.2-.2-2.8-1.2z"/></g><g fill="none" stroke="#C4705B" stroke-width="1.1" stroke-linecap="round"><path d="M9.6 13.4c.8.4 1.6.4 2.4 0"/><path d="M15 9c.6.3 1.2.3 1.8 0"/><path d="M14.6 16.8c.6.2 1.1.2 1.6 0"/></g>',
    // 调味与饮品：大蒜留 🧄，蒜是单瓣；青椒留 🫑，彩椒是红椒；西兰花留 🥦，菜花是白花球；
    //       豆芽留 🌱，芦笋是带鳞片尖笋；干辣椒留 🌶️，尖椒是绿细椒；牛奶留 🥛，豆浆是带吸管的杯
    蒜: '<path d="M12 5.6c2.6 0 4.4 2.2 4.4 5.4 0 3.6-1.8 6.2-4.4 6.2s-4.4-2.6-4.4-6.2c0-3.2 1.8-5.4 4.4-5.4z" fill="#F5F1E4" stroke="#D8D0B8" stroke-width=".8"/><path d="M12 5.8c-.6-1.4-.2-2.6.8-3.4.9 1.2.8 2.4-.8 3.4z" fill="#C9BE96"/><path d="M10.2 11.2c1.2.6 2.4.6 3.6 0" stroke="#E3DAC2" stroke-width=".9" fill="none"/>',
    彩椒: '<path d="M12 6.4c3.8 0 6.4 2.2 6.4 5.4 0 2.2-.8 4.4-2.2 6-.9 1-2 1.4-3.2 1-.7-.2-1.3-.2-2 0-1.2.4-2.3 0-3.2-1-1.4-1.6-2.2-3.8-2.2-6 0-3.2 2.6-5.4 6.4-5.4z" fill="#DE5646" stroke="#B93B2C" stroke-width=".7"/><path d="M12 6.6c-1.2 2.6-1.6 5.6-1.2 9M12 6.6c1.2 2.6 1.6 5.6 1.2 9" stroke="#BE3E2E" stroke-width="1" fill="none"/><path d="M6.4 15.6c1.8 1.2 3.6 1.8 5.6 1.8s3.8-.6 5.6-1.8" stroke="#F07A68" stroke-width="1" fill="none"/><path d="M12 6.4c-.7-1.4-.3-2.6.8-3.4.9 1 1 2.2.2 3.4z" fill="#5F8A3C"/>',
    菜花: '<path d="M12 4.2c2 0 3.4 1.2 3.6 2.8 1.7-.4 2.9.4 3.1 2 .2 1.4-.6 2.5-2 2.9.4 1.4-.2 2.6-1.6 3-1.2.4-2.3 0-3.1-1-.8 1-1.9 1.4-3.1 1-1.4-.4-2-1.6-1.6-3-1.4-.4-2.2-1.5-2-2.9.2-1.6 1.4-2.4 3.1-2-.2-1.6 1.2-2.8 3.6-2.8z" fill="#FCF8EE" stroke="#DCD3BE" stroke-width=".8"/><path d="M8.6 12.8h6.8c-.2 2.6-1.4 4.6-3.4 6-2-1.4-3.2-3.4-3.4-6z" fill="#E4E5C8"/>',
    芦笋: '<path d="M12 4.4c1.6 2.4 2.3 5.1 2.3 8.1 0 3.5-.8 6.4-2.3 8.7-1.5-2.3-2.3-5.2-2.3-8.7 0-3 .7-5.7 2.3-8.1z" fill="#9CC46A" stroke="#7EA84E" stroke-width=".7"/><path d="M12 4.4c.5-1 1.3-1.7 2.4-2-.1 1.6-.9 2.6-2.4 2z" fill="#7EA84E"/><path d="M10.2 8.2l1.5 1.1M13.8 8.2l-1.5 1.1M10 12.2l1.7 1.1M14 12.2l-1.7 1.1M10.4 16l1.3.9M13.6 16l-1.3.9" stroke="#7EA84E" stroke-width=".8" fill="none" stroke-linecap="round"/>',
    尖椒: '<path d="M11.2 6.8c2.8 0 4.8 2.7 5 6.7.2 4.4-1.6 7.4-4.4 7.4-2.6 0-4.2-2.4-4.2-6 0-4.6 1.4-8.1 3.6-8.1z" fill="#5C9A3A"/><path d="M12.4 6.8c.4-1.4 1.2-2.4 2.4-3" stroke="#4A7E2E" stroke-width="1.4" fill="none" stroke-linecap="round"/><path d="M9.6 11.6c-.4 2.8-.2 5.6.8 8" stroke="#4A7E2E" stroke-width=".9" fill="none" stroke-linecap="round"/>',
    豆浆: '<path d="M7.4 8.4h9.2l-1.4 10.4c-.1 1.1-1 1.8-2.1 1.8h-2.2c-1.1 0-2-.7-2.1-1.8z" fill="#FCF8EE" stroke="#DBD2BE" stroke-width=".8"/><path d="M6.6 6.4h10.8c.6 0 1 .5 1 1.1s-.4 1.1-1 1.1H6.6c-.6 0-1-.5-1-1.1s.4-1.1 1-1.1z" fill="#E8DFC9"/><path d="M9.4 13.6c1.7.6 3.5.6 5.2 0" stroke="#EDE4CE" stroke-width="1" fill="none"/><path d="M16.6 5.2l2.2-3.2" stroke="#C9BFA6" stroke-width="1.6" stroke-linecap="round"/>',
    芝麻酱: '<path d="M4.8 11.6h14.4c0 4-3.2 7.2-7.2 7.2s-7.2-3.2-7.2-7.2z" fill="#DFD3BB" stroke="#BDAF92" stroke-width=".8"/><path d="M6.6 12.2c1.5-.8 3-1 4.6-.6 1.6.4 3.2.2 4.8-.6 1.2-.6 2.2-.4 2.8.3" stroke="#C79E5C" stroke-width="1.7" fill="none" stroke-linecap="round"/><g fill="#F4EAD2"><ellipse cx="9.2" cy="13.6" rx=".9" ry=".6"/><ellipse cx="13.2" cy="14.2" rx=".9" ry=".6"/></g><path d="M17 7.2l2.4-2.6" stroke="#C3B79C" stroke-width="2.1" stroke-linecap="round"/>',
    // 腌菜：榨菜是青绿块茎、酸菜是淡黄菜丝、泡菜是裹了辣椒的红块
    榨菜: '<path d="M5.6 8.2c.6-2.4 2.8-4 6.4-4s5.8 1.6 6.4 4c.4 1.6-.6 3-2.4 3.6l-1.2 7.8c-.2 1-1 1.6-2.8 1.6s-2.6-.6-2.8-1.6L8 11.8c-1.8-.6-2.8-2-2.4-3.6z" fill="#B9C86E" stroke="#8E9D48" stroke-width=".8" stroke-linejoin="round"/><g fill="none" stroke="#8E9D48" stroke-width=".9" stroke-linecap="round"><path d="M7.4 8.6c2.8-1 6.4-1 9.2 0"/><path d="M9 13c2 .7 4 .7 6 0"/><path d="M9.4 16.6c1.7.6 3.5.6 5.2 0"/></g><path d="M9.2 6c1.8-.7 3.8-.7 5.6 0" stroke="#DCE6A6" stroke-width="1" fill="none" stroke-linecap="round"/>',
    酸菜: '<path d="M4.6 16.8c1.4-3.4 3.8-5.6 7.2-6.6 3.4 1 5.8 3.2 7.2 6.6-.8 1.4-3.4 2.2-7.2 2.2s-6.4-.8-7.2-2.2z" fill="#D9DD9B" stroke="#A9B473" stroke-width=".8" stroke-linejoin="round"/><g fill="none" stroke="#AEBB76" stroke-width="1.2" stroke-linecap="round"><path d="M5.8 15.6c2-1.6 4.2-2.4 6.6-2.4 2.2 0 4.2.8 5.8 2"/><path d="M6.6 18c1.8-1.4 3.8-2 6-2 2 0 3.8.6 5.2 1.8"/><path d="M9 12c1.6-.8 3.4-1 5.2-.6"/></g><path d="M9.6 9.4c.8-1.4 2-2.2 3.6-2.4" stroke="#9FB168" stroke-width="1.2" fill="none" stroke-linecap="round"/>',
    泡菜: '<g transform="rotate(-8 12 12)"><path d="M6.2 9.4c1.6-2.2 3.8-3.4 6.4-3.4 2.2 0 4 1 5.2 2.8l-1.8 2.2c-.4 3-2 5-4.6 6-2.2.8-4 .2-5-1.6-.8-1.6-.4-3.4 1-5.2z" fill="#D6553F"/><path d="M7.6 8.6c2-1.4 4.4-1.8 6.8-1" stroke="#EE8A70" stroke-width="1.1" fill="none" stroke-linecap="round"/><g fill="#B23A2A"><circle cx="9.6" cy="12.4" r=".7"/><circle cx="12.8" cy="10.8" r=".6"/><circle cx="11.6" cy="15.4" r=".65"/></g><path d="M15.4 12.6c1.2-1 2.4-1.2 3.6-.6" stroke="#A9B76C" stroke-width="1.3" fill="none" stroke-linecap="round"/></g>',
    // 水果：橘子留 🍊，橙子圆而带脐、柚子梨形厚皮、紫薯是紫色长薯
    橙子: '<circle cx="12" cy="13" r="7.4" fill="#EE8A2C"/><g fill="#D97420"><circle cx="9.4" cy="10.4" r=".55"/><circle cx="12.4" cy="8.6" r=".5"/><circle cx="15" cy="11.4" r=".55"/><circle cx="8.6" cy="14" r=".5"/><circle cx="15.6" cy="15" r=".55"/><circle cx="11.6" cy="17.2" r=".5"/></g><path d="M12 5.8c.2-1.4.9-2.4 2-3 .5 1.6-.1 2.6-2 3z" fill="#6E9A45"/><path d="M10.6 19.4c.9.4 1.9.4 2.8 0" stroke="#D97420" stroke-width=".9" fill="none" stroke-linecap="round"/>',
    柚子: '<path d="M12 4.4c3.4 0 6.2 3 6.2 6.7 0 4.2-2.8 7.3-6.2 7.3s-6.2-3.1-6.2-7.3c0-3.7 2.8-6.7 6.2-6.7z" fill="#D8D97C"/><path d="M8.4 9.2c1.6-1.9 4-2.7 6.6-2.3" stroke="#EFEFAF" stroke-width="1.2" fill="none" stroke-linecap="round"/><path d="M12 4.6c.2-1.4.9-2.4 2-3 .5 1.6-.1 2.6-2 3z" fill="#6E9A45"/><g fill="#C3C468"><circle cx="10" cy="12.6" r=".5"/><circle cx="13.8" cy="14" r=".5"/><circle cx="12.4" cy="10.2" r=".5"/></g>',
    紫薯: '<g transform="rotate(-28 12 12)"><path d="M4.4 12c0-2.4 3.2-4.4 7.2-4.4 3.6 0 6.4 1.6 7 3.8.5 2-2 4-6.4 4.6-4.4.6-7.8-1.2-7.8-4z" fill="#6E4478" stroke="#593468" stroke-width=".7"/><path d="M18.6 11.4c1.2-.2 1.8.2 1.8 1s-.8 1.4-2 1.4z" fill="#9A6BA5"/><path d="M7.2 10.6c1.8-.9 3.8-1.3 5.8-1.2" stroke="#8F6399" stroke-width=".9" fill="none" stroke-linecap="round"/><g fill="#5A3567"><circle cx="9.4" cy="13" r=".55"/><circle cx="13.4" cy="12.6" r=".5"/><circle cx="15.6" cy="13.6" r=".45"/></g></g>',
    // 秋葵：带棱的绿荚，顶上一个小尖
    秋葵: '<g transform="rotate(-18 12 12)"><path d="M12 3.4c2.4 2.4 3.5 5.4 3.5 8.6 0 4.4-1.6 7.6-3.5 8.6-1.9-1-3.5-4.2-3.5-8.6 0-3.2 1.1-6.2 3.5-8.6z" fill="#84AC46"/><path d="M9.6 8.6c-.6 3.4-.6 7.2 0 10.4M12 6.2c-.4 4-.4 9 0 13.2M14.4 8.6c.6 3.4.6 7.2 0 10.4" stroke="#638A2F" stroke-width=".9" fill="none"/><path d="M12 3.4c.6-1 1.4-1.6 2.4-1.8" stroke="#638A2F" stroke-width="1.1" fill="none" stroke-linecap="round"/></g>'
  };
  const ICON_ART = Object.assign({}, NUT_ART, FOOD_ART);
  const FOOD_EMOJI = {
    // 主食谷物（其余「emoji 里没有这个形状」的都改由 FOOD_ART 手绘）
    米饭: '🍚', 面条: '🍜', 燕麦: '🥣', 玉米: '🌽',
    红薯: '🍠', 土豆: '🥔',
    年糕: '🍡', 糯米: '🍙',
    意面: '🍝', 全麦面包: '🍞',
    // 肉蛋水产
    鸡蛋: '🥚', 鸡腿: '🍗', 牛肉: '🥩',
    培根: '🥓', 羊肉: '🍖', 鸭肉: '🦆',
    鲈鱼: '🐟', 虾: '🦐',
    鱿鱼: '🦑', 蛤蜊: '🦪', 螃蟹: '🦀',
    // 豆奶制品
    牛奶: '🥛', 奶酪: '🧀', 黄油: '🧈',
    // 蔬菜菌菇
    西红柿: '🍅', 青椒: '🫑', 胡萝卜: '🥕', 西兰花: '🥦', 黄瓜: '🥒', 茄子: '🍆',
    白菜: '🥬', 豌豆: '🫛', 豆芽: '🌱', 洋葱: '🧅',
    // 水果
    苹果: '🍎', 香蕉: '🍌', 梨: '🍐', 橘子: '🍊',
    葡萄: '🍇', 草莓: '🍓', 蓝莓: '🫐', 樱桃: '🍒', 西瓜: '🍉', 哈密瓜: '🍈',
    柠檬: '🍋', 猕猴桃: '🥝', 菠萝: '🍍', 芒果: '🥭', 桃: '🍑', 牛油果: '🥑',
    // 调味配菜
    大蒜: '🧄', 姜: '🫚', 干辣椒: '🌶️', 豆豉: '🫘', 蜂蜜: '🍯'
  };
  const CAT_ICON = {
    '主食谷物': '🌾', '肉蛋水产': '🍗', '豆奶制品': '🥛',
    '坚果种子': '🌰', '蔬菜菌菇': '🥬', '水果': '🍎', '调味配菜': '🧂'
  };
  // 常用食材排在前面，省得每次都要往下翻
  const FOOD_POPULAR = ['鸡蛋', '牛奶', '酸奶', '米饭', '紫薯', '红薯', '玉米', '南瓜',
    '土豆', '燕麦', '全麦面包', '苹果', '香蕉', '豆腐', '豆浆', '鸡肉', '牛肉', '猪肉',
    '虾', '西兰花', '西红柿', '黄瓜', '生菜', '山药', '芋头', '莲藕', '糙米', '藜麦', '核桃'];
  // 食材 → 分类：和「推荐页的食材页签」共用同一份分类表，避免两处口径不一致
  const FOOD_CAT = new Map();
  INGREDIENT_CATEGORIES.forEach(c => c.items.forEach(n => FOOD_CAT.set(n, c.name)));
  const FOOD_CATS = INGREDIENT_CATEGORIES.map(c => ({ id: c.name, label: `${c.icon} ${CAT_SHORT[c.name] || c.name}` }));
  const FOOD_INGREDIENTS = (() => {
    const rank = n => { const i = FOOD_POPULAR.indexOf(n); return i < 0 ? 9999 : i; };
    return Object.keys(NUTRITION_DB)
      .filter(n => !PICKER_SEASONINGS.has(n))
      .map(n => {
        const d = NUTRITION_DB[n] || {};
        return {
          name: n,
          cat: FOOD_CAT.get(n) || '',
          kcal: Number(d.kcal) || 0,
          protein: Number(d.protein) || 0,
          carb: Number(d.carb) || 0,
          fat: Number(d.fat) || 0
        };
      })
      .sort((a, b) => rank(a.name) - rank(b.name) || a.name.localeCompare(b.name, 'zh-Hans-CN'));
  })();
  const foodByName = n => FOOD_INGREDIENTS.find(f => f.name === n) || null;

  // 「一份」参考量：选中食材时用它当默认克重。
  // 100 克对坚果、奶酪、黄油这类完全不成立——一把杏仁 25 克就是 140 千卡，
  // 按 100 克默认会把人吓一跳，也容易记错量。数字取家常的一份，不做精确称重。
  const PORTIONS = {
    // 主食：干重与熟重差得远，粉丝 30 克干 vs 200 克熟是同一碗
    '米饭': { g: 150, hint: '一小碗' }, '面条': { g: 200, hint: '一碗' }, '馒头': { g: 100, hint: '一个' },
    '面粉': { g: 100 }, '小米': { g: 50, hint: '煮粥一把' }, '燕麦': { g: 40, hint: '一份' },
    '玉米': { g: 200, hint: '一根' }, '红薯': { g: 150, hint: '一个' }, '紫薯': { g: 150, hint: '一个' },
    '南瓜': { g: 150 }, '土豆': { g: 150, hint: '一个' }, '粉丝': { g: 30, hint: '一把（干）' },
    '全麦面包': { g: 60, hint: '两片' }, '吐司': { g: 60, hint: '两片' }, '米粉': { g: 100, hint: '一份（干）' },
    '米线': { g: 100, hint: '一份（干）' }, '河粉': { g: 150 }, '年糕': { g: 100 }, '糯米': { g: 60 },
    '黑米': { g: 50 }, '糙米': { g: 60 }, '意面': { g: 80, hint: '一份（干）' }, '荞麦面': { g: 80, hint: '一份（干）' },
    '饺子皮': { g: 60 }, '藜麦': { g: 50 },
    // 肉蛋水产
    '鸡蛋': { g: 50, hint: '一个' }, '鹌鹑蛋': { g: 30, hint: '三四个' }, '皮蛋': { g: 60, hint: '一个' },
    '火腿': { g: 30, hint: '两片' }, '培根': { g: 30, hint: '两片' }, '腊肠': { g: 50, hint: '半根' },
    '鸡翅': { g: 120, hint: '三四个' }, '鸡腿': { g: 120, hint: '一个' },
    // 豆奶：牛奶按杯、奶酪黄油按片
    '牛奶': { g: 250, hint: '一杯' }, '豆浆': { g: 250, hint: '一杯' }, '酸奶': { g: 150, hint: '一杯' },
    '奶酪': { g: 20, hint: '一片' }, '黄油': { g: 10, hint: '一小块' }, '豆腐': { g: 150, hint: '半块' },
    '腐竹': { g: 30, hint: '一把（干）' }, '黄豆': { g: 50 }, '红豆': { g: 50 }, '绿豆': { g: 50 }, '黑豆': { g: 50 },
    '红枣': { g: 30, hint: '五六颗' },
    // 坚果：一小把 25 克，其它坚果同一量级（板栗是淀粉型，按颗算 50 克）
    '板栗': { g: 50, hint: '五六颗' }, '白果': { g: 40, hint: '十来颗' }, '莲子': { g: 30, hint: '一小把' },
    '碧根果': { g: 25, hint: '一小把' }, '西瓜子': { g: 20, hint: '一小把' },
    '芝麻': { g: 10, hint: '一小勺' }, '黑芝麻': { g: 10, hint: '一小勺' },
    '亚麻籽': { g: 10, hint: '一小勺' }, '奇亚籽': { g: 10, hint: '一小勺' },
    // 水果
    '香蕉': { g: 100, hint: '一根' }, '苹果': { g: 200, hint: '一个' }, '梨': { g: 200, hint: '一个' },
    '橙子': { g: 200, hint: '一个' }, '橘子': { g: 100, hint: '两个' }, '葡萄': { g: 100 },
    '草莓': { g: 150 }, '蓝莓': { g: 100 }, '樱桃': { g: 100 }, '西瓜': { g: 200 }, '哈密瓜': { g: 200 },
    '柠檬': { g: 30 }, '猕猴桃': { g: 100, hint: '一个' }, '菠萝': { g: 150 }, '芒果': { g: 150 },
    '桃': { g: 150, hint: '一个' }, '李子': { g: 100 }, '柚子': { g: 150 }, '火龙果': { g: 200 },
    '柿子': { g: 150 }, '石榴': { g: 150 }, '百香果': { g: 50, hint: '两个' }, '牛油果': { g: 100, hint: '半个' },
    // 调味配菜
    '蜂蜜': { g: 15, hint: '一勺' }, '芝麻酱': { g: 15, hint: '一勺' }, '虾皮': { g: 5, hint: '一小撮' },
    '榨菜': { g: 30 }, '酸菜': { g: 50 }, '泡菜': { g: 50 }, '豆豉': { g: 10, hint: '一小勺' }, '腐乳': { g: 15, hint: '一块' }
  };
  // 没单列的食材：按分类给个大致的一份
  const CATEGORY_PORTIONS = {
    '主食谷物': { g: 100 }, '肉蛋水产': { g: 100 }, '豆奶制品': { g: 100 },
    '坚果种子': { g: 25, hint: '一小把' }, '蔬菜菌菇': { g: 150, hint: '一盘' },
    '水果': { g: 150 }, '调味配菜': { g: 10 }
  };
  function portionFor(name) {
    if (PORTIONS[name]) return PORTIONS[name];
    const cat = FOOD_CAT.get(name);
    return (cat && CATEGORY_PORTIONS[cat]) || { g: 100 };
  }

  // 步进跟着量级走：25 克一把坚果按 +50 点下去直接跳到 75，太粗
  const gramsStepFor = g => (g <= 30 ? 5 : g < 100 ? 10 : 50);
  // 空输入不能当 0 处理（Number('') === 0，会被钳成 1 克），回退到调用方给的值
  const clampGrams = (g, fallback = 100) => {
    const raw = String(g == null ? '' : g).trim();
    const n = Number(raw);
    if (raw === '' || !Number.isFinite(n) || n <= 0) return fallback;
    return Math.min(2000, Math.max(1, Math.round(n)));
  };
  // 每条食材配一块淡色底：同类食材的 emoji 难免撞车（叶菜只能是叶子），
  // 底色按名字散列取色，视觉上仍能一眼分开，也不再是一片同色碗。
  const foodHue = n => {
    let h = 11;
    for (const ch of String(n)) h = (h * 41 + ch.codePointAt(0)) % 360;
    return h;
  };
  // 存进日记的 emoji 字段保持纯字符，导出/导入不受影响
  const foodChar = n => FOOD_EMOJI[n] || CAT_ICON[FOOD_CAT.get(n)] || '🍽️';
  const foodIcon = n => {
    const art = ICON_ART[n];
    if (art) return `<svg class="food-art" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${art}</svg>`;
    return esc(foodChar(n));
  };

  // ---------- 菜谱专属图标 ----------
  // 近千道菜此前只共用 83 个 emoji，光 🍽️ 就出现 177 次。
  // 现在每道菜按自己「做熟之后的样子」现画：容器跟着做法走，盘里是裹着汤汁酱色的
  // 熟料堆；配色、刀法、摆位、点缀按菜谱 id 散列，967 道两两不同。
  const hash32 = str => {
    const s = String(str);
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  };
  const RECIPE_BY_ID = new Map(RECIPES.map(r => [r.id, r]));

  // 主料真实色系 → 成品里熟料块的颜色。按食材本身的颜色取色相，
  // 红烧/油炸/咖喱这类做法再统一覆一层酱色或金黄色（见 coatOf）。
  const TONE_RULES = [
    [/紫甘蓝|茄子|葡萄|蓝莓|李子|百香果|紫薯|紫米|洋葱/, 282],
    [/鱼|虾|蟹|鱿鱼|蛤蜊|扇贝|带鱼|三文鱼|鲈鱼|虾皮/, 196],
    [/香菇|木耳|茶树菇|豆豉|腐乳|黑米|黑豆|黑芝麻|紫菜|咖啡|可可/, 26],
    [/西红柿|番茄|西瓜|草莓|红枣|樱桃|石榴|苹果|红椒|尖椒|辣椒|猪肉|猪肝|火腿|腊肠|牛肉|羊肉|鸭肉|红豆/, 8],
    [/胡萝卜|南瓜|红薯|玉米|橙子|橘子|柚子|柠檬|菠萝|芒果|香蕉|小米|鸡蛋|鹌鹑蛋|奶酪|黄油|花生|核桃|腰果|杏仁|板栗|白果|莲子|燕麦|松子|碧根果|夏威夷果|开心果|榛子|南瓜子|葵花籽|西瓜子|亚麻籽|奇亚籽|蜂蜜/, 38],
    [/青菜|菠菜|油菜|生菜|韭菜|韭黄|茼蒿|芹菜|白菜|包菜|娃娃菜|莴笋|竹笋|茭白|豆角|四季豆|扁豆|豌豆|荷兰豆|毛豆|豆芽|芦笋|秋葵|西兰花|菜花|黄瓜|苦瓜|丝瓜|西葫芦|冬瓜|青椒|彩椒|蒜苔|海带|猕猴桃|牛油果|葱|香菜/, 112],
    [/米饭|面条|面粉|粉丝|米粉|米线|河粉|年糕|糯米|馒头|吐司|面包|豆腐|腐竹|豆浆|牛奶|酸奶|白萝卜|山药|芋头|莲藕|银耳|口蘑|平菇|杏鲍菇|金针菇|梨|土豆|白糖/, 44]
  ];
  const toneOf = n => {
    for (const [re, hue] of TONE_RULES) if (re.test(n || '')) return hue;
    return 40;
  };

  // ---------- 菜谱专属图标：这道菜做好之后端上桌的样子 ----------
  // 上一版是「把生食材图形摆进盘子」，这一版画的是成菜本身：容器跟着做法走
  // （汤碗 / 蒸笼 / 浅盘 / 圆盘 / 杯），里面是一摊裹着汤汁或酱色的熟料堆 ——
  // 块、片、丝、条、蛋花、米粒、面条按主料和刀法混在一起，带焦边、油光，
  // 最后撒葱花芝麻。料块数量/形状/摆位/角度/点缀都按 id 散列，967 道两两不同。
  const hsla = (h, s, l, a) => `hsla(${Math.round(h)},${Math.round(s)}%,${Math.round(l)}%,${a})`;
  const TONES = {
    braise: { h: 18, s: 54, l: 39 }, fry: { h: 38, s: 74, l: 52 },
    curry: { h: 42, s: 72, l: 49 }, tomato: { h: 6, s: 66, l: 50 },
    egg: { h: 44, s: 84, l: 58 }, drink: null
  };
  // 白色系食材（豆腐、米饭、萝卜、菌菇…）不能按主色直接上 50% 亮度，会画成黄块
  const PALE = /豆腐|腐竹|豆皮|豆干|香干|米饭|小米|糯米|黑米|燕麦|面条|面粉|粉丝|米粉|米线|河粉|年糕|馒头|吐司|面包|豆浆|牛奶|酸奶|奶酪|白萝卜|山药|芋头|莲藕|银耳|口蘑|平菇|杏鲍菇|金针菇|梨|土豆|冬瓜|白菜|包菜|娃娃菜|菜花|豆芽|茭白|竹笋|莴笋|粉丝|白糖|蛋白|馒头|面筋/;
  function coatOf(form, name) {
    if (form === 'braise') {
      if (/咖喱/.test(name)) return TONES.curry;
      if (/糖醋|番茄|西红柿/.test(name)) return TONES.tomato;
      return TONES.braise;
    }
    if (form === 'fry') return TONES.fry;
    if (/蛋|蛋羹|炒蛋|蛋花/.test(name) && /蛋/.test(name)) return TONES.egg;
    return null;
  }
  const SEA = /鱼|鱿鱼|墨鱼|章鱼|海参|蛤蜊|扇贝|带子|蛏子|牡蛎|生蚝|鲍鱼|虾|蟹|虾皮/;
  function colorOf(name, coat, side) {
    if (coat) return { fill: hsla(coat.h, coat.s, coat.l, 1), edge: hsla(coat.h, coat.s + 6, coat.l - 12, 1), light: hsla(coat.h, Math.max(10, coat.s - 14), Math.min(92, coat.l + 18), 1) };
    let h = toneOf(name);
    // 水产在色相表里是「蓝」，但盘子里的熟鱼肉是米白、虾蟹贝是淡橙粉
    if (SEA.test(name || '')) h = /虾|蟹/.test(name || '') ? 16 : 34;
    // 洋葱/紫甘蓝在色相表里是紫，做熟后其实是半透明的浅黄褐
    if (/洋葱|紫甘蓝/.test(name || '')) h = 34;
    const pale = PALE.test(name || '') || SEA.test(name || '') || /洋葱/.test(name || '');
    // 上一版为了「不撞色」把颜色压得太灰，像塑料模型。成菜应该鲜活一点：
    // 主料提高饱和度与亮度，浅色食材保留一点米黄焦边，但不再是灰块。
    let s = pale ? 38 : 66, l = pale ? 76 : 51;
    // 绿叶菜要鲜绿，不能像被水煮褪色了一样发灰
    if (/青菜|菠菜|油菜|生菜|韭菜|韭黄|茼蒿|芹菜|豆苗|芦笋|秋葵|西兰花|菜花|黄瓜|苦瓜|丝瓜|青椒|彩椒|葱|香菜/.test(name || '')) {
      s = Math.max(s, 72); l = Math.min(l, 49);
    }
    // 配菜只轻微降饱和，仍然保留本色，让整盘有层次而不是一坨灰
    if (side) { s = Math.round(s * .82); l = Math.min(92, l + 8); }
    // 奶咖盘面上浅色食材容易糊进去，焦边比深色料再压深一点
    return { fill: hsla(h, s, l, 1), edge: hsla(h, Math.min(88, s + 6), l - (pale ? 19 : 12), 1), light: hsla(h, Math.max(12, s - 16), Math.min(93, l + 13), 1) };
  }

  // 成菜形态：先看菜名里的做法与器皿词，再决定画碗、盘、笼还是杯
  function dishForm(name) {
    if (/奶昔|果汁|果茶|饮|布丁|慕斯|水果捞|酸奶|双皮奶|冰沙|豆浆|牛奶|奶茶|咖啡|奶冻|糖水|冰淇淋|水果杯|银耳羹/.test(name)) return { form: 'drink', vessel: 'cup' };
    if (/凉拌|沙拉/.test(name)) return { form: 'cold', vessel: 'shallow' };
    if (/粥|米糊|芝麻糊|豆花|豆腐脑|面茶/.test(name)) return { form: 'porridge', vessel: 'bowl' };
    if (/蛋羹|蒸蛋|水蒸蛋|鸡蛋羹|蒸水蛋/.test(name)) return { form: 'custard', vessel: 'bowl' };
    // 饼/包/饺/糕是「一整只面点」，不能按主料（葱、韭菜）画成一堆碎叶
    if (/饼|包|饺|馒头|糕|馄饨|烧麦|春卷|锅贴|粽子|盒子|汤圆|团子/.test(name)
        && !/面包|饭团|饺子皮|包菜|年糕|荷包蛋|肉饼|月饼/.test(name)) {
      const steamed = !/煎|烙|烤|炸|贴|水煮/.test(name) && /蒸|笼|包|馒头|烧麦|糕|粽/.test(name);
      return { form: 'pastry', vessel: steamed ? 'steamer' : 'plate' };
    }
    if (/面|米线|河粉|意面|拉面|挂面|方便面|粿条|粉丝|米粉/.test(name) && !/面包|面团|面粉/.test(name)) {
      // 蒜蓉粉丝扇贝这类是蒸笼里的粉丝贝，不是一碗汤粉
      if (/粉丝|米粉/.test(name) && /扇贝|蛤蜊|带子|蛏子|虾|蒜蓉/.test(name)) return { form: 'steam', vessel: 'steamer' };
      return { form: 'noodle', vessel: 'bowl' };
    }
    if (/饭|盖浇|煲仔|抓饭|饭团|寿司|粢饭|烩饭/.test(name)) return { form: 'rice', vessel: 'bowl' };
    if (/蒸|粉蒸|扣肉/.test(name)) return { form: 'steam', vessel: 'steamer' };
    if (/汤|炖|煲|煮|烩|涮|火锅|砂锅|羹/.test(name)) return { form: 'soup', vessel: 'bowl' };
    if (/炸|煎|烤|烙|酥|焗|烘|贴/.test(name)) return { form: 'fry', vessel: 'plate' };
    if (/红烧|酱|卤|糖醋|鱼香|宫保|照烧|可乐|干锅|回锅|麻辣|水煮|辣子|红油|孜然|黑椒|咖喱|大盘鸡|啤酒/.test(name)) return { form: 'braise', vessel: 'plate' };
    if (/拌|腌|泡菜|捞|皮冻|冻/.test(name)) return { form: 'cold', vessel: 'shallow' };
    return { form: 'stir', vessel: 'plate' };
  }
  // 刀法跟着菜名和主料走：丝、片、丁、条、块、叶、蛋花、米粒、虾、鱼、菇…
  function cutOf(name, dishName) {
    const s = (name || '') + '|' + (dishName || '');
    if (/荷包蛋|煎蛋|太阳蛋|溏心蛋/.test(s)) return 'egg';
    if (/丝|鸡丝|肉丝|笋丝|海带丝/.test(s)) return 'shred';
    if (/片|藕片|黄瓜片|肉片|土豆片/.test(s)) return 'slice';
    if (/丸|球|圆子|汤圆|芋圆|鹌鹑蛋/.test(s)) return 'ball';
    if (/条|段|柳|里脊|薯条/.test(s)) return 'strip';
    if (/蛤蜊|扇贝|带子|蛏子|牡蛎|生蚝|鲍鱼/.test(name || '')) return 'shell';
    if (/虾|鱿鱼|墨鱼|章鱼|海参|蟹/.test(name || '')) return 'shrimp';
    if (/鱼/.test(name || '') && !/鱼香|鱼露/.test(name || '')) return 'fish';
    if (/菇|木耳|银耳/.test(name || '')) return 'mushroom';
    if (/蛋/.test(name || '')) return 'flake';
    if (/青菜|菠菜|生菜|油菜|白菜|娃娃菜|茼蒿|空心菜|韭菜|韭黄|芹菜|香菜|豆苗|芦笋|秋葵|西兰花|菜花|莼菜/.test(name || '')) return 'leaf';
    if (/腐竹|豆皮|豆角|四季豆|扁豆|荷兰豆|豇豆|蒜苔/.test(name || '')) return 'strip';
    if (/豆腐|豆干|香干|面筋/.test(name || '')) return 'cube';
    if (/青椒|彩椒|尖椒|辣椒/.test(name || '')) return 'pepper';
    if (/番茄|西红柿|西瓜|苹果|梨|桃|芒果|菠萝|橙|橘|柚子/.test(name || '')) return 'wedge';
    if (/黄瓜|萝卜|土豆|南瓜|红薯|山药|芋头|莲藕|茄子|冬瓜|西葫芦|苦瓜|丝瓜|莴笋|茭白|竹笋|洋葱/.test(name || ''))
      return /黄瓜|萝卜|土豆|山药|芋头|莲藕|茄子|红薯|南瓜|冬瓜/.test(name || '') ? 'slice' : 'cube';
    if (/米饭|小米|黑米|糯米|燕麦|玉米|芝麻|花生|核桃|腰果|杏仁|板栗|莲子|绿豆|红豆|豌豆|毛豆/.test(name || '')) return 'grain';
    if (/猪肉|牛肉|羊肉|鸡肉|鸭肉|排骨|猪肝|鸡翅|鸡腿|火腿|腊肠|培根|五花肉/.test(name || '')) return 'meat';
    return 'cube';
  }
  // 每一块熟料：不再用规整矩形/椭圆拼「塑料模型」，而是带一点厚度、收边和油光。
  // 形状以原点为中心、标称 8–11px；轮廓用 Q 曲线做轻微不规则，近看才觉得是食物。
  function cutSVG(shape, c) {
    const f = c.fill, e = c.edge, hi = c.light;
    const shine = (d, w = .8, o = .3) => `<path d="${d}" fill="none" stroke="#FFFFFF" stroke-width="${w}" opacity="${o}" stroke-linecap="round"/>`;
    switch (shape) {
      case 'slice':
        return `<ellipse cy=".9" rx="5.1" ry="2.9" fill="${e}" opacity=".32"/>`
          + `<path d="M-5.2 .2 Q-4.9 -3.2 -.8 -3.5 Q3.8 -3.7 5.2 -.4 Q5.5 2.5 1.8 3.1 Q-3.5 3.6 -5.2 .2Z" fill="${f}" stroke="${e}" stroke-width=".65"/>`
          + `<path d="M-3.5 -.7 Q-.6 -2.4 3.3 -.9" fill="none" stroke="${hi}" stroke-width=".8" opacity=".7"/>`
          + shine('M-1.8 -1.6 Q-.3 -2.2 1.4 -1.8', .7, .22);
      case 'strip':
        return `<path d="M-5.7 -.8 Q-3.2 -2.4 .3 -2 L5.4 -1.3 Q6.1 .2 5.3 1.8 Q2.1 2.5 -1.2 1.9 L-5.4 1.2 Q-6.2 .3 -5.7 -.8Z" fill="${f}" stroke="${e}" stroke-width=".65"/>`
          + `<path d="M-4.3 -.9 Q-.5 -1.5 4.2 -.8" fill="none" stroke="${hi}" stroke-width=".9" opacity=".7"/>`;
      case 'shred':
        return `<path d="M-5.5 1.2 Q-3.1 -2.6 -.3 -.2 T5.3 -1.2" fill="none" stroke="${e}" stroke-width="2.5" stroke-linecap="round" opacity=".45"/>`
          + `<path d="M-5.3 .7 Q-2.9 -2.8 -.1 -.5 T5.2 -1.6" fill="none" stroke="${f}" stroke-width="1.9" stroke-linecap="round"/>`
          + shine('M-4.5 .2 Q-2.3 -1.8 -.2 -.2', .55, .26);
      case 'flake':
        return `<path d="M-5.1 -.9 Q-3.7 -4.3 -.5 -3.4 Q2.1 -4.4 4.7 -1.9 Q6 1.1 3 2.8 Q.3 4 -2.7 2.9 Q-5.8 2.3 -5.1 -.9Z" fill="${f}" stroke="${e}" stroke-width=".65"/>`
          + shine('M-3.3 -1.3 Q-.8 -2.7 2.1 -1.6', .9, .28);
      case 'leaf':
        return `<path d="M-5.4 2.3 Q-5.1 -3.8 -1.1 -4.5 Q2.8 -5.1 5.1 -1.4 Q5.7 2 1.6 3.2 Q-2.7 4.2 -5.4 2.3Z" fill="${f}" stroke="${e}" stroke-width=".65"/>`
          + `<path d="M-4.1 1.9 Q-.7 -.8 3.3 -2.8 M-.8 .9 L-.3 -2.8 M1 1.2 L3.1 -.7" fill="none" stroke="${hi}" stroke-width=".65" opacity=".72" stroke-linecap="round"/>`;
      case 'ball':
        return `<circle cy=".7" r="4.1" fill="${e}" opacity=".3"/><circle r="4.1" fill="${f}" stroke="${e}" stroke-width=".65"/>`
          + shine('M-2.5 -1.9 A2.9 2.9 0 0 1 .9 -2.7', 1, .32);
      case 'grain':
        return `<ellipse cy=".4" rx="2.2" ry="1.4" fill="${e}" opacity=".35"/>`
          + `<ellipse rx="2.2" ry="1.35" fill="${f}" stroke="${e}" stroke-width=".45"/>`
          + `<ellipse cx="-.6" cy="-.4" rx=".8" ry=".35" fill="#FFFFFF" opacity=".38"/>`;
      case 'wedge':
        return `<path d="M-4.8 3 Q-4.6 .2 -1.6 -3.6 Q.1 -5 1.3 -3.4 L4.8 2.9 Q1.1 4.1 -4.8 3Z" fill="${f}" stroke="${e}" stroke-width=".65" stroke-linejoin="round"/>`
          + `<path d="M-3.2 1.8 L2.9 1.4" stroke="${hi}" stroke-width=".75" opacity=".65"/>`;
      case 'mushroom':
        return `<path d="M-5.2 .8 Q-5 -4 -.3 -4.4 Q4.8 -4.3 5.2 .7 Q2.6 2.1 -.2 1.8 Q-3.5 2 -5.2 .8Z" fill="${f}" stroke="${e}" stroke-width=".65"/>`
          + `<path d="M-1.5 .8 L-1.2 3.5 Q0 4 1.3 3.4 L1.6 .7" fill="${hi}" stroke="${e}" stroke-width=".5"/>`
          + shine('M-3.4 -1.1 Q-.8 -3.1 2.8 -1.6', .7, .24);
      case 'shrimp':
        return `<path d="M-3.9 2.8 A4.8 4.8 0 1 1 3 -2.7" fill="none" stroke="${e}" stroke-width="4" stroke-linecap="round" opacity=".5"/>`
          + `<path d="M-3.8 2.3 A4.6 4.6 0 1 1 2.9 -2.7" fill="none" stroke="${f}" stroke-width="3.2" stroke-linecap="round"/>`
          + `<path d="M2.7 -2.8 L5.4 -4.5 M2.7 -2.8 L5 -.5" stroke="${e}" stroke-width="1.1" stroke-linecap="round"/>`
          + shine('M-3.5 2.2 A4.1 4.1 0 0 1 2.5 -2.4', .7, .27);
      case 'fish':
        return `<path d="M-5.4 1.8 Q-4.8 -2.8 -.6 -3.5 Q4 -3.8 5.4 -.6 Q5.6 2.4 2.1 3.2 Q-2.6 4 -5.4 1.8Z" fill="${f}" stroke="${e}" stroke-width=".65"/>`
          + `<path d="M-2.8 -2 Q-1.4 -.1 -2.5 2 M.2 -2.5 Q1.5 -.3 .4 2.6" fill="none" stroke="${hi}" stroke-width=".65" opacity=".6"/>`
          + shine('M-3.6 -1.4 Q-.6 -2.8 3.2 -1.3', .7, .22);
      case 'shell':
        return `<path d="M-5 2.5 Q-5.2 -4.1 -.1 -4.3 Q5 -4 5.1 2.4 Q2.6 4.2 -.2 3.9 Q-3.6 4 -5 2.5Z" fill="${f}" stroke="${e}" stroke-width=".65"/>`
          + `<path d="M0 -3.8 L0 3.5 M-2.5 -3.4 L-1.5 3 M2.5 -3.4 L1.5 3" fill="none" stroke="${hi}" stroke-width=".6" opacity=".75"/>`
          + shine('M-3.7 -1.5 Q-2.5 -2.9 -.9 -2.3', .65, .26);
      case 'pepper':
        return `<path d="M-5.4 1.7 Q-4.3 -3.2 .4 -3.7 Q4.8 -3.9 5.6 -.8 Q5.9 1.6 2.9 2.8 Q-1.7 3.9 -5.4 1.7Z" fill="${f}" stroke="${e}" stroke-width=".65"/>`
          + shine('M-3.2 -.8 Q-.5 -2.6 3.8 -1.4', .8, .28);
      case 'meat':
        return `<path d="M-5.5 2.2 Q-5.9 -2 -2.2 -3.5 Q1.7 -4.4 5.3 -1.4 Q6.1 1.5 3.1 3.2 Q-1.3 4.4 -5.5 2.2Z" fill="${f}" stroke="${e}" stroke-width=".65"/>`
          + `<path d="M-3.2 -1.6 Q-.2 -.4 3.3 -1.3 M-2.8 .6 Q-.2 1.7 2.9 .9" fill="none" stroke="${hi}" stroke-width=".6" opacity=".42" stroke-linecap="round"/>`
          + shine('M-2.8 -2.4 Q-.4 -3.1 2.3 -2.4', .7, .2);
      case 'pancake':
        return `<ellipse cy="1" rx="8.6" ry="6.2" fill="${e}" opacity=".38"/>`
          + `<ellipse rx="8.5" ry="6.1" fill="${f}" stroke="${e}" stroke-width=".75"/>`
          + `<ellipse rx="6.5" ry="4.5" fill="none" stroke="${hi}" stroke-width=".7" opacity=".55"/>`
          + `<ellipse cx="-2.8" cy="-.6" rx="1.4" ry=".7" fill="#A96834" opacity=".32" transform="rotate(-18 -2.8 -.6)"/>`
          + `<ellipse cx="3" cy="1.6" rx="1.2" ry=".6" fill="#A96834" opacity=".28" transform="rotate(22 3 1.6)"/>`;
      case 'bun':
        return `<ellipse cy="6.6" rx="6.8" ry="2" fill="${e}" opacity=".28"/>`
          + `<path d="M-7.5 3.8 Q-8 -6.7 0 -7.1 Q8 -6.6 7.5 3.8 Q4.4 6.9 0 6.7 Q-4.5 6.9 -7.5 3.8Z" fill="${f}" stroke="${e}" stroke-width=".75"/>`
          + `<path d="M0 -6.8 Q-1.8 -3.8 0 -1.2 M0 -6.8 Q1.8 -3.8 0 -1.2 M-3.7 -5.3 Q-3.1 -2.8 -1.7 -1.5 M3.7 -5.3 Q3.1 -2.8 1.7 -1.5" fill="none" stroke="${hi}" stroke-width=".65" opacity=".8"/>`
          + shine('M-5 2.9 Q-2.8 5.3 1.2 5.1', .8, .3);
      case 'dumpling':
        return `<path d="M-9 3.7 Q-6.4 -6.7 -.2 -7 Q6 -6.5 9 3.5 Q5 6.4 -.1 6.1 Q-5.6 6.4 -9 3.7Z" fill="${f}" stroke="${e}" stroke-width=".75"/>`
          + `<path d="M-6.7 1 Q-4.5 -2.4 -2.4 .8 M-2.4 .8 Q-.6 -2.6 1.1 .8 M1.1 .8 Q3.3 -2.4 5.6.8" fill="none" stroke="${hi}" stroke-width=".75" opacity=".85"/>`
          + `<path d="M-8.2 3.6 Q-.2 6.8 8.2 3.5" fill="none" stroke="${e}" stroke-width=".7" opacity=".6"/>`
          + shine('M-5.6 -1.7 Q-2.7 -4.4 -.2 -5.1', .7, .24);
      case 'cake':
        return `<path d="M-7 -5.4 Q-3.6 -6.3 0 -5.8 Q4.1 -6.3 7 -5.3 L6.6 5.4 Q2.8 6.4 -.4 5.9 Q-4.3 6.4 -6.7 5.3Z" fill="${f}" stroke="${e}" stroke-width=".75"/>`
          + `<path d="M-5.6 -3.4 Q-2.5 -4.4 5.4 -3.6 L5 -1.2 Q0 -2 -5.7 -1.1Z" fill="#FFFFFF" opacity=".32"/>`
          + `<path d="M-4.8 3.8 Q-.5 5 4.9 3.5" fill="none" stroke="${hi}" stroke-width=".7" opacity=".55"/>`;
      case 'egg':
        return `<path d="M-5.6 .6 Q-5.3 -3.8 -1.5 -4.2 Q1.2 -5.1 3.9 -2.8 Q6.1 -.4 4.8 2.6 Q2 4.8 -1.5 3.9 Q-4.8 3.4 -5.6 .6Z" fill="#FFF9EC" stroke="#E7D9B8" stroke-width=".7"/>`
          + `<circle cx=".5" cy="-.5" r="2.8" fill="${e}" opacity=".3"/><circle cx=".4" cy="-.8" r="2.7" fill="${f}" stroke="${e}" stroke-width=".55"/>`
          + `<circle cx="-.5" cy="-1.6" r=".85" fill="#FFFFFF" opacity=".4"/>`;
      default:
        return `<path d="M-4.2 -3.7 Q-1.2 -4.6 2.7 -3.9 L4.3 -1.1 L4 3.4 Q1.2 4.6 -2.8 3.9 L-4.3 1.2Z" fill="${f}" stroke="${e}" stroke-width=".65"/>`
          + `<path d="M-3.1 -2.6 Q-.7 -3.4 2.7 -2.7" fill="none" stroke="${hi}" stroke-width=".8" opacity=".58"/>`;
    }
  }

  function dishMeta(r) {
    if (!r || !r.id) return null;
    const name = r.name || '';
    const k = hash32(r.id + '|' + name);
    const names = [];
    const add = raw => {
      const n = RecipeEngine.normalizeIngredient(raw) || raw;
      if (n && NUTRITION_DB[n] && !names.includes(n)) names.push(n);
    };
    (r.ingredients || []).forEach(i => add(i.name));
    (r.staples || []).forEach(i => add(i.name || i));
    const primary = RecipeEngine.primaryIngredient(r) || names[0] || name;
    const side = names.find(n => n !== primary) || primary;
    const { form, vessel } = dishForm(name);
    const coat = coatOf(form, name);
    const mainCut = cutOf(primary, name);
    let sideCut = cutOf(side, name);
    if (sideCut === mainCut) sideCut = mainCut === 'cube' ? 'slice' : 'cube';
    const pastryShape = form === 'pastry'
      ? (/糕/.test(name) ? 'cake' : /包|馒头|烧麦/.test(name) ? 'bun' : /饺|馄饨|锅贴|盒子/.test(name) ? 'dumpling' : /汤圆|团子|丸/.test(name) ? 'ball' : 'pancake')
      : null;
    const pastryColor = pastryShape === 'cake'
      ? { fill: hsla(42, 30, 88, 1), edge: hsla(38, 22, 74, 1), light: hsla(44, 35, 95, 1) }
      : (pastryShape === 'bun' || pastryShape === 'dumpling') ? colorOf('馒头', null)
      : pastryShape === 'pancake' ? colorOf('', TONES.fry) : null;
    // 一盘/一碗做好的菜料要铺满盘心，不能只是几粒点缀；汤面、粥面另有一层底纹
    // 所有形态都要「铺满盘心」：蛋羹/饮品/面/饭/粥过去只画 2–7 块，明显空
    const bits = form === 'custard' ? 5
      : form === 'pastry' ? (pastryShape === 'bun' || pastryShape === 'cake' ? 2 : 3)
      : form === 'noodle' ? 8
      : form === 'rice' ? 9
      : form === 'porridge' || form === 'drink' ? 9
      : 12 + (k % 4);
    // 容器与汤底也别跟着色相表把水产画成蓝盘子
    const hue = SEA.test(primary) ? (/虾|蟹/.test(primary) ? 16 : 34)
      : /洋葱|紫甘蓝/.test(primary) ? 34 : toneOf(primary);
    return {
      k, form, vessel, primary, side, mainCut, sideCut, bits, coat, pastryShape, pastryColor,
      mainColor: colorOf(primary, coat), sideColor: colorOf(side, null, true), hue
    };
  }

  // 汤底 / 酱汁 / 芡汁的色相，按做法和菜名定；返回数值便于做渐变
  function sauceOf(m, name) {
    const h = m.hue;
    switch (m.form) {
      case 'drink': return { h, s: 50, l: 78, a: 1 };
      case 'porridge':
        return { h: /黑米|紫米|黑芝麻/.test(name) ? 280 : /南瓜|红薯|胡萝卜/.test(name) ? 34 : 40, s: 22, l: 88, a: 1 };
      case 'custard': return { h: 44, s: 56, l: 79, a: 1 };
      case 'rice': return { h: 38, s: 18, l: 90, a: 1 };
      case 'noodle': return /拌面|干拌|炸酱|打卤|凉面/.test(name) ? { h: 30, s: 30, l: 80, a: 1 } : { h: 34, s: 34, l: 78, a: 1 };
      case 'soup':
        if (/番茄|西红柿|酸辣|麻辣|红油|水煮|罗宋/.test(name)) return { h: 10, s: 50, l: 56, a: 1 };
        if (/奶|浓|骨汤|白汤/.test(name)) return { h: 38, s: 28, l: 85, a: 1 };
        // 清汤更透亮，不再是一碗灰褐色的汤
        return { h: Math.round(h * .42 + 40 * .58), s: 24, l: 81, a: 1 };
      case 'braise': return m.coat ? { h: m.coat.h, s: Math.max(20, m.coat.s - 8), l: m.coat.l - 5, a: 1 } : { h: 18, s: 44, l: 38, a: 1 };
      case 'cold': return /红油|辣|酸辣/.test(name) ? { h: 8, s: 56, l: 52, a: .5 } : { h, s: 26, l: 82, a: .62 };
      case 'fry': return { h: 38, s: 32, l: 82, a: .6 };
      case 'steam': return { h: 40, s: 26, l: 84, a: .64 };
      case 'pastry': return { h: 38, s: 18, l: 88, a: .5 };
      default: return { h, s: 32, l: 79, a: .76 };
    }
  }
  // 一摊不规则的汤汁/菜堆形状，边缘随菜谱变化，不是规整的圆
  function blobPath(rnd, rx, ry) {
    const n = 8, pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, rr = .78 + rnd() * .34;
      pts.push([32 + Math.cos(a) * rx * rr, 32 + Math.sin(a) * ry * rr]);
    }
    let d = `M${((pts[0][0] + pts[n - 1][0]) / 2).toFixed(1)} ${((pts[0][1] + pts[n - 1][1]) / 2).toFixed(1)}`;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      d += `Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${((p[0] + q[0]) / 2).toFixed(1)} ${((p[1] + q[1]) / 2).toFixed(1)}`;
    }
    return d + 'Z';
  }
  // 奶咖色陶器：不再用白瓷盘。外圈浅奶油、盘面略深、盘沿一道咖色，
  // 所有容器（浅盘/碗/蒸笼/杯/圆盘）共用这一组色，浅色食材靠焦边仍能浮出来。
  const PLATE = {
    soft: '#F1E5D0', face: '#EBDAC0', inner: '#E3D0B2',
    rim: '#C3A882', line: '#D3BC98', glaze: '#FFF7E9', bamboo: '#CDB68F'
  };
  function vesselSVG(v, k, hue, light, sauce) {
    const P = PLATE, inner = `url(#g${k})`;
    if (v === 'shallow') {
      return `<ellipse cx="32" cy="32" rx="30" ry="20.5" fill="${P.soft}" stroke="${P.rim}" stroke-width="1.2"/>`
        + `<ellipse cx="32" cy="32" rx="25.8" ry="16.7" fill="${P.face}" stroke="${P.line}" stroke-width=".85"/>`;
    }
    if (v === 'bowl') {
      return `<circle cx="32" cy="32" r="29" fill="${P.soft}" stroke="${P.rim}" stroke-width="1.25"/>`
        + `<circle cx="32" cy="32" r="24.2" fill="${P.inner}" stroke="${P.line}" stroke-width=".85"/>`
        + `<circle cx="32" cy="32" r="21.7" fill="${inner}"/>`
        + `<path d="M13.4 26.8 A21.7 21.7 0 0 1 26 12.6" fill="none" stroke="${P.glaze}" stroke-width="1.1" opacity=".34" stroke-linecap="round"/>`;
    }
    if (v === 'steamer') {
      let bars = '';
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 10;
        const x1 = (32 + Math.cos(a) * 23).toFixed(1), y1 = (32 + Math.sin(a) * 23).toFixed(1);
        const x2 = (32 + Math.cos(a) * 28).toFixed(1), y2 = (32 + Math.sin(a) * 28).toFixed(1);
        bars += `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${P.bamboo}" stroke-width=".75" opacity=".6"/>`;
      }
      return `<circle cx="32" cy="32" r="29" fill="${P.soft}" stroke="${P.bamboo}" stroke-width="1.25"/>${bars}`
        + `<circle cx="32" cy="32" r="22.2" fill="${inner}" stroke="${P.line}" stroke-width=".85"/>`;
    }
    if (v === 'cup') {
      return `<circle cx="32" cy="32" r="27.5" fill="${P.soft}" stroke="${P.rim}" stroke-width="1.25"/>`
        + `<circle cx="32" cy="32" r="22.2" fill="${inner}" stroke="${P.line}" stroke-width=".85"/>`
        + `<path d="M14.4 25.8 A22 22 0 0 1 26.2 12.8" fill="none" stroke="${P.glaze}" stroke-width="1.2" opacity=".42" stroke-linecap="round"/>`;
    }
    return `<circle cx="32" cy="32" r="29" fill="${P.soft}" stroke="${P.rim}" stroke-width="1.25"/>`
      + `<circle cx="32" cy="32" r="24.2" fill="${P.face}" stroke="${P.line}" stroke-width=".85"/>`;
  }

  function dishIcon(r) {
    const m = dishMeta(r);
    if (!m) return '';
    const { k, form, vessel, bits, mainCut, sideCut, mainColor, sideColor, hue, pastryShape, pastryColor } = m;
    const name = r.name || '';
    const sauce = sauceOf(m, name);
    const sauceStr = hsla(sauce.h, sauce.s, sauce.l, sauce.a);
    const lightStr = hsla(sauce.h, Math.max(8, sauce.s - 8), Math.min(97, sauce.l + 13), 1);
    let seed = k || 1;
    const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };

    // 容器 + 汤汁底：碗/笼/杯是整圈液面，盘/浅盘是一摊不规则酱汁或芡汁
    let body = `<defs><radialGradient id="g${k}" cx="40%" cy="34%" r="72%">`
      + `<stop offset="0" stop-color="${lightStr}"/><stop offset="1" stop-color="${sauceStr}"/></radialGradient></defs>`;
    body += vesselSVG(vessel, k, hue, lightStr, sauceStr);
    if (vessel === 'plate' || vessel === 'shallow') {
      const rx = vessel === 'shallow' ? 20 : 18.5, ry = vessel === 'shallow' ? 12.5 : 14.5;
      const saucePath = blobPath(rnd, rx, ry);
      // 芡汁有一圈略深的油边和中央反光，不再是一块死板的纯色贴纸
      body += `<path d="${saucePath}" fill="${hsla(sauce.h, Math.min(90, sauce.s + 6), Math.max(12, sauce.l - 9), sauce.a * .55)}" transform="translate(0 .9)"/>`;
      body += `<path d="${saucePath}" fill="${sauceStr}" opacity=".95"/>`;
      body += `<ellipse cx="28.5" cy="29.5" rx="8.5" ry="4.2" fill="${lightStr}" opacity=".2"/>`;
    }

    // 面：先铺一层面条，再压浇头；饭：先铺一层米粒，再压菜；粥：稠底 + 米粒纹理
    let base = '';
    if (form === 'noodle') {
      const nc = /荞麦|黑米|杂粮/.test(name) ? hsla(28, 28, 48, 1) : hsla(34, 54, 52, 1);
      // 面条不是等距波浪线：几束主面 + 少量交叠细面，更像碗里挑起的一束
      for (let i = 0; i < 9; i++) {
        const y = (23 + i * 2.05 + rnd() * 1.1).toFixed(1);
        const qx = (25 + rnd() * 12).toFixed(1), qy = (Number(y) - 3.8 + rnd() * 6.5).toFixed(1);
        base += `<path d="M${(15 + rnd() * 2).toFixed(1)} ${y} Q${qx} ${qy} ${(49 - rnd() * 2).toFixed(1)} ${(Number(y) + rnd() * 1.8).toFixed(1)}" fill="none" stroke="${nc}" stroke-width="2.5" stroke-linecap="round" opacity=".95"/>`;
      }
      for (let i = 0; i < 3; i++) {
        const x = (24 + rnd() * 16).toFixed(1);
        base += `<path d="M${x} 20 Q${(Number(x) - 4 + rnd() * 8).toFixed(1)} 29 ${(Number(x) + 2 - rnd() * 4).toFixed(1)} 42" fill="none" stroke="${nc}" stroke-width="1.35" stroke-linecap="round" opacity=".72"/>`;
      }
    } else if (form === 'rice') {
      const rc = /酱油|酱|卤|咖喱|炒饭/.test(name) ? hsla(34, 32, 74, 1) : hsla(42, 28, 90, 1);
      for (let i = 0; i < 38; i++) {
        const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * 19;
        const x = (32 + Math.cos(a) * rr).toFixed(1), y = (32 + Math.sin(a) * rr * .82).toFixed(1);
        base += `<ellipse cx="${x}" cy="${y}" rx="${(1.9 + rnd() * .9).toFixed(1)}" ry="1.2" fill="${rc}" stroke="hsla(38,20%,68%,1)" stroke-width=".3" transform="rotate(${((rnd() * 70) - 35).toFixed(0)} ${x} ${y})"/>`;
      }
    } else if (form === 'porridge') {
      // 稠粥不是一碗白水：先铺一层细米粒纹理，再点几样料
      for (let i = 0; i < 30; i++) {
        const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * 18;
        const x = (32 + Math.cos(a) * rr).toFixed(1), y = (32 + Math.sin(a) * rr * .82).toFixed(1);
        base += `<ellipse cx="${x}" cy="${y}" rx="${(1.1 + rnd() * .7).toFixed(1)}" ry=".7" fill="${hsla(sauce.h, 18, 74, 1)}" opacity=".55" transform="rotate(${((rnd() * 80) - 40).toFixed(0)} ${x} ${y})"/>`;
      }
      for (let i = 0; i < 7; i++) {
        const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * 15;
        const x = (32 + Math.cos(a) * rr).toFixed(1), y = (32 + Math.sin(a) * rr * .82).toFixed(1);
        base += `<circle cx="${x}" cy="${y}" r="${(1 + rnd() * 1.2).toFixed(1)}" fill="${mainColor.fill}" opacity=".8"/>`;
      }
    } else if (form === 'drink') {
      for (let i = 0; i < 9; i++) {
        const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * 17;
        const x = (32 + Math.cos(a) * rr).toFixed(1), y = (32 + Math.sin(a) * rr * .82).toFixed(1);
        base += `<circle cx="${x}" cy="${y}" r="${(.8 + rnd() * 1.1).toFixed(1)}" fill="${mainColor.fill}" opacity=".72"/>`;
      }
    } else if (form === 'custard') {
      // 蛋羹是平滑的一碗，不是散块：加一道淋酱和几粒葱花就够了
      base += `<path d="M20 31 Q28 26 36 29 T45 32 Q39 38 31 36 T20 31Z" fill="hsla(30,48%,58%,1)" opacity=".22"/>`;
    }
    // 蒸/凉拌里的粉丝也要看得出是一把细丝，不能只画成几块料
    if (form !== 'noodle' && /粉丝|米粉/.test(name)) {
      for (let i = 0; i < 9; i++) {
        const y = (24 + i * 1.9 + rnd()).toFixed(1);
        const qx = (26 + rnd() * 11).toFixed(1), qy = (Number(y) - 3 + rnd() * 5).toFixed(1);
        base += `<path d="M${(17 + rnd() * 2).toFixed(1)} ${y} Q${qx} ${qy} ${(47 - rnd() * 2).toFixed(1)} ${(Number(y) + rnd() * 1.4).toFixed(1)}" fill="none" stroke="${hsla(40, 28, 72, 1)}" stroke-width="1.4" stroke-linecap="round" opacity=".9"/>`;
      }
    }
    body += base;

    // 熟料堆：中心密、边缘疏，大小错落，不再像把豆子均匀撒进盘子
    const PASTRY_POS = (pastryShape === 'bun' || pastryShape === 'cake')
      ? [[24.5, 29], [39.5, 28.5], [32, 39.5]]
      : pastryShape === 'dumpling' ? [[23.5, 28.5], [40.5, 28], [32, 39]]
      : [[24, 29], [40, 28.5], [32, 38.5]];
    let pieces = '';
    for (let i = 0; i < bits; i++) {
      let x, y;
      if (pastryShape) {
        const p = PASTRY_POS[i % PASTRY_POS.length];
        x = p[0] + (rnd() - .5) * 1.2; y = p[1] + (rnd() - .5) * 1.2;
      } else {
        // 黄金角螺旋铺开：每块都有自己的位置，不再随机叠成一坨看不出是什么
        const a = i * 2.39996 + rnd() * .45;
        const rr = 3.2 + (i / bits) * 10.5 + rnd() * 2.2;
        x = 32 + Math.cos(a) * rr; y = 32 + Math.sin(a) * rr * .78 + .6;
      }
      const s = pastryShape ? 1.04 + rnd() * .18 : .86 + rnd() * .32;
      const rot = (pastryShape ? (rnd() * 16 - 8) : (rnd() * 74 - 37)).toFixed(1);
      // 酱色菜里一半用配菜本色，避免整盘糊成一坨深褐
      const useSide = pastryShape || form === 'custard' ? false
        : (form === 'braise' || form === 'soup' || form === 'cold' || form === 'porridge') ? i % 2 === 1
        : i % 3 === 1;
      const shape = pastryShape || (useSide ? sideCut : mainCut);
      const col = pastryShape ? (pastryColor || mainColor) : (useSide ? sideColor : mainColor);
      pieces += `<ellipse cx="${(x + .6).toFixed(1)}" cy="${(y + 1.1).toFixed(1)}" rx="${(4.1 * s).toFixed(1)}" ry="${(2.3 * s).toFixed(1)}" fill="#4A2E18" opacity=".17"/>`;
      // 生煎包/煎饺/锅贴只有底部带焦底，主体仍是白面皮，不会整个变成黄包子
      const crust = pastryShape && /煎|贴|烙/.test(name)
        ? `<ellipse cy="6.4" rx="7.1" ry="2" fill="#C58A3A" opacity=".6"/>` : '';
      pieces += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot}) scale(${s.toFixed(2)})">${crust}${cutSVG(shape, col)}</g>`;
    }
    body += pieces;

    // 点缀只留细葱花：不再随机撒芝麻和辣椒圈，那些远看像彩色噪点
    const gn = 2 + ((k >>> 9) % 2);
    let garnish = '';
    for (let i = 0; i < gn; i++) {
      const a = rnd() * Math.PI * 2, rr = 2 + rnd() * 10.5;
      const x = (32 + Math.cos(a) * rr).toFixed(1), y = (32 + Math.sin(a) * rr * .72).toFixed(1);
      const rot = ((rnd() * 110) - 55).toFixed(0);
      const green = i % 2 ? '#7FB264' : '#5F9B4E';
      garnish += `<path d="M${x} ${y}q1.6 -.9 3.1 -.2" fill="none" stroke="${green}" stroke-width="1.05" stroke-linecap="round" transform="rotate(${rot} ${x} ${y})"/>`;
    }
    body += garnish;
    // 三点极淡油光，短而集中，模拟成菜表面的反光
    for (let i = 0; i < 3; i++) {
      const a = rnd() * Math.PI * 2, rr = 3 + rnd() * 9;
      const x = (32 + Math.cos(a) * rr).toFixed(1), y = (32 + Math.sin(a) * rr * .72).toFixed(1);
      body += `<path d="M${x} ${y}q1 -.8 2.1 -.1" fill="none" stroke="#FFFFFF" stroke-width=".75" opacity=".28" stroke-linecap="round"/>`;
    }
    return `<svg class="dish-art" viewBox="0 0 64 64" aria-hidden="true" focusable="false" data-k="${k}" data-form="${form}" data-vessel="${vessel}" data-bits="${bits}">`
      + body + '</svg>';
  }

  // 日记里存的仍是纯字符 emoji（导出/导入不受影响）；渲染时按 id 回查菜谱画专属图标，
  // 老数据或已下线菜谱回退到字符，不会显示空白。
  const dishIconFor = (id, fallback) => {
    const r = RECIPE_BY_ID.get(id);
    return r ? dishIcon(r) : esc(fallback || '🍽️');
  };
  // 冒烟测试用的只读出口：核对全部菜谱的图标两两不同、成菜形态覆盖齐全
  window.ZhishiDish = {
    dishIcon, hash32, dishMeta,
    art: ICON_ART,
    primary: r => RecipeEngine.primaryIngredient(r)
  };

  function renderPickerMode() {
    const isRecipe = state.pickerMode === 'recipe';
    document.querySelectorAll('.picker-tabs [data-picker-mode]').forEach(b => {
      const on = b.dataset.pickerMode === state.pickerMode;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    $('pickerRecipePane').hidden = !isRecipe;
    $('pickerIngredientPane').hidden = isRecipe;
    renderPickerSelection();
    if (isRecipe) renderPickerList(); else renderIngredientList();
  }

  function renderPickerList() {
    const q = state.pickerQuery.trim();
    const list = RECIPES.filter(r => !isAvoided(r) && (!q || r.name.includes(q) || r.ingredients.some(i => i.name.includes(q)))).slice(0, 30);
    $('pickerList').innerHTML = list.length ? list.map(r => `
      <div class="picker-item${state.pickerRecipe && state.pickerRecipe.id === r.id ? ' selected' : ''}" data-pick="${esc(r.id)}">
        <span class="p-emoji" style="--h:${foodHue(r.name)}">${dishIcon(r)}</span><span class="p-name">${esc(r.name)}</span><span class="p-kcal">${r.nutrition.kcal} kcal</span>
      </div>`).join('') : '<div class="food-log-empty">没有找到相关食谱，试试「按食材」直接记单个食材</div>';
    renderPickerSelection();
  }

  function renderIngredientCats() {
    const tabs = [{ id: 'all', label: '全部' }].concat(FOOD_CATS);
    $('ingredientCats').innerHTML = tabs.map(t => {
      const active = state.pickerFoodCat === t.id;
      return `<button type="button" class="cat-tab${active ? ' active' : ''}" data-foodcat="${esc(t.id)}"
        aria-pressed="${active}" tabindex="${active ? '0' : '-1'}">${esc(t.label)}</button>`;
    }).join('');
  }

  function renderIngredientList() {
    const q = state.pickerFoodQuery.trim();
    // 搜索时跨分类找：正在「水果」页签里搜「开心果」也应搜得到，
    // 所以有关键词就忽略当前分类，同时把页签压暗提示「现在不受分类限制」。
    const catFilter = q ? 'all' : state.pickerFoodCat;
    const list = FOOD_INGREDIENTS.filter(f =>
      (catFilter === 'all' || f.cat === catFilter) &&
      (!q || f.name.includes(q) || q.includes(f.name)));
    $('ingredientCats').classList.toggle('is-searching', !!q);
    renderIngredientCats();
    $('ingredientList').innerHTML = list.length ? list.slice(0, 300).map(f => `
      <div class="picker-item${state.pickerFood === f.name ? ' selected' : ''}" data-food="${esc(f.name)}">
        <span class="p-emoji" style="--h:${foodHue(f.name)}">${foodIcon(f.name)}</span><span class="p-name">${esc(f.name)}</span><span class="p-kcal">${f.kcal} kcal/100g</span>
      </div>`).join('') : '<div class="food-log-empty">没有这个食材，可以换个说法试试</div>';
    renderPickerSelection();
  }

  function renderPickerSelection() {
    if (state.pickerMode === 'recipe') {
      $('pickerSelected').textContent = state.pickerRecipe
        ? `已选：${state.pickerRecipe.name} ×${state.pickerServings}` : '尚未选择食谱';
      $('confirmFoodBtn').textContent = '添加到日记';
      return;
    }
    const f = foodByName(state.pickerFood);
    if (!f) { $('pickerSelected').textContent = '尚未选择食材'; $('confirmFoodBtn').textContent = '添加到日记'; return; }
    const g = clampGrams(state.pickerGrams);
    // 热量取整：日记里存的也是整数，预览要是 112.4、记进去变成 112 就对不上了
    const total = Math.round(f.kcal * g / 100);
    // 克重正好停在默认的一份时，补一句「一小把 / 一个 / 一杯」，说明这个数字怎么来的；
    // 用户自己改过就不提，免得看起来像在纠正他的输入。
    const portion = portionFor(f.name);
    const hint = portion.hint && g === portion.g ? `（${portion.hint}）` : '';
    $('pickerSelected').textContent = `${f.name} ${g} 克${hint} → ${total} 千卡`;
    $('confirmFoodBtn').textContent = '记入 ' + state.pickerMeal;
  }

  // 营养素保留一位小数，热量取整：日记里不需要 0.30000000000000004
  const roundNutrient = v => Math.round((Number(v) || 0) * 10) / 10;

  function addIngredientEntry(food, grams, meal) {
    const g = clampGrams(grams);
    const ratio = g / 100;
    if (!state.nutritionLog[state.nutritionDate]) state.nutritionLog[state.nutritionDate] = [];
    state.nutritionLog[state.nutritionDate].push({
      // 食材没有菜谱 id，用前缀区分，避免和 rXXX 撞车
      id: 'ing:' + food.name,
      kind: 'ingredient',
      name: food.name,
      emoji: foodChar(food.name),
      meal: meal || mealFromNow(),
      time: new Date().toTimeString().slice(0, 5),
      servings: 1,
      grams: g,
      nutrition: {
        kcal: Math.round(food.kcal * ratio),
        protein: roundNutrient(food.protein * ratio),
        carb: roundNutrient(food.carb * ratio),
        fat: roundNutrient(food.fat * ratio)
      }
    });
    saveNutritionLog();
    renderNutrition();
    showToast(`已记录：${food.name} ${g} 克`);
  }
  function addFoodEntry(recipe, servings, meal) {
    if (!state.nutritionLog[state.nutritionDate]) state.nutritionLog[state.nutritionDate] = [];
    state.nutritionLog[state.nutritionDate].push({
      id: recipe.id, name: recipe.name, emoji: recipe.emoji,
      meal: meal || mealFromNow(),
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
    rememberFocus();
    $('goalModal').hidden = false;
    setAppInert(true);
    document.body.style.overflow = 'hidden';
    focusFirst($('goalModal'));
  }
  function closeGoalModal() {
    if ($('goalModal').hidden) return;
    $('goalModal').hidden = true;
    restoreFocus();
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

  // ---------- 烹饪模式 ----------
  function openCook(id) {
    const r = RECIPES.find(x => x.id === id) || state.results.find(x => x.id === id)
      || state.favorites.find(x => x.id === id);
    if (!r) return;
    const plan = buildPlan(r);
    state.cook = { recipe: r, step: 0, plan };
    resetTimer();
    $('cookEmoji').innerHTML = dishIcon(r);
    $('cookTitle').textContent = r.name;
    $('cookTipText').textContent = r.tip;
    renderCookPrep(plan);
    rememberFocus();
    $('cookModal').hidden = false;
    setAppInert(true);
    document.body.style.overflow = 'hidden';
    updateSpeakBtn();
    renderCookStep();
    focusFirst($('cookModal'));
  }
  function closeCook() {
    if ($('cookModal').hidden) return;
    resetTimer();
    stopSpeaking();
    $('cookModal').hidden = true;
    restoreFocus();
    if ($('recipeModal').hidden && $('foodPickerModal').hidden && $('cookNoteModal').hidden && $('goalModal').hidden) {
      document.body.style.overflow = '';
    }
  }
  // ---------- 烹饪语音播报 ----------
  function speechSupported() {
    return typeof window !== 'undefined'
      && 'speechSynthesis' in window
      && typeof window.SpeechSynthesisUtterance === 'function';
  }

  function stopSpeaking() {
    if (!speechSupported()) return;
    try { window.speechSynthesis.cancel(); } catch (e) { /* 忽略 */ }
  }

  function speakStep() {
    if (!state.speech || !speechSupported()) return;
    const recipe = state.cook.recipe;
    if (!recipe) return;
    const plan = state.cook.plan || buildPlan(recipe);
    const idx = state.cook.step;
    const step = plan.steps[idx];
    if (!step) return;
    let text = `第 ${idx + 1} 步，共 ${plan.steps.length} 步。${step.text}`;
    if (step.heat) text += `。火候${step.heat}`;
    if (step.cue) text += `。判断标准：${step.cue}`;
    stopSpeaking();
    try {
      const utter = new window.SpeechSynthesisUtterance(text);
      utter.lang = 'zh-CN';
      utter.rate = 1;
      window.speechSynthesis.speak(utter);
    } catch (e) { /* 缺少用户手势等情况静默降级，不影响烹饪流程 */ }
  }

  function updateSpeakBtn() {
    const btn = $('cookSpeakBtn');
    if (!btn) return;
    const ok = speechSupported();
    btn.disabled = !ok;
    btn.classList.toggle('active', state.speech && ok);
    btn.setAttribute('aria-pressed', state.speech && ok ? 'true' : 'false');
    btn.textContent = !ok ? '🔇 不支持朗读' : (state.speech ? '🔊 朗读开启' : '🔇 朗读关闭');
    btn.title = !ok ? '当前浏览器不支持语音合成' : '开启后切换步骤会自动朗读';
    $('cookSpeakHint').textContent = !ok
      ? '当前浏览器不支持语音，可继续按步骤操作'
      : (state.speech ? '切换步骤会自动朗读当前步骤' : '做饭时手上有油？点左侧开启朗读');
  }

  // 下锅前的切配/泡发清单：进厨房先看这一块，避免做到一半才发现木耳没泡
  function renderCookPrep(plan) {
    const wrap = $('cookPrepWrap');
    const list = $('cookPrepList');
    const items = plan.prep || [];
    if (!items.length) { wrap.hidden = true; return; }
    wrap.hidden = false;
    $('cookPrepSummary').textContent = `🔪 下锅前先把这 ${items.length} 样处理好（点开看切配）`;
    list.innerHTML = items.map(x => `
      <div class="prep-item">
        <b>${esc(x.name)}</b>
        <span>${esc(x.method)}</span>
        ${x.warn ? `<em class="prep-warn">⚠ ${esc(x.warn)}</em>` : ''}
      </div>`).join('');
  }

  function renderCookStep() {
    const r = state.cook.recipe;
    if (!r) return;
    const plan = state.cook.plan || buildPlan(r);
    const idx = state.cook.step;
    const step = plan.steps[idx];
    if (!step) return;
    const total = plan.steps.length;
    $('cookStepText').textContent = step.text;
    $('cookStepNum').textContent = idx + 1;
    $('cookStepLabel').textContent = `步骤 ${idx + 1} / ${total} · 全程约 ${r.time} 分钟`;
    $('cookProgressFill').style.width = ((idx + 1) / total * 100) + '%';

    // 火候 / 时长标签；时长标签点一下就把这一步的时间设进计时器
    const tags = [];
    if (step.heat) tags.push(`<span class="cook-tag heat">🔥 ${esc(step.heat)}</span>`);
    if (step.minutes) {
      tags.push(step.sec > 0
        ? `<button class="cook-tag time" type="button" data-step-sec="${step.sec}" title="点一下把 ${esc(step.minutes)} 设进下方计时器">⏱ ${esc(step.minutes)} · 设置计时</button>`
        : `<span class="cook-tag time">⏱ ${esc(step.minutes)}</span>`);
    }
    $('cookStepTags').innerHTML = tags.join('');

    // 判断标准与常见失误：没有对应知识就整块收起，不写「注意火候」这类空话
    $('cookCueBox').hidden = !step.cue;
    if (step.cue) $('cookStepCue').textContent = step.cue;
    $('cookPitBox').hidden = !step.pitfall;
    if (step.pitfall) $('cookStepPitfall').textContent = step.pitfall;
    $('cookStepHints').hidden = !step.cue && !step.pitfall;

    $('cookPrevBtn').disabled = idx === 0;
    $('cookNextBtn').innerHTML = idx === total - 1 ? '完成烹饪 ✓' : '下一步 →';
    speakStep(); // 仅在用户开启朗读时生效
  }
  function stepCook(delta) {
    const r = state.cook.recipe;
    if (!r) return;
    const total = (state.cook.plan || buildPlan(r)).steps.length;
    const next = state.cook.step + delta;
    if (next < 0) return;
    if (next >= total) {
      markCooked(r);
      closeCook();
      return;
    }
    state.cook.step = next;
    resetTimer();
    renderCookStep();
  }
  function markCooked(r) {
    const existing = state.cookLog.find(x => x.id === r.id);
    if (existing) {
      existing.count += 1;
      existing.lastAt = Date.now();
    } else {
      state.cookLog.unshift({ id: r.id, name: r.name, emoji: r.emoji, rating: 0, note: '', count: 1, lastAt: Date.now() });
    }
    saveCookLog();
    renderKitchen();
    showToast('🎉 完成「' + r.name + '」，记得写下心得评分');
    setTimeout(() => openNoteModal(r.id), 700);
  }

  function resetTimer() {
    const t = state.timer;
    if (t.interval) { clearInterval(t.interval); t.interval = null; }
    t.total = 0; t.remain = 0; t.running = false;
    $('cookTimerDisplay').textContent = '00:00';
    $('cookTimerHint').textContent = '为这一步设置计时，到点会提示你';
    $('timerToggleBtn').textContent = '开始';
  }
  function setTimer(sec) {
    const t = state.timer;
    if (t.interval) { clearInterval(t.interval); t.interval = null; }
    t.total = sec; t.remain = sec; t.running = false;
    updateTimerDisplay();
    $('cookTimerHint').textContent = '计时已就绪，点「开始」倒计时';
    $('timerToggleBtn').textContent = '开始';
  }
  function updateTimerDisplay() {
    const s = state.timer.remain;
    $('cookTimerDisplay').textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  }
  function toggleTimer() {
    const t = state.timer;
    if (!t.total) { showToast('请先选择一个计时时长'); return; }
    if (t.running) {
      clearInterval(t.interval); t.interval = null; t.running = false;
      $('timerToggleBtn').textContent = '继续';
      $('cookTimerHint').textContent = '计时已暂停';
      return;
    }
    if (t.remain <= 0) t.remain = t.total;
    t.running = true;
    $('timerToggleBtn').textContent = '暂停';
    $('cookTimerHint').textContent = '计时进行中…';
    t.interval = setInterval(() => {
      t.remain -= 1;
      updateTimerDisplay();
      if (t.remain <= 0) {
        clearInterval(t.interval); t.interval = null; t.running = false;
        $('timerToggleBtn').textContent = '开始';
        $('cookTimerHint').textContent = '⏰ 时间到！进行下一步吧';
        showToast('⏰ 时间到，快去看看锅里的菜！');
        try { beep(); } catch (e) { /* 忽略音频限制 */ }
      }
    }, 1000);
  }
  function beep() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    [0, 0.25, 0.5].forEach(delay => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.12, ctx.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + 0.2);
      osc.start(ctx.currentTime + delay);
      osc.stop(ctx.currentTime + delay + 0.2);
    });
  }

  // ---------- 下厨记录与评分 ----------
  function getCookRating(id) {
    const item = state.cookLog.find(x => x.id === id);
    return item ? item.rating : 0;
  }
  function renderKitchen() {
    const done = state.cookLog.length;
    const times = state.cookLog.reduce((sum, x) => sum + x.count, 0);
    const rated = state.cookLog.filter(x => x.rating > 0);
    const avg = rated.length ? (rated.reduce((s, x) => s + x.rating, 0) / rated.length).toFixed(1) : '—';
    const best = rated.length ? rated.slice().sort((a, b) => b.rating - a.rating || b.count - a.count)[0] : null;
    $('kitchenStats').innerHTML = [
      { v: done, l: '做过的菜' }, { v: times, l: '累计下厨次数' },
      { v: avg, l: '平均评分' }, { v: best ? esc(best.name) : '—', l: '拿手菜' }
    ].map(s => `<div class="kitchen-stat"><strong>${s.v}</strong><span>${s.l}</span></div>`).join('');

    $('cookedList').innerHTML = state.cookLog.length
      ? state.cookLog.slice().sort((a, b) => b.lastAt - a.lastAt).map(x => {
          const d = new Date(x.lastAt);
          const dateStr = (d.getMonth() + 1) + '/' + d.getDate();
          const stars = x.rating ? '★'.repeat(x.rating) + '☆'.repeat(5 - x.rating) : '待评分';
          return `<div class="cooked-item">
            <span class="cooked-emoji">${dishIconFor(x.id, x.emoji)}</span>
            <div class="cooked-info"><strong>${esc(x.name)}</strong><small>${dateStr} · 做过 ${x.count} 次${x.note ? ' · ' + esc(x.note) : ''}</small></div>
            <span class="cooked-rating">${stars}</span>
            <div class="cooked-actions">
              <button class="mini-btn" data-cook-again="${esc(x.id)}">再做</button>
              <button class="mini-btn" data-edit-note="${esc(x.id)}">心得</button>
              <button class="mini-btn delete" data-del-cook="${esc(x.id)}">删</button>
            </div>
          </div>`;
        }).join('')
      : '<div class="k-empty">还没有下厨记录。做完一道菜后，在食谱详情里点「进入烹饪模式」，完成后即可记录 🎉</div>';

    const ranked = rated.slice().sort((a, b) => b.rating - a.rating || b.count - a.count).slice(0, 5);
    $('topDishes').innerHTML = ranked.length
      ? ranked.map((x, i) => {
          const cls = ['gold', 'silver', 'bronze'][i] || '';
          return `<div class="top-dish">
            <span class="top-rank ${cls}">${i + 1}</span>
            <span class="cooked-emoji">${dishIconFor(x.id, x.emoji)}</span>
            <span class="top-dish-name">${esc(x.name)}<br><small style="color:var(--ink-faint);font-weight:400">做过 ${x.count} 次</small></span>
            <span class="top-dish-score">${'★'.repeat(x.rating)}</span>
          </div>`;
        }).join('')
      : '<div class="k-empty">给做过的菜评分后，这里会生成你的拿手菜榜 🏆</div>';

    renderAchievements();
  }

  function openNoteModal(id) {
    state.note = { recipe: id ? RECIPES.find(r => r.id === id) || null : null, rating: id ? getCookRating(id) : 5, query: '' };
    $('noteSearch').value = '';
    $('noteText').value = state.note.recipe ? state.note.recipe.note || '' : '';
    if (!state.note.recipe) {
      const item = state.cookLog.find(x => x.id === id);
      $('noteText').value = item ? item.note : '';
    }
    renderNotePicker();
    renderRatingRow();
    rememberFocus();
    $('cookNoteModal').hidden = false;
    setAppInert(true);
    document.body.style.overflow = 'hidden';
    focusFirst($('cookNoteModal'));
  }
  function closeNoteModal() {
    if ($('cookNoteModal').hidden) return;
    $('cookNoteModal').hidden = true;
    restoreFocus();
    if ($('recipeModal').hidden && $('foodPickerModal').hidden && $('cookModal').hidden && $('goalModal').hidden) {
      document.body.style.overflow = '';
    }
  }
  function renderNotePicker() {
    const q = state.note.query.trim();
    const list = RECIPES.filter(r => !q || r.name.includes(q) || r.ingredients.some(i => i.name.includes(q))).slice(0, 24);
    $('notePickList').innerHTML = list.length
      ? list.map(r => `<div class="note-pick-item${state.note.recipe && state.note.recipe.id === r.id ? ' selected' : ''}" data-note-pick="${esc(r.id)}">
          <span>${dishIcon(r)}</span><span>${esc(r.name)}</span><span>${r.nutrition.kcal} kcal</span></div>`).join('')
      : '<div class="k-empty">没有找到相关食谱</div>';
  }
  function renderRatingRow() {
    $('ratingRow').innerHTML = [1, 2, 3, 4, 5].map(n =>
      `<button class="star-btn${n <= state.note.rating ? ' active' : ''}" data-star="${n}" aria-label="${n} 星">★</button>`).join('')
      + `<span style="font-size:12px;color:var(--ink-faint);margin-left:6px">${state.note.rating ? state.note.rating + ' / 5 分' : '未评分'}</span>`;
  }
  function saveNote() {
    const r = state.note.recipe;
    if (!r) { showToast('请先选择一道做过的菜'); return; }
    const text = $('noteText').value.trim();
    let item = state.cookLog.find(x => x.id === r.id);
    if (!item) {
      item = { id: r.id, name: r.name, emoji: r.emoji, rating: 0, note: '', count: 1, lastAt: Date.now() };
      state.cookLog.unshift(item);
    }
    item.rating = state.note.rating;
    item.note = text;
    saveCookLog();
    renderKitchen();
    closeNoteModal();
    showToast('已记录「' + r.name + '」的心得与评分');
  }

  // ---------- 数据备份与恢复 ----------
  // ---------- 一周备餐计划 ----------
  const WEEK_SLOTS = ['早餐', '午餐', '晚餐'];
  const WEEKDAY_LABELS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

  // 一周计划的结构校验：除 7 天外，还要求每天都有 label/date 与三餐字段，
  // 且每餐要么是菜谱 id 字符串、要么是 null，避免畸形备份把渲染打崩
  function isValidWeekPlan(p) {
    return Boolean(p) && Array.isArray(p.days) && p.days.length === 7 &&
      p.days.every(d => d && typeof d.label === 'string' && typeof d.date === 'string' &&
        d.meals && typeof d.meals === 'object' &&
        ['早餐', '午餐', '晚餐'].every(slot => d.meals[slot] == null || typeof d.meals[slot] === 'string'));
  }
  function loadWeekPlan() {
    return safeParse('zhishi_week_plan', null, isValidWeekPlan);
  }

  function saveWeekPlan() {
    try {
      if (state.weekPlan) localStorage.setItem('zhishi_week_plan', JSON.stringify(state.weekPlan));
      else localStorage.removeItem('zhishi_week_plan');
    } catch (e) { /* 隐私模式下忽略 */ }
  }

  // ---------- 本周备料配置：食材 + 口味 + 目标，独立于 AI 实验室 ----------
  const WEEK_ING_LIMIT = 20;

  function defaultWeekConfig() { return { ingredients: [], taste: 'any', goal: 'any' }; }

  function loadWeekConfig() {
    const tasteIds = TASTE_OPTIONS.map(o => o.id);
    const goalIds = GOAL_OPTIONS.map(o => o.id);
    const valid = c => c && typeof c === 'object' && !Array.isArray(c) &&
      Array.isArray(c.ingredients) && c.ingredients.length <= WEEK_ING_LIMIT &&
      c.ingredients.every(x => typeof x === 'string' && x.trim()) &&
      tasteIds.includes(c.taste) && goalIds.includes(c.goal);
    return safeParse('zhishi_week_config', null, valid) || defaultWeekConfig();
  }

  function saveWeekConfig() {
    try { localStorage.setItem('zhishi_week_config', JSON.stringify(state.weekConfig)); }
    catch (e) { /* 隐私模式下忽略 */ }
  }

  function weekTasteLabel() {
    const o = TASTE_OPTIONS.find(x => x.id === state.weekConfig.taste);
    return o ? o.label : '不限';
  }
  function weekGoalLabel() {
    const o = GOAL_OPTIONS.find(x => x.id === state.weekConfig.goal);
    return o ? o.label : '不限';
  }

  function renderWeekConfig() {
    const cfg = state.weekConfig;

    $('weekSelected').innerHTML = cfg.ingredients.length
      ? cfg.ingredients.map(name =>
          `<span class="selected-chip">${esc(name)}<button type="button" data-week-remove="${esc(name)}" aria-label="移除${esc(name)}">×</button></span>`).join('')
      : '<p class="chips-empty">还没有选食材，不选也可以生成，只是排菜更随机</p>';

    $('weekBadgeIng').textContent = '食材 ' + cfg.ingredients.length + ' 种';
    $('weekBadgeTaste').textContent = '口味 ' + weekTasteLabel();
    $('weekIngCount').textContent = '共 ' + COMMON_INGREDIENTS.length + ' 种可选，可切换分类或直接输入';

    $('weekClearIngBtn').hidden = !cfg.ingredients.length;
    const importable = state.ingredients.filter(n => !cfg.ingredients.includes(n));
    $('weekImportBtn').hidden = !importable.length;
    $('weekImportBtn').textContent = `沿用实验室已选（${importable.length}）`;

    $('weekCatTabs').innerHTML = [{ name: '全部', icon: '🍽️' }].concat(INGREDIENT_CATEGORIES)
      .map(c => {
        const active = c.name === state.weekCat;
        return `<button class="week-tab${active ? ' active' : ''}" type="button" role="tab"
          aria-selected="${active}" tabindex="${active ? '0' : '-1'}"
          data-week-cat="${esc(c.name)}">${c.icon} ${esc(c.name)}</button>`;
      }).join('');

    const cats = state.weekCat === '全部'
      ? INGREDIENT_CATEGORIES
      : INGREDIENT_CATEGORIES.filter(c => c.name === state.weekCat);
    $('weekIngChips').innerHTML = cats.map(cat => cat.items.map(name => {
      const on = cfg.ingredients.includes(name);
      return `<button class="quick-chip${on ? ' active' : ''}" type="button" data-week-ing="${name}" aria-pressed="${on ? 'true' : 'false'}" title="${on ? '已加入本周食材，点击移除' : '加入本周食材'}">${on ? '✓' : '＋'} ${name}</button>`;
    }).join('')).join('');

    $('weekTasteOptions').innerHTML = TASTE_OPTIONS.map(o =>
      `<button class="option-btn${o.id === cfg.taste ? ' active' : ''}" type="button" data-week-taste="${o.id}">${o.emoji} ${o.label}</button>`).join('');
    $('weekGoalOptions').innerHTML = GOAL_OPTIONS.map(o =>
      `<button class="option-btn${o.id === cfg.goal ? ' active' : ''}" type="button" data-week-goal="${o.id}">${o.emoji} ${o.label}</button>`).join('');

    if (!state.weekPlan) {
      $('weekSourceHint').textContent = cfg.ingredients.length
        ? '本周 ' + cfg.ingredients.length + ' 种食材 · 口味' + weekTasteLabel() + ' · 目标' + weekGoalLabel()
        : '选好食材与口味后，点右侧生成';
    }
  }

  function toggleWeekIngredient(name) {
    const cfg = state.weekConfig;
    const i = cfg.ingredients.indexOf(name);
    if (i >= 0) {
      cfg.ingredients.splice(i, 1);
    } else {
      if (cfg.ingredients.length >= WEEK_ING_LIMIT) { showToast(`本周食材最多选 ${WEEK_ING_LIMIT} 种`); return; }
      cfg.ingredients.push(name);
    }
    saveWeekConfig();
    renderWeekConfig();
  }

  function addWeekIngredient(raw) {
    const name = RecipeEngine.normalizeIngredient(raw);
    if (!name) return;
    if (state.weekConfig.ingredients.includes(name)) {
      showToast('「' + name + '」已经在本周食材里了');
      return;
    }
    if (state.weekConfig.ingredients.length >= WEEK_ING_LIMIT) {
      showToast(`本周食材最多选 ${WEEK_ING_LIMIT} 种`);
      return;
    }
    state.weekConfig.ingredients.push(name);
    saveWeekConfig();
    renderWeekConfig();
    if ($('weekIngInput')) $('weekIngInput').value = '';
    showToast('已加入本周食材：' + name);
  }

  function pickWeekRecipe(pool, used, targetKcal) {
    const candidates = pool.filter(r => !used.has(r.id));
    if (!candidates.length) return null;
    // 加权随机：匹配度越高、热量越贴近该餐目标，被选中的概率越大；
    // 但不做「只取最接近的 10 个」，否则一周围全是同一批菜。
    const weights = candidates.map(r => {
      let w = 1;
      // 命中本周食材的菜（带 matchScore）权重明显更高，但仍保留其他菜的可能
      if (typeof r.matchScore === 'number') w *= 2 + r.matchScore / 40;
      if (targetKcal) {
        const off = Math.abs(r.nutrition.kcal - targetKcal) / targetKcal;
        w *= Math.max(0.2, 1 - off * 0.8);
      }
      return w;
    });
    const total = weights.reduce((a, b) => a + b, 0);
    let x = Math.random() * total;
    let pick = candidates[candidates.length - 1];
    for (let i = 0; i < candidates.length; i++) {
      x -= weights[i];
      if (x <= 0) { pick = candidates[i]; break; }
    }
    used.add(pick.id);
    return pick;
  }

  function generateWeekPlan() {
    const cfg = state.weekConfig;
    const pool = withoutAvoided(RECIPES);
    if (!pool.length) { showToast('没有可用食谱，请检查忌口设置'); return; }

    // 优先用「本周食材」推荐，口味/目标/个性化画像一起参与打分
    let preferred = [];
    if (cfg.ingredients.length) {
      // 一周 21 餐需要比结果页大得多的候选池，取 40 条
      preferred = withoutAvoided(RecipeEngine.recommend(cfg.ingredients, {
        taste: cfg.taste, goal: cfg.goal, maxTime: state.maxTime,
        profile: state.personalize ? buildProfile() : null
      }, 40)).filter(r => RECIPES.some(x => x.id === r.id)); // 创意菜是运行时合成的，没有稳定 id，不写进一周计划
    }
    // 没选食材时，也先按口味/目标收窄范围，避免排出完全不吃的菜
    const moodPool = pool.filter(r =>
      (cfg.taste === 'any' || r.taste.includes(cfg.taste)) &&
      (cfg.goal === 'any' || r.goals.includes(cfg.goal)));
    const base = moodPool.length >= 21 ? moodPool : pool;

    const preferredIds = new Set(preferred.map(r => r.id));
    const isBreakfast = r => /粥|面|粉|米线|馒头|包子|蛋|奶|豆浆|麦片|吐司|三明治|饭团|油条|饼|酸奶|水果/.test(r.name);
    // 只在「补充池」里抽取有限数量的非匹配菜，避免选好的食材被随机菜淹没
    const shuffled = base.slice();
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    const extra = shuffled.slice(0, 16);
    const breakfastPool = preferred.filter(isBreakfast)
      .concat(extra.filter(r => !preferredIds.has(r.id) && isBreakfast(r)));
    const otherPool = preferred.filter(r => !isBreakfast(r))
      .concat(extra.filter(r => !preferredIds.has(r.id) && !isBreakfast(r)));
    const lunchPool = otherPool.filter(r => r.time <= 60);
    const dinnerPool = otherPool.filter(r => r.time <= 60);
    // 早餐优先轻食：可选轻早餐足够时，不把 520 千卡以上的大菜排到早上
    const lightBreakfast = breakfastPool.filter(r => r.nutrition.kcal <= 520);
    const morningPool = lightBreakfast.length >= 7 ? lightBreakfast : breakfastPool;

    const used = new Set();
    const goals = state.nutritionGoals;
    const targets = [goals.kcal * 0.3, goals.kcal * 0.4, goals.kcal * 0.3];
    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      const meals = {};
      WEEK_SLOTS.forEach((slot, idx) => {
        const slotPool = slot === '早餐' ? morningPool : (slot === '午餐' ? lunchPool : dinnerPool);
        let r = pickWeekRecipe(slotPool, used, targets[idx])
          || pickWeekRecipe(base, used, targets[idx])
          || pickWeekRecipe(pool, used, targets[idx]);
        meals[slot] = r ? r.id : null;
      });
      days.push({
        label: WEEKDAY_LABELS[d.getDay()],
        date: (d.getMonth() + 1) + '/' + d.getDate(),
        meals
      });
    }
    state.weekPlan = {
      days, bought: [], createdAt: Date.now(),
      source: cfg.ingredients.slice(), taste: cfg.taste, goal: cfg.goal
    };
    state.weekEditOpen = false;
    saveWeekPlan();
    renderWeekPlan();
    renderAchievements();
    showToast(cfg.ingredients.length
      ? `本周菜单已生成（${cfg.ingredients.length} 种食材 · ${weekTasteLabel()}）`
      : '本周菜单已生成，采购清单同步完成');
  }

  function renderWeekPlan() {
    const plan = state.weekPlan;
    const has = !!plan;
    $('weekEmpty').hidden = has;
    $('weekGrid').hidden = !has;
    $('weekShoppingPanel').hidden = !has;
    $('shuffleWeekBtn').hidden = !has;
    $('clearWeekBtn').hidden = !has;
    // 生成后自动收起备料区，首屏直接看到菜单；需要改时再点「修改备料」
    const collapsed = has && !state.weekEditOpen;
    $('weekConfig').classList.toggle('collapsed', collapsed);
    $('weekEditBtn').hidden = !collapsed;
    if (!has) {
      renderWeekConfig();
      $('weekDateRange').textContent = '';
      return;
    }
    const tasteOpt = TASTE_OPTIONS.find(o => o.id === plan.taste);
    const goalOpt = GOAL_OPTIONS.find(o => o.id === plan.goal);
    const bits = [];
    bits.push(plan.source && plan.source.length ? '本周食材 ' + plan.source.length + ' 种' : '完整食谱库');
    if (tasteOpt && plan.taste !== 'any') bits.push('口味' + tasteOpt.label);
    if (goalOpt && plan.goal !== 'any') bits.push('目标' + goalOpt.label);
    // 让「选的食材到底用上了多少」可量化
    const srcSet = new Set((plan.source || []).map(n => RecipeEngine.normalizeIngredient(n)).filter(Boolean));
    if (srcSet.size) {
      let hit = 0, total = 0;
      plan.days.forEach(day => WEEK_SLOTS.forEach(slot => {
        const r = RECIPES.find(x => x.id === day.meals[slot]);
        if (!r) return;
        total++;
        if (r.ingredients.some(i => srcSet.has(RecipeEngine.normalizeIngredient(i.name)))) hit++;
      }));
      if (total) bits.push('用到本周食材 ' + hit + '/' + total + ' 餐');
    }
    $('weekSourceHint').textContent = bits.join(' · ');
    const start = new Date();
    const end = new Date();
    end.setDate(end.getDate() + 6);
    $('weekDateRange').textContent = (start.getMonth() + 1) + '/' + start.getDate()
      + ' - ' + (end.getMonth() + 1) + '/' + end.getDate();

    $('weekGrid').innerHTML = plan.days.map((day, i) => `
      <div class="week-day" style="animation-delay:${i * 35}ms">
        <div class="week-day-head"><strong>${esc(day.label)}</strong><span>${esc(day.date)}</span></div>
        ${WEEK_SLOTS.map(slot => {
          const r = RECIPES.find(x => x.id === day.meals[slot]);
          if (!r) {
            // 计划按食谱 id 持久化，知识库更新后旧 id 可能已下线。
            // 这里明确告知并给出口子，避免这一餐凭空消失、用户以为程序出错。
            if (!day.meals[slot]) return '';
            return `<div class="week-meal week-meal--missing">
              <div class="week-meal-emoji">🍽️</div>
              <div class="week-meal-info"><strong>菜谱已更新</strong><small>当前版本已下线</small></div>
              <span class="week-meal-tag">${slot}</span>
              <button class="week-meal-btn" data-week-drop="${esc(slot)}" data-week-day="${i}" type="button" title="从计划中移除这一餐">移除</button>
            </div>`;
          }
          return `<div class="week-meal">
            <div class="week-meal-emoji">${dishIcon(r)}</div>
            <div class="week-meal-info"><strong>${esc(r.name)}</strong><small>${r.nutrition.kcal} 千卡 · ${r.time} 分钟</small></div>
            <span class="week-meal-tag">${slot}</span>
            <button class="week-meal-btn" data-week-recipe="${esc(r.id)}" type="button" title="查看做法">看做法</button>
          </div>`;
        }).join('')}
      </div>`).join('');
    renderWeekShopping();
  }

  function renderWeekShopping() {
    const plan = state.weekPlan;
    if (!plan) return;
    const need = new Map();
    plan.days.forEach(day => WEEK_SLOTS.forEach(slot => {
      const r = RECIPES.find(x => x.id === day.meals[slot]);
      if (!r) return;
      r.ingredients.forEach(i => {
        const n = RecipeEngine.normalizeIngredient(i.name);
        if (!n) return;
        if (need.has(n)) need.get(n).count++;
        else need.set(n, { name: n, count: 1 });
      });
    }));

    const catMap = new Map();
    INGREDIENT_CATEGORIES.forEach(c => c.items.forEach(n => catMap.set(n, c)));
    const groups = new Map();
    need.forEach(item => {
      const cat = catMap.get(item.name) || { name: '其他', icon: '🧺' };
      if (!groups.has(cat.name)) groups.set(cat.name, { icon: cat.icon, items: [] });
      groups.get(cat.name).items.push(item);
    });

    const bought = new Set(plan.bought || []);
    // 本周已勾选的食材视为「家中已有」，单独标记，不计入待采购数量
    const have = new Set((plan.source || []).map(n => RecipeEngine.normalizeIngredient(n)).filter(Boolean));
    $('weekShoppingList').innerHTML = [...groups].map(([name, g]) => `
      <div class="shopping-group">
        <h4>${g.icon} ${name}</h4>
        <div class="shopping-group-items">
          ${g.items.map(item => {
            const owned = have.has(item.name);
            return `<label class="shopping-pill${bought.has(item.name) ? ' done' : ''}${owned ? ' have' : ''}">
            <input type="checkbox" data-buy="${esc(item.name)}" ${bought.has(item.name) ? 'checked' : ''} />
            <span>${esc(item.name)}</span><small>×${item.count}</small>${owned ? '<span class="pill-tag">已有</span>' : ''}
          </label>`;
          }).join('')}
        </div>
      </div>`).join('');
    const allNames = [...need.keys()];
    const toBuy = allNames.filter(n => !have.has(n));
    const boughtCount = toBuy.filter(n => bought.has(n)).length;
    $('weekShoppingCount').textContent = toBuy.length + ' 项待购';
    $('weekShoppingProgress').textContent = '需采购 ' + toBuy.length + ' 项，已购 ' + boughtCount + ' 项'
      + (allNames.length - toBuy.length ? ` · ${allNames.length - toBuy.length} 项家中已有` : '')
      + ' · 数量为出现的菜谱份数，可按家庭人数调整';
  }

  // ---------- 饮食健康报告 ----------
  function renderHealthReport() {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const entries = state.nutritionLog[todayStr(d)] || [];
      days.push({ entries, totals: calcTotals(entries) });
    }
    const logged = days.filter(d => d.entries.length);
    const goals = state.nutritionGoals;
    const avgKcal = logged.length ? logged.reduce((s, d) => s + d.totals.kcal, 0) / logged.length : 0;
    const kcalPct = goals.kcal ? Math.round(avgKcal / goals.kcal * 100) : 0;

    const sum = logged.reduce((s, d) => ({
      protein: s.protein + d.totals.protein,
      carb: s.carb + d.totals.carb,
      fat: s.fat + d.totals.fat
    }), { protein: 0, carb: 0, fat: 0 });
    const energyP = sum.protein * 4, energyC = sum.carb * 4, energyF = sum.fat * 9;
    const totalEnergy = energyP + energyC + energyF;
    const ratio = totalEnergy ? {
      p: energyP / totalEnergy * 100, c: energyC / totalEnergy * 100, f: energyF / totalEnergy * 100
    } : null;

    let streak = 0;
    for (let i = 0; i < 7; i++) {
      if ((state.nutritionLog[todayStr(new Date(Date.now() - i * 86400000))] || []).length) streak++;
      else break;
    }

    let score = Math.round(logged.length / 7 * 30);
    if (logged.length && goals.kcal) {
      score += Math.max(0, Math.round(25 - Math.abs(avgKcal / goals.kcal - 1) * 45));
    }
    if (ratio) {
      const pScore = ratio.p >= 10 && ratio.p <= 20 ? 12 : Math.max(0, 12 - Math.abs(ratio.p - 15));
      const cScore = ratio.c >= 50 && ratio.c <= 65 ? 12 : Math.max(0, 12 - Math.abs(ratio.c - 57.5) * .8);
      const fScore = ratio.f >= 20 && ratio.f <= 30 ? 11 : Math.max(0, 11 - Math.abs(ratio.f - 25));
      score += Math.round(pScore + cScore + fScore);
    }
    score += Math.min(15, streak * 5);
    score = Math.max(0, Math.min(100, score));
    const level = score >= 85 ? '优秀' : score >= 70 ? '良好' : score >= 50 ? '尚可' : '待改善';
    $('healthScore').innerHTML = logged.length
      ? score + '<small>' + level + '</small>'
      : '—<small>暂无数据</small>';

    const advice = [];
    if (!logged.length) {
      advice.push('还没有饮食记录，先连续记录 3 天，报告会更有参考价值。');
    } else {
      if (logged.length < 3) advice.push('近 7 天只记录了 ' + logged.length + ' 天，尽量每天记一餐，趋势才更可信。');
      if (kcalPct > 110) advice.push('日均摄入约为目标的 ' + kcalPct + '%，建议减少高油高糖菜品或适当减小份量。');
      else if (kcalPct > 0 && kcalPct < 90) advice.push('日均摄入约为目标的 ' + kcalPct + '%，可在两餐之间补充酸奶、坚果等健康加餐。');
      else if (kcalPct) advice.push('日均热量与目标是 ' + kcalPct + '%，保持当前节奏就好。');
      if (ratio) {
        if (ratio.p < 10) advice.push('蛋白质供能偏低（' + ratio.p.toFixed(0) + '%），建议增加鸡蛋、鱼肉、豆腐。');
        if (ratio.c > 65) advice.push('碳水供能偏高（' + ratio.c.toFixed(0) + '%），可适当减少精制主食。');
        if (ratio.f > 30) advice.push('脂肪供能偏高（' + ratio.f.toFixed(0) + '%），建议多用蒸煮、少油快炒。');
        if (ratio.p >= 10 && ratio.c >= 50 && ratio.c <= 65 && ratio.f <= 30) advice.push('三大营养素供能比处于推荐区间，搭配结构不错。');
      }
      if (streak >= 3) advice.push('已连续记录 ' + streak + ' 天，坚持就是最好的营养管理。');
    }

    $('healthReport').innerHTML = [
      { label: '记录天数', value: logged.length + ' / 7 天', desc: '近一周有饮食记录的天数' },
      { label: '日均热量', value: Math.round(avgKcal) + ' kcal', desc: '目标 ' + goals.kcal + ' kcal · 达成 ' + (logged.length ? kcalPct : 0) + '%' },
      { label: '蛋白质供能比', value: ratio ? ratio.p.toFixed(0) + '%' : '—', desc: '推荐 10%–20%' },
      { label: '碳水 / 脂肪供能比', value: ratio ? ratio.c.toFixed(0) + '% / ' + ratio.f.toFixed(0) + '%' : '—', desc: '推荐 50%–65% / 20%–30%' },
      { label: '连续记录', value: streak + ' 天', desc: '连续有记录的天数' }
    ].map(m => `<div class="health-metric"><div class="hm-label">${m.label}</div><div class="hm-value">${m.value}</div><div class="hm-desc">${m.desc}</div></div>`).join('')
      + `<div class="health-advice"><h4>💡 给你的下一步建议</h4><ul>${advice.map(a => '<li>' + a + '</li>').join('')}</ul></div>`;
  }

  // ---------- 成就徽章 ----------
  const ACHIEVEMENTS = [
    { icon: '🍳', name: '初出茅庐', desc: '累计下厨 1 次', value: m => m.cookTimes, goal: 1 },
    { icon: '👨‍🍳', name: '厨房常客', desc: '累计下厨 10 次', value: m => m.cookTimes, goal: 10 },
    { icon: '💛', name: '收藏达人', desc: '收藏 10 道食谱', value: m => m.favCount, goal: 10 },
    { icon: '📔', name: '记录观察家', desc: '累计记录 7 天饮食', value: m => m.logDays, goal: 7 },
    { icon: '🔥', name: '坚持不懈', desc: '连续记录 3 天', value: m => m.streak, goal: 3 },
    { icon: '⭐', name: '五星大厨', desc: '拥有 1 道五星拿手菜', value: m => m.fiveStar, goal: 1 },
    { icon: '🗓️', name: '规划达人', desc: '生成过一周备餐计划', value: m => m.hasPlan ? 1 : 0, goal: 1 },
    { icon: '🧭', name: '美食探索者', desc: '做过 5 种不同的菜', value: m => m.uniqueCooked, goal: 5 }
  ];

  function renderAchievements() {
    const cookTimes = state.cookLog.reduce((s, x) => s + x.count, 0);
    const logDays = Object.keys(state.nutritionLog).filter(k => (state.nutritionLog[k] || []).length).length;
    let streak = 0;
    for (let i = 0; i < 30; i++) {
      if ((state.nutritionLog[todayStr(new Date(Date.now() - i * 86400000))] || []).length) streak++;
      else break;
    }
    const metrics = {
      cookTimes, logDays, streak,
      favCount: state.favorites.length,
      fiveStar: state.cookLog.filter(x => x.rating === 5).length,
      hasPlan: !!state.weekPlan,
      uniqueCooked: state.cookLog.length
    };
    $('achievementGrid').innerHTML = ACHIEVEMENTS.map(a => {
      const v = Math.min(a.goal, a.value(metrics));
      const unlocked = v >= a.goal;
      return `<div class="achievement-card${unlocked ? ' unlocked' : ''}" title="${a.desc}">
        <div class="achievement-icon">${unlocked ? a.icon : '🔒'}</div>
        <strong>${a.name}</strong>
        <small>${a.desc}</small>
        <div class="achievement-progress"><i style="width:${Math.round(v / a.goal * 100)}%"></i></div>
      </div>`;
    }).join('');
    $('achievementCount').textContent = ACHIEVEMENTS.filter(a => a.value(metrics) >= a.goal).length + ' / ' + ACHIEVEMENTS.length;
  }

  // ---------- 主题 ----------
  function loadTheme() {
    // 新格式为 JSON 字符串；旧版本存的是裸 dark / light，先按 JSON 读，失败再按原文兼容
    const parsed = safeParse('zhishi_theme', null, v => v === 'dark' || v === 'light');
    if (parsed) return parsed;
    try {
      const legacy = localStorage.getItem('zhishi_theme');
      if (legacy === 'dark' || legacy === 'light') return legacy;
    } catch (e) { /* 忽略 */ }
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function applyTheme(theme, persist) {
    document.body.classList.toggle('dark', theme === 'dark');
    const btn = $('themeToggleBtn');
    btn.textContent = theme === 'dark' ? '☀️' : '🌙';
    btn.setAttribute('aria-label', theme === 'dark' ? '切换到浅色模式' : '切换到深色模式');
    if (persist) {
      // 统一按 JSON 存储，导出备份时才能与其他字段一样被安全解析
      try { localStorage.setItem('zhishi_theme', JSON.stringify(theme)); } catch (e) { /* 忽略 */ }
    }
  }

  function toggleTheme() {
    const next = document.body.classList.contains('dark') ? 'light' : 'dark';
    applyTheme(next, true);
    showToast(next === 'dark' ? '已切换到深色模式' : '已切换到浅色模式');
  }

  const DATA_KEYS = STORAGE_KEYS; // 与启动自检共用同一份清单，避免两处漏字段
  function exportData() {
    const data = { app: 'zhishi', version: 2, exportedAt: new Date().toISOString() };
    const skipped = [];
    // 逐个容错：某一项损坏时只跳过该项，不能让整份备份导出失败
    DATA_KEYS.forEach(k => {
      let raw = null;
      try { raw = localStorage.getItem(k); } catch (e) { return; }
      if (raw == null) return;
      try { data[k] = JSON.parse(raw); }
      catch (e) { skipped.push(k); }
    });
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'zhishi-backup-' + todayStr() + '.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(skipped.length ? '备份已导出，' + skipped.length + ' 项损坏数据已跳过' : '备份文件已下载');
  }
  // 导入备份的字段级校验，避免结构损坏或恶意数据进入本地状态
  const IMPORT_VALIDATORS = {
    zhishi_favorites: v => Array.isArray(v) && v.length <= 2000 &&
      v.every(x => x && typeof x.id === 'string' && typeof x.name === 'string'),
    zhishi_nutrition_log: v => v && typeof v === 'object' && !Array.isArray(v) &&
      Object.keys(v).length <= 3660 && Object.keys(v).every(k =>
        /^\d{4}-\d{2}-\d{2}$/.test(k) && Array.isArray(v[k]) && v[k].every(isNutritionEntry)),
    zhishi_nutrition_goals: v => v && typeof v === 'object' && !Array.isArray(v),
    zhishi_ref_profile: v => v && typeof v === 'object' && !Array.isArray(v),
    zhishi_avoid: v => Array.isArray(v) && v.length <= 100 && v.every(x => typeof x === 'string'),
    zhishi_cook_log: v => Array.isArray(v) && v.length <= 2000 &&
      v.every(x => x && typeof x.id === 'string' && typeof x.name === 'string'),
    zhishi_week_plan: v => isValidWeekPlan(v),
    zhishi_week_config: v => v && typeof v === 'object' && !Array.isArray(v) &&
      Array.isArray(v.ingredients) && v.ingredients.length <= 20 &&
      v.ingredients.every(x => typeof x === 'string') &&
      typeof v.taste === 'string' && typeof v.goal === 'string',
    zhishi_personalize: v => typeof v === 'boolean',
    zhishi_speech: v => typeof v === 'boolean',
    zhishi_theme: v => v === 'dark' || v === 'light'
  };
  function importData(file) {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { showToast('备份文件过大（上限 5 MB）'); return; }
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (!data || data.app !== 'zhishi') throw new Error('格式不正确');
        let imported = 0;
        DATA_KEYS.forEach(k => {
          const validate = IMPORT_VALIDATORS[k];
          if (data[k] != null && (!validate || validate(data[k]))) {
            localStorage.setItem(k, JSON.stringify(data[k]));
            imported++;
          }
        });
        if (!imported) throw new Error('没有可导入的有效数据');
        state.favorites = loadFavorites();
        state.nutritionLog = loadNutritionLog();
        state.nutritionGoals = loadNutritionGoals();
        state.refProfile = loadRefProfile();
        state.avoid = loadAvoid().filter(name => AVOID_CANDIDATES.includes(name));
        state.cookLog = loadCookLog();
        state.weekPlan = loadWeekPlan();
        applyTheme(loadTheme(), false);
        renderAvoidOptions();
        renderFavorites();
        renderNutrition();
        renderKitchen();
        renderWeekPlan();
        renderLibrary();
        showToast('数据导入成功，共恢复 ' + state.favorites.length + ' 个收藏、' + state.cookLog.length + ' 条下厨记录');
      } catch (e) {
        showToast('导入失败：文件不是有效的智食备份');
      }
    };
    reader.readAsText(file);
  }

  // ---------- 事件绑定 ----------
  function bindEvents() {
    // 启动页 → 进入食材与口味选择界面
    $('startBtn').addEventListener('click', () => {
      const screen = $('startScreen');
      screen.classList.add('is-leaving');
      document.body.classList.remove('start-locked');
      $('app').hidden = false;
      // 启动页淡出期间切换到目标视图（默认食材与口味选择页）
      switchView(viewFromHash(), { replace: true });
      setTimeout(() => { screen.hidden = true; }, 550);
      // 启动自检发现损坏数据时，等用户真正进入主界面再告知（启动页上提示看不到）
      if (pendingRepairNotice) {
        setTimeout(() => {
          showToast('已自动修复 ' + pendingRepairNotice + ' 项损坏的本地数据（原始内容已备份）', 4200);
          pendingRepairNotice = 0;
        }, 700);
      }
    });

    $('addIngredientBtn').addEventListener('click', () => {
      addIngredient($('ingredientInput').value);
      $('ingredientInput').value = '';
      clearIngQuery();
    });
    $('ingredientInput').addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        addIngredient(e.target.value);
        e.target.value = '';
        clearIngQuery();
      }
    });
    // 边输入边过滤食材池，等价于搜索；回车/点「添加」才真正入清单
    $('ingredientInput').addEventListener('input', e => {
      state.ingQuery = e.target.value;
      renderQuickChips();
    });
    $('ingCatTabs').addEventListener('click', e => {
      const btn = e.target.closest('[data-cat]');
      if (!btn) return;
      state.ingCat = btn.dataset.cat;
      state.ingQuery = '';
      $('ingredientInput').value = '';
      renderQuickChips();
    });
    bindTablistKeys($('ingCatTabs'), '[role="tab"]');
    $('clearIngredientsBtn').addEventListener('click', () => {
      if (!state.ingredients.length) { showToast('食材列表已经是空的'); return; }
      if (!window.confirm('确定清空全部已选食材吗？')) return;
      state.ingredients = [];
      renderIngredients();
      showToast('已清空食材');
    });

    $('quickChips').addEventListener('click', e => {
      const btn = e.target.closest('[data-name]');
      if (!btn) return;
      const name = btn.dataset.name;
      if (state.ingredients.includes(name)) {
        state.ingredients = state.ingredients.filter(n => n !== name);
        renderIngredients();
        showToast('已取消「' + name + '」');
      } else {
        addIngredient(name);
      }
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
        renderPrefSummary();
      });
    });

    $('timeRange').addEventListener('input', e => {
      state.maxTime = Number(e.target.value);
      $('timeValue').textContent = state.maxTime + ' 分钟';
      renderPrefSummary();
    });

    $('resetPrefsBtn').addEventListener('click', () => {
      state.taste = 'any';
      state.goal = 'any';
      state.maxTime = 30;
      state.avoid = [];
      saveAvoid();
      $('tasteOptions').querySelectorAll('.option-btn').forEach(b =>
        b.classList.toggle('active', b.dataset.id === 'any'));
      $('goalOptions').querySelectorAll('.option-btn').forEach(b =>
        b.classList.toggle('active', b.dataset.id === 'any'));
      $('timeRange').value = '30';
      $('timeValue').textContent = '30 分钟';
      renderAvoidOptions();
      renderPrefSummary();
      renderLibrary();
      renderNutrition();
      showToast('偏好已恢复默认');
    });

    $('generateBtn').addEventListener('click', generate);
    $('luckyBtn').addEventListener('click', luckyPick);

    // 结果筛选：全部 / 食材齐全 / 缺 1–2 样
    $('resultToolbar').addEventListener('click', e => {
      const btn = e.target.closest('[data-ready]');
      if (!btn) return;
      state.resultReady = btn.dataset.ready;
      renderResultToolbar();
      renderVisibleResults();
    });

    // 一周备餐计划：先选本周食材与口味
    $('weekCatTabs').addEventListener('click', e => {
      const btn = e.target.closest('[data-week-cat]');
      if (!btn) return;
      state.weekCat = btn.dataset.weekCat;
      renderWeekConfig();
    });
    bindTablistKeys($('weekCatTabs'), '[role="tab"]');
    $('weekIngChips').addEventListener('click', e => {
      const btn = e.target.closest('[data-week-ing]');
      if (btn) toggleWeekIngredient(btn.dataset.weekIng);
    });
    $('weekSelected').addEventListener('click', e => {
      const btn = e.target.closest('[data-week-remove]');
      if (btn) toggleWeekIngredient(btn.dataset.weekRemove);
    });
    $('weekTasteOptions').addEventListener('click', e => {
      const btn = e.target.closest('[data-week-taste]');
      if (!btn) return;
      state.weekConfig.taste = btn.dataset.weekTaste;
      saveWeekConfig();
      renderWeekConfig();
    });
    $('weekGoalOptions').addEventListener('click', e => {
      const btn = e.target.closest('[data-week-goal]');
      if (!btn) return;
      state.weekConfig.goal = btn.dataset.weekGoal;
      saveWeekConfig();
      renderWeekConfig();
    });
    $('weekIngAddBtn').addEventListener('click', () => addWeekIngredient($('weekIngInput').value));
    $('weekIngInput').addEventListener('keydown', e => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      addWeekIngredient(e.target.value);
    });
    $('weekImportBtn').addEventListener('click', () => {
      const cfg = state.weekConfig;
      const before = cfg.ingredients.length;
      state.ingredients.forEach(n => {
        if (cfg.ingredients.length < WEEK_ING_LIMIT && !cfg.ingredients.includes(n)) cfg.ingredients.push(n);
      });
      saveWeekConfig();
      renderWeekConfig();
      const added = cfg.ingredients.length - before;
      showToast(added ? `已同步实验室的 ${added} 种食材到本周` : '实验室的食材本周都已包含');
    });
    $('weekClearIngBtn').addEventListener('click', () => {
      if (!state.weekConfig.ingredients.length) return;
      state.weekConfig.ingredients = [];
      saveWeekConfig();
      renderWeekConfig();
      showToast('已清空本周食材');
    });
    // 生成后收起备料区，需要改时再展开
    $('weekEditBtn').addEventListener('click', () => {
      state.weekEditOpen = true;
      renderWeekPlan();
      showToast('可修改本周食材与口味，改完重新生成即可');
    });

    // 一周备餐计划
    $('generateWeekBtn').addEventListener('click', generateWeekPlan);
    $('shuffleWeekBtn').addEventListener('click', generateWeekPlan);
    $('clearWeekBtn').addEventListener('click', () => {
      if (!window.confirm('确定清空本周菜单与采购清单吗？此操作不可撤销。')) return;
      state.weekPlan = null;
      saveWeekPlan();
      renderWeekPlan();
      renderAchievements();
      showToast('已清空本周计划');
    });
    $('weekGrid').addEventListener('click', e => {
      const drop = e.target.closest('[data-week-drop]');
      if (drop) {
        const day = state.weekPlan && state.weekPlan.days[Number(drop.dataset.weekDay)];
        if (day) {
          day.meals[drop.dataset.weekDrop] = null;
          saveWeekPlan();
          renderWeekPlan();
          showToast('已移除这一餐，可点「重新生成」换一版菜单');
        }
        return;
      }
      const btn = e.target.closest('[data-week-recipe]');
      if (btn) openModal(btn.dataset.weekRecipe);
    });
    $('weekShoppingList').addEventListener('change', e => {
      const box = e.target.closest('[data-buy]');
      if (!box || !state.weekPlan) return;
      const bought = new Set(state.weekPlan.bought || []);
      if (box.checked) bought.add(box.dataset.buy);
      else bought.delete(box.dataset.buy);
      state.weekPlan.bought = [...bought];
      saveWeekPlan();
      renderWeekShopping();
    });

    // 深色模式
    $('themeToggleBtn').addEventListener('click', toggleTheme);

    // 个性化开关：关闭后不再把历史画像注入推荐
    $('personalizeToggle').addEventListener('change', e => {
      state.personalize = e.target.checked;
      savePersonalize();
      renderProfile();
      showToast(state.personalize ? '已开启个性化推荐' : '已关闭，仅按本次食材与偏好推荐');
    });

    // 忌口食材：切换后过滤并刷新所有相关视图
    $('avoidOptions').addEventListener('click', e => {
      const btn = e.target.closest('[data-avoid]');
      if (!btn) return;
      const name = btn.dataset.avoid;
      const idx = state.avoid.indexOf(name);
      if (idx >= 0) state.avoid.splice(idx, 1);
      else state.avoid.push(name);
      saveAvoid();
      renderAvoidOptions();
      renderPrefSummary();
      renderLibrary();
      renderNutrition();
      showToast(idx >= 0 ? '已取消忌口：' + name : '已设为忌口：' + name);
    });

    // 食谱图鉴：搜索、筛选、加载更多
    $('librarySearch').addEventListener('input', e => {
      state.libraryQuery = e.target.value;
      state.libraryLimit = 12;
      renderLibrary();
    });
    ['libraryTasteFilter', 'libraryGoalFilter', 'libraryTimeFilter', 'libraryKcalFilter'].forEach(id => {
      $(id).addEventListener('click', e => {
        const btn = e.target.closest('.filter-btn');
        if (!btn) return;
        const key = 'library' + btn.dataset.filter.charAt(0).toUpperCase() + btn.dataset.filter.slice(1);
        state[key] = btn.dataset.id;
        $(id).querySelectorAll('.filter-btn').forEach(b => {
          const on = b === btn;
          b.classList.toggle('active', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        state.libraryLimit = 12;
        renderLibrary();
      });
    });
    $('librarySort').addEventListener('change', e => {
      state.librarySort = e.target.value;
      state.libraryLimit = 12;
      renderLibrary();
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
    $('applyReferenceBtn').addEventListener('click', applyReference);
    $('refGender').addEventListener('click', e => {
      const btn = e.target.closest('[data-gender]');
      if (!btn || btn.dataset.gender === state.refProfile.gender) return;
      state.refProfile.gender = btn.dataset.gender;
      saveRefProfile();
      renderReference();
    });
    $('refActivity').addEventListener('click', e => {
      const btn = e.target.closest('[data-activity]');
      if (!btn || btn.dataset.activity === state.refProfile.activity) return;
      state.refProfile.activity = btn.dataset.activity;
      saveRefProfile();
      renderReference();
    });
    $('pickerMeals').addEventListener('click', e => {
      const btn = e.target.closest('[data-meal]');
      if (!btn) return;
      state.pickerMeal = btn.dataset.meal;
      renderPickerMeals();
      renderPickerSelection();
    });

    // 记录方式切换：整道菜 / 单样食材
    document.querySelector('.picker-tabs').addEventListener('click', e => {
      const btn = e.target.closest('[data-picker-mode]');
      if (!btn || btn.dataset.pickerMode === state.pickerMode) return;
      state.pickerMode = btn.dataset.pickerMode;
      renderPickerMode();
      setTimeout(() => (state.pickerMode === 'recipe' ? $('pickerSearch') : $('ingredientSearch')).focus(), 30);
    });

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

    $('ingredientSearch').addEventListener('input', e => {
      state.pickerFoodQuery = e.target.value;
      renderIngredientList();
    });
    // 分类页签：坚果、水果这些平时要往下翻半天的类目，一次点到位
    $('ingredientCats').addEventListener('click', e => {
      const tab = e.target.closest('[data-foodcat]');
      if (!tab || tab.dataset.foodcat === state.pickerFoodCat) return;
      state.pickerFoodCat = tab.dataset.foodcat;
      // 切换分类时清掉关键词，否则会出现「点了坚果却还是水果的搜索结果」
      if (state.pickerFoodQuery) {
        state.pickerFoodQuery = '';
        $('ingredientSearch').value = '';
      }
      renderIngredientList();
      const list = $('ingredientList');
      if (list) list.scrollTop = 0;
    });
    $('ingredientList').addEventListener('click', e => {
      const item = e.target.closest('[data-food]');
      if (!item) return;
      state.pickerFood = item.dataset.food;
      // 选中即套用「一份」参考量：坚果 25 克、鸡蛋 50 克、牛奶 250 克
      state.pickerGrams = portionFor(state.pickerFood).g;
      $('pickerGrams').value = state.pickerGrams;
      renderIngredientList();
    });

    // 克重：输入即算；清空时沿用上一次的有效值，失焦再规范成可读数字回填
    $('pickerGrams').addEventListener('input', e => {
      state.pickerGrams = clampGrams(e.target.value, state.pickerGrams);
      renderPickerSelection();
    });
    $('pickerGrams').addEventListener('blur', e => {
      state.pickerGrams = clampGrams(e.target.value, 100);
      e.target.value = state.pickerGrams;
      renderPickerSelection();
    });
    $('pickerGramsBar').addEventListener('click', e => {
      const btn = e.target.closest('[data-grams-dir]');
      if (!btn) return;
      // 步进按当前量级：25 → 30 → 35（5 克），150 → 200（50 克）
      const step = gramsStepFor(state.pickerGrams) * Number(btn.dataset.gramsDir);
      state.pickerGrams = clampGrams(state.pickerGrams + step);
      $('pickerGrams').value = state.pickerGrams;
      renderPickerSelection();
    });

    $('pickerServingsBar').addEventListener('click', e => {
      const btn = e.target.closest('[data-servings]');
      if (!btn) return;
      state.pickerServings = Math.max(1, Math.min(10, state.pickerServings + (btn.dataset.servings === '+' ? 1 : -1)));
      $('pickerServings').textContent = state.pickerServings;
      renderPickerList();
    });

    $('confirmFoodBtn').addEventListener('click', () => {
      if (state.pickerMode === 'ingredient') {
        const f = foodByName(state.pickerFood);
        if (!f) { showToast('请先选择一个食材'); return; }
        addIngredientEntry(f, state.pickerGrams, state.pickerMeal);
        closeFoodPicker();
        return;
      }
      if (!state.pickerRecipe) { showToast('请先选择一道食谱'); return; }
      addFoodEntry(state.pickerRecipe, state.pickerServings, state.pickerMeal);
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

    $('navFavBtn').addEventListener('click', () => switchView('favorites'));

    // 页面内所有 #锚点 统一走视图切换；同时支持浏览器前进/后退
    document.addEventListener('click', e => {
      const link = e.target.closest('a[href^="#"]');
      if (!link || link.closest('#startScreen')) return;
      const id = link.getAttribute('href').slice(1);
      if (!VIEW_IDS.includes(id)) return;
      e.preventDefault();
      switchView(id);
    });
    window.addEventListener('hashchange', () => switchView(viewFromHash(), { updateHash: false }));
    window.addEventListener('popstate', () => switchView(viewFromHash(), { updateHash: false }));

    $('recipeModal').addEventListener('click', e => {
      if (e.target.closest('[data-close-modal]')) { closeModal(); return; }
      const serveBtn = e.target.closest('[data-modal-servings]');
      if (serveBtn) {
        state.modalServings = Math.max(1, Math.min(12, state.modalServings + (serveBtn.dataset.modalServings === '+' ? 1 : -1)));
        renderModalContent();
        return;
      }
      const cookBtn = e.target.closest('[data-cook-start]');
      if (cookBtn) { closeModal(); openCook(cookBtn.dataset.cookStart); return; }
      const favBtn = e.target.closest('[data-modal-fav]');
      if (favBtn) {
        const r = state.results.find(x => x.id === favBtn.dataset.modalFav)
          || state.favorites.find(x => x.id === favBtn.dataset.modalFav)
          || RECIPES.find(x => x.id === favBtn.dataset.modalFav);
        if (r) { toggleFavorite(r); openModal(r.id); }
      }
    });

    // 烹饪模式：步骤切换、计时器
    $('cookModal').addEventListener('click', e => {
      if (e.target.closest('[data-close-cook]')) { closeCook(); return; }
      const preset = e.target.closest('[data-sec]');
      if (preset) { setTimer(Number(preset.dataset.sec)); return; }
      // 步骤卡片上的「⏱ 8 分钟 · 设置计时」，一键把本步时长灌进计时器
      const stepTime = e.target.closest('[data-step-sec]');
      if (stepTime) {
        setTimer(Number(stepTime.dataset.stepSec));
        showToast('已把本步时长设进计时器，点「开始」计时');
        return;
      }
    });
    $('cookPrevBtn').addEventListener('click', () => stepCook(-1));
    $('cookNextBtn').addEventListener('click', () => stepCook(1));
    $('timerToggleBtn').addEventListener('click', toggleTimer);
    $('timerResetBtn').addEventListener('click', resetTimer);

    // 烹饪语音播报开关
    $('cookSpeakBtn').addEventListener('click', () => {
      if (!speechSupported()) { showToast('当前浏览器不支持语音朗读'); return; }
      state.speech = !state.speech;
      saveSpeech();
      updateSpeakBtn();
      if (state.speech) speakStep();
      else stopSpeaking();
    });

    // 下厨记录：再做 / 写心得 / 删除
    $('addCookedBtn').addEventListener('click', () => openNoteModal());
    $('cookedList').addEventListener('click', e => {
      const again = e.target.closest('[data-cook-again]');
      if (again) { openCook(again.dataset.cookAgain); return; }
      const edit = e.target.closest('[data-edit-note]');
      if (edit) { openNoteModal(edit.dataset.editNote); return; }
      const del = e.target.closest('[data-del-cook]');
      if (del) {
        if (!window.confirm('确定删除这条下厨记录吗？评分与心得也会一并删除。')) return;
        state.cookLog = state.cookLog.filter(x => x.id !== del.dataset.delCook);
        saveCookLog();
        renderKitchen();
        showToast('已删除这条下厨记录');
      }
    });

    // 下厨笔记弹窗：搜索、选菜、评分、保存
    $('noteSearch').addEventListener('input', e => {
      state.note.query = e.target.value;
      renderNotePicker();
    });
    $('notePickList').addEventListener('click', e => {
      const item = e.target.closest('[data-note-pick]');
      if (!item) return;
      const r = RECIPES.find(x => x.id === item.dataset.notePick);
      if (!r) return;
      const old = state.cookLog.find(x => x.id === r.id);
      state.note.recipe = r;
      state.note.rating = old ? old.rating : 5;
      $('noteText').value = old ? old.note : '';
      renderNotePicker();
      renderRatingRow();
    });
    $('ratingRow').addEventListener('click', e => {
      const btn = e.target.closest('[data-star]');
      if (!btn) return;
      state.note.rating = Number(btn.dataset.star);
      renderRatingRow();
    });
    $('saveNoteBtn').addEventListener('click', saveNote);
    $('cookNoteModal').addEventListener('click', e => {
      if (e.target.closest('[data-close-note]')) closeNoteModal();
    });

    // 数据备份与恢复
    $('exportDataBtn').addEventListener('click', exportData);
    $('importDataBtn').addEventListener('click', () => $('importFileInput').click());
    $('importFileInput').addEventListener('change', e => {
      importData(e.target.files[0]);
      e.target.value = '';
    });
    document.addEventListener('keydown', e => {
      trapTab(e); // 弹窗内 Tab 焦点循环，避免焦点跑到背景页面
      // 按 / 快速跳转到食谱图鉴搜索
      if (e.key === '/' && !$('app').hidden
          && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
        const modalOpen = ['recipeModal', 'foodPickerModal', 'goalModal', 'cookModal', 'cookNoteModal']
          .some(id => !$(id).hidden);
        if (!modalOpen) {
          e.preventDefault();
          switchView('library');
          $('librarySearch').focus();
        }
        return;
      }
      if (e.key !== 'Escape') return;
      closeModal();
      closeFoodPicker();
      closeGoalModal();
      closeCook();
      closeNoteModal();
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

  // ---------- 离线可用（Service Worker） ----------
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => { /* 注册失败不影响主流程 */ });
    });
    // 首次访问时 controller 为空；已装过的页面收到 controllerchange 说明有新版本接管
    const hadController = Boolean(navigator.serviceWorker.controller);
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController) return;
      showToast('已更新到新版本，刷新页面即可生效', 4000);
    });
  }
  window.addEventListener('offline', () => showToast('网络已断开，本地功能仍可正常使用', 3500));
  window.addEventListener('online', () => showToast('网络已恢复', 1800));

  // ---------- 启动 ----------
  applyTheme(loadTheme(), false);
  initOptions();
  renderIngredients();
  renderProfile();
  renderFavorites();
  renderNutrition();
  renderKitchen();
  renderWeekConfig();
  renderWeekPlan();
  bindEvents();
})();
