'use strict';
const { tAt, tPhrase, esc, faceSvg } = require('./common.cjs');
const { MATERIALS } = require('./content.cjs');

const MAT_TEXT = {
  hook: { kicker: '素材①', head: '灭霸教棍版', note: '先看看我做的', right: ['完整播放 8 秒', '不剪辑 · 保留原声', '灵光 AI 生成'] },
  xmas1: { kicker: '素材②', head: '第一镜', note: '一句台词 · 一个镜头', right: ['完整播放 8 秒', '保留原声', '灵光 AI 生成'] },
  xmas2: { kicker: '素材③', head: '第二镜', note: '人物动起来', right: ['完整播放 8 秒', '保留原声', '灵光 AI 生成'] },
  xmas3: { kicker: '素材④', head: '第三镜', note: '有反转', right: ['完整播放 8 秒', '保留原声', '灵光 AI 生成'] },
};

function material(sc) {
  const m = MATERIALS[sc.material];
  const d = MAT_TEXT[sc.material];
  const css = `
    .mt-frame { position: absolute; left: 636px; top: 84px; width: 648px; height: 878px; border: 6px solid #f7f1e3; border-radius: 26px; overflow: hidden; background: #000000; box-shadow: 16px 16px 0 rgba(0,0,0,0.85); }
    .mt-frame video { position: absolute; left: 0; top: 0; width: 100%; height: 100%; object-fit: cover; display: block; }
    .mt-badge { position: absolute; left: 660px; top: 104px; z-index: 6; background: #ffc53d; color: #140b20; font-size: 32px; font-weight: 900; padding: 8px 18px; border-radius: 10px; border: 4px solid #140b20; }
    .mt-left { position: absolute; left: 92px; top: 282px; width: 490px; }
    .mt-kicker { font-size: 56px; font-weight: 900; color: #ffc53d; letter-spacing: 0.04em; margin-bottom: 14px; }
    .mt-head { font-size: 92px; font-weight: 900; line-height: 1.12; text-shadow: 12px 12px 0 rgba(0,0,0,0.85); }
    .mt-note { margin-top: 24px; font-size: 42px; font-weight: 800; color: #d8cbe8; line-height: 1.4; }
    .mt-pill { display: inline-block; margin-top: 32px; background: #7c4dff; border: 4px solid #f7f1e3; border-radius: 14px; padding: 10px 26px; font-size: 34px; font-weight: 900; }
    .mt-right { position: absolute; left: 1340px; top: 300px; width: 480px; text-align: right; }
    .mt-r1 { font-size: 52px; font-weight: 900; color: #ffc53d; margin-bottom: 18px; }
    .mt-r2 { font-size: 40px; font-weight: 800; color: #f7f1e3; margin-bottom: 16px; }
    .mt-r3 { font-size: 34px; font-weight: 700; color: #b9a8d6; }
  `;
  const body = `
    <div class="bg"></div>
    <div class="mt-frame" id="${sc.id}-frame">
      <video id="${sc.id}-video" class="clip" src="${esc(m.file)}" playsinline preload="auto" data-has-audio="true" data-start="0" data-duration="${m.duration}" data-track-index="0"></video>
    </div>
    <div class="mt-badge" id="${sc.id}-badge" data-layout-allow-overlap>AI 生成 · 保留原声</div>
    <div class="mt-left">
      <div class="mt-kicker" id="${sc.id}-kicker">${esc(d.kicker)}</div>
      <div class="mt-head" id="${sc.id}-head">${esc(d.head)}</div>
      <div class="mt-note" id="${sc.id}-note">${esc(d.note)}</div>
      <div class="mt-pill" id="${sc.id}-pill">完整播放 ${m.duration} 秒</div>
    </div>
    <div class="mt-right">
      <div class="mt-r1" id="${sc.id}-r1">${esc(d.right[0])}</div>
      <div class="mt-r2" id="${sc.id}-r2">${esc(d.right[1])}</div>
      <div class="mt-r3" id="${sc.id}-r3">${esc(d.right[2])}</div>
    </div>`;
  const tl = [
    `tl.fromTo("#${sc.id}-frame", { opacity: 0, x: 50, scale: 0.98 }, { opacity: 1, x: 0, scale: 1, duration: 0.36, ease: "power3.out" }, 0);`,
    `tl.fromTo("#${sc.id}-badge", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.26, ease: "back.out(2)" }, 0.22);`,
    `tl.fromTo("#${sc.id}-kicker", { opacity: 0, x: -44 }, { opacity: 1, x: 0, duration: 0.3, ease: "power2.out" }, 0.12);`,
    `tl.fromTo("#${sc.id}-head", { opacity: 0, y: 34 }, { opacity: 1, y: 0, duration: 0.36, ease: "power3.out" }, 0.2);`,
    `tl.fromTo("#${sc.id}-note", { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" }, 0.34);`,
    `tl.fromTo("#${sc.id}-pill", { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.28, ease: "back.out(1.8)" }, 0.46);`,
    `tl.fromTo("#${sc.id}-r1", { opacity: 0, x: 44 }, { opacity: 1, x: 0, duration: 0.3, ease: "power2.out" }, 0.16);`,
    `tl.fromTo("#${sc.id}-r2", { opacity: 0, x: 44 }, { opacity: 1, x: 0, duration: 0.3, ease: "power2.out" }, 0.3);`,
    `tl.fromTo("#${sc.id}-r3", { opacity: 0, x: 44 }, { opacity: 1, x: 0, duration: 0.3, ease: "power2.out" }, 0.44);`,
  ];
  return { css, body, tl };
}

function materialFinal(sc) {
  const m = MATERIALS[sc.material];
  const css = `
    .fin-title { position: absolute; left: 0; right: 0; top: 10px; text-align: center; font-size: 32px; font-weight: 800; color: #d8cbe8; letter-spacing: 0.04em; }
    .fin-frame { position: absolute; left: 644px; top: 56px; width: 632px; height: 856px; border: 4px solid #f7f1e3; border-radius: 18px; overflow: hidden; background: #000000; box-shadow: 12px 12px 0 rgba(0,0,0,0.85); }
    .fin-frame video { position: absolute; left: 0; top: 0; width: 100%; height: 100%; object-fit: cover; display: block; }
    .fin-rail { position: absolute; left: 220px; top: 936px; width: 1480px; height: 12px; border-radius: 6px; background: rgba(247,241,227,0.22); }
    .fin-fill { position: absolute; left: 0; top: 0; width: 100%; height: 100%; border-radius: 6px; background: #ffc53d; transform-origin: left center; }
    .fin-tick { position: absolute; top: -6px; width: 4px; height: 24px; background: #f7f1e3; }
    .fin-labels { position: absolute; left: 220px; top: 964px; width: 1480px; display: flex; }
    .fin-labels span { flex: 1; text-align: center; font-size: 28px; font-weight: 800; color: #b9a8d6; }
    .fin-time { position: absolute; right: 92px; top: 920px; font-size: 38px; font-weight: 900; color: #ffc53d; }
  `;
  const body = `
    <div class="bg"></div>
    <div class="fin-title" id="${sc.id}-title">完整成片 · 24 秒 · 保留原声</div>
    <div class="fin-frame" id="${sc.id}-frame">
      <video id="${sc.id}-video" class="clip" src="${esc(m.file)}" playsinline preload="auto" data-has-audio="true" data-start="0" data-duration="${m.duration}" data-track-index="0"></video>
    </div>
    <div class="fin-rail" id="${sc.id}-rail">
      <div class="fin-fill" id="${sc.id}-fill"></div>
      <div class="fin-tick" style="left:33.333%"></div>
      <div class="fin-tick" style="left:66.666%"></div>
    </div>
    <div class="fin-labels" id="${sc.id}-labels"><span>第一段 8s</span><span>第二段 8s</span><span>第三段 8s</span></div>
    <div class="fin-time" id="${sc.id}-time">00:24</div>`;
  const tl = [
    `tl.fromTo("#${sc.id}-frame", { opacity: 0, y: 34 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }, 0);`,
    `tl.fromTo("#${sc.id}-title", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.1);`,
    `tl.fromTo("#${sc.id}-fill", { scaleX: 0 }, { scaleX: 1, duration: ${m.duration}, ease: "none" }, 0.1);`,
    `tl.fromTo("#${sc.id}-labels", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.3 }, 0.2);`,
    `tl.fromTo("#${sc.id}-time", { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.2);`,
  ];
  return { css, body, tl };
}

function edit(sc, meta) {
  const caps = meta.captions;
  const css = `
    .ed-pill { position: absolute; left: 110px; top: 64px; background: #ffc53d; color: #140b20; font-size: 42px; font-weight: 900; padding: 6px 26px; border-radius: 12px; }
    .ed-export { position: absolute; left: 1500px; top: 62px; width: 310px; height: 86px; background: #ff4d6d; color: #ffffff; border: 4px solid #f7f1e3; border-radius: 16px; box-shadow: 8px 8px 0 rgba(0,0,0,0.85); font-size: 44px; font-weight: 900; display: flex; align-items: center; justify-content: center; z-index: 8; }
    .ed-bin { position: absolute; left: 110px; top: 158px; width: 1700px; height: 238px; background: #161022; border: 4px solid rgba(247,241,227,0.3); border-radius: 20px; }
    .ed-binl { position: absolute; left: 24px; top: 12px; font-size: 32px; font-weight: 800; color: #b9a8d6; }
    .ed-bin-card { position: absolute; top: 62px; width: 300px; height: 140px; background: #241238; border: 4px solid #f7f1e3; border-radius: 14px; display: flex; align-items: center; justify-content: center; font-size: 40px; font-weight: 900; }
    .ed-bc1 { left: 70px; } .ed-bc2 { left: 420px; } .ed-bc3 { left: 770px; }
    .ed-tl { position: absolute; left: 110px; top: 420px; width: 1700px; height: 400px; background: #161022; border: 4px solid rgba(247,241,227,0.3); border-radius: 20px; }
    .ed-trk { position: absolute; left: 40px; top: 18px; font-size: 30px; font-weight: 800; color: #b9a8d6; }
    .ed-slot { position: absolute; top: 64px; width: 500px; height: 92px; border: 4px dashed rgba(247,241,227,0.35); border-radius: 14px; }
    .ed-slot1 { left: 40px; } .ed-slot2 { left: 560px; } .ed-slot3 { left: 1080px; }
    .ed-blk { position: absolute; top: 64px; width: 500px; height: 92px; border: 4px solid #f7f1e3; border-radius: 14px; box-shadow: 8px 8px 0 rgba(0,0,0,0.85); display: flex; align-items: center; justify-content: center; font-size: 40px; font-weight: 900; }
    .ed-blk1 { left: 40px; background: #7c4dff; color: #ffffff; }
    .ed-blk2 { left: 560px; background: #ffc53d; color: #140b20; }
    .ed-blk3 { left: 1080px; background: #b06bff; color: #ffffff; }
    .ed-bgm { position: absolute; left: 40px; top: 190px; width: 1580px; height: 66px; background: #241238; border: 3px dashed #ffc53d; border-radius: 12px; display: flex; align-items: center; padding-left: 24px; font-size: 36px; font-weight: 900; color: #ffc53d; }
    .ed-sub { position: absolute; left: 40px; top: 276px; width: 1580px; height: 66px; background: #241238; border: 3px dashed #d8cbe8; border-radius: 12px; display: flex; align-items: center; padding-left: 24px; font-size: 36px; font-weight: 900; color: #d8cbe8; }
  `;
  const body = `
    <div class="bg"></div>
    <div class="ed-pill" id="ed-pill">剪映 · 新建项目 16:9</div>
    <div class="ed-export" id="ed-export">导出 1080P</div>
    <div class="ed-bin" id="ed-bin">
      <div class="ed-binl">素材箱</div>
      <div class="ed-bin-card ed-bc1" id="ed-bc1">第一镜 8s</div>
      <div class="ed-bin-card ed-bc2" id="ed-bc2">第二镜 8s</div>
      <div class="ed-bin-card ed-bc3" id="ed-bc3">第三镜 8s</div>
    </div>
    <div class="ed-tl" id="ed-tl">
      <div class="ed-trk">时间轴</div>
      <div class="ed-slot ed-slot1"></div>
      <div class="ed-slot ed-slot2"></div>
      <div class="ed-slot ed-slot3"></div>
      <div class="ed-blk ed-blk1" id="ed-blk1">第一镜 8s</div>
      <div class="ed-blk ed-blk2" id="ed-blk2">第二镜 8s</div>
      <div class="ed-blk ed-blk3" id="ed-blk3">第三镜 8s</div>
      <div class="ed-bgm" id="ed-bgm">圣诞 BGM · 音量 30%</div>
      <div class="ed-sub" id="ed-sub">自动字幕 · 已校对</div>
    </div>`;
  const tDrag = tAt(caps, '拖进去', 0.35);
  const tBgm = tPhrase(caps, '配乐', 3.6);
  const tSub = tPhrase(caps, '字幕', 5.8);
  const tExp = tPhrase(caps, '导出', 8.0);
  const tl = [
    `tl.fromTo("#ed-pill", { opacity: 0, x: -36 }, { opacity: 1, x: 0, duration: 0.26, ease: "power2.out" }, 0.04);`,
    `tl.fromTo("#ed-export", { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.28, ease: "back.out(1.8)" }, 0.14);`,
    `tl.fromTo("#ed-bin", { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" }, 0.06);`,
    `tl.fromTo(".ed-bin-card", { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.26, stagger: 0.1, ease: "back.out(1.6)" }, 0.16);`,
    `tl.fromTo("#ed-tl", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" }, 0.1);`,
    `tl.fromTo("#ed-blk1", { opacity: 0, x: 30, y: -264 }, { opacity: 1, x: 0, y: 0, duration: 0.36, ease: "power2.out" }, ${tDrag});`,
    `tl.fromTo("#ed-blk2", { opacity: 0, x: -140, y: -264 }, { opacity: 1, x: 0, y: 0, duration: 0.36, ease: "power2.out" }, ${(tDrag + 0.3).toFixed(2)});`,
    `tl.fromTo("#ed-blk3", { opacity: 0, x: -310, y: -264 }, { opacity: 1, x: 0, y: 0, duration: 0.36, ease: "power2.out" }, ${(tDrag + 0.6).toFixed(2)});`,
    `tl.fromTo("#ed-bgm", { opacity: 0, scaleX: 0.2 }, { opacity: 1, scaleX: 1, duration: 0.34, ease: "power2.out" }, ${tBgm});`,
    `tl.fromTo("#ed-sub", { opacity: 0, scaleX: 0.2 }, { opacity: 1, scaleX: 1, duration: 0.34, ease: "power2.out" }, ${tSub});`,
    `tl.to("#ed-export", { scale: 0.9, duration: 0.08, ease: "power2.in" }, ${tExp});`,
    `tl.to("#ed-export", { scale: 1, duration: 0.16, ease: "back.out(2)" }, ${(tExp + 0.08).toFixed(2)});`,
  ];
  return { css, body, tl };
}

function exportScene(sc) {
  const css = `
    .ex-stamp { position: absolute; left: 760px; top: 148px; width: 400px; height: 104px; background: #3ddc97; color: #140b20; border: 5px solid #f7f1e3; border-radius: 18px; box-shadow: 10px 10px 0 rgba(0,0,0,0.85); font-size: 56px; font-weight: 900; display: flex; align-items: center; justify-content: center; }
    .ex-bar { position: absolute; left: 260px; top: 324px; width: 1400px; height: 64px; background: #241238; border: 4px solid #f7f1e3; border-radius: 32px; overflow: hidden; }
    .ex-fill { position: absolute; left: 0; top: 0; width: 100%; height: 100%; background: #ffc53d; transform-origin: left center; }
    .ex-pct { position: absolute; left: 260px; top: 408px; font-size: 46px; font-weight: 900; color: #ffc53d; }
    .ex-big { position: absolute; left: 0; right: 0; top: 490px; text-align: center; font-size: 176px; font-weight: 900; text-shadow: 14px 14px 0 rgba(0,0,0,0.85); }
    .ex-big .g { color: #ffc53d; }
    .ex-sub { position: absolute; left: 0; right: 0; top: 742px; text-align: center; font-size: 44px; font-weight: 800; color: #d8cbe8; }
  `;
  const body = `
    <div class="bg"></div>
    <div class="ex-stamp" id="ex-stamp">导出成功</div>
    <div class="ex-bar" id="ex-bar"><div class="ex-fill" id="ex-fill"></div></div>
    <div class="ex-pct" id="ex-pct">100%</div>
    <div class="ex-big" id="ex-big"><span class="g">24 秒</span>，成了</div>
    <div class="ex-sub" id="ex-sub">1080P · 30fps ｜ 8 + 8 + 8 = 24</div>`;
  const tl = [
    `tl.fromTo("#ex-bar", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.28, ease: "power2.out" }, 0.06);`,
    `tl.fromTo("#ex-fill", { scaleX: 0 }, { scaleX: 1, duration: 1.05, ease: "power1.inOut" }, 0.18);`,
    `tl.fromTo("#ex-big", { opacity: 0, scale: 0.75, y: 30 }, { opacity: 1, scale: 1, y: 0, duration: 0.34, ease: "back.out(1.8)" }, 0.75);`,
    `tl.fromTo("#ex-stamp", { opacity: 0, scale: 2.2, rotate: -16 }, { opacity: 1, scale: 1, rotate: -4, duration: 0.22, ease: "power4.in" }, 1.15);`,
    `tl.fromTo("#ex-pct", { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.24, ease: "back.out(2)" }, 1.2);`,
    `tl.fromTo("#ex-sub", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.28, ease: "power2.out" }, 1.4);`,
  ];
  return { css, body, tl };
}

function formula(sc, meta) {
  const caps = meta.captions;
  const words = ['谁', '在哪', '干什么', '说什么', '什么情绪'];
  const css = `
    .fm-pill { position: absolute; left: 110px; top: 68px; background: #ffc53d; color: #140b20; font-size: 44px; font-weight: 900; padding: 6px 28px; border-radius: 12px; }
    .fm-row { position: absolute; left: 60px; top: 250px; width: 1800px; height: 170px; display: flex; align-items: center; justify-content: center; gap: 16px; }
    .fm-chip { height: 150px; background: #1e1033; border: 5px solid #f7f1e3; border-radius: 22px; box-shadow: 10px 10px 0 rgba(0,0,0,0.85); padding: 0 34px; display: flex; align-items: center; font-size: 66px; font-weight: 900; white-space: nowrap; }
    .fm-chip.hot { background: #7c4dff; color: #ffffff; border-color: #ffc53d; }
    .fm-plus { font-size: 64px; font-weight: 900; color: #ffc53d; width: 46px; text-align: center; }
    .fm-line { position: absolute; left: 0; right: 0; top: 478px; text-align: center; font-size: 112px; font-weight: 900; color: #ffc53d; text-shadow: 12px 12px 0 rgba(0,0,0,0.85); }
    .fm-badge { position: absolute; left: 0; right: 0; top: 664px; text-align: center; }
    .fm-badge span { display: inline-block; background: #7c4dff; border: 5px solid #f7f1e3; border-radius: 18px; box-shadow: 10px 10px 0 rgba(0,0,0,0.85); padding: 14px 40px; font-size: 52px; font-weight: 900; color: #ffffff; }
  `;
  const rowHtml = words
    .map((w, i) => `${i > 0 ? `<span class="fm-plus" id="fm-plus${i}">+</span>` : ''}<div class="fm-chip${i >= 3 ? ' hot' : ''}" id="fm-chip${i + 1}">${w}</div>`)
    .join('\n      ');
  const body = `
    <div class="bg"></div>
    <div class="fm-pill" id="fm-pill">所以真不难</div>
    <div class="fm-row">
      ${rowHtml}
    </div>
    <div class="fm-line" id="fm-line">一句话写清楚</div>
    <div class="fm-badge" id="fm-badge"><span>生成 8 秒 × 3 段 = 24 秒</span></div>`;
  const times = [1.1, 1.45, 1.85, tPhrase(caps, '说什么', 3.32), tPhrase(caps, '什么情绪', 4.2)];
  const tl = [
    `tl.fromTo("#fm-pill", { opacity: 0, x: -36 }, { opacity: 1, x: 0, duration: 0.26, ease: "power2.out" }, 0.04);`,
  ];
  words.forEach((w, i) => {
    const t = times[i];
    tl.push(`tl.fromTo("#fm-chip${i + 1}", { opacity: 0, y: 40, scale: 0.7 }, { opacity: 1, y: 0, scale: 1, duration: 0.28, ease: "back.out(1.8)" }, ${t});`);
    if (i > 0) tl.push(`tl.fromTo("#fm-plus${i}", { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.22, ease: "back.out(2)" }, ${Math.max(0.2, t - 0.04).toFixed(2)});`);
  });
  tl.push(`tl.fromTo("#fm-line", { opacity: 0, scale: 0.86 }, { opacity: 1, scale: 1, duration: 0.32, ease: "back.out(1.6)" }, ${tPhrase(caps, '一句话写清楚', 5.2)});`);
  tl.push(`tl.fromTo("#fm-badge", { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.3, ease: "back.out(1.6)" }, ${tAt(caps, '生成 8 秒', 6.56)});`);
  return { css, body, tl };
}

function endScene(sc) {
  const css = `
    .en-sil { position: absolute; left: 250px; top: 190px; }
    .en-big { position: absolute; left: 900px; top: 240px; font-size: 320px; font-weight: 900; color: #ffc53d; letter-spacing: 0.06em; text-shadow: 18px 18px 0 rgba(0,0,0,0.85); }
    .en-sub { position: absolute; left: 908px; top: 700px; font-size: 58px; font-weight: 900; color: #d8cbe8; letter-spacing: 0.04em; }
    .en-tag { position: absolute; left: 908px; top: 790px; display: inline-block; background: #7c4dff; border: 4px solid #f7f1e3; border-radius: 14px; padding: 10px 28px; font-size: 36px; font-weight: 900; color: #ffffff; }
  `;
  const body = `
    <div class="bg"></div>
    <div class="en-sil" id="en-sil">
      <svg viewBox="0 0 380 380" width="580" height="580" aria-hidden="true" data-layout-allow-overflow>
        <g class="en-stick" id="en-stick">
          <rect x="296" y="44" width="16" height="270" rx="8" fill="#ffc53d" stroke="#f7f1e3" stroke-width="5" />
          <circle cx="304" cy="44" r="16" fill="#ff4d6d" stroke="#f7f1e3" stroke-width="5" />
        </g>
        <rect x="44" y="96" width="176" height="212" rx="48" fill="#7c4dff" stroke="#f7f1e3" stroke-width="7" />
        <rect x="66" y="158" width="44" height="18" rx="9" fill="#ffc53d" />
        <rect x="138" y="158" width="44" height="18" rx="9" fill="#ffc53d" />
        <path d="M88 236 H172" stroke="#2a1450" stroke-width="14" stroke-linecap="round" />
        <path d="M118 276 V298 M140 276 V302 M162 276 V298" stroke="#2a1450" stroke-width="9" stroke-linecap="round" />
        <rect x="206" y="196" width="112" height="42" rx="21" fill="#7c4dff" stroke="#f7f1e3" stroke-width="6" />
      </svg>
    </div>
    <div class="en-big" id="en-big">下课</div>
    <div class="en-sub" id="en-sub">用灭霸做灭霸视频</div>
    <div class="en-tag" id="en-tag">AI 梗科普 · 全流程完结</div>`;
  const tl = [
    `tl.fromTo("#en-sil", { opacity: 0, x: -90 }, { opacity: 1, x: 0, duration: 0.36, ease: "power3.out" }, 0.06);`,
    `tl.fromTo("#en-stick", { rotation: -34, svgOrigin: "304 250" }, { rotation: 6, svgOrigin: "304 250", duration: 0.24, ease: "power3.out" }, 0.48);`,
    `tl.fromTo("#en-big", { opacity: 0, scale: 1.8 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2)" }, 0.56);`,
    `tl.fromTo("#en-sub", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" }, 0.95);`,
    `tl.fromTo("#en-tag", { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.26, ease: "back.out(1.8)" }, 1.15);`,
  ];
  return { css, body, tl };
}

module.exports = { material, materialFinal, edit, exportScene, formula, endScene };
