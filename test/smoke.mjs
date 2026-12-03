/* 浏览器端冒烟验证（可选）：需要本机安装 Microsoft Edge
   用法：node test/smoke.mjs
   与 npm test 的单元测试相互独立，不要求浏览器环境。 */

import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const HTTP_PORT = 9333;
const DEBUG_PORT = 9334;
const BASE = `http://127.0.0.1:${HTTP_PORT}`;

const server = spawn('python', ['-m', 'http.server', String(HTTP_PORT), '--bind', '127.0.0.1'], {
  cwd: process.cwd(), stdio: 'ignore'
});
const edge = spawn(EDGE, [
  '--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
  `--remote-debugging-port=${DEBUG_PORT}`, '--user-data-dir=' + process.env.TEMP + '\\zhishi-smoke-edge',
  'about:blank'
], { stdio: 'ignore' });

const cleanup = () => { try { edge.kill(); } catch {} try { server.kill(); } catch {} };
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
  await delay(1200);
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
  check('食材分类按钮渲染', chipCount >= 80, `共 ${chipCount} 个`);

  await cdp.evaluate(`document.querySelector('#quickChips [data-name="鸡蛋"]').click()`);
  await cdp.evaluate(`document.querySelector('#quickChips [data-name="西红柿"]').click()`);
  const selected = await cdp.evaluate(`document.getElementById('selectedCount').textContent`);
  check('食材选择与高亮', selected === '2' && await cdp.evaluate(`document.querySelectorAll('#quickChips .quick-chip.active').length`) === 2);

  await cdp.evaluate(`document.getElementById('generateBtn').click()`);
  await delay(1700);
  const cardCount = await cdp.evaluate(`document.querySelectorAll('#recipeGrid .recipe-card').length`);
  check('生成推荐结果', cardCount >= 3, `共 ${cardCount} 张卡片`);
  check('结果筛选条出现', await cdp.evaluate(`!document.getElementById('resultToolbar').hidden`));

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

  await cdp.evaluate(`document.getElementById('themeToggleBtn').click()`);
  check('深色模式切换', await cdp.evaluate(`document.body.classList.contains('dark')`));

  check('无运行时错误', cdp.errors.length === 0, cdp.errors.slice(0, 3).join(' | '));

  cdp.ws.close();
  const failed = results.filter(r => !r.ok);
  console.log(`\n冒烟测试：${results.length - failed.length}/${results.length} 通过`);
  if (failed.length) process.exitCode = 1;
}

main().catch(e => { console.error(e); process.exitCode = 1; }).finally(cleanup);
