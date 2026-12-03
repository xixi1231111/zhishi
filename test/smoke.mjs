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

  check('无运行时错误', cdp.errors.length === 0, cdp.errors.slice(0, 3).join(' | '));

  cdp.ws.close();
  const failed = results.filter(r => !r.ok);
  console.log(`\n冒烟测试：${results.length - failed.length}/${results.length} 通过`);
  if (failed.length) process.exitCode = 1;
}

main().catch(e => { console.error(e); process.exitCode = 1; }).finally(cleanup);
