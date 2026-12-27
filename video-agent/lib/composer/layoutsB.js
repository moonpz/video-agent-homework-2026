'use strict';

const { esc, charLen, fromTo, to, activationTimes } = require('./util');

const STAMP_TEXT = { 知识科普: '记住', 微课: '下课', 小故事: '完', 广告宣传: '行动' };

function buildList(shot, ctx) {
  const { t } = ctx;
  const id = shot.id;
  const items = shot.onScreenText;
  const header = items[0] || '';
  const rows = items.slice(1, 4);
  const headFs = charLen(header) <= 8 ? 92 : 76;
  const times = activationTimes(shot, rows.length, { skipFirstCaption: true });

  const rowsHtml = rows
    .map((r, i) => {
      const rf = charLen(r) <= 8 ? 64 : charLen(r) <= 11 ? 54 : 46;
      return `<div class="ls-row" id="${id}-row-${i}" style="top:${232 + i * 216}px">
        <div class="ls-badge">0${i + 1}</div>
        <div class="ls-text" id="${id}-txt-${i}" style="font-size:${rf}px">${esc(r)}</div>
        <div class="ls-ring" id="${id}-ring-${i}"></div>
      </div>`;
    })
    .join('\n    ');

  const html = `
    <div class="ls-head" id="${id}-head">${esc(header)}</div>
    ${rowsHtml}
  `;

  const css = `
    .ls-head { position: absolute; left: 110px; top: 66px; font-size: ${headFs}px; font-weight: 900; line-height: 1.12; white-space: nowrap; }
    .ls-row { position: absolute; left: 110px; width: 1700px; height: 186px; background: ${ctx.cardBg}; border: 5px solid ${ctx.ringBorder}; border-radius: 24px; box-shadow: 12px 12px 0 ${ctx.shadow}; display: flex; align-items: center; padding: 0 44px; gap: 36px; opacity: 0.3; transform: translateX(-18px); }
    .ls-badge { flex: none; width: 110px; height: 74px; border-radius: 12px; background: ${t.accent}; color: ${t.ground}; font-size: 44px; font-weight: 900; line-height: 1; display: flex; align-items: center; justify-content: center; }
    .ls-text { font-weight: 900; line-height: 1.15; white-space: nowrap; }
    .ls-ring { position: absolute; inset: -6px; border: 6px solid ${t.accent}; border-radius: 30px; opacity: 0; pointer-events: none; }
  `;

  const tl = [];
  tl.push(fromTo(`#${id}-head`, { scale: 0.95 }, { scale: 1, duration: 0.3, ease: 'power3.out', transformOrigin: 'left center' }, 0));
  times.forEach((at, i) => {
    tl.push(to(`#${id}-row-${i}`, { opacity: 1, x: 0, duration: 0.32, ease: 'power2.out' }, at));
    tl.push(to(`#${id}-ring-${i}`, { opacity: 1, duration: 0.2 }, at));
  });
  return { html, css, tl: tl.join('\n      ') };
}

function buildCompare(shot, ctx) {
  const { t } = ctx;
  const id = shot.id;
  const items = shot.onScreenText;
  const header = items[0] || '';
  const left = items[1] || '';
  const right = items[2] || '';
  const takeaway = items[3] || '';
  const headFs = charLen(header) <= 8 ? 92 : 76;
  const f = (s) => (charLen(s) <= 4 ? 96 : charLen(s) <= 6 ? 72 : charLen(s) <= 8 ? 58 : 46);

  const html = `
    <div class="cmp-head" id="${id}-head">${esc(header)}</div>
    <div class="cmp-card cmp-l" id="${id}-left"><span id="${id}-ltxt" style="font-size:${f(left)}px">${esc(left)}</span></div>
    <div class="cmp-vs" id="${id}-vs">VS</div>
    <div class="cmp-card cmp-r" id="${id}-right"><span id="${id}-rtxt" style="font-size:${f(right)}px">${esc(right)}</span></div>
    ${takeaway ? `<div class="cmp-take" id="${id}-take">${esc(takeaway)}</div>` : ''}
  `;

  const css = `
    .cmp-head { position: absolute; left: 110px; top: 66px; font-size: ${headFs}px; font-weight: 900; line-height: 1.12; white-space: nowrap; }
    .cmp-card { position: absolute; top: 240px; width: 800px; height: 430px; background: ${ctx.cardBg}; border: 5px solid ${t.ink}; border-radius: 26px; box-shadow: 14px 14px 0 ${ctx.shadow}; display: flex; align-items: center; justify-content: center; }
    .cmp-l { left: 110px; }
    .cmp-r { left: 1010px; }
    .cmp-card span { font-weight: 900; line-height: 1.15; white-space: nowrap; text-align: center; }
    .cmp-vs { position: absolute; left: 910px; top: 398px; width: 100px; text-align: center; font-size: 64px; font-weight: 900; line-height: 1; color: ${t.accentText}; }
    .cmp-take { position: absolute; left: 110px; top: 720px; padding: 10px 30px; background: ${ctx.cardBg}; border: 4px solid ${ctx.ringBorder}; border-radius: 14px; font-size: 46px; font-weight: 900; color: ${t.accentText}; white-space: nowrap; }
  `;

  const tl = [];
  tl.push(fromTo(`#${id}-head`, { scale: 0.95 }, { scale: 1, duration: 0.3, ease: 'power3.out', transformOrigin: 'left center' }, 0));
  tl.push(fromTo(`#${id}-left`, { opacity: 0, x: -70 }, { opacity: 1, x: 0, duration: 0.34, ease: 'power3.out' }, 0.12));
  tl.push(fromTo(`#${id}-right`, { opacity: 0, x: 70 }, { opacity: 1, x: 0, duration: 0.34, ease: 'power3.out' }, 0.26));
  tl.push(fromTo(`#${id}-vs`, { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.28, ease: 'back.out(2)' }, 0.45));
  if (takeaway) tl.push(fromTo(`#${id}-take`, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.28, ease: 'power2.out' }, 0.6));
  return { html, css, tl: tl.join('\n      ') };
}

function buildEnd(shot, ctx) {
  const { t } = ctx;
  const id = shot.id;
  const items = shot.onScreenText;
  const headline = items[0] || '';
  const chips = items.slice(1, 4);
  const stamp = STAMP_TEXT[ctx.type] || '下课';
  const hf = charLen(headline) <= 10 ? 88 : charLen(headline) <= 16 ? 74 : 62;
  const landAt = Math.max(1.0, Math.round((shot.duration - 2.45) * 100) / 100);

  const chipsHtml = chips
    .map((c, i) => {
      const cf = charLen(c) <= 4 ? 62 : charLen(c) <= 6 ? 52 : 44;
      const plus = i < chips.length - 1 ? '<div class="en-plus">+</div>' : '';
      const last = i === chips.length - 1 ? ' en-last' : '';
      return `<div class="en-chip${last}" id="${id}-chip-${i}" style="font-size:${cf}px">${esc(c)}</div>${plus}`;
    })
    .join('\n      ');

  const html = `
    <div class="en-head" id="${id}-head" style="font-size:${hf}px">${esc(headline)}</div>
    <div class="en-row">
      ${chipsHtml}
    </div>
    <div class="en-stamp-wrap">
      <div class="en-stamp" id="${id}-stamp">${esc(stamp)}</div>
    </div>
  `;

  const css = `
    .en-head { position: absolute; left: 0; right: 0; top: 76px; text-align: center; font-weight: 900; line-height: 1.1; white-space: nowrap; }
    .en-row { position: absolute; left: 0; right: 0; top: 308px; display: flex; justify-content: center; align-items: center; gap: 18px; }
    .en-chip { height: 126px; padding: 0 34px; background: ${ctx.cardBg}; border: 5px solid ${t.ink}; border-radius: 18px; box-shadow: 10px 10px 0 ${ctx.shadow}; display: flex; align-items: center; justify-content: center; font-weight: 900; line-height: 1; white-space: nowrap; }
    .en-chip.en-last { color: ${t.accentText}; }
    .en-plus { font-size: 56px; font-weight: 900; line-height: 1; color: ${t.accentText}; }
    .en-stamp-wrap { position: absolute; left: 0; right: 0; top: 632px; text-align: center; }
    .en-stamp { display: inline-block; padding: 2px 62px 16px; font-size: 150px; font-weight: 900; line-height: 1.06; letter-spacing: 0.08em; color: ${t.accent}; border: 10px solid ${t.accent}; border-radius: 24px; background: ${ctx.cardBg}; box-shadow: 14px 14px 0 ${ctx.shadow}; white-space: nowrap; }
  `;

  const tl = [];
  tl.push(fromTo(`#${id}-head`, { scale: 0.95 }, { scale: 1, duration: 0.3, ease: 'power3.out' }, 0));
  chips.forEach((c, i) => {
    tl.push(fromTo(`#${id}-chip-${i}`, { opacity: 0, y: 26, scale: 0.75 }, { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: 'back.out(1.5)' }, 0.3 + i * 0.16));
  });
  if (chips.length > 1) tl.push(fromTo('.en-plus', { opacity: 0 }, { opacity: 1, duration: 0.12, stagger: 0.16 }, 0.42));
  tl.push(fromTo(`#${id}-stamp`, { opacity: 0, scale: 2.4, rotation: -22 }, { opacity: 1, scale: 1, rotation: -7, duration: 0.22, ease: 'power4.in' }, landAt));
  return { html, css, tl: tl.join('\n      ') };
}

module.exports = { buildList, buildCompare, buildEnd, STAMP_TEXT };
