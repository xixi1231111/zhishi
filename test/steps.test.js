/* 步骤细化层测试：拆分不能丢内容，标注不能编造，预处理不能越界 */

const test = require('node:test');
const assert = require('node:assert');
const { loadScripts } = require('./load');

const d = loadScripts('js/data.js', 'js/steps.js').__app;
const Steps = d.ZhishiSteps;
const RECIPES = d.RECIPES;

const strip = s => String(s).replace(/[，,。；;、\s]/g, '');

test('步骤细化模块已加载', () => {
  assert.ok(Steps, 'ZhishiSteps 应挂到全局');
  assert.equal(typeof Steps.plan, 'function');
  assert.equal(typeof Steps.prepFor, 'function');
});

test('每道菜都拆得比原文更细，且不丢任何原句', () => {
  RECIPES.forEach(r => {
    const plan = Steps.plan(r);
    assert.ok(plan.steps.length >= r.steps.length, `${r.name} 拆分后步数不应少于原句数`);
    assert.ok(plan.steps.length >= 3, `${r.name} 至少应有 3 步`);
    // 拆开后的每一步都必须能在原文里找到，且拼起来覆盖原文全部内容
    const joined = strip(plan.steps.map(s => s.text).join(''));
    assert.equal(joined, strip(r.steps.join('')), `${r.name} 拆分前后内容应完全一致`);
    plan.steps.forEach((s, i) => {
      assert.equal(s.no, i + 1);
      assert.ok(s.text.length > 0, `${r.name} 第 ${i + 1} 步不应为空`);
    });
  });
});

test('步骤里写明的时长优先于词表默认值', () => {
  const r = RECIPES.find(x => x.name === '紫薯糯米饼');
  const plan = Steps.plan(r);
  const steam = plan.steps.find(s => s.text.indexOf('蒸') >= 0);
  assert.ok(steam, '应能定位到蒸制步骤');
  assert.equal(steam.minutes, '15 分钟');
  assert.equal(steam.sec, 900);
  assert.equal(steam.heat, '大火');
});

test('词表命中时才给火候，未命中的步骤不硬凑提示', () => {
  const plan = Steps.plan({ name: 't', time: 10, ingredients: [], steps: ['准备一个干净的汤碗'] });
  assert.equal(plan.steps.length, 1);
  assert.equal(plan.steps[0].heat, null);
  assert.equal(plan.steps[0].cue, null, '没有把握就不应该编提示');
  assert.equal(plan.steps[0].pitfall, null);
});

test('火候只出现在火候类步骤上，且取值在合理集合内', () => {
  const allowed = /大火|中火|小火|中小火|中大火|小火|中火 160|温暖处|常温静置|烧到微微冒烟/;
  RECIPES.slice(0, 120).forEach(r => {
    Steps.plan(r).steps.forEach(s => {
      if (s.heat) assert.ok(allowed.test(s.heat), `异常火候值：${s.heat}（${r.name}）`);
      if (s.sec) assert.ok(s.sec >= 10 && s.sec <= 3600, `计时秒数越界：${s.sec}（${r.name}）`);
    });
  });
});

test('预处理清单只包含这道菜自己的食材，且不超过 8 条', () => {
  RECIPES.forEach(r => {
    const plan = Steps.plan(r);
    assert.ok(plan.prep.length <= 8);
    const own = new Set(r.ingredients.map(i => (typeof i === 'string' ? i : i.name)));
    plan.prep.forEach(p => assert.ok(own.has(p.name), `${r.name} 的预处理清单混入了 ${p.name}`));
  });
});

test('食材级提示优先于通用提示：五花肉要先冻再切', () => {
  const plan = Steps.plan(RECIPES.find(x => x.name === '五花肉炒蒜苔'));
  const cut = plan.steps[0];
  assert.match(cut.text, /五花肉/);
  assert.match(cut.cue, /冷冻/);
});

test('提示不会照抄步骤正文', () => {
  RECIPES.forEach(r => {
    Steps.plan(r).steps.forEach(s => {
      if (s.cue) assert.ok(s.cue.indexOf(s.text) < 0, `${r.name} 的提示与正文重复：${s.cue}`);
    });
  });
});

test('安全类提醒会挂到对应菜谱上', () => {
  const withBean = RECIPES.filter(r => r.ingredients.some(i => /豆角|四季豆|扁豆/.test(typeof i === 'string' ? i : i.name)));
  assert.ok(withBean.length > 0, '应有含豆角的菜谱');
  const plan = Steps.plan(withBean[0]);
  const all = plan.steps.map(s => (s.cue || '') + (s.pitfall || '')).join('') + JSON.stringify(plan.prep);
  assert.match(all, /熟透|中毒/, '豆角类菜谱必须提示彻底熟透');
});

test('异常输入不抛错', () => {
  [null, undefined, {}, { steps: [] }, { steps: [null, 123] }].forEach(bad => {
    const plan = Steps.plan(bad);
    assert.ok(Array.isArray(plan.steps));
    assert.ok(Array.isArray(plan.prep));
  });
});
