'use strict';

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function hexToRgb(hex) {
  const h = String(hex).replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  return { r: parseInt(full.slice(0, 2), 16), g: parseInt(full.slice(2, 4), 16), b: parseInt(full.slice(4, 6), 16) };
}

function withAlpha(hex, a) {
  const c = hexToRgb(hex);
  return `rgba(${c.r}, ${c.g}, ${c.b}, ${a})`;
}

function mix(hexA, hexB, t) {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const to = (x, y) => Math.round(x + (y - x) * t).toString(16).padStart(2, '0');
  return `#${to(a.r, b.r)}${to(a.g, b.g)}${to(a.b, b.b)}`;
}

function luminance(hex) {
  const c = hexToRgb(hex);
  const f = (v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
}

function isLight(hex) {
  return luminance(hex) > 0.5;
}

function charLen(s) {
  return Array.from(String(s)).length;
}

/** 把一段文字均衡拆成 lines 行，优先在标点处断开 */
function splitLines(text, lines) {
  const t = String(text).trim();
  const len = charLen(t);
  if (lines <= 1 || len <= Math.ceil(14 / 2) + 1) return [t];
  const arr = Array.from(t);
  const half = Math.ceil(len / 2);
  const punct = '，。！？：；、·,';
  let best = -1;
  let bestDist = Infinity;
  for (let i = 1; i < len; i++) {
    if (punct.includes(arr[i - 1])) {
      const dist = Math.abs(i - half);
      if (dist < bestDist && i >= 2 && len - i >= 2) {
        best = i;
        bestDist = dist;
      }
    }
  }
  if (best < 0) best = half;
  return [arr.slice(0, best).join(''), arr.slice(best).join('')];
}

function themeCtx(theme, type) {
  const light = isLight(theme.ground);
  return {
    t: theme,
    type,
    light,
    cardBg: light ? '#ffffff' : mix(theme.ground, '#ffffff', 0.08),
    ringBorder: withAlpha(theme.ink, 0.38),
    shadow: light ? 'rgba(0, 0, 0, 0.22)' : 'rgba(0, 0, 0, 0.82)',
    scrim: 'rgba(10, 8, 14, 0.84)',
  };
}

function baseSceneCss(ctx) {
  const t = ctx.t;
  return `
    .bg { position: absolute; inset: 0; background-color: ${t.ground}; background-image: radial-gradient(${withAlpha(t.support, ctx.light ? 0.16 : 0.24)} 1.6px, transparent 1.7px); background-size: 34px 34px; }
    .cap { position: absolute; left: 0; right: 0; bottom: 84px; text-align: center; opacity: 0; }
    .cap span { display: inline-block; padding: 12px 36px; border-radius: 12px; background: ${ctx.scrim}; color: #ffffff; font-size: 44px; font-weight: 700; letter-spacing: 0.02em; white-space: nowrap; }
    .hl { color: ${t.accentText}; }
  `;
}

/** 生成字幕切换 tween：上一个字幕先淡出，下一个再淡入，避免叠字 */
function captionTweenCode(shot) {
  const caps = shot.captions || [];
  const lines = [];
  caps.forEach((c, i) => {
    const show = Math.max(0, Math.round((c.start - shot.start) * 100) / 100);
    const localEnd = Math.min(shot.duration, Math.round((c.end - shot.start) * 100) / 100);
    const next = i < caps.length - 1 ? Math.max(0, Math.round((caps[i + 1].start - shot.start) * 100) / 100) : localEnd;
    const hide = Math.max(show + 0.06, Math.min(shot.duration - 0.02, next - 0.01));
    lines.push(`tl.fromTo("#${shot.id}-cap-${i}", { opacity: 0 }, { opacity: 1, duration: 0.01 }, ${show});`);
    lines.push(`tl.to("#${shot.id}-cap-${i}", { opacity: 0, duration: 0.01 }, ${hide});`);
  });
  return lines.join('\n      ');
}

function captionHtml(shot) {
  return (shot.captions || [])
    .map((c, i) => `    <div class="cap" id="${shot.id}-cap-${i}"><span>${esc(c.text)}</span></div>`)
    .join('\n');
}

function fromTo(sel, from, to, at) {
  return `tl.fromTo(${JSON.stringify(sel)}, ${JSON.stringify(from)}, ${JSON.stringify(to)}, ${at});`;
}

function to(sel, vars, at) {
  return `tl.to(${JSON.stringify(sel)}, ${JSON.stringify(vars)}, ${at});`;
}

function set(sel, vars, at) {
  return `tl.set(${JSON.stringify(sel)}, ${JSON.stringify(vars)}, ${at});`;
}

/** 从字幕分组起点推导元素点亮时间；clamp 到 [min, max] 并保证递增间隔 */
function activationTimes(shot, count, opt) {
  const o = Object.assign({ min: 0.35, maxPad: 1.75, gap: 0.25, skipFirstCaption: true }, opt || {});
  const capStarts = (shot.captions || []).map((c) => Math.round((c.start - shot.start) * 100) / 100);
  let times = [];
  const usable = o.skipFirstCaption && capStarts.length >= count + 1 ? capStarts.slice(1, count + 1) : capStarts.slice(0, count);
  if (usable.length === count) {
    times = usable.slice();
  } else {
    const span = Math.max(0.6, shot.duration - o.maxPad - 0.7);
    for (let i = 0; i < count; i++) times.push(0.45 + (count === 1 ? 0 : (span * i) / (count - 1)));
  }
  const max = Math.max(o.min + 0.1, shot.duration - o.maxPad);
  for (let i = 0; i < times.length; i++) {
    let t = Math.min(max, Math.max(o.min, times[i] - 0.12));
    if (i > 0) t = Math.max(t, times[i - 1] + o.gap);
    times[i] = Math.round(Math.min(max, t) * 100) / 100;
  }
  return times;
}

module.exports = { esc, hexToRgb, withAlpha, mix, luminance, isLight, charLen, splitLines, themeCtx, baseSceneCss, captionTweenCode, captionHtml, fromTo, to, set, activationTimes };
