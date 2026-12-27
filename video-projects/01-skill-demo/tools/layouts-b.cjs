'use strict';
const { tAt, tPhrase, esc } = require('./common.cjs');

const PROMPT_DOCS = {
  s10: {
    pill: '第一段 · 画面 + 台词',
    tag: '第一段',
    lines: [
      '帮我生成一个视频，0 到 8 秒——',
      '灭霸窝在沙发上玩手机，镜头慢慢拉近，',
      '对准上半身；手机屏幕亮着圣诞壁纸，',
      '背景是温馨的居家场景，暖调，自然光影；',
      '他一边划手机一边说：“老妹在学校',
      '没一个人过圣诞节，给她发个小红包吧。”',
      '（说的话就是字幕）',
    ],
    noteLines: [7],
    tips: ['画面 + 台词', '说的话就是字幕'],
  },
  s15: {
    pill: '第二段 · 承接 + 动作',
    tag: '第二段',
    lines: [
      '承接上一幕，手机屏幕炸开金色雪花，',
      '戴着圣诞帽的小浣熊从屏幕里钻出来，',
      '扑到灭霸身上，抱着他转一圈，',
      '跳上沙发大喊：“谢谢老姐！',
      '我爱你就像老鼠爱大米！”',
    ],
    noteLines: [],
    tips: ['承接上一幕', '动作：钻出来 · 扑过来'],
  },
  s20: {
    pill: '第三段 · 情绪 + 反转',
    tag: '第三段',
    lines: [
      '灭霸扶额苦笑，慢慢坐下说：',
      '“扎啤老妹，你也是神了，',
      '给我生成一段灭霸视频。”',
      '小浣熊从身后掏出一顶圣诞帽，',
      '扣在他头上：“老姐，你就是我最好的',
      '圣诞礼物。”然后亲了他一口。',
      '（此刻的灭霸是带着笑容）',
    ],
    noteLines: [7],
    tips: ['情绪', '反转：亲了他一口'],
  },
};

function promptDoc(sc, meta) {
  const d = PROMPT_DOCS[sc.id];
  const dur = meta.duration;
  const css = `
    .pd-win { position: absolute; left: 110px; top: 144px; width: 1350px; height: 684px; background: #f7f1e3; border: 5px solid #f7f1e3; border-radius: 24px; overflow: hidden; box-shadow: 16px 16px 0 rgba(0,0,0,0.85); }
    .pd-bar { height: 66px; background: #241238; display: flex; align-items: center; padding: 0 26px; gap: 14px; }
    .pd-dot { width: 22px; height: 22px; border-radius: 50%; }
    .pd-name { margin-left: 18px; color: #d8cbe8; font-size: 32px; font-weight: 800; letter-spacing: 0.04em; }
    .pd-body { padding: 26px 48px; }
    .pd-line { font-size: 42px; font-weight: 700; line-height: 62px; color: #1c1226; white-space: nowrap; }
    .pd-line.note { font-size: 38px; font-weight: 900; color: #a3211f; }
    .pd-side { position: absolute; left: 1508px; top: 144px; width: 326px; height: 684px; }
    .pd-vtag { width: 132px; height: 318px; margin: 0 auto; background: #ffc53d; color: #140b20; border: 5px solid #140b20; border-radius: 18px; box-shadow: 12px 12px 0 rgba(0,0,0,0.85); writing-mode: vertical-rl; display: flex; align-items: center; justify-content: center; font-size: 88px; font-weight: 900; letter-spacing: 0.1em; }
    .pd-tips { margin-top: 40px; display: flex; flex-direction: column; gap: 24px; }
    .pd-tip { background: #1e1033; border: 4px solid #f7f1e3; border-radius: 16px; padding: 16px 18px; font-size: 34px; font-weight: 900; text-align: center; color: #ffc53d; line-height: 1.35; }
    .pd-pill { position: absolute; left: 110px; top: 68px; background: #ffc53d; color: #140b20; font-size: 42px; font-weight: 900; padding: 6px 26px; border-radius: 12px; }
  `;
  const linesHtml = d.lines
    .map((ln, i) => `<div class="pd-line${d.noteLines.includes(i + 1) ? ' note' : ''}" id="${sc.id}-l${i + 1}">${esc(ln)}</div>`)
    .join('\n      ');
  const body = `
    <div class="bg"></div>
    <div class="pd-pill" id="${sc.id}-pill">${esc(d.pill)}</div>
    <div class="pd-win" id="${sc.id}-win">
      <div class="pd-bar"><span class="pd-dot" style="background:#ff5a4e"></span><span class="pd-dot" style="background:#ffc53d"></span><span class="pd-dot" style="background:#3ddc97"></span><span class="pd-name">灵光 AI · 提示词</span></div>
      <div class="pd-body">
      ${linesHtml}
      </div>
    </div>
    <div class="pd-side">
      <div class="pd-vtag" id="${sc.id}-vtag">${esc(d.tag)}</div>
      <div class="pd-tips">
        <div class="pd-tip" id="${sc.id}-tip1">${esc(d.tips[0])}</div>
        <div class="pd-tip" id="${sc.id}-tip2">${esc(d.tips[1])}</div>
      </div>
    </div>`;
  const n = d.lines.length;
  const span = Math.max(1.2, dur * 0.8);
  const tl = [
    `tl.fromTo("#${sc.id}-pill", { opacity: 0, x: -36 }, { opacity: 1, x: 0, duration: 0.26, ease: "power2.out" }, 0.04);`,
    `tl.fromTo("#${sc.id}-win", { opacity: 0, x: 70 }, { opacity: 1, x: 0, duration: 0.36, ease: "power3.out" }, 0.1);`,
    `tl.fromTo("#${sc.id}-vtag", { opacity: 0, y: -40 }, { opacity: 1, y: 0, duration: 0.34, ease: "back.out(1.6)" }, 0.22);`,
    `tl.fromTo("#${sc.id}-tip1", { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: 0.3, ease: "power2.out" }, 0.36);`,
    `tl.fromTo("#${sc.id}-tip2", { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: 0.3, ease: "power2.out" }, ${tAt(meta.captions, d.tips[1], 0.9).toFixed(2)});`,
  ];
  d.lines.forEach((ln, i) => {
    const start = Math.round((0.42 + (span * i) / n) * 100) / 100;
    const durT = Math.round(Math.min(1.05, 0.3 + ln.length * 0.028) * 100) / 100;
    tl.push(`tl.fromTo("#${sc.id}-l${i + 1}", { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: ${durT}, ease: "none" }, ${start});`);
  });
  const noteId = d.noteLines[0];
  if (noteId) {
    tl.push(`tl.to("#${sc.id}-l${noteId}", { scale: 1.08, duration: 0.18, ease: "power2.out" }, ${(span + 0.35).toFixed(2)});`);
    tl.push(`tl.to("#${sc.id}-l${noteId}", { scale: 1, duration: 0.2, ease: "power2.out" }, ${(span + 0.55).toFixed(2)});`);
  }
  return { css, body, tl };
}

const HIGHLIGHTS = {
  s11: {
    pill: '第一回合 · 划重点',
    excerptTitle: '提示词节选 · 第一段',
    lines: [
      '[h1 灭霸窝在沙发上玩手机]，镜头慢慢拉近，',
      '手机屏幕亮着圣诞壁纸，背景温馨居家；',
      '他一边划手机一边说：“老妹在学校没',
      '一个人过圣诞节，[h2 给她发个小红包吧。”]',
      '[h3 暖调，自然光影]；[h2b （说的话就是字幕）]',
    ],
    rows: [
      { badge: '①', title: '人物 + 场景', desc: '谁、在哪、干什么，先写清楚' },
      { badge: '②', title: '台词 = 字幕', desc: '台词单独写一句，再补上“说的话就是字幕”' },
      { badge: '③', title: '光线 + 氛围', desc: '暖调、自然光影，决定画面有没有“AI 味”' },
    ],
    events: ['人物和场景', '台词单独', '暖调和自然光'],
    sweeps: ['灭霸窝在沙发', '给她发个小红包', '暖调，自然光影'],
    foot: '人物 / 台词 / 光线',
  },
  s16: {
    pill: '第二回合 · 划重点',
    excerptTitle: '提示词节选 · 第二段',
    lines: [
      '[h1 承接上一幕]，手机屏幕炸开[h3 金色雪花]，',
      '戴着圣诞帽的小浣熊从屏幕里[h2 钻出来]，',
      '[h2 扑到灭霸身上]，抱着他转一圈，',
      '跳上沙发大喊：“谢谢老姐！',
      '我爱你就像老鼠爱大米！”',
    ],
    rows: [
      { badge: '①', title: '接 · 承接上一幕', desc: '它才知道，要和上一镜接得上' },
      { badge: '②', title: '动 · 钻出来、扑过来', desc: '人物有动作，画面才活起来' },
      { badge: '③', title: '氛围 · 金色雪花', desc: '雪花和圣诞氛围，是给画面加滤镜' },
    ],
    events: ['承接上一幕', '钻出来', '雪花'],
    sweeps: ['承接上一幕', '钻出来', '金色雪花'],
    foot: '接 + 动 + 氛围',
  },
  s21: {
    pill: '第三回合 · 划重点',
    excerptTitle: '提示词节选 · 第三段',
    lines: [
      '灭霸[h1 扶额苦笑]，慢慢坐下说：',
      '“扎啤老妹，你也是神了，给我生成',
      '一段灭霸视频。”小浣熊掏出圣诞帽',
      '扣在他头上，[h3 亲了他一口]。',
      '他说：“老姐，你就是我最好的圣诞礼物。”',
      '[h2 （此刻的灭霸是带着笑容）]',
    ],
    rows: [
      { badge: '①', title: '情绪', desc: '扶额苦笑、笑出来，都要写出来' },
      { badge: '②', title: '表情备注', desc: '括号里补“此刻带着笑容”，不然只剩一张面无表情的紫脸' },
      { badge: '③', title: '反转', desc: '最后亲一口，是反转，也是结尾' },
    ],
    events: ['关键是情绪', '括号', '亲一口'],
    sweeps: ['扶额苦笑', '此刻的灭霸', '亲了他一口'],
    foot: '情绪写进去，紫脸才有表情',
  },
};

function renderExcerptLine(line, scId, tagMap, counter) {
  const parts = line.split(/\[(h2b|h1|h2|h3)\s+([^\]]+)\]/g);
  let out = '';
  for (let i = 0; i < parts.length; i++) {
    if (i % 2 === 0) {
      out += esc(parts[i]);
    } else {
      const kind = parts[i];
      const txt = parts[i + 1];
      i += 1;
      if (kind === 'h2b') {
        out += `<span class="hlnote">${esc(txt)}</span>`;
      } else {
        counter.n += 1;
        const sel = `${scId}-hb-${kind}`;
        if (tagMap[kind] && !tagMap[kind].includes(sel)) tagMap[kind].push(sel);
        out += `<span class="hl"><span class="hl-bar ${sel}" id="${scId}-bar-${counter.n}"></span><span class="hl-t">${esc(txt)}</span></span>`;
      }
    }
  }
  return out;
}

function highlight(sc, meta) {
  const d = HIGHLIGHTS[sc.id];
  const tagMap = { h1: [], h2: [], h3: [] };
  const counter = { n: 0 };
  const linesHtml = d.lines.map((ln) => `<div class="hl-line">${renderExcerptLine(ln, sc.id, tagMap, counter)}</div>`).join('\n        ');
  const css = `
    .hl-pill { position: absolute; left: 110px; top: 68px; background: #ffc53d; color: #140b20; font-size: 42px; font-weight: 900; padding: 6px 26px; border-radius: 12px; }
    .hl-card { position: absolute; left: 110px; top: 156px; width: 870px; height: 636px; background: #1e1033; border: 5px solid #f7f1e3; border-radius: 24px; box-shadow: 14px 14px 0 rgba(0,0,0,0.85); padding: 30px 34px; }
    .hl-ct { font-size: 32px; font-weight: 900; color: #b79cff; letter-spacing: 0.06em; margin-bottom: 22px; }
    .hl-line { font-size: 38px; font-weight: 700; line-height: 78px; color: #f7f1e3; white-space: nowrap; }
    .hl { position: relative; display: inline-block; }
    .hl-t { position: relative; }
    .hl-bar { position: absolute; left: -2px; right: -2px; bottom: 6px; height: 12px; background: #ffc53d; transform-origin: left center; }
    .hlnote { color: #ffc53d; font-weight: 900; }
    .hl-rows { position: absolute; left: 1034px; top: 156px; width: 772px; }
    .hl-row { position: relative; height: 196px; margin-bottom: 24px; background: #1e1033; border: 4px solid rgba(247,241,227,0.36); border-radius: 22px; box-shadow: 10px 10px 0 rgba(0,0,0,0.8); padding: 22px 26px; display: flex; align-items: center; gap: 24px; }
    .hl-ring { position: absolute; inset: -7px; border: 6px solid #ffc53d; border-radius: 26px; opacity: 0; }
    .hl-num { flex-shrink: 0; width: 82px; height: 82px; border-radius: 50%; background: #ffc53d; color: #140b20; font-size: 48px; font-weight: 900; display: flex; align-items: center; justify-content: center; }
    .hl-rt { font-size: 46px; font-weight: 900; line-height: 1.25; color: #f7f1e3; }
    .hl-rd { margin-top: 8px; font-size: 30px; font-weight: 700; line-height: 1.35; color: #d8cbe8; }
    .hl-foot { position: absolute; left: 110px; top: 820px; }
    .hl-foot span { display: inline-block; background: #ffc53d; color: #140b20; font-size: 42px; font-weight: 900; padding: 8px 28px; border-radius: 14px; border: 4px solid #140b20; }
  `;
  const rowsHtml = d.rows
    .map((r, i) => `<div class="hl-row" id="${sc.id}-r${i + 1}"><div class="hl-ring" id="${sc.id}-ring${i + 1}"></div><span class="hl-num">${r.badge}</span><div><div class="hl-rt">${esc(r.title)}</div><div class="hl-rd">${esc(r.desc)}</div></div></div>`)
    .join('\n      ');
  const body = `
    <div class="bg"></div>
    <div class="hl-pill" id="${sc.id}-pill">${esc(d.pill)}</div>
    <div class="hl-card" id="${sc.id}-card">
      <div class="hl-ct">${esc(d.excerptTitle)}</div>
      ${linesHtml}
    </div>
    <div class="hl-rows">
      ${rowsHtml}
    </div>
    <div class="hl-foot" id="${sc.id}-foot"><span>${esc(d.foot)}</span></div>`;
  const tl = [
    `tl.fromTo("#${sc.id}-pill", { opacity: 0, x: -36 }, { opacity: 1, x: 0, duration: 0.26, ease: "power2.out" }, 0.04);`,
    `tl.fromTo("#${sc.id}-card", { opacity: 0, x: -60 }, { opacity: 1, x: 0, duration: 0.36, ease: "power3.out" }, 0.1);`,
    `tl.fromTo("#${sc.id}-foot", { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.28, ease: "back.out(1.8)" }, 0.55);`,
  ];
  ['h1', 'h2', 'h3'].forEach((k, i) => {
    const tr = tPhrase(meta.captions, d.events[i], 0.35 + i * 2.2);
    tl.push(`tl.fromTo("#${sc.id}-r${i + 1}", { opacity: 0.34, y: 20 }, { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" }, ${tr});`);
    tl.push(`tl.fromTo("#${sc.id}-ring${i + 1}", { opacity: 0 }, { opacity: 1, duration: 0.24 }, ${(tr + 0.08).toFixed(2)});`);
    tagMap[k].forEach((sel) => {
      tl.push(`tl.fromTo(".${sel}", { scaleX: 0 }, { scaleX: 1, duration: 0.42, ease: "power2.out" }, ${(tr + 0.1).toFixed(2)});`);
    });
  });
  return { css, body, tl };
}

const SENDS = {
  s12: { pill: '第一段 · 写完了', preview: '灭霸窝在沙发上玩手机，手机亮着圣诞壁纸……', hint: '小字：点一下，等一会儿', fast: false },
  s17: { pill: '第二段 · 动作补好了', preview: '承接上一幕，手机炸开金色雪花，小浣熊钻出来……', hint: '小字：再来一次', fast: true },
  s22: { pill: '第三段 · 情绪补好了', preview: '灭霸扶额苦笑，慢慢坐下说：“扎啤老妹，你也是神了。”', hint: '小字：第三段，发送', fast: true },
};

function send(sc, meta) {
  const d = SENDS[sc.id];
  const css = `
    .sd-pill { position: absolute; left: 110px; top: 68px; background: #ffc53d; color: #140b20; font-size: 42px; font-weight: 900; padding: 6px 26px; border-radius: 12px; }
    .sd-box { position: absolute; left: 240px; top: 250px; width: 1440px; height: 272px; background: #1e1033; border: 5px solid #f7f1e3; border-radius: 24px; box-shadow: 14px 14px 0 rgba(0,0,0,0.85); padding: 36px 42px; }
    .sd-text { font-size: 42px; font-weight: 700; color: #d8cbe8; line-height: 1.5; width: 1000px; }
    .sd-btn { position: absolute; right: 36px; bottom: 34px; width: 220px; height: 92px; background: #ff4d6d; color: #ffffff; border: 4px solid #f7f1e3; border-radius: 18px; box-shadow: 8px 8px 0 rgba(0,0,0,0.85); font-size: 52px; font-weight: 900; display: flex; align-items: center; justify-content: center; }
    .sd-cursor { position: absolute; left: 1500px; top: 424px; }
    .sd-status { position: absolute; left: 240px; top: 590px; display: flex; align-items: center; gap: 22px; opacity: 0; }
    .sd-sbox { background: #241238; border: 4px solid #f7f1e3; border-radius: 18px; padding: 16px 30px; font-size: 44px; font-weight: 900; color: #ffc53d; }
    .sd-dot { width: 22px; height: 22px; border-radius: 50%; background: #ffc53d; }
    .sd-hint { position: absolute; left: 240px; top: 704px; font-size: 38px; font-weight: 700; color: #b9a8d6; }
  `;
  const body = `
    <div class="bg"></div>
    <div class="sd-pill" id="${sc.id}-pill">${esc(d.pill)}</div>
    <div class="sd-box" id="${sc.id}-box">
      <div class="sd-text">${esc(d.preview)}</div>
      <div class="sd-btn" id="${sc.id}-btn">发送</div>
    </div>
    <div class="sd-cursor" id="${sc.id}-cursor" data-layout-allow-overlap>
      <svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><path d="M8 6 L8 50 L20 38 L29 58 L39 53 L30 34 L48 32 Z" fill="#f7f1e3" stroke="#140b20" stroke-width="4" stroke-linejoin="round" /></svg>
    </div>
    <div class="sd-status" id="${sc.id}-status">
      <span class="sd-sbox">视频生成预计等待 1–3 分钟</span>
      <span class="sd-dot"></span><span class="sd-dot"></span><span class="sd-dot"></span>
    </div>
    <div class="sd-hint" id="${sc.id}-hint">${esc(d.hint)}</div>`;
  const tm = d.fast ? 0.18 : 0.26;
  const click = d.fast ? 0.5 : 0.62;
  const tl = [
    `tl.fromTo("#${sc.id}-pill", { opacity: 0, x: -36 }, { opacity: 1, x: 0, duration: 0.24, ease: "power2.out" }, 0.04);`,
    `tl.fromTo("#${sc.id}-box", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.34, ease: "power3.out" }, 0.06);`,
    `tl.fromTo("#${sc.id}-cursor", { opacity: 0, x: -240, y: 150 }, { opacity: 1, x: 0, y: 0, duration: ${tm}, ease: "power2.out" }, 0.28);`,
    `tl.to("#${sc.id}-btn", { scale: 0.9, duration: 0.07, ease: "power2.in" }, ${click});`,
    `tl.to("#${sc.id}-btn", { scale: 1, duration: 0.14, ease: "back.out(2)" }, ${(click + 0.07).toFixed(2)});`,
    `tl.fromTo("#${sc.id}-status", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.28, ease: "power2.out" }, ${(click + 0.14).toFixed(2)});`,
    `tl.fromTo("#${sc.id}-status .sd-dot", { opacity: 0.2, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.22, stagger: 0.12, ease: "back.out(2)" }, ${(click + 0.22).toFixed(2)});`,
    `tl.fromTo("#${sc.id}-hint", { opacity: 0 }, { opacity: 1, duration: 0.24 }, 0.3);`,
  ];
  return { css, body, tl };
}

const COMMENTS = {
  s14: { tag: '第一镜 · 通过', html: '一句台词，一个人，<span class="em">够了</span>', sub: '素材② 第一镜 · 完整 8 秒 · 原声' },
  s19: { tag: '第二镜 · 通过', html: '人物一<span class="em">动</span>，梗就出来了', sub: '素材③ 第二镜 · 完整 8 秒 · 原声' },
  s24: { tag: '第三镜 · 通过', html: '有<span class="em">反转</span>，才有结尾', sub: '素材④ 第三镜 · 完整 8 秒 · 原声' },
};

function comment(sc, meta) {
  const d = COMMENTS[sc.id];
  const css = `
    .cm-tag { position: absolute; left: 110px; top: 84px; background: #ffc53d; color: #140b20; font-size: 44px; font-weight: 900; padding: 8px 28px; border-radius: 14px; }
    .cm-main { position: absolute; left: 110px; top: 342px; font-size: 124px; font-weight: 900; line-height: 1.25; white-space: nowrap; text-shadow: 12px 12px 0 rgba(0,0,0,0.85); }
    .cm-main .em { color: #ffc53d; display: inline-block; }
    .cm-check { position: absolute; left: 1610px; top: 402px; width: 196px; height: 196px; border-radius: 50%; border: 9px solid #3ddc97; background: rgba(20,11,32,0.9); color: #3ddc97; font-size: 112px; font-weight: 900; display: flex; align-items: center; justify-content: center; }
    .cm-sub { position: absolute; left: 114px; top: 588px; font-size: 40px; font-weight: 700; color: #b9a8d6; }
  `;
  const body = `
    <div class="bg"></div>
    <div class="cm-tag" id="${sc.id}-tag">${esc(d.tag)}</div>
    <div class="cm-main" id="${sc.id}-main">${d.html}</div>
    <div class="cm-check" id="${sc.id}-check">✓</div>
    <div class="cm-sub" id="${sc.id}-sub">${esc(d.sub)}</div>`;
  const tl = [
    `tl.fromTo("#${sc.id}-tag", { opacity: 0, x: -40 }, { opacity: 1, x: 0, duration: 0.26, ease: "power2.out" }, 0.04);`,
    `tl.fromTo("#${sc.id}-main", { opacity: 0, scale: 0.9, y: 24 }, { opacity: 1, scale: 1, y: 0, duration: 0.32, ease: "back.out(1.6)" }, 0.12);`,
    `tl.fromTo("#${sc.id}-main .em", { scale: 0.7 }, { scale: 1.18, duration: 0.2, ease: "back.out(2.2)" }, 0.42);`,
    `tl.to("#${sc.id}-main .em", { scale: 1, duration: 0.16, ease: "power2.out" }, 0.62);`,
    `tl.fromTo("#${sc.id}-sub", { opacity: 0 }, { opacity: 1, duration: 0.24 }, 0.5);`,
    `tl.fromTo("#${sc.id}-check", { opacity: 0, scale: 2.4, rotate: -40 }, { opacity: 1, scale: 1, rotate: -8, duration: 0.24, ease: "power4.in" }, 0.72);`,
  ];
  return { css, body, tl };
}

module.exports = { promptDoc, highlight, send, comment };
