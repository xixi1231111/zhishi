/* ============================================================
   智食 · 通用纯函数工具
   独立于 DOM 与业务状态，便于单元测试与复用
   ============================================================ */

const ZhishiUtils = (() => {
  'use strict';

  /** HTML 转义：所有来自用户输入或本地存储的文本写入 innerHTML 前必须调用 */
  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // 封面只允许内置的 linear-gradient 形式，防止导入数据注入任意 CSS
  const COVER_RE = /^linear-gradient\(\d+deg,#[0-9a-fA-F]{6},#[0-9a-fA-F]{6}\)$/;
  const DEFAULT_COVER = 'linear-gradient(135deg,#ffe8d6,#ffd0a8)';
  function safeCover(cover) { return COVER_RE.test(cover) ? cover : DEFAULT_COVER; }

  /** 统一的本地存储安全读取：解析失败或类型不符时返回兜底值 */
  function safeParse(key, fallback, validate) {
    try {
      const raw = localStorage.getItem(key);
      if (raw == null) return fallback;
      const val = JSON.parse(raw);
      return validate(val) ? val : fallback;
    } catch (e) { return fallback; }
  }

  /** 营养日记单条记录的结构校验 */
  const isNutritionEntry = e => Boolean(e && typeof e === 'object' && typeof e.name === 'string' &&
    e.nutrition && typeof e.nutrition === 'object');

  return { esc, safeCover, safeParse, isNutritionEntry, COVER_RE };
})();
