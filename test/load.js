/* 测试辅助：在 Node 的 vm 沙箱中加载浏览器端脚本，便于直接测试纯逻辑 */

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');

function makeStorageMock() {
  const store = new Map();
  return {
    getItem: k => store.has(k) ? store.get(k) : null,
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: k => store.delete(k),
    clear: () => store.clear(),
    keys: () => [...store.keys()]
  };
}

const EXPORT_SCRIPT = `
  globalThis.__app = {
    RECIPES: typeof RECIPES !== 'undefined' ? RECIPES : undefined,
    COMMON_INGREDIENTS: typeof COMMON_INGREDIENTS !== 'undefined' ? COMMON_INGREDIENTS : undefined,
    INGREDIENT_CATEGORIES: typeof INGREDIENT_CATEGORIES !== 'undefined' ? INGREDIENT_CATEGORIES : undefined,
    INGREDIENT_ALIASES: typeof INGREDIENT_ALIASES !== 'undefined' ? INGREDIENT_ALIASES : undefined,
    INGREDIENT_SUBSTITUTES: typeof INGREDIENT_SUBSTITUTES !== 'undefined' ? INGREDIENT_SUBSTITUTES : undefined,
    NUTRITION_DB: typeof NUTRITION_DB !== 'undefined' ? NUTRITION_DB : undefined,
    TASTE_OPTIONS: typeof TASTE_OPTIONS !== 'undefined' ? TASTE_OPTIONS : undefined,
    GOAL_OPTIONS: typeof GOAL_OPTIONS !== 'undefined' ? GOAL_OPTIONS : undefined,
    normalizeIngredient: typeof normalizeIngredient !== 'undefined' ? normalizeIngredient : undefined,
    RecipeEngine: typeof RecipeEngine !== 'undefined' ? RecipeEngine : undefined,
    TasteProfile: typeof TasteProfile !== 'undefined' ? TasteProfile : undefined,
    ZhishiUtils: typeof ZhishiUtils !== 'undefined' ? ZhishiUtils : undefined,
    ZhishiSteps: typeof ZhishiSteps !== 'undefined' ? ZhishiSteps : undefined
  };
`;

function loadScripts(...files) {
  const sandbox = { console, localStorage: makeStorageMock() };
  vm.createContext(sandbox);
  files.forEach(file => {
    const src = fs.readFileSync(path.join(ROOT, file), 'utf8');
    vm.runInContext(src, sandbox, { filename: file });
  });
  vm.runInContext(EXPORT_SCRIPT, sandbox);
  return sandbox;
}

module.exports = { loadScripts, makeStorageMock, ROOT };
