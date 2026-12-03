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

  /**
   * 本地存储体检：逐个检查 JSON 格式是否可解析。
   * 损坏的条目先原样备份到 zhishi_corrupt_<key>_<时间戳> 再删除，
   * 避免用户每次打开页面都重复踩同一个坏值，也保留现场便于排查。
   * @returns {string[]} 被判定为损坏并已隔离的 key 列表
   */
  function auditStore(storage, keys) {
    const corrupt = [];
    keys.forEach(key => {
      let raw;
      try { raw = storage.getItem(key); } catch (e) { return; } // 存储被禁用，整体跳过
      if (raw == null) return;
      try {
        JSON.parse(raw);
      } catch (e) {
        corrupt.push(key);
        try {
          storage.setItem('zhishi_corrupt_' + key + '_' + Date.now(), raw);
          storage.removeItem(key);
        } catch (e2) { /* 空间不足时放弃备份，至少不阻断启动 */ }
      }
    });
    return corrupt;
  }

  return { esc, safeCover, safeParse, isNutritionEntry, auditStore, COVER_RE };
})();
