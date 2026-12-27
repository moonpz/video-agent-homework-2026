'use strict';

const { esc, withAlpha, charLen, splitLines, fromTo, to, activationTimes } = require('./util');

const STEPS_ICONS = (t) => [
  `<svg viewBox="0 0 170 130" width="170" height="130"><rect x="8" y="8" width="154" height="92" rx="20" fill="${t.support}"/><rect x="30" y="34" width="104" height="12" rx="6" fill="#ffffff"/><rect x="30" y="60" width="64" height="12" rx="6" fill="#ffffff" opacity="0.75"/><path d="M44 98 L44 124 L82 98 Z" fill="${t.support}"/></svg>`,
  `<svg viewBox="0 0 170 130" width="170" height="130"><rect x="8" y="16" width="154" height="104" rx="18" fill="${t.support}"/><polygon points="66,44 66,92 106,68" fill="#ffffff"/><rect x="108" y="0" width="54" height="32" rx="9" fill="${t.accent}"/></svg>`,
  `<svg viewBox="0 0 170 130" width="170" height="130"><rect x="10" y="14" width="150" height="24" rx="12" fill="${t.support}"/><rect x="34" y="54" width="126" height="24" rx="12" fill="${t.accent}"/><rect x="20" y="94" width="140" height="24" rx="12" fill="${t.support}"/></svg>`,
];

function buildHook(shot, ctx) {
  const { t } = ctx;
  const id = shot.id;
  const items = shot.onScreenText;
  const title = items[0] || '';
  const kicker = items[1] || '';
  const cards = items.slice(2, 4);
  const lines = splitLines(title, 2);
  const maxLen = Math.max(1, ...lines.map(charLen));
  const fs = maxLen <= 5 ? 164 : maxLen <= 6 ? 148 : maxLen <= 7 ? 132 : 122;
  const titleTop = 206;
  const titleH = lines.length * Math.round(fs * 1.04);
  const barTop = titleTop + titleH + 24;

  const cardsHtml = cards
    .map((c, i) => {
      const cf = Math.max(34, Math.min(64, Math.floor(500 / Math.max(1, charLen(c)))));
      return `<div class="hk-card" id="${id}-card-${i}" style="top:${170 + i * 262}px;font-size:${cf}px"><span>${esc(c)}</span></div>`;
    })
    .join('\n    ');

  const html = `
    <div class="hk-kicker" id="${id}-kicker">${esc(kicker)}</div>
    <div class="hk-title" id="${id}-title">${lines.map(esc).join('<br/>')}</div>
    <div class="hk-bar" id="${id}-bar" style="top:${barTop}px"></div>
    ${cardsHtml}
    ${
      cards.length === 0
        ? `<div class="hk-figure" id="${id}-figure"><span>?</span></div>`
        : ''
    }
  `;

  const css = `
    .hk-kicker { position: absolute; left: 110px; top: 132px; font-size: 42px; font-weight: 800; line-height: 1.2; color: ${t.accentText}; letter-spacing: 0.04em; white-space: nowrap; }
    .hk-title { position: absolute; left: 110px; top: ${titleTop}px; width: 1060px; font-size: ${fs}px; font-weight: 900; line-height: 1.04; white-space: nowrap; }
    .hk-bar { position: absolute; left: 110px; width: 340px; height: 22px; border-radius: 11px; background: ${t.support}; }
    .hk-card { position: absolute; left: 1230px; width: 560px; height: 230px; background: ${ctx.cardBg}; border: 5px solid ${t.ink}; border-radius: 22px; box-shadow: 14px 14px 0 ${ctx.shadow}; display: flex; align-items: center; justify-content: center; font-weight: 900; white-space: nowrap; }
    .hk-figure { position: absolute; left: 1300px; top: 250px; width: 440px; height: 440px; border-radius: 50%; background: ${withAlpha(t.support, 0.22)}; border: 8px solid ${t.support}; display: flex; align-items: center; justify-content: center; }
    .hk-figure span { font-size: 240px; font-weight: 900; line-height: 1; color: ${t.accentText}; }
  `;

  const tl = [];
  tl.push(fromTo(`#${id}-title`, { scale: 0.94 }, { scale: 1, duration: 0.32, ease: 'power3.out', transformOrigin: 'left center' }, 0));
  if (kicker) tl.push(fromTo(`#${id}-kicker`, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' }, 0.04));
  tl.push(fromTo(`#${id}-bar`, { scaleX: 0 }, { scaleX: 1, duration: 0.3, ease: 'power3.out', transformOrigin: 'left center' }, 0.18));
  cards.forEach((c, i) => {
    tl.push(fromTo(`#${id}-card-${i}`, { opacity: 0, y: 300, rotation: i % 2 ? 4 : -4 }, { opacity: 1, y: 0, rotation: i % 2 ? 2 : -2, duration: 0.46, ease: 'back.out(1.3)' }, 0.12 + i * 0.16));
  });
  if (cards.length === 0) {
    tl.push(fromTo(`#${id}-figure`, { scale: 0.82 }, { scale: 1, duration: 0.42, ease: 'back.out(1.4)' }, 0.12));
  }
  return { html, css, tl: tl.join('\n      ') };
}

function buildSteps(shot, ctx) {
  const { t } = ctx;
  const id = shot.id;
  const items = shot.onScreenText;
  const header = items[0] || '';
  const names = items.slice(1, 4);
  while (names.length < 3) names.push('');
  const headFs = charLen(header) <= 8 ? 100 : 80;
  const icons = STEPS_ICONS(t);
  const times = activationTimes(shot, 3, { skipFirstCaption: true });

  const modsHtml = names
    .map((name, i) => {
      const nf = charLen(name) <= 5 ? 62 : charLen(name) <= 7 ? 52 : 42;
      return `<div class="st-mod" id="${id}-mod-${i}">
        <div class="st-num">0${i + 1}</div>
        <div class="st-ico">${icons[i]}</div>
        <div class="st-name" id="${id}-name-${i}" style="font-size:${nf}px">${esc(name)}</div>
        <div class="st-ring" id="${id}-ring-${i}"></div>
      </div>`;
    })
    .join('\n    ');

  const html = `
    <div class="st-head" id="${id}-head">${esc(header)}</div>
    <div class="st-row">
    ${modsHtml}
    </div>
  `;

  const css = `
    .st-head { position: absolute; left: 110px; top: 70px; font-size: ${headFs}px; font-weight: 900; line-height: 1.12; white-space: nowrap; }
    .st-row { position: absolute; left: 110px; top: 326px; width: 1700px; display: flex; justify-content: space-between; }
    .st-mod { position: relative; width: 524px; height: 432px; background: ${ctx.cardBg}; border: 5px solid ${ctx.ringBorder}; border-radius: 26px; box-shadow: 14px 14px 0 ${ctx.shadow}; display: flex; flex-direction: column; align-items: center; padding-top: 44px; opacity: 0.3; transform: translateY(14px); }
    .st-num { position: absolute; left: 24px; top: 18px; font-size: 40px; font-weight: 900; line-height: 1; color: ${t.accentText}; letter-spacing: 0.04em; }
    .st-ico { height: 132px; display: flex; align-items: center; justify-content: center; }
    .st-name { margin-top: 28px; font-weight: 900; line-height: 1.16; white-space: nowrap; padding: 0 14px; }
    .st-ring { position: absolute; inset: -6px; border: 6px solid ${t.accent}; border-radius: 30px; opacity: 0; pointer-events: none; }
  `;

  const tl = [];
  tl.push(fromTo(`#${id}-head`, { scale: 0.95 }, { scale: 1, duration: 0.3, ease: 'power3.out', transformOrigin: 'left center' }, 0));
  times.forEach((at, i) => {
    tl.push(to(`#${id}-mod-${i}`, { opacity: 1, y: 0, duration: 0.32, ease: 'power2.out' }, at));
    tl.push(to(`#${id}-ring-${i}`, { opacity: 1, duration: 0.2 }, at));
  });
  return { html, css, tl: tl.join('\n      ') };
}

function buildStat(shot, ctx) {
  const { t } = ctx;
  const id = shot.id;
  const items = shot.onScreenText;
  const hero = items[0] || '';
  const cards = items.slice(1, 3);
  const tag = items[3] || '';
  const lines = splitLines(hero, 2);
  const maxLen = Math.max(1, ...lines.map(charLen));
  const heroFs = Math.max(84, Math.min(maxLen <= 4 ? 190 : maxLen <= 6 ? 160 : maxLen <= 8 ? 132 : 112, Math.floor(900 / maxLen)));

  const cardsHtml = cards
    .map((c, i) => {
      const cf = Math.max(36, Math.min(64, Math.floor(620 / Math.max(1, charLen(c)))));
      return `<div class="stt-card" id="${id}-card-${i}" style="top:${190 + i * 244}px;font-size:${cf}px"><span>${esc(c)}</span></div>`;
    })
    .join('\n    ');
  const barCells = Array.from({ length: 8 }, () => '<i></i>').join('');

  const html = `
    <div class="stt-hero" id="${id}-hero">${lines.map(esc).join('<br/>')}</div>
    ${cardsHtml}
    ${tag ? `<div class="stt-tag" id="${id}-tag">${esc(tag)}</div>` : ''}
    <div class="stt-bar" id="${id}-bar">${barCells}</div>
  `;

  const css = `
    .stt-hero { position: absolute; left: 110px; top: 186px; width: 900px; font-size: ${heroFs}px; font-weight: 900; line-height: 1.06; color: ${t.accent}; white-space: nowrap; }
    .stt-card { position: absolute; left: 1100px; width: 710px; height: 214px; background: ${ctx.cardBg}; border: 5px solid ${t.ink}; border-radius: 22px; box-shadow: 12px 12px 0 ${ctx.shadow}; display: flex; align-items: center; justify-content: center; font-weight: 900; white-space: nowrap; }
    .stt-tag { position: absolute; left: 110px; top: 672px; padding: 10px 30px; background: ${ctx.cardBg}; border: 4px solid ${ctx.ringBorder}; border-radius: 14px; font-size: 44px; font-weight: 900; color: ${t.accentText}; white-space: nowrap; }
    .stt-bar { position: absolute; left: 110px; top: 772px; width: 1700px; height: 84px; display: flex; gap: 10px; }
    .stt-bar i { flex: 1; border-radius: 12px; background: ${withAlpha(t.ink, 0.1)}; border: 3px solid ${withAlpha(t.ink, 0.22)}; }
    .stt-bar i:nth-child(1), .stt-bar i:nth-child(2) { background: ${t.accent}; border-color: ${t.accent}; }
  `;

  const tl = [];
  tl.push(fromTo(`#${id}-hero`, { scale: 0.92 }, { scale: 1, duration: 0.3, ease: 'power3.out', transformOrigin: 'left center' }, 0));
  cards.forEach((c, i) => {
    tl.push(fromTo(`#${id}-card-${i}`, { opacity: 0, x: 60 }, { opacity: 1, x: 0, duration: 0.34, ease: 'power3.out' }, 0.32 + i * 0.2));
  });
  if (tag) tl.push(fromTo(`#${id}-tag`, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.28, ease: 'power2.out' }, 0.72));
  tl.push(fromTo(`#${id}-bar`, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' }, 0.42));
  return { html, css, tl: tl.join('\n      ') };
}

function buildQuote(shot, ctx) {
  const { t } = ctx;
  const id = shot.id;
  const items = shot.onScreenText;
  const q = items[0] || '';
  const tag = items[1] || '';
  const lines = splitLines(q, 2);
  const maxLen = Math.max(1, ...lines.map(charLen));
  const fs = Math.max(72, Math.min(148, Math.floor(1500 / maxLen)));
  const barH = Math.round(lines.length * fs * 1.08);
  const tagTop = 270 + barH + 46;

  const html = `
    <div class="qt-bar" id="${id}-bar"></div>
    <div class="qt-text" id="${id}-text">${lines.map(esc).join('<br/>')}</div>
    ${tag ? `<div class="qt-tag" id="${id}-tag" style="top:${tagTop}px">${esc(tag)}</div>` : ''}
  `;

  const css = `
    .qt-bar { position: absolute; left: 140px; top: 286px; width: 16px; height: ${barH}px; border-radius: 8px; background: ${t.accent}; }
    .qt-text { position: absolute; left: 200px; top: 270px; width: 1600px; font-size: ${fs}px; font-weight: 900; line-height: 1.08; white-space: nowrap; }
    .qt-tag { position: absolute; left: 200px; padding: 10px 28px; background: ${ctx.cardBg}; border: 4px solid ${ctx.ringBorder}; border-radius: 14px; font-size: 44px; font-weight: 900; color: ${t.accentText}; white-space: nowrap; }
  `;

  const tl = [];
  tl.push(fromTo(`#${id}-text`, { scale: 0.97, y: 18 }, { scale: 1, y: 0, duration: 0.34, ease: 'power3.out', transformOrigin: 'left center' }, 0));
  tl.push(fromTo(`#${id}-bar`, { scaleY: 0 }, { scaleY: 1, duration: 0.36, ease: 'power2.out', transformOrigin: 'top center' }, 0.06));
  if (tag) tl.push(fromTo(`#${id}-tag`, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.28, ease: 'power2.out' }, 0.32));
  return { html, css, tl: tl.join('\n      ') };
}

module.exports = { buildHook, buildSteps, buildStat, buildQuote };
