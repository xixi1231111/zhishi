/* 安全工具测试：HTML 转义、CSS 白名单、本地存储容错 */

const test = require('node:test');
const assert = require('node:assert/strict');
const { loadScripts } = require('./load');

const sandbox = loadScripts('js/utils.js');
const u = sandbox.__app.ZhishiUtils;

test('HTML 转义覆盖五种危险字符', () => {
  assert.equal(u.esc('<img src=x onerror=alert(1)>'), '&lt;img src=x onerror=alert(1)&gt;');
  assert.equal(u.esc('a&b"c\'d'), 'a&amp;b&quot;c&#39;d');
  assert.equal(u.esc(null), '');
  assert.equal(u.esc(undefined), '');
  assert.equal(u.esc(0), '0');
});

test('封面只接受内置渐变格式', () => {
  const safe = 'linear-gradient(135deg,#ffe8d6,#ffd0a8)';
  assert.equal(u.safeCover(safe), safe);
  assert.notEqual(u.safeCover('url(javascript:alert(1))'), 'url(javascript:alert(1))');
  assert.notEqual(u.safeCover('red"; onerror="alert(1)'), 'red"; onerror="alert(1)');
  assert.equal(u.safeCover(null), u.safeCover(undefined));
});

test('本地存储解析失败时返回兜底值', () => {
  sandbox.localStorage.setItem('broken', '{not json');
  assert.deepEqual(u.safeParse('broken', [], Array.isArray), []);
  assert.deepEqual(u.safeParse('missing', { a: 1 }, () => true), { a: 1 });
});

test('本地存储类型不符时返回兜底值', () => {
  sandbox.localStorage.setItem('wrongType', '"just a string"');
  assert.deepEqual(u.safeParse('wrongType', [], Array.isArray), []);
  sandbox.localStorage.setItem('valid', '[1,2,3]');
  const value = u.safeParse('valid', [], Array.isArray);
  assert.ok(Array.isArray(value) && value.length === 3 && value[0] === 1 && value[2] === 3);
});

test('营养日记条目结构校验', () => {
  assert.equal(u.isNutritionEntry({ name: '番茄炒蛋', nutrition: { kcal: 200 } }), true);
  assert.equal(u.isNutritionEntry(null), false);
  assert.equal(u.isNutritionEntry({ name: 'x' }), false);
  assert.equal(u.isNutritionEntry({ nutrition: {} }), false);
});
