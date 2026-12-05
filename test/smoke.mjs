/* 浏览器端冒烟验证（可选）：需要本机安装 Microsoft Edge
   用法：node test/smoke.mjs
   与 npm test 的单元测试相互独立，不要求浏览器环境。 */

import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// 允许用环境变量指定浏览器，否则按常见安装位置依次探测（本机 / GitHub Windows runner）
const EDGE = process.env.EDGE_PATH || [
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
].find(p => existsSync(p)) || '';
const HTTP_PORT = 9333;
const DEBUG_PORT = 9334;
const BASE = `http://127.0.0.1:${HTTP_PORT}`;

if (!EDGE) {
  console.error('未找到 Microsoft Edge，请用 EDGE_PATH 环境变量指定浏览器可执行文件路径。');
  process.exit(1);
}
// CDP 通过全局 WebSocket 通信；Node 21 及更早默认没有它（Node 20.10+ 需 --experimental-websocket）。
// 提前报出可操作的提示，避免 CI 用旧版 Node 时在 CDP.connect 里抛裸 ReferenceError。
if (typeof WebSocket === 'undefined') {
  console.error('当前 Node 没有全局 WebSocket：冒烟测试需要 Node.js ≥ 22，或在 Node 20.10+ 用 node --experimental-websocket 启动。');
  process.exit(1);
}
// 每次用全新的用户目录：避免上一次运行遗留的 Service Worker 缓存返回旧版本代码
const PROFILE_DIR = join(tmpdir(), 'zhishi-smoke-' + process.pid + '-' + Date.now());

const server = spawn('python', ['-m', 'http.server', String(HTTP_PORT), '--bind', '127.0.0.1'], {
  cwd: process.cwd(), stdio: 'ignore'
});
const edge = spawn(EDGE, [
  '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
  `--remote-debugging-port=${DEBUG_PORT}`, '--user-data-dir=' + PROFILE_DIR,
  'about:blank'
], { stdio: 'ignore' });

const cleanup = () => {
  try { edge.kill(); } catch {}
  try { server.kill(); } catch {}
  try { rmSync(PROFILE_DIR, { recursive: true, force: true }); } catch {}
};
process.on('exit', cleanup);

async function waitFor(url, timeoutMs = 15000) {
  const end = Date.now() + timeoutMs;
  while (Date.now() < end) {
    try { const r = await fetch(url); if (r.ok) return r; } catch {}
    await delay(200);
  }
  throw new Error('等待服务超时：' + url);
}

class CDP {
  constructor(ws) { this.ws = ws; this.id = 0; this.pending = new Map(); this.errors = []; }
  static async connect(url) {
    const ws = new WebSocket(url);
    await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
    const c = new CDP(ws);
    ws.onmessage = ev => {
      const msg = JSON.parse(ev.data);
      if (msg.id && c.pending.has(msg.id)) {
        const { resolve, reject } = c.pending.get(msg.id);
        c.pending.delete(msg.id);
        msg.error ? reject(new Error(JSON.stringify(msg.error))) : resolve(msg.result);
      } else if (msg.method === 'Runtime.exceptionThrown') {
        c.errors.push(msg.params.exceptionDetails.text + ' ' + (msg.params.exceptionDetails.exception?.description || ''));
      } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
        c.errors.push(msg.params.args.map(a => a.value || a.description).join(' '));
      }
    };
    return c;
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async evaluate(expression) {
    const r = await this.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error('页面脚本异常：' + r.exceptionDetails.text);
    return r.result.value;
  }
}

async function main() {
  await waitFor(BASE + '/index.html');
  const version = await (await waitFor(`http://127.0.0.1:${DEBUG_PORT}/json/version`)).json();
  const tab = await (await fetch(`http://127.0.0.1:${DEBUG_PORT}/json/new?${encodeURIComponent(BASE + '/index.html')}`, { method: 'PUT' })).json();
  const cdp = await CDP.connect(tab.webSocketDebuggerUrl);
  await cdp.send('Runtime.enable');
  await cdp.send('Page.enable');
  await delay(800);
  // 清空历史数据并重载，保证每次冒烟都从干净的冷启动状态开始
  await cdp.evaluate(`localStorage.clear()`);
  await cdp.send('Page.reload');
  await delay(1400);
  if (cdp.errors.length) console.log('页面初始化错误:', cdp.errors.slice(0, 5).join(' | '));

  const results = [];
  const check = (name, ok, detail = '') => {
    results.push({ name, ok, detail });
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`);
  };

  check('启动页可见', await cdp.evaluate(`!document.getElementById('startScreen').hidden`));
  check('应用初始隐藏', await cdp.evaluate(`document.getElementById('app').hidden`));

  await cdp.evaluate(`document.getElementById('startBtn').click()`);
  await delay(700);
  check('点击进入主界面', await cdp.evaluate(`!document.getElementById('app').hidden`));
  check('默认落在实验室', await cdp.evaluate(`location.hash === '#lab'`));

  const chipCount = await cdp.evaluate(`document.querySelectorAll('#quickChips .quick-chip').length`);
  check('食材分类按钮渲染', chipCount >= 24, `默认常备 ${chipCount} 个`);

  // 分类页签：一屏只铺一类，数量与数据层分类保持一致（不硬编码，食材库扩充后自动跟随）
  await cdp.evaluate(`document.querySelector('#ingCatTabs [data-cat="蔬菜菌菇"]').click()`);
  const vegCount = await cdp.evaluate(`document.querySelectorAll('#quickChips .quick-chip').length`);
  const vegExpected = await cdp.evaluate(`INGREDIENT_CATEGORIES.find(c => c.name === '蔬菜菌菇').items.length`);
  check('食材分类页签切换', vegCount === vegExpected && vegCount > 20, `蔬菜菌菇 ${vegCount} 个`);
  await cdp.evaluate(`(() => { const i = document.getElementById('ingredientInput'); i.value = '豆腐'; i.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  const searchCount = await cdp.evaluate(`document.querySelectorAll('#quickChips .quick-chip').length`);
  check('搜索过滤食材池', searchCount >= 1 && searchCount < vegCount, `搜索「豆腐」命中 ${searchCount} 个`);
  await cdp.evaluate(`(() => { const i = document.getElementById('ingredientInput'); i.value = ''; i.dispatchEvent(new Event('input', { bubbles: true })); })()`);

  // 全部页签：食材库规模与数据层一致，且新增食材能被搜到
  await cdp.evaluate(`document.querySelector('#ingCatTabs [data-cat="all"]').click()`);
  const allCount = await cdp.evaluate(`document.querySelectorAll('#quickChips .quick-chip').length`);
  const libCount = await cdp.evaluate(`COMMON_INGREDIENTS.length`);
  check('全部页签覆盖食材库', allCount === libCount && allCount >= 150, `共 ${allCount} 种`);
  await cdp.evaluate(`(() => { const i = document.getElementById('ingredientInput'); i.value = '紫薯'; i.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  check('新增食材可搜索', await cdp.evaluate(`!!document.querySelector('#quickChips [data-name="紫薯"]')`));
  await cdp.evaluate(`(() => { const i = document.getElementById('ingredientInput'); i.value = ''; i.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  await cdp.evaluate(`document.querySelector('#ingCatTabs [data-cat="hot"]').click()`);

  await cdp.evaluate(`document.querySelector('#quickChips [data-name="鸡蛋"]').click()`);
  await cdp.evaluate(`document.querySelector('#quickChips [data-name="西红柿"]').click()`);
  const selected = await cdp.evaluate(`document.getElementById('selectedCount').textContent`);
  check('食材选择与高亮', selected === '2' && await cdp.evaluate(`document.querySelectorAll('#quickChips .quick-chip.active').length`) === 2);
  check('可做菜数提示', await cdp.evaluate(`/道菜/.test(document.getElementById('ctaReady').textContent)`));

  await cdp.evaluate(`document.getElementById('generateBtn').click()`);
  await delay(1700);
  const cardCount = await cdp.evaluate(`document.querySelectorAll('#recipeGrid .recipe-card').length`);
  check('生成推荐结果', cardCount >= 3, `共 ${cardCount} 张卡片`);
  check('结果筛选条出现', await cdp.evaluate(`!document.getElementById('resultToolbar').hidden`));

  // 卡片封面真的换成了菜谱专属图形，而不是继续显示一个共用 emoji
  const coverRes = await cdp.evaluate(`
    (() => {
      const cards = [...document.querySelectorAll('#recipeGrid .recipe-card')];
      const svgs = cards.map(c => c.querySelector('.cover-emoji svg.dish-art'));
      return { cards: cards.length, arts: svgs.filter(Boolean).length,
        keys: new Set(svgs.filter(Boolean).map(s => s.dataset.k)).size };
    })()
  `);
  check('推荐卡片封面全部使用专属图形', coverRes && coverRes.cards > 0 && coverRes.arts === coverRes.cards,
    JSON.stringify(coverRes));
  check('同屏菜谱封面图形互不相同', coverRes && coverRes.keys === coverRes.cards, JSON.stringify(coverRes));

  // 个性化画像：冷启动为空，收藏后应形成画像并影响推荐
  check('口味画像卡渲染', await cdp.evaluate(`!!document.getElementById('profileStrip') && !!document.getElementById('profileSummary').textContent`));
  check('画像冷启动为空', await cdp.evaluate(`document.getElementById('profileMetrics').textContent.includes('暂无行为数据')`));
  check('替代词典可用', await cdp.evaluate(`typeof getSubstitutes === 'function' && getSubstitutes('猪肉').length > 0`));

  for (let i = 0; i < 3; i++) {
    await cdp.evaluate(`document.querySelectorAll('#recipeGrid .fav-btn')[${i}].click()`);
    await delay(140);
  }
  check('收藏后画像形成', await cdp.evaluate(`document.getElementById('profileLabel').textContent !== '尚未形成偏好'`),
    await cdp.evaluate(`document.getElementById('profileLabel').textContent`));

  await cdp.evaluate(`document.getElementById('generateBtn').click()`);
  await delay(1700);
  check('结果卡展示个性化加成', await cdp.evaluate(`document.querySelectorAll('#recipeGrid .personal-chip').length > 0`));

  await cdp.evaluate(`document.querySelector('#recipeGrid .detail-link').click()`);
  await delay(200);
  check('详情弹窗打开', await cdp.evaluate(`!document.getElementById('recipeModal').hidden`));
  check('评分分解可见', await cdp.evaluate(`!!document.querySelector('.score-breakdown .score-row')`));
  await cdp.evaluate(`document.querySelector('#recipeModal [data-close-modal]').click()`);
  await delay(100);
  check('详情弹窗关闭', await cdp.evaluate(`document.getElementById('recipeModal').hidden`));

  await cdp.evaluate(`document.querySelector('a[href="#nutrition"]').click()`);
  await delay(200);
  check('营养日记视图切换', await cdp.evaluate(`location.hash === '#nutrition'`));
  check('参考摄入量卡片渲染', await cdp.evaluate(`document.querySelectorAll('#referenceGrid .ref-card').length >= 4`));

  // 记录一餐 · 按食材：蒸紫薯、水煮蛋这类没有独立菜谱条目的东西也要能进日记
  await cdp.evaluate(`document.getElementById('addFoodBtn').click()`);
  await delay(300);
  check('记录弹窗默认在食谱模式', await cdp.evaluate(`
    (() => {
      const rp = document.getElementById('pickerRecipePane');
      const ip = document.getElementById('pickerIngredientPane');
      return !rp.hidden && ip.hidden;
    })()
  `));
  await cdp.evaluate(`document.querySelector('.picker-tabs [data-picker-mode="ingredient"]').click()`);
  await delay(250);
  check('切换到按食材模式并列出食材', await cdp.evaluate(`
    (() => {
      const rp = document.getElementById('pickerRecipePane');
      const ip = document.getElementById('pickerIngredientPane');
      const rows = document.querySelectorAll('#ingredientList .picker-item').length;
      return rp.hidden && !ip.hidden && rows > 10;
    })()
  `));

  const pickText = await cdp.evaluate(`
    (() => {
      const el = [...document.querySelectorAll('#ingredientList .picker-item')].find(x => x.dataset.food === '紫薯');
      if (!el) return null;
      el.click();
      const g = document.getElementById('pickerGrams');
      g.value = '200';
      g.dispatchEvent(new Event('input', { bubbles: true }));
      return document.getElementById('pickerSelected').textContent;
    })()
  `);
  check('食材按克重折算热量', pickText === '紫薯 200 克 → 212 千卡', String(pickText));

  const kcalBefore = await cdp.evaluate(`Number(document.getElementById('kcalValue').textContent)`);
  await cdp.evaluate(`document.getElementById('confirmFoodBtn').click()`);
  await delay(400);
  const kcalAfter = await cdp.evaluate(`Number(document.getElementById('kcalValue').textContent)`);
  check('食材记录计入当日总热量', kcalAfter - kcalBefore === 212, `${kcalBefore} → ${kcalAfter}`);
  check('日记条目按克重显示', await cdp.evaluate(`
    (() => {
      const rows = [...document.querySelectorAll('.food-item')];
      const row = rows[rows.length - 1];
      return !!row && row.innerText.includes('紫薯') && row.innerText.includes('200 克');
    })()
  `));

  // 克重边界：清空、超上限都要纠正，不能让 NaN 或离谱数值进日记
  await cdp.evaluate(`document.getElementById('addFoodBtn').click()`);
  await delay(300);
  await cdp.evaluate(`document.querySelector('.picker-tabs [data-picker-mode="ingredient"]').click()`);
  await delay(200);
  const clampRes = await cdp.evaluate(`
    (() => {
      const g = document.getElementById('pickerGrams');
      g.value = '';
      g.dispatchEvent(new Event('blur', { bubbles: true }));
      const empty = g.value;
      g.value = '99999';
      g.dispatchEvent(new Event('blur', { bubbles: true }));
      const huge = g.value;
      return { empty, huge };
    })()
  `);
  check('克重非法值被纠正', clampRes && clampRes.empty === '100' && clampRes.huge === '2000', JSON.stringify(clampRes));

  // 坚果：这类零食以前只能靠搜索名猜，分类页签要能一次点到
  const catRes = await cdp.evaluate(`
    (() => {
      const nut = [...document.querySelectorAll('#ingredientCats [data-foodcat]')].find(t => t.textContent.includes('坚果'));
      if (!nut) return null;
      nut.click();
      const items = [...document.querySelectorAll('#ingredientList .picker-item')];
      return {
        catCount: document.querySelectorAll('#ingredientCats [data-foodcat]').length,
        foods: items.map(x => x.dataset.food),
        // 坚果用手绘 SVG；emoji 里只有 🥜 与 🌰 两个，十九种不能都挤在同一个上
        arts: items.filter(x => x.querySelector('svg.food-art')).length,
        shapes: new Set(items.map(x => {
          const svg = x.querySelector('svg.food-art');
          if (!svg) return 'emoji:' + x.querySelector('.p-emoji').textContent;
          // 只比几何形状，不比颜色：芝麻与黑芝麻画法相同、配色不同
          return svg.innerHTML.replace(/(fill|stroke)="[^"]*"/g, '');
        })).size,
        hues: new Set(items.map(x => x.querySelector('.p-emoji').style.getPropertyValue('--h'))).size
      };
    })()
  `);
  const NUTS = ['开心果', '榛子', '松子', '板栗', '南瓜子', '葵花籽', '夏威夷果'];
  check('按食材有分类页签且含坚果', catRes && catRes.catCount === 8, JSON.stringify(catRes && catRes.catCount));
  check('坚果分类列出全部坚果', catRes && NUTS.every(n => catRes.foods.includes(n)),
    (catRes ? catRes.foods.join('/') : 'null').slice(0, 120));
  check('坚果共 19 种', catRes && catRes.foods.length === 19, JSON.stringify(catRes && catRes.foods.length));
  check('每种坚果都有手绘图标', catRes && catRes.arts === 19, JSON.stringify(catRes && catRes.arts));
  check('坚果图标形状各不相同', catRes && catRes.shapes === 19, JSON.stringify(catRes && catRes.shapes));
  check('坚果图标底色互不相同', catRes && catRes.hues === 19, JSON.stringify(catRes && catRes.hues));

  const crossRes = await cdp.evaluate(`
    (() => {
      const s = document.getElementById('ingredientSearch');
      s.value = '苹果';
      s.dispatchEvent(new Event('input', { bubbles: true }));
      const foods = [...document.querySelectorAll('#ingredientList .picker-item')].map(x => x.dataset.food);
      s.value = '';
      s.dispatchEvent(new Event('input', { bubbles: true }));
      return foods;
    })()
  `);
  check('搜索不受当前分类限制', crossRes.includes('苹果'), JSON.stringify(crossRes).slice(0, 80));

  // 默认克重按「一份」：坚果一小把 25 克，鸡蛋一个 50 克，不该一上来就是 100 克
  const nutDefault = await cdp.evaluate(`
    (() => {
      const el = [...document.querySelectorAll('#ingredientList .picker-item')].find(x => x.dataset.food === '开心果');
      if (!el) return null;
      el.click();
      return { grams: document.getElementById('pickerGrams').value, text: document.getElementById('pickerSelected').textContent };
    })()
  `);
  check('坚果默认一小把 25 克', nutDefault && nutDefault.grams === '25' &&
    nutDefault.text === '开心果 25 克（一小把） → 141 千卡', JSON.stringify(nutDefault));

  const stepUp = await cdp.evaluate(`
    (() => {
      document.querySelector('#pickerGramsBar [data-grams-dir="1"]').click();
      const g = document.getElementById('pickerGrams');
      return { grams: g.value, text: document.getElementById('pickerSelected').textContent };
    })()
  `);
  check('小克重按 5 克步进', stepUp && stepUp.grams === '30' && stepUp.text === '开心果 30 克 → 169 千卡', JSON.stringify(stepUp));

  const eggDefault = await cdp.evaluate(`
    (() => {
      const s = document.getElementById('ingredientSearch');
      s.value = '鸡蛋';
      s.dispatchEvent(new Event('input', { bubbles: true }));
      const el = [...document.querySelectorAll('#ingredientList .picker-item')].find(x => x.dataset.food === '鸡蛋');
      if (!el) return null;
      el.click();
      s.value = '';
      s.dispatchEvent(new Event('input', { bubbles: true }));
      return { grams: document.getElementById('pickerGrams').value, text: document.getElementById('pickerSelected').textContent };
    })()
  `);
  check('鸡蛋默认一个 50 克', eggDefault && eggDefault.grams === '50' &&
    eggDefault.text === '鸡蛋 50 克（一个） → 72 千卡', JSON.stringify(eggDefault));

  const nutText = await cdp.evaluate(`
    (() => {
      const el = [...document.querySelectorAll('#ingredientList .picker-item')].find(x => x.dataset.food === '开心果');
      if (!el) return null;
      el.click();
      const g = document.getElementById('pickerGrams');
      g.value = '20';
      g.dispatchEvent(new Event('input', { bubbles: true }));
      return document.getElementById('pickerSelected').textContent;
    })()
  `);
  check('坚果按克重折算热量', nutText === '开心果 20 克 → 112 千卡', String(nutText));

  // 新补的坚果必须真的进了库、也能按份量折算，不然「加了 7 种」只是加了个名字
  const pecanText = await cdp.evaluate(`
    (() => {
      const el = [...document.querySelectorAll('#ingredientList .picker-item')].find(x => x.dataset.food === '碧根果');
      if (!el) return null;
      el.click();
      const g = document.getElementById('pickerGrams');
      return { grams: g.value, text: document.getElementById('pickerSelected').textContent };
    })()
  `);
  check('新增坚果按一份 25 克折算', pecanText && pecanText.grams === '25' &&
    pecanText.text === '碧根果 25 克（一小把） → 173 千卡', JSON.stringify(pecanText));

  // 全部分类要能翻到所有食材：以前只渲染前 60 条，新加的坚果永远翻不到
  const allRes = await cdp.evaluate(`
    (() => {
      const all = document.querySelector('#ingredientCats [data-foodcat="all"]');
      if (!all) return null;
      all.click();
      return { rows: document.querySelectorAll('#ingredientList .picker-item').length,
        fallback: [...document.querySelectorAll('#ingredientList .p-emoji')].filter(x => x.textContent === '🍽️').length };
    })()
  `);
  // 169 种食材减去只当调料、不值得记进日记的 5 样（大蒜/葱/姜/干辣椒/香菜）= 164
  check('全部分类列出全部食材', allRes && allRes.rows === 164, JSON.stringify(allRes && allRes.rows));
  check('没有食材掉到兜底图标', allRes && allRes.fallback === 0, JSON.stringify(allRes && allRes.fallback));

  // 图标不能拿「长得像的别的东西」凑：豆腐曾借冰块 🧊、腐竹借筷子 🥢、红枣借樱桃 🍒、
  // 海带紫菜借海浪 🌊、竹笋莴笋茭白借七夕竹 🎋。点哪个都指错东西，这些必须自己画。
  const artRes = await cdp.evaluate(`
    (() => {
      const rows = [...document.querySelectorAll('#ingredientList .picker-item')];
      const byName = new Map(rows.map(r => [r.dataset.food, r]));
      const need = ['豆腐', '腐竹', '腐乳', '红枣', '木耳', '银耳', '白萝卜', '莲藕', '竹笋', '莴笋',
        '茭白', '冬瓜', '南瓜', '紫甘蓝', '蒜苔', '海带', '紫菜', '秋葵', '腊肠', '猪肝', '皮蛋',
        '酸奶', '黄豆', '红豆', '绿豆', '黑豆', '馒头', '饺子皮', '粉丝', '河粉',
        '火龙果', '石榴', '柿子', '李子', '百香果'];
      const BORROWED = ['🧊', '🥢', '🌊', '🎋', '🍥', '🍶', '🌭', '🫒', '🎃', '🍒', '🪷'];
      return {
        need: need.length,
        missing: need.filter(n => { const r = byName.get(n); return !r || !r.querySelector('svg.food-art'); }),
        borrowed: need.filter(n => {
          const r = byName.get(n);
          return r && BORROWED.includes(r.querySelector('.p-emoji').textContent.trim());
        }),
        arts: rows.filter(r => r.querySelector('svg.food-art')).length
      };
    })()
  `);
  check('豆腐腐竹红枣等 35 种食材各有专用图标', artRes && artRes.missing.length === 0,
    (artRes ? artRes.missing.join('/') : 'null') || '全部就位');
  check('不再借用指错东西的 emoji', artRes && artRes.borrowed.length === 0,
    artRes ? artRes.borrowed.join('/') : 'null');
  // 19 种坚果 + 35 种 emoji 里没有的食材 + 本轮补齐的撞车食材，共 112 种走手绘 SVG
  check('手绘图标共 112 种', artRes && artRes.arts === 112, JSON.stringify(artRes && artRes.arts));

  // ---------- 菜谱专属图标 ----------
  // 近千道菜此前只共用 83 个 emoji（🍽️ 一个就出现 177 次）。
  // 现在每道菜画的是「做熟之后端上桌的样子」：容器跟做法走，盘里是带汤汁酱色的
  // 熟料堆，不再是几枚生食材图形摆在盘上。必须两两不同、形态覆盖齐全、无旧版装饰。
  const dishRes = await cdp.evaluate(`
    (() => {
      const F = window.ZhishiDish;
      if (!F) return null;
      const icons = RECIPES.map(r => F.dishIcon(r));
      const bodies = icons.map(s => s.replace(/data-k="\\d+"/, ''));
      const forms = [...new Set(RECIPES.map(r => F.dishMeta(r).form))];
      const sample = n => { const r = RECIPES.find(x => x.name === n); return r ? F.dishMeta(r) : null; };
      return {
        total: RECIPES.length,
        keys: new Set(icons.map(s => (s.match(/data-k="(\\d+)"/) || [])[1])).size,
        unique: new Set(bodies).size,
        empty: icons.filter(s => !s).length,
        fallback: icons.filter(s => s.includes('🍽️')).length,
        // 旧版图标的廉价装饰：虚线盘沿、八角盘、圆角方盘
        legacy: icons.filter(s => s.includes('stroke-dasharray') || s.includes('M20 3.5h24') || s.includes('rx="17"')).length,
        noForm: icons.filter(s => !s.includes('data-form=')).length,
        thin: icons.filter(s => ((+(s.match(/data-bits="(\\d+)"/) || [])[1]) || 0) < 2).length,
        // 成品图不能整只照搬生食材手绘图（那正是上一版被否掉的样子）
        borrowed: RECIPES.filter(r => { const a = F.art[F.primary(r)]; return a && F.dishIcon(r).includes(a); }).length,
        blue: icons.filter(s => s.includes('hsla(196,')).length,
        // 漫画卡通风格：纯白背景 + 白瓷浅盘粗黑描边，不再有奶咖色陶器
        latte: icons.filter(s => s.includes('#F1E5D0') || s.includes('#FEFDFB') || s.includes('#F7F4EF')).length,
        paper: icons.filter(s => s.includes('<rect width="64" height="64" fill="#FFFFFF"/>')).length,
        ink: icons.filter(s => !s.includes('stroke="#241C14"')).length,
        grad: icons.filter(s => s.includes('Gradient') || s.includes('opacity=')).length,
        forms,
        samples: {
          '番茄炒蛋': sample('番茄炒蛋')?.form, '冬瓜排骨汤': sample('冬瓜排骨汤')?.form,
          '西红柿打卤面': sample('西红柿打卤面')?.form, '黑米粥': sample('黑米粥')?.form,
          '葱油饼': sample('葱油饼')?.form, '草莓奶昔': sample('草莓奶昔')?.form,
          '豆豉蒸鱼': sample('豆豉蒸鱼')?.form, '凉拌莲藕': sample('凉拌莲藕')?.form,
          '炸茄盒': sample('炸茄盒')?.form, '红烧莲藕': sample('红烧莲藕')?.form,
          '土豆焖饭': sample('土豆焖饭')?.form, '蛤蜊鸡蛋羹': sample('蛤蜊鸡蛋羹')?.form
        }
      };
    })()
  `);
  // 数量会随去重调整，所以用「等于实际菜谱数」的相对断言，不写死某个数字
  check('每道菜都有菜谱图标', dishRes && dishRes.total >= 900 && dishRes.empty === 0,
    JSON.stringify(dishRes && { total: dishRes.total, empty: dishRes.empty }));
  check('菜谱图标两两不同', dishRes && dishRes.keys === dishRes.total && dishRes.unique === dishRes.total,
    JSON.stringify(dishRes && { total: dishRes.total, keys: dishRes.keys, unique: dishRes.unique }));
  check('菜谱图标不含兜底碗', dishRes && dishRes.fallback === 0, JSON.stringify(dishRes && dishRes.fallback));
  check('菜谱图标不含旧版廉价装饰', dishRes && dishRes.legacy === 0,
    JSON.stringify(dishRes && dishRes.legacy));
  check('成菜图标都有形态标记且料块铺满盘心', dishRes && dishRes.noForm === 0 && dishRes.thin === 0,
    JSON.stringify(dishRes && { noForm: dishRes.noForm, thin: dishRes.thin }));
  check('成菜图标不再整只照搬生食材图形', dishRes && dishRes.borrowed === 0,
    JSON.stringify(dishRes && dishRes.borrowed));
  check('水产不再画成蓝色块/蓝盘子', dishRes && dishRes.blue === 0,
    JSON.stringify(dishRes && dishRes.blue));
  check('全部菜谱都是纯白底 + 粗黑描边漫画图标', dishRes && dishRes.paper === dishRes.total && dishRes.ink === 0 && dishRes.latte === 0,
    JSON.stringify(dishRes && { total: dishRes.total, paper: dishRes.paper, ink: dishRes.ink, latte: dishRes.latte }));
  check('赛璐璐平涂：无渐变、无半透明柔影', dishRes && dishRes.grad === 0,
    JSON.stringify(dishRes && dishRes.grad));
  check('成菜形态覆盖汤面饭粥蒸拌炒炸烧甜点等 12 类', dishRes && dishRes.forms.length >= 10,
    dishRes ? dishRes.forms.join('/') : 'null');
  const FORM_EXPECT = {
    '番茄炒蛋': 'stir', '冬瓜排骨汤': 'soup', '西红柿打卤面': 'noodle', '黑米粥': 'porridge',
    '葱油饼': 'pastry', '草莓奶昔': 'drink', '豆豉蒸鱼': 'steam', '凉拌莲藕': 'cold',
    '炸茄盒': 'fry', '红烧莲藕': 'braise', '土豆焖饭': 'rice', '蛤蜊鸡蛋羹': 'custard'
  };
  const formMismatch = dishRes ? Object.entries(FORM_EXPECT).filter(([n, f]) => dishRes.samples[n] !== f).map(([n]) => n) : ['null'];
  check('做法与器皿决定成菜形态（12 道回归样本）', formMismatch.length === 0,
    formMismatch.length ? formMismatch.join('/') : '全部命中');

  // 「胡萝卜炒鸡蛋 / 胡萝卜炒蛋」这类同义词重复曾在库里并存；这里再卡一道回归。
  const dupNames = await cdp.evaluate(`
    (() => {
      const norm = n => n.replace(/鸡蛋/g, '蛋').replace(/番茄/g, '西红柿')
        .replace(/大白菜/g, '白菜').replace(/卷心菜|圆白菜|包心菜/g, '包菜')
        .replace(/马铃薯|洋芋/g, '土豆').replace(/青瓜/g, '黄瓜');
      const seen = new Set(), dup = [];
      RECIPES.forEach(r => { const k = norm(r.name); if (seen.has(k)) dup.push(r.name); seen.add(k); });
      return dup;
    })()
  `);
  check('菜名归一化后没有重复（如胡萝卜炒鸡蛋 / 胡萝卜炒蛋）', dupNames && dupNames.length === 0,
    dupNames ? dupNames.join('/') : 'null');
  await cdp.evaluate(`document.querySelector('[data-close-picker]').click()`);
  await delay(200);
  // 清掉刚记的这一条，避免污染后续断言
  await cdp.evaluate(`
    (() => {
      const btns = [...document.querySelectorAll('[data-remove-entry]')];
      if (btns.length) btns[btns.length - 1].click();
    })()
  `);
  await delay(200);

  // 图鉴：热量筛选 + 排序
  await cdp.evaluate(`document.querySelector('a[href="#library"]').click()`);
  await delay(250);
  await cdp.evaluate(`document.querySelector('#libraryKcalFilter [data-id="light"]').click()`);
  await delay(250);
  check('热量筛选生效（<300 kcal）', await cdp.evaluate(`
    (() => {
      const metas = [...document.querySelectorAll('#libraryGrid .card-meta')];
      if (!metas.length) return false;
      return metas.every(m => { const hit = m.textContent.match(/🔥\\s*(\\d+)\\s*kcal/); return hit && Number(hit[1]) < 300; });
    })()
  `));
  await cdp.evaluate(`(() => { const s = document.getElementById('librarySort'); s.value = 'kcalAsc'; s.dispatchEvent(new Event('change', { bubbles: true })); })()`);
  await delay(250);
  check('热量排序生效', await cdp.evaluate(`
    (() => {
      const vals = [...document.querySelectorAll('#libraryGrid .card-meta')]
        .map(m => { const hit = m.textContent.match(/🔥\\s*(\\d+)\\s*kcal/); return hit ? Number(hit[1]) : NaN; })
        .filter(n => !Number.isNaN(n));
      return vals.length > 1 && vals.every((v, i) => i === 0 || vals[i - 1] <= v);
    })()
  `));

  // 烹饪模式与语音播报
  await cdp.evaluate(`document.querySelector('a[href="#result"]').click()`);
  await delay(200);
  await cdp.evaluate(`document.querySelector('#recipeGrid .detail-link').click()`);
  await delay(200);
  await cdp.evaluate(`document.querySelector('[data-cook-start]').click()`);
  await delay(250);
  check('烹饪模式打开', await cdp.evaluate(`!document.getElementById('cookModal').hidden`));

  // 步骤细化：粗步骤被拆成小步，并标出火候/时长/判断标准
  const plan = await cdp.evaluate(`
    (() => {
      const label = document.getElementById('cookStepLabel').textContent;
      const nums = label.split('步骤 ')[1] || '';
      const n = parseInt(nums.split(' / ')[1], 10) || 0;
      return {
        n,
        text: document.getElementById('cookStepText').textContent,
        label,
        hasTags: !!document.getElementById('cookStepTags'),
        hints: !document.getElementById('cookStepHints').hidden,
        prep: !document.getElementById('cookPrepWrap').hidden,
        prepText: document.getElementById('cookPrepSummary').textContent
      };
    })()
  `);
  check('步骤被拆细（≥4 步）', plan.n >= 4, `共 ${plan.n} 步`);
  check('步骤标签显示全程时长', /全程约 \d+ 分钟/.test(plan.label), plan.label);
  check('步骤卡片有火候/时长标签位', plan.hasTags);
  check('出现判断标准或常见失误', plan.hints);
  check('下锅前处理清单存在', plan.prep, plan.prepText);

  // 点一下时长标签，应把本步时间灌进计时器
  const timerSync = await cdp.evaluate(`
    (() => {
      const btn = document.querySelector('#cookStepTags [data-step-sec]');
      if (!btn) return { skipped: true };
      const sec = Number(btn.dataset.stepSec);
      btn.click();
      return { sec, shown: document.getElementById('cookTimerDisplay').textContent };
    })()
  `);
  if (!timerSync.skipped) {
    const expect = String(Math.floor(timerSync.sec / 60)).padStart(2, '0') + ':' + String(timerSync.sec % 60).padStart(2, '0');
    check('时长标签一键计时', timerSync.shown === expect, `${timerSync.shown} / 期望 ${expect}`);
  }
  const speak = await cdp.evaluate(`(() => { const b = document.getElementById('cookSpeakBtn'); return { exists: !!b, disabled: !!b && b.disabled }; })()`);
  check('语音朗读按钮存在', speak.exists, speak.disabled ? '当前浏览器不支持语音合成' : '可切换');
  await cdp.evaluate(`document.getElementById('cookSpeakBtn').click()`);
  await delay(150);
  check('语音开关可切换', await cdp.evaluate(`
    (() => { const b = document.getElementById('cookSpeakBtn'); return b.disabled || b.getAttribute('aria-pressed') === 'true'; })()
  `));
  await cdp.evaluate(`document.querySelector('#cookModal [data-close-cook]').click()`);
  await delay(150);
  check('烹饪模式关闭', await cdp.evaluate(`document.getElementById('cookModal').hidden`));

  await cdp.evaluate(`document.getElementById('themeToggleBtn').click()`);
  check('深色模式切换', await cdp.evaluate(`document.body.classList.contains('dark')`));

  // 一周备餐计划：先选本周食材与口味，再生成菜单
  await cdp.evaluate(`document.querySelector('a[href="#mealplan"]').click()`);
  await delay(250);
  check('周计划备料区渲染', await cdp.evaluate(`document.querySelectorAll('#weekIngChips .quick-chip').length > 10`));

  check('食材分类切换生效', await cdp.evaluate(`
    (() => {
      const tabs = [...document.querySelectorAll('#weekCatTabs [data-week-cat]')];
      const other = tabs.find(b => b.dataset.weekCat !== '全部');
      if (!other) return false;
      other.click();
      const n = document.querySelectorAll('#weekIngChips .quick-chip').length;
      document.querySelector('#weekCatTabs [data-week-cat="全部"]').click();
      return n > 0 && n < 40;
    })()
  `));
  await delay(150);

  await cdp.evaluate(`['鸡蛋','西红柿','土豆'].forEach(n => {
    const b = document.querySelector('#weekIngChips [data-week-ing="' + n + '"]');
    if (b) b.click();
  })`);
  await delay(200);
  const weekPicked = await cdp.evaluate(`document.querySelectorAll('#weekSelected .selected-chip').length`);
  check('本周食材可勾选', weekPicked === 3, `已选 ${weekPicked} 种`);
  check('食材徽标同步', await cdp.evaluate(`document.getElementById('weekBadgeIng').textContent.includes('3')`));

  await cdp.evaluate(`document.querySelector('#weekTasteOptions [data-week-taste="清淡"]').click()`);
  await delay(150);
  check('本周口味可切换', await cdp.evaluate(`document.querySelector('#weekTasteOptions .option-btn.active').dataset.weekTaste === '清淡'`));
  check('口味徽标同步', await cdp.evaluate(`document.getElementById('weekBadgeTaste').textContent.includes('清淡')`));

  await cdp.evaluate(`(() => {
    const inp = document.getElementById('weekIngInput');
    inp.value = '香菇';
    inp.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
  })()`);
  await delay(200);
  check('自定义食材回车添加', await cdp.evaluate(`[...document.querySelectorAll('#weekSelected .selected-chip')].some(s => s.textContent.includes('香菇'))`));

  await cdp.evaluate(`document.getElementById('generateWeekBtn').click()`);
  await delay(700);
  check('按所选条件生成 21 餐', await cdp.evaluate(`document.querySelectorAll('#weekGrid .week-meal').length === 21`),
    await cdp.evaluate(`document.querySelectorAll('#weekGrid .week-meal').length + ' 餐'`));
  check('周计划来源含食材数与口味', await cdp.evaluate(`
    (() => { const t = document.getElementById('weekSourceHint').textContent;
      return t.includes('本周食材') && t.includes('清淡'); })()
  `), await cdp.evaluate(`document.getElementById('weekSourceHint').textContent`));
  check('采购清单标记家中已有', await cdp.evaluate(`document.querySelectorAll('#weekShoppingList .shopping-pill.have').length > 0`));
  check('已有食材不计入待购数量', await cdp.evaluate(`
    (() => {
      const tip = document.getElementById('weekShoppingProgress').textContent;
      return tip.includes('家中已有') && tip.includes('需采购');
    })()
  `));
  check('本周备料已持久化', await cdp.evaluate(`
    (() => { try { const c = JSON.parse(localStorage.getItem('zhishi_week_config'));
      return c && c.ingredients.length === 4 && c.taste === '清淡'; } catch (e) { return false; } })()
  `));
  check('生成后备料区自动收起', await cdp.evaluate(`
    document.getElementById('weekConfig').classList.contains('collapsed')
      && !document.getElementById('weekEditBtn').hidden
  `));
  await cdp.evaluate(`document.getElementById('weekEditBtn').click()`);
  await delay(250);
  check('可展开继续修改备料', await cdp.evaluate(`
    !document.getElementById('weekConfig').classList.contains('collapsed')
      && document.getElementById('weekEditBtn').hidden
  `));

  // 回归：旧版本/手工编辑产生的不完整收藏记录，不应中断页面初始化
  await cdp.evaluate(`localStorage.setItem('zhishi_favorites', JSON.stringify([{ id: RECIPES[0].id, name: RECIPES[0].name }]))`);
  const mark = 'regression=' + Date.now();
  await cdp.send('Page.navigate', { url: BASE + '/index.html?' + mark });
  for (let i = 0; i < 60; i++) {
    let ready = false;
    try {
      ready = await cdp.evaluate(`location.search.indexOf('${mark}') >= 0 && document.readyState === 'complete' && !!document.getElementById('startBtn')`);
    } catch { /* 上下文切换中 */ }
    if (ready) break;
    await delay(200);
  }
  await delay(300);
  await cdp.evaluate(`document.getElementById('startBtn').click()`);
  await delay(700);
  check('不完整收藏数据不阻断启动', await cdp.evaluate(`!document.getElementById('app').hidden`));

  // 无障碍：页签组的 roving tabindex 与方向键导航
  check('页签组仅一个可 Tab 聚焦', await cdp.evaluate(`
    [...document.querySelectorAll('#ingCatTabs [role="tab"]')].filter(t => t.tabIndex === 0).length === 1
  `));
  check('方向键切换页签并跟随焦点', await cdp.evaluate(`
    (() => {
      const tabs = [...document.querySelectorAll('#ingCatTabs [role="tab"]')];
      const current = tabs.find(t => t.tabIndex === 0);
      if (!current) return false;
      current.focus();
      const before = current.dataset.cat;
      current.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      const focused = document.activeElement.dataset && document.activeElement.dataset.cat;
      const selected = document.querySelector('#ingCatTabs [aria-selected="true"]').dataset.cat;
      return !!focused && focused !== before && focused === selected;
    })()
  `));

  // 无障碍：弹窗打开时背景页面应为 inert，关闭后恢复
  await cdp.evaluate(`document.querySelector('.nav-links a[href="#library"]').click()`);
  await delay(500);
  await cdp.evaluate(`document.querySelector('#libraryGrid .recipe-card').click()`);
  await delay(500);
  check('弹窗打开时背景不可交互', await cdp.evaluate(`document.getElementById('app').inert === true`));
  await cdp.evaluate(`document.querySelector('#recipeModal [data-close-modal]').click()`);
  await delay(300);
  check('关闭弹窗后恢复背景交互', await cdp.evaluate(`document.getElementById('app').inert === false`));

  // PWA：可安装、可离线
  const manifest = await (await fetch(BASE + '/manifest.webmanifest')).json();
  check('manifest 可解析且配置完整',
    manifest.display === 'standalone' && !!manifest.start_url && Array.isArray(manifest.icons) && manifest.icons.length >= 2,
    `${manifest.icons.length} 个图标`);
  const iconOk = (await Promise.all(manifest.icons.map(async i => (await fetch(BASE + '/' + i.src)).ok))).every(Boolean);
  check('manifest 图标均可访问', iconOk);
  check('分享封面可访问', (await fetch(BASE + '/images/og-cover.png')).ok);
  check('404 与站点地图可访问', (await fetch(BASE + '/404.html')).ok && (await fetch(BASE + '/sitemap.xml')).ok);
  check('Service Worker 已注册', await cdp.evaluate(`
    (async () => {
      if (!('serviceWorker' in navigator)) return false;
      const reg = await navigator.serviceWorker.getRegistration();
      return !!reg;
    })()
  `));
  // 等待预缓存完成，才能真正验证断网可用
  await cdp.evaluate(`
    (async () => { if (navigator.serviceWorker) { const reg = await navigator.serviceWorker.ready; return !!reg.active; } return false; })()
  `);

  // 断开网络后重新打开：SW 应回退到缓存的首页与静态资源
  await cdp.send('Network.enable');
  const offMark = 'offline=' + Date.now();
  await cdp.send('Network.emulateNetworkConditions', {
    offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1
  });
  await cdp.send('Page.navigate', { url: BASE + '/index.html?' + offMark });
  let offlineLoaded = false;
  for (let i = 0; i < 40; i++) {
    try {
      offlineLoaded = await cdp.evaluate(`document.readyState === 'complete' && !!document.getElementById('startBtn')`);
      if (offlineLoaded) break;
    } catch { /* 上下文切换中 */ }
    await delay(250);
  }
  check('断网后仍能打开页面', offlineLoaded);
  if (offlineLoaded) {
    await cdp.evaluate(`document.getElementById('startBtn').click()`);
    await delay(700);
    check('离线状态核心功能可用', await cdp.evaluate(`
      document.querySelectorAll('#quickChips .quick-chip').length >= 24
        && COMMON_INGREDIENTS.length >= 150
    `));
  }
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1
  });

  // 数据自愈：损坏的本地数据在启动时被隔离，页面照常可用
  await cdp.evaluate(`localStorage.setItem('zhishi_favorites', '{坏掉的 JSON')`);
  const mark2 = 'corrupt=' + Date.now();
  await cdp.send('Page.navigate', { url: BASE + '/index.html?' + mark2 });
  for (let i = 0; i < 60; i++) {
    let ready = false;
    try {
      ready = await cdp.evaluate(`location.search.indexOf('${mark2}') >= 0 && document.readyState === 'complete' && !!document.getElementById('startBtn')`);
    } catch { /* 上下文切换中 */ }
    if (ready) break;
    await delay(200);
  }
  await delay(300);
  check('损坏数据被隔离清理', await cdp.evaluate(`localStorage.getItem('zhishi_favorites') === null`));
  check('损坏数据留有原始备份', await cdp.evaluate(`
    Object.keys(localStorage).some(k => k.startsWith('zhishi_corrupt_zhishi_favorites_'))
  `));
  await cdp.evaluate(`document.getElementById('startBtn').click()`);
  await delay(600);
  check('损坏数据不影响启动', await cdp.evaluate(`!document.getElementById('app').hidden`));

  // ---------- 筛选覆盖与推荐质量 ----------
  await cdp.evaluate(`document.querySelector('a[href="#library"]').click()`);
  await delay(250);
  const tasteChips = await cdp.evaluate(`[...document.querySelectorAll('#libraryTasteFilter .filter-btn')].map(b => b.textContent.trim())`);
  check('图鉴口味覆盖数据里的全部标签', ['咸鲜', '甜口', '酸辣'].every(t => tasteChips.includes(t)), tasteChips.join(' / '));
  const goalChips = await cdp.evaluate(`[...document.querySelectorAll('#libraryGoalFilter .filter-btn')].map(b => b.textContent.trim())`);
  check('图鉴目标覆盖数据里的全部标签', ['快手', '均衡'].every(t => goalChips.includes(t)), goalChips.join(' / '));
  // 四个筛选组各有一个「不限」，必须有分组语义 + aria-pressed，读屏才分得清
  const groupLabels = await cdp.evaluate(`[...document.querySelectorAll('#library .filter-group')].map(g => g.getAttribute('aria-label'))`);
  check('图鉴筛选组带分组语义', groupLabels.length === 4 && groupLabels.every(Boolean), groupLabels.join(' / '));
  const pressed = await cdp.evaluate(`
    (() => {
      const btns = [...document.querySelectorAll('#libraryTasteFilter .filter-btn')];
      return { total: btns.length, on: btns.filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.textContent.trim()) };
    })()
  `);
  check('图鉴筛选中态对读屏可见', pressed.on.length === 1, `${pressed.total} 个按钮，选中 ${pressed.on.join('/') || '无'}`);
  await cdp.evaluate(`document.querySelector('#libraryTasteFilter [data-id="咸鲜"]').click()`);
  await delay(300);
  const xianCount = await cdp.evaluate(`Number(document.getElementById('libraryCount').textContent)`);
  check('咸鲜口味能筛出结果', xianCount > 100, `${xianCount} 道`);
  const pressedAfter = await cdp.evaluate(`[...document.querySelectorAll('#libraryTasteFilter .filter-btn')].filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.textContent.trim())`);
  check('切换筛选后 aria-pressed 跟随更新', pressedAfter.length === 1 && pressedAfter[0] === '咸鲜', pressedAfter.join('/') || '无');
  await cdp.evaluate(`document.querySelector('#libraryTasteFilter [data-id="any"]').click()`);
  await delay(200);

  // 同一主料的变体（蒜蓉/清炒/凉拌）不应霸占推荐位。
  // 单食材查询时全库候选不足，引擎会按设计回退到同主料候选，故此处用候选充足的多食材组合。
  const diversity = await cdp.evaluate(`
    (() => {
      const list = RecipeEngine.recommend(['鸡蛋', '西红柿', '土豆', '鸡肉'], { taste: 'any', goal: 'any', maxTime: 60 }, 12);
      const counts = {};
      list.forEach(r => {
        const hit = r.ingredients.find(i => i.name && r.name.includes(i.name));
        const k = normalizeIngredient(hit ? hit.name : r.ingredients[0].name);
        counts[k] = (counts[k] || 0) + 1;
      });
      return { n: list.length, names: list.map(r => r.name), max: Math.max(...Object.values(counts)) };
    })()
  `);
  check('推荐结果同一主料不超过 2 道', diversity.n >= 10 && diversity.max <= 2, `${diversity.n} 条，单主料最多 ${diversity.max} 道`);

  // 缺 maxTime 时创意菜不能算出 NaN 时间
  const creative = await cdp.evaluate(`
    (() => {
      const list = RecipeEngine.recommend(['柿子'], { taste: 'any', goal: 'any' }, 3);
      const c = list.find(r => r.isCreative);
      return c ? { time: c.time, kcal: c.nutrition.kcal } : null;
    })()
  `);
  check('缺 maxTime 时创意菜时间有效', Boolean(creative) && Number.isFinite(creative.time) && creative.time >= 10, JSON.stringify(creative));

  // ---------- 脏数据不再渲染出 NaN ----------
  await cdp.evaluate(`
    (() => {
      const d = new Date();
      const key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      // 故意缺 servings 与 time
      localStorage.setItem('zhishi_nutrition_log', JSON.stringify({ [key]: [
        { id: 'r01', name: '番茄炒蛋', emoji: '🍅', nutrition: { kcal: 228, protein: 14, carb: 12, fat: 14 } }
      ] }));
    })()
  `);
  const mark3 = 'nutri=' + Date.now();
  await cdp.send('Page.navigate', { url: BASE + '/index.html?' + mark3 });
  for (let i = 0; i < 60; i++) {
    let ready = false;
    try { ready = await cdp.evaluate(`location.search.indexOf('${mark3}') >= 0 && !!document.getElementById('startBtn')`); } catch {}
    if (ready) break;
    await delay(200);
  }
  await cdp.evaluate(`document.getElementById('startBtn').click()`);
  await delay(500);
  await cdp.evaluate(`document.querySelector('a[href="#nutrition"]').click()`);
  await delay(400);
  const nutriText = await cdp.evaluate(`document.body.innerText`);
  check('缺份数的饮食记录不产生 NaN', !/NaN|undefined 千卡/.test(nutriText));
  check('缺份数时按 1 份统计', await cdp.evaluate(`document.getElementById('kcalValue').textContent === '228'`),
    await cdp.evaluate(`document.getElementById('kcalValue').textContent`));

  // 下厨记录缺 count / lastAt
  await cdp.evaluate(`localStorage.setItem('zhishi_cook_log', JSON.stringify([{ id: 'r01', name: '番茄炒蛋' }]))`);
  const mark4 = 'cook=' + Date.now();
  await cdp.send('Page.navigate', { url: BASE + '/index.html?' + mark4 });
  for (let i = 0; i < 60; i++) {
    let ready = false;
    try { ready = await cdp.evaluate(`location.search.indexOf('${mark4}') >= 0 && !!document.getElementById('startBtn')`); } catch {}
    if (ready) break;
    await delay(200);
  }
  await cdp.evaluate(`document.getElementById('startBtn').click()`);
  await delay(500);
  await cdp.evaluate(`document.querySelector('a[href="#kitchen"]').click()`);
  await delay(300);
  const kitchenText = await cdp.evaluate(`document.body.innerText`);
  check('下厨记录缺字段不产生 NaN', !/NaN|Invalid Date/.test(kitchenText));

  // 畸形一周计划（meals 里是对象）应被判定为无效而不是打崩页面
  await cdp.evaluate(`
    localStorage.setItem('zhishi_week_plan', JSON.stringify({
      days: Array.from({ length: 7 }, (_, i) => ({ label: '周' + i, date: '1/' + i, meals: { '早餐': { x: 1 }, '午餐': null, '晚餐': null } }))
    }))
  `);
  const mark5 = 'week=' + Date.now();
  await cdp.send('Page.navigate', { url: BASE + '/index.html?' + mark5 });
  for (let i = 0; i < 60; i++) {
    let ready = false;
    try { ready = await cdp.evaluate(`location.search.indexOf('${mark5}') >= 0 && !!document.getElementById('startBtn')`); } catch {}
    if (ready) break;
    await delay(200);
  }
  await cdp.evaluate(`document.getElementById('startBtn').click()`);
  await delay(500);
  await cdp.evaluate(`document.querySelector('a[href="#mealplan"]').click()`);
  await delay(300);
  check('畸形一周计划被拒绝', await cdp.evaluate(`document.getElementById('weekEmpty').hidden === false && document.getElementById('weekGrid').hidden === true`));

  // 计划按食谱 id 持久化：旧版本存的 id 在知识库更新后可能已下线，
  // 此时不能静默少一餐，要显示占位并允许移除。
  await cdp.evaluate(`
    (() => {
      const days = Array.from({ length: 7 }, (_, i) => ({
        label: '周' + (i + 1), date: '1/' + (i + 1),
        meals: { '早餐': null, '午餐': null, '晚餐': null }
      }));
      days[0].meals['早餐'] = 'r999-removed';
      localStorage.setItem('zhishi_week_plan', JSON.stringify({ days, source: [], taste: 'any', goal: 'any', bought: [] }));
    })()
  `);
  const mark6 = 'gone=' + Date.now();
  await cdp.send('Page.navigate', { url: BASE + '/index.html?' + mark6 });
  for (let i = 0; i < 60; i++) {
    let ready = false;
    try { ready = await cdp.evaluate(`location.search.indexOf('${mark6}') >= 0 && !!document.getElementById('startBtn')`); } catch {}
    if (ready) break;
    await delay(200);
  }
  await cdp.evaluate(`document.getElementById('startBtn').click()`);
  await delay(500);
  await cdp.evaluate(`document.querySelector('a[href="#mealplan"]').click()`);
  await delay(350);
  const missing = await cdp.evaluate(`
    (() => {
      const items = [...document.querySelectorAll('#weekGrid .week-meal--missing')];
      return { n: items.length, text: items.map(x => x.innerText).join(' ') };
    })()
  `);
  check('已下线菜谱显示占位而不是静默消失', missing.n === 1 && /菜谱已更新/.test(missing.text), missing.text.trim().replace(/\s+/g, ' '));
  await cdp.evaluate(`document.querySelector('#weekGrid [data-week-drop]').click()`);
  await delay(300);
  const afterDrop = await cdp.evaluate(`document.querySelectorAll('#weekGrid .week-meal--missing').length`);
  check('可移除已下线的那一餐', afterDrop === 0, `剩余占位 ${afterDrop}`);

  check('无运行时错误', cdp.errors.length === 0, cdp.errors.slice(0, 3).join(' | '));

  cdp.ws.close();
  const failed = results.filter(r => !r.ok);
  console.log(`\n冒烟测试：${results.length - failed.length}/${results.length} 通过`);
  if (failed.length) process.exitCode = 1;
}

main().catch(e => { console.error(e); process.exitCode = 1; }).finally(cleanup);
