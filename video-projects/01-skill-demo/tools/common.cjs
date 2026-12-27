'use strict';

const COLORS = { ground: '#140b20', ink: '#f7f1e3', gold: '#ffc53d', purple: '#7c4dff', red: '#ff4d6d', pink: '#ff5a4e', green: '#3ddc97', dim: '#d8cbe8', muted: '#b9a8d6' };

const BASE_CSS = `
@font-face { font-family: "YaHei"; src: local("Microsoft YaHei"), local("微软雅黑"); font-weight: 100 900; }
* { margin: 0; padding: 0; box-sizing: border-box; }
#root { position: absolute; inset: 0; overflow: hidden; font-family: "YaHei", sans-serif; color: #f7f1e3; background: #140b20; }
.bg { position: absolute; inset: 0; background-color: #140b20; background-image: radial-gradient(rgba(124, 77, 255, 0.22) 1.6px, transparent 1.7px); background-size: 34px 34px; }
.cap { position: absolute; left: 0; right: 0; bottom: 84px; text-align: center; opacity: 0; z-index: 60; }
.cap span { display: inline-block; padding: 12px 36px; border-radius: 12px; background: rgba(8, 4, 14, 0.86); color: #ffffff; font-size: 44px; font-weight: 700; letter-spacing: 0.02em; white-space: nowrap; }
.pill { display: inline-block; padding: 10px 26px; border-radius: 14px; border: 4px solid #f7f1e3; font-weight: 900; }
.gold { color: #ffc53d; }
.shadow { text-shadow: 9px 9px 0 rgba(0, 0, 0, 0.85); }
`;

function esc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** 按关键字找字幕组起点（相对镜头起点），找不到用 fallback */
function tAt(caps, kw, fallback) {
  const g = caps && caps.find((c) => c.text.includes(kw));
  if (g) return Math.max(0.08, Math.round((g.start - 0.06) * 100) / 100);
  return fallback;
}

/** 按关键字在字幕组内的字数占比估算出现时刻 */
function tPhrase(caps, phrase, fallback) {
  const list = caps || [];
  for (const c of list) {
    const idx = c.text.indexOf(phrase);
    if (idx >= 0) {
      const len = Array.from(c.text).length;
      const before = Array.from(c.text.slice(0, idx)).length;
      const t = c.start + ((c.end - c.start) * before) / Math.max(1, len);
      return Math.max(0.08, Math.round((t - 0.06) * 100) / 100);
    }
  }
  return fallback;
}

/** 字幕 DOM + 时间轴命令 */
function captionsBlock(sc, meta) {
  const caps = (meta && meta.captions) || [];
  if (!caps.length) return { html: '', js: [] };
  const html = caps.map((c, i) => `<div class="cap" id="${sc.id}-cap${i}"><span>${esc(c.text)}</span></div>`).join('\n    ');
  const js = [];
  caps.forEach((c, i) => {
    const hideAt = Math.max(c.start + 0.1, Math.round((c.end - 0.04) * 100) / 100);
    js.push(`tl.fromTo("#${sc.id}-cap${i}", { opacity: 0 }, { opacity: 1, duration: 0.1 }, ${c.start});`);
    js.push(`tl.set("#${sc.id}-cap${i}", { opacity: 0 }, ${hideAt});`);
  });
  return { html, js };
}

function faceSvg(id, opts) {
  const o = opts || {};
  const expr = o.expr || 'serious';
  const w = o.w || 360;
  const h = Math.round(w * 1.1);
  let mouth = '<path d="M64 160 H136" stroke="#2a1450" stroke-width="11" stroke-linecap="round" fill="none" />';
  if (expr === 'smile') mouth = '<path d="M62 154 Q100 184 138 154" stroke="#2a1450" stroke-width="11" stroke-linecap="round" fill="none" />';
  if (expr === 'grin') mouth = '<path d="M58 150 Q100 196 142 150 Z" fill="#2a1450" /><path d="M70 158 H130" stroke="#f7f1e3" stroke-width="7" stroke-linecap="round" />';
  return `<svg id="${id}" viewBox="0 0 200 220" width="${w}" height="${h}" aria-hidden="true">
        <rect x="24" y="10" width="152" height="190" rx="38" fill="#7c4dff" stroke="#f7f1e3" stroke-width="6" />
        <rect x="42" y="64" width="116" height="13" rx="6" fill="#2a1450" />
        <rect x="52" y="88" width="32" height="14" rx="7" fill="#ffc53d" />
        <rect x="116" y="88" width="32" height="14" rx="7" fill="#ffc53d" />
        <path d="M100 106 V130" stroke="#2a1450" stroke-width="8" stroke-linecap="round" />
        ${mouth}
        <path d="M84 190 V204 M100 190 V206 M116 190 V204" stroke="#2a1450" stroke-width="6" stroke-linecap="round" />
      </svg>`;
}

function raccoonSvg(id, opts) {
  const o = opts || {};
  const w = o.w || 140;
  const hat = !!o.hat;
  const hatSvg = hat
    ? '<path d="M40 44 Q70 2 100 44 Z" fill="#ff4d6d" stroke="#f7f1e3" stroke-width="5" /><rect x="34" y="42" width="72" height="16" rx="8" fill="#f7f1e3" /><circle cx="98" cy="14" r="11" fill="#f7f1e3" />'
    : '';
  return `<svg id="${id}" viewBox="0 0 140 150" width="${w}" height="${Math.round((w * 150) / 140)}" aria-hidden="true">
        <path d="M18 52 L26 16 L56 34 Z" fill="#7a5a3a" stroke="#f7f1e3" stroke-width="4" />
        <path d="M122 52 L114 16 L84 34 Z" fill="#7a5a3a" stroke="#f7f1e3" stroke-width="4" />
        <ellipse cx="70" cy="92" rx="56" ry="50" fill="#8b6b4a" stroke="#f7f1e3" stroke-width="5" />
        <rect x="22" y="72" width="96" height="30" rx="14" fill="#2a2018" />
        <circle cx="48" cy="87" r="10" fill="#f7f1e3" /><circle cx="92" cy="87" r="10" fill="#f7f1e3" />
        <circle cx="48" cy="87" r="4" fill="#140b20" /><circle cx="92" cy="87" r="4" fill="#140b20" />
        <ellipse cx="70" cy="114" rx="14" ry="10" fill="#2a2018" />
        <path d="M60 130 Q70 138 80 130" stroke="#2a2018" stroke-width="5" stroke-linecap="round" fill="none" />
        ${hatSvg}
      </svg>`;
}

function boomBadge() {
  return '<span class="boom">爆</span>';
}

module.exports = { COLORS, BASE_CSS, esc, tAt, tPhrase, captionsBlock, faceSvg, raccoonSvg, boomBadge };
