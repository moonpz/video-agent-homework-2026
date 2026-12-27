'use strict';
const { tAt, tPhrase, faceSvg, raccoonSvg, esc } = require('./common.cjs');

function hookMarvel(sc, meta) {
  const caps = meta.captions;
  const css = `
    .s01-kicker { position: absolute; left: 112px; top: 130px; font-size: 42px; font-weight: 800; color: #b79cff; letter-spacing: 0.06em; }
    .s01-title { position: absolute; left: 104px; top: 190px; font-size: 230px; font-weight: 900; line-height: 1; letter-spacing: 0.02em; text-shadow: 14px 14px 0 rgba(0,0,0,0.85); }
    .s01-bar { position: absolute; left: 116px; top: 462px; width: 360px; height: 24px; background: #7c4dff; transform-origin: left center; }
    .s01-sub { position: absolute; left: 112px; top: 530px; width: 900px; font-size: 62px; font-weight: 900; line-height: 1.5; }
    .s01-sub .hl { color: #ffc53d; }
    .s01-foot { position: absolute; left: 112px; top: 834px; background: #ffc53d; color: #140b20; font-size: 44px; font-weight: 900; padding: 10px 30px; border-radius: 14px; border: 4px solid #140b20; }
    .s01-card { position: absolute; left: 1170px; top: 96px; width: 650px; height: 800px; background: #1e1033; border: 6px solid #f7f1e3; border-radius: 30px; box-shadow: 18px 18px 0 rgba(0,0,0,0.85); }
    .s01-face { position: absolute; left: 125px; top: 42px; }
    .s01-glove { position: absolute; left: 175px; top: 498px; }
    .s01-gem { transform-origin: center center; }
    .s01-glabel { position: absolute; left: 0; right: 0; top: 692px; text-align: center; font-size: 40px; font-weight: 800; color: #d8cbe8; }
    .s01-glabel b { color: #ffc53d; }
  `;
  const gems = ['#ff4d6d', '#ff8a3d', '#ffc53d', '#3ddc97', '#4da3ff', '#b06bff']
    .map((c, i) => `<circle class="s01-gem" cx="${34 + i * 29}" cy="92" r="12" fill="${c}" stroke="#f7f1e3" stroke-width="3" />`)
    .join('');
  const body = `
    <div class="bg"></div>
    <div class="s01-kicker" id="s01-kicker">漫威宇宙 · 终极反派</div>
    <div class="s01-title" id="s01-title">灭霸</div>
    <div class="s01-bar" id="s01-bar"></div>
    <div class="s01-sub" id="s01-sub">戴着<span class="hl">无限手套</span>，<br />一个响指，<span class="hl">毁灭宇宙</span>。</div>
    <div class="s01-foot" id="s01-foot">他本来高高在上</div>
    <div class="s01-card" id="s01-card">
      <div class="s01-face">${faceSvg('s01-face-svg', { w: 400, expr: 'serious' })}</div>
      <div class="s01-glove">
        <svg viewBox="0 0 240 160" width="300" height="200" aria-hidden="true">
          <rect x="58" y="22" width="26" height="56" rx="13" fill="#ffc53d" stroke="#f7f1e3" stroke-width="4" />
          <rect x="90" y="10" width="26" height="68" rx="13" fill="#ffc53d" stroke="#f7f1e3" stroke-width="4" />
          <rect x="122" y="10" width="26" height="68" rx="13" fill="#ffc53d" stroke="#f7f1e3" stroke-width="4" />
          <rect x="154" y="22" width="26" height="56" rx="13" fill="#ffc53d" stroke="#f7f1e3" stroke-width="4" />
          <rect x="34" y="66" width="172" height="72" rx="26" fill="#ffc53d" stroke="#f7f1e3" stroke-width="4" />
          ${gems}
        </svg>
      </div>
      <div class="s01-glabel" id="s01-glabel">无限手套 · <b>一个响指</b></div>
    </div>
    <div class="s01-slash" style="display:none"></div>`;
  const tl = [
    `tl.fromTo("#s01-kicker", { opacity: 0, x: -40 }, { opacity: 1, x: 0, duration: 0.3, ease: "power2.out" }, 0.05);`,
    `tl.fromTo("#s01-title", { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.36, ease: "back.out(1.4)" }, 0.12);`,
    `tl.fromTo("#s01-bar", { scaleX: 0 }, { scaleX: 1, duration: 0.3, ease: "power3.out" }, 0.3);`,
    `tl.fromTo("#s01-sub", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.36, ease: "power2.out" }, 0.42);`,
    `tl.fromTo("#s01-card", { opacity: 0, x: 90, rotate: 2 }, { opacity: 1, x: 0, rotate: 0, duration: 0.46, ease: "power3.out" }, 0.1);`,
    `tl.fromTo(".s01-gem", { opacity: 0.18, scale: 0.5 }, { opacity: 1, scale: 1, duration: 0.24, stagger: 0.42, ease: "back.out(2)" }, 1.7);`,
    `tl.fromTo("#s01-glabel", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" }, 4.15);`,
    `tl.fromTo("#s01-foot", { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(1.8)" }, ${tAt(caps, '一个响指', 4.3)});`,
  ];
  return { css, body, tl };
}

function memeJianguo(sc, meta) {
  const caps = meta.captions;
  const css = `
    .s02-kicker { position: absolute; left: 112px; top: 62px; font-size: 42px; font-weight: 800; color: #b79cff; letter-spacing: 0.06em; }
    .s02-title { position: absolute; left: 108px; top: 122px; font-size: 74px; font-weight: 900; text-shadow: 8px 8px 0 rgba(0,0,0,0.85); }
    .s02-title .hl { color: #ffc53d; }
    .s02-board { position: absolute; left: 112px; top: 258px; width: 760px; height: 360px; background: #173a2c; border: 14px solid #8a5a2b; border-radius: 12px; box-shadow: 14px 14px 0 rgba(0,0,0,0.85); padding: 34px 40px; }
    .s02-bk { font-size: 36px; font-weight: 800; color: #ffc53d; letter-spacing: 0.12em; margin-bottom: 22px; }
    .s02-bq { font-size: 54px; font-weight: 900; line-height: 1.45; color: #f7f1e3; }
    .s02-bubble { position: absolute; left: 930px; top: 300px; width: 560px; background: #f7f1e3; color: #140b20; border-radius: 26px; padding: 28px 34px; font-size: 64px; font-weight: 900; line-height: 1.3; box-shadow: 12px 12px 0 rgba(0,0,0,0.85); }
    .s02-bubble .hot { color: #e02f2f; }
    .s02-bubble-tail { position: absolute; left: 880px; top: 400px; width: 0; height: 0; border-top: 22px solid transparent; border-bottom: 22px solid transparent; border-right: 54px solid #f7f1e3; }
    .s02-bub-cap { position: absolute; left: 934px; top: 520px; font-size: 36px; font-weight: 800; color: #d8cbe8; }
    .s02-meme { position: absolute; left: 112px; top: 676px; width: 1700px; text-align: center; font-size: 104px; font-weight: 900; color: #ffc53d; letter-spacing: 0.02em; text-shadow: 10px 10px 0 rgba(0,0,0,0.85); }
    .s02-seal { position: absolute; left: 1560px; top: 660px; width: 240px; height: 104px; border: 8px solid #ff5a4e; border-radius: 16px; background: rgba(20,11,32,0.92); color: #ff5a4e; font-size: 54px; font-weight: 900; display: flex; align-items: center; justify-content: center; letter-spacing: 0.04em; transform: rotate(-8deg); }
  `;
  const body = `
    <div class="bg"></div>
    <div class="s02-kicker" id="s02-kicker">现象 · 一个谐音梗</div>
    <div class="s02-title" id="s02-title">高高在上的霸主，被一句<span class="hl">谐音梗</span>带火</div>
    <div class="s02-board" id="s02-board">
      <div class="s02-bk">语文课 · 经典名场面</div>
      <div class="s02-bq">老师：灭霸的爸爸<br />叫什么名字？</div>
    </div>
    <div class="s02-bubble-tail" id="s02-tail"></div>
    <div class="s02-bubble" id="s02-bubble">你爸叫<span class="hot">灭建国</span>！</div>
    <div class="s02-bub-cap" id="s02-bubcap">全班哄堂大笑 · 灭霸当场愣住</div>
    <div class="s02-meme" id="s02-meme">灭霸的霸爸爸是灭建国</div>
    <div class="s02-seal" id="s02-seal">全网爆火</div>`;
  const t = tPhrase(caps, '灭霸的霸爸爸', 3.4);
  const tl = [
    `tl.fromTo("#s02-kicker", { opacity: 0, x: -36 }, { opacity: 1, x: 0, duration: 0.28, ease: "power2.out" }, 0.04);`,
    `tl.fromTo("#s02-title", { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.34, ease: "power2.out" }, 0.12);`,
    `tl.fromTo("#s02-board", { opacity: 0, y: 50, rotate: -1.5 }, { opacity: 1, y: 0, rotate: 0, duration: 0.42, ease: "back.out(1.2)" }, 0.2);`,
    `tl.fromTo("#s02-bubble", { opacity: 0, scale: 0.5, x: -40 }, { opacity: 1, scale: 1, x: 0, duration: 0.3, ease: "back.out(2)" }, ${t.toFixed(2)});`,
    `tl.fromTo("#s02-tail", { opacity: 0 }, { opacity: 1, duration: 0.14 }, ${(t + 0.08).toFixed(2)});`,
    `tl.fromTo("#s02-bubcap", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.24 }, ${(t + 0.3).toFixed(2)});`,
    `tl.fromTo("#s02-bubble", { rotate: -3 }, { rotate: 0, duration: 0.16, ease: "power2.out" }, ${(t + 0.36).toFixed(2)});`,
    `tl.fromTo("#s02-meme", { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.32, ease: "back.out(2)" }, ${(t + 0.5).toFixed(2)});`,
    `tl.to("#s02-meme", { x: -12, duration: 0.09, ease: "power2.inOut" }, ${(t + 0.95).toFixed(2)});`,
    `tl.to("#s02-meme", { x: 12, duration: 0.09, ease: "power2.inOut" }, ${(t + 1.04).toFixed(2)});`,
    `tl.to("#s02-meme", { x: 0, duration: 0.09, ease: "power2.inOut" }, ${(t + 1.13).toFixed(2)});`,
    `tl.fromTo("#s02-seal", { opacity: 0, scale: 2.2, rotate: -20 }, { opacity: 1, scale: 1, rotate: -8, duration: 0.22, ease: "power4.in" }, ${tPhrase(caps, '彻底带火', t + 2.6).toFixed(2)});`,
  ];
  return { css, body, tl };
}

function smallTheaters(sc, meta) {
  const caps = meta.captions;
  const icons = {
    kitchen: `<svg viewBox="0 0 200 160" width="200" height="160" aria-hidden="true">
      <rect x="38" y="62" width="124" height="74" rx="16" fill="#ffc53d" stroke="#f7f1e3" stroke-width="5" />
      <rect x="24" y="52" width="152" height="18" rx="9" fill="#f7f1e3" />
      <path d="M154 44 L188 18" stroke="#f7f1e3" stroke-width="10" stroke-linecap="round" />
      <path d="M66 36 Q58 20 70 10 M100 36 Q92 20 104 10 M134 36 Q126 20 138 10" stroke="#d8cbe8" stroke-width="7" stroke-linecap="round" fill="none" />
    </svg>`,
    classroom: `<svg viewBox="0 0 200 160" width="200" height="160" aria-hidden="true">
      <rect x="24" y="26" width="152" height="102" rx="10" fill="#173a2c" stroke="#8a5a2b" stroke-width="10" />
      <path d="M46 62 H150 M46 86 H126" stroke="#f7f1e3" stroke-width="8" stroke-linecap="round" />
      <path d="M160 128 L188 108" stroke="#ffc53d" stroke-width="10" stroke-linecap="round" />
    </svg>`,
    dorm: `<svg viewBox="0 0 200 160" width="200" height="160" aria-hidden="true">
      <rect x="44" y="16" width="112" height="132" rx="8" fill="#3a2560" stroke="#f7f1e3" stroke-width="5" />
      <rect x="62" y="36" width="28" height="24" fill="#ffc53d" /><rect x="110" y="36" width="28" height="24" fill="#ffc53d" />
      <rect x="62" y="76" width="28" height="24" fill="#ffc53d" /><rect x="110" y="76" width="28" height="24" fill="#b79cff" />
      <rect x="86" y="114" width="28" height="34" fill="#241238" stroke="#f7f1e3" stroke-width="4" />
    </svg>`,
    family: `<svg viewBox="0 0 200 160" width="200" height="160" aria-hidden="true">
      <rect x="26" y="24" width="92" height="112" rx="22" fill="#7c4dff" stroke="#f7f1e3" stroke-width="5" />
      <rect x="44" y="58" width="22" height="10" rx="5" fill="#ffc53d" /><rect x="78" y="58" width="22" height="10" rx="5" fill="#ffc53d" />
      <path d="M48 98 H96" stroke="#2a1450" stroke-width="8" stroke-linecap="round" />
      <circle cx="144" cy="96" r="38" fill="#8b6b4a" stroke="#f7f1e3" stroke-width="5" />
      <path d="M114 74 L120 52 L138 66 Z" fill="#7a5a3a" /><path d="M174 74 L168 52 L150 66 Z" fill="#7a5a3a" />
      <rect x="116" y="84" width="56" height="18" rx="9" fill="#2a2018" />
      <circle cx="130" cy="93" r="6" fill="#f7f1e3" /><circle cx="158" cy="93" r="6" fill="#f7f1e3" />
    </svg>`,
  };
  const cards = [
    { name: '厨房版', views: '128w+ 播放', icon: icons.kitchen },
    { name: '教室版', views: '96w+ 播放', icon: icons.classroom },
    { name: '宿舍版', views: '73w+ 播放', icon: icons.dorm },
    { name: '父子版', views: '152w+ 播放', icon: icons.family },
  ];
  const css = `
    .s03-kicker { position: absolute; left: 112px; top: 64px; font-size: 42px; font-weight: 800; color: #b79cff; letter-spacing: 0.06em; }
    .s03-title { position: absolute; left: 108px; top: 122px; font-size: 98px; font-weight: 900; text-shadow: 10px 10px 0 rgba(0,0,0,0.85); }
    .s03-title .hl { color: #ffc53d; }
    .s03-row { position: absolute; left: 110px; top: 288px; width: 1700px; display: flex; gap: 28px; }
    .s03-card { position: relative; width: 404px; height: 466px; background: #1e1033; border: 5px solid #f7f1e3; border-radius: 24px; box-shadow: 14px 14px 0 rgba(0,0,0,0.85); padding: 24px 26px; }
    .s03-icon { height: 200px; display: flex; align-items: center; justify-content: center; }
    .s03-name { margin-top: 16px; font-size: 68px; font-weight: 900; }
    .s03-views { margin-top: 10px; font-size: 32px; font-weight: 700; color: #b9a8d6; }
    .s03-card .boom { position: absolute; right: 18px; top: 16px; width: 72px; height: 72px; border-radius: 50%; background: #ff5a4e; border: 4px solid #f7f1e3; color: #fff; font-size: 38px; font-weight: 900; display: flex; align-items: center; justify-content: center; }
    .s03-foot { position: absolute; left: 0; right: 0; top: 792px; text-align: center; }
    .s03-foot span { display: inline-block; background: #ffc53d; color: #140b20; font-size: 46px; font-weight: 900; padding: 10px 34px; border-radius: 14px; border: 4px solid #140b20; }
  `;
  const t = tAt(caps, '各种灭霸', 0.35);
  const body = `
    <div class="bg"></div>
    <div class="s03-kicker" id="s03-kicker">现象 · 一个梗带火一个宇宙</div>
    <div class="s03-title" id="s03-title">各种灭霸小剧场 <span class="hl">全网出道</span></div>
    <div class="s03-row">
      ${cards.map((c, i) => `<div class="s03-card" id="s03-card${i + 1}"><div class="s03-icon">${c.icon}</div><div class="s03-name">${esc(c.name)}</div><div class="s03-views">${esc(c.views)}</div>${'<span class="boom">爆</span>'}</div>`).join('\n      ')}
    </div>
    <div class="s03-foot" id="s03-foot"><span>一个比一个离谱 · 刷都刷不完</span></div>`;
  const tl = [
    `tl.fromTo("#s03-kicker", { opacity: 0, x: -36 }, { opacity: 1, x: 0, duration: 0.28, ease: "power2.out" }, 0.04);`,
    `tl.fromTo("#s03-title", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.34, ease: "power2.out" }, 0.12);`,
    `tl.fromTo(".s03-card", { opacity: 0, y: 200, rotate: 3 }, { opacity: 1, y: 0, rotate: 0, duration: 0.42, stagger: 0.18, ease: "back.out(1.4)" }, ${t});`,
    `tl.fromTo(".s03-card .boom", { scale: 0 }, { scale: 1, duration: 0.22, stagger: 0.18, ease: "back.out(2.2)" }, ${(t + 0.26).toFixed(2)});`,
    `tl.fromTo("#s03-foot", { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.28, ease: "back.out(1.8)" }, ${tPhrase(caps, '刷都刷不完', 5.1)});`,
  ];
  return { css, body, tl };
}

function feedBridge(sc, meta) {
  const caps = meta.captions;
  const faces = Array.from({ length: 4 }, (_, i) => `<div class="s04-card" id="s04-card${i + 1}"><span class="s04-face">${faceSvg('', { w: 92, expr: i % 2 ? 'grin' : 'serious' })}</span><span class="s04-name">${['灭霸发红包', '灭霸上课', '灭霸做饭', '灭霸带娃'][i]}</span><span class="s04-views">${['128w', '96w', '73w', '152w'][i]} 播放</span><span class="boom">爆</span></div>`).join('\n        ');
  const css = `
    .s04-phone { position: absolute; left: 150px; top: 78px; width: 520px; height: 838px; background: #0d0716; border: 6px solid #f7f1e3; border-radius: 46px; box-shadow: 16px 16px 0 rgba(0,0,0,0.85); padding: 24px 22px; overflow: hidden; }
    .s04-top { font-size: 34px; font-weight: 900; color: #ffc53d; margin: 4px 6px 16px; }
    .s04-card { position: relative; width: 464px; height: 168px; margin-bottom: 14px; background: #1e1033; border: 4px solid #f7f1e3; border-radius: 18px; padding: 20px 18px; }
    .s04-face { position: absolute; left: 16px; top: 24px; }
    .s04-name { position: absolute; left: 128px; top: 34px; font-size: 40px; font-weight: 900; }
    .s04-views { position: absolute; left: 128px; bottom: 30px; font-size: 28px; font-weight: 700; color: #b9a8d6; }
    .s04-card .boom { position: absolute; right: 12px; top: 12px; width: 54px; height: 54px; border-radius: 50%; background: #ff5a4e; border: 3px solid #f7f1e3; color: #fff; font-size: 28px; font-weight: 900; display: flex; align-items: center; justify-content: center; }
    .s04-right { position: absolute; left: 770px; top: 220px; width: 1060px; }
    .s04-kicker { font-size: 60px; font-weight: 900; color: #b79cff; letter-spacing: 0.04em; margin-bottom: 26px; }
    .s04-head { font-size: 138px; font-weight: 900; line-height: 1.14; text-shadow: 12px 12px 0 rgba(0,0,0,0.85); }
    .s04-head .hl { color: #ffc53d; }
    .s04-sig { display: inline-block; margin-top: 44px; background: #7c4dff; border: 4px solid #f7f1e3; border-radius: 16px; padding: 12px 34px; font-size: 44px; font-weight: 900; }
  `;
  const body = `
    <div class="bg"></div>
    <div class="s04-phone" id="s04-phone">
      <div class="s04-top">推荐 · 刷不完</div>
        ${faces}
    </div>
    <div class="s04-right">
      <div class="s04-kicker" id="s04-kicker">怎么又是灭霸 · 看得我手痒</div>
      <div class="s04-head" id="s04-head">我也用 <span class="hl">AI</span><br />做了一条</div>
      <div class="s04-sig" id="s04-sig">小编 出品</div>
    </div>`;
  const tl = [
    `tl.fromTo("#s04-phone", { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }, 0.05);`,
    `tl.fromTo(".s04-card", { opacity: 0, y: 120 }, { opacity: 1, y: 0, duration: 0.3, stagger: 0.16, ease: "power2.out" }, 0.2);`,
    `tl.fromTo("#s04-kicker", { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: 0.3, ease: "power2.out" }, 0.16);`,
    `tl.fromTo("#s04-head", { opacity: 0, y: 36 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }, 0.26);`,
    `tl.fromTo("#s04-sig", { opacity: 0, scale: 0.7, rotate: -4 }, { opacity: 1, scale: 1, rotate: 0, duration: 0.28, ease: "back.out(1.8)" }, ${tPhrase(caps, '做了一条', 1.2)});`,
  ];
  return { css, body, tl };
}

function explainReversal(sc, meta) {
  const caps = meta.captions;
  const css = `
    .s06-pill { position: absolute; left: 112px; top: 68px; background: #ffc53d; color: #140b20; font-size: 42px; font-weight: 900; padding: 8px 26px; border-radius: 12px; }
    .s06-title { position: absolute; left: 108px; top: 140px; font-size: 92px; font-weight: 900; text-shadow: 10px 10px 0 rgba(0,0,0,0.85); }
    .s06-card { position: absolute; top: 300px; width: 640px; height: 450px; background: #1e1033; border: 5px solid #f7f1e3; border-radius: 26px; box-shadow: 14px 14px 0 rgba(0,0,0,0.85); padding: 30px 34px; }
    .s06-left { left: 110px; }
    .s06-right { left: 1170px; }
    .s06-ch { font-size: 56px; font-weight: 900; color: #ffc53d; }
    .s06-cbody { display: flex; align-items: center; gap: 26px; margin-top: 24px; }
    .s06-cbody .txt { font-size: 40px; font-weight: 800; line-height: 1.5; color: #d8cbe8; }
    .s06-vs { position: absolute; left: 50%; top: 420px; margin-left: -170px; width: 340px; height: 150px; background: #ffc53d; color: #140b20; border: 5px solid #f7f1e3; border-radius: 22px; box-shadow: 12px 12px 0 rgba(0,0,0,0.85); font-size: 92px; font-weight: 900; display: flex; align-items: center; justify-content: center; transform: rotate(-6deg); }
    .s06-foot { position: absolute; left: 0; right: 0; top: 796px; text-align: center; font-size: 46px; font-weight: 900; color: #d8cbe8; }
    .s06-foot .hl { color: #ffc53d; }
  `;
  const rc = `<svg viewBox="0 0 160 170" width="190" height="202" aria-hidden="true">
      <rect x="20" y="10" width="120" height="140" rx="30" fill="#7c4dff" stroke="#f7f1e3" stroke-width="5" />
      <rect x="40" y="56" width="24" height="11" rx="5" fill="#ffc53d" /><rect x="96" y="56" width="24" height="11" rx="5" fill="#ffc53d" />
      <path d="M48 112 H112" stroke="#2a1450" stroke-width="9" stroke-linecap="round" />
      <circle cx="122" cy="146" r="24" fill="#ffc53d" stroke="#f7f1e3" stroke-width="4" /><path d="M112 146 H132 M122 136 V156" stroke="#140b20" stroke-width="5" stroke-linecap="round" />
    </svg>`;
  const body = `
    <div class="bg"></div>
    <div class="s06-pill" id="s06-pill">梗科普</div>
    <div class="s06-title" id="s06-title">为什么偏偏是灭霸？</div>
    <div class="s06-card s06-left" id="s06-left">
      <div class="s06-ch">宇宙霸主</div>
      <div class="s06-cbody">${rc}<div class="txt">戴着无限手套<br />一个响指毁灭宇宙<br />高高在上</div></div>
    </div>
    <div class="s06-vs" id="s06-vs">反差感</div>
    <div class="s06-card s06-right" id="s06-right">
      <div class="s06-ch">中国式日常</div>
      <div class="s06-cbody">
        <svg viewBox="0 0 170 170" width="200" height="200" aria-hidden="true">
          <rect x="14" y="18" width="142" height="96" rx="10" fill="#173a2c" stroke="#8a5a2b" stroke-width="9" />
          <path d="M34 52 H136 M34 76 H112" stroke="#f7f1e3" stroke-width="7" stroke-linecap="round" />
          <rect x="76" y="112" width="70" height="46" rx="10" fill="#ff4d6d" stroke="#f7f1e3" stroke-width="4" />
          <circle cx="111" cy="135" r="10" fill="#ffc53d" />
        </svg>
        <div class="txt">课堂辈分梗<br />“你爸叫灭建国”<br />给老妹发红包</div>
      </div>
    </div>
    <div class="s06-foot" id="s06-foot">越严肃 <span class="hl">×</span> 越离谱 = 越有人看</div>`;
  const tl = [
    `tl.fromTo("#s06-pill", { opacity: 0, x: -36 }, { opacity: 1, x: 0, duration: 0.26, ease: "power2.out" }, 0.04);`,
    `tl.fromTo("#s06-title", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.32, ease: "power2.out" }, 0.12);`,
    `tl.fromTo("#s06-left", { opacity: 0, x: -80 }, { opacity: 1, x: 0, duration: 0.42, ease: "power3.out" }, 0.2);`,
    `tl.fromTo("#s06-right", { opacity: 0, x: 80 }, { opacity: 1, x: 0, duration: 0.42, ease: "power3.out" }, ${tPhrase(caps, '塞进课堂', 2.9)});`,
    `tl.fromTo("#s06-vs", { opacity: 0, scale: 2, rotate: -18 }, { opacity: 1, scale: 1, rotate: -6, duration: 0.3, ease: "back.out(1.8)" }, ${tPhrase(caps, '因为反差', 1.5)});`,
    `tl.fromTo("#s06-foot", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" }, 0.55);`,
  ];
  return { css, body, tl };
}

function explainDeadpan(sc, meta) {
  const caps = meta.captions;
  const css = `
    .s07-pill { position: absolute; left: 112px; top: 68px; background: #ffc53d; color: #140b20; font-size: 42px; font-weight: 900; padding: 8px 26px; border-radius: 12px; }
    .s07-title { position: absolute; left: 108px; top: 142px; font-size: 84px; font-weight: 900; text-shadow: 9px 9px 0 rgba(0,0,0,0.85); }
    .s07-title .hl { color: #ffc53d; }
    .s07-face { position: absolute; left: 180px; top: 300px; }
    .s07-bubble { position: absolute; left: 760px; top: 360px; width: 980px; background: #f7f1e3; color: #140b20; border-radius: 30px; padding: 40px 44px; font-size: 86px; font-weight: 900; box-shadow: 14px 14px 0 rgba(0,0,0,0.85); }
    .s07-tail { position: absolute; left: 700px; top: 470px; width: 0; height: 0; border-top: 28px solid transparent; border-bottom: 28px solid transparent; border-right: 64px solid #f7f1e3; }
    .s07-tag1 { position: absolute; left: 760px; top: 620px; display: inline-block; border: 4px solid #f7f1e3; border-radius: 16px; padding: 12px 30px; font-size: 44px; font-weight: 900; background: #241238; }
    .s07-tag2 { position: absolute; left: 760px; top: 720px; display: inline-block; background: #ffc53d; color: #140b20; border: 4px solid #140b20; border-radius: 16px; padding: 10px 34px; font-size: 62px; font-weight: 900; box-shadow: 10px 10px 0 rgba(0,0,0,0.85); }
  `;
  const body = `
    <div class="bg"></div>
    <div class="s07-pill" id="s07-pill">梗科普 · 流量密码</div>
    <div class="s07-title" id="s07-title">一本正经的<span class="hl">紫脸</span> + 最家常的台词</div>
    <div class="s07-face" id="s07-face">${faceSvg('s07-face-svg', { w: 440, expr: 'serious' })}</div>
    <div class="s07-tail" id="s07-tail"></div>
    <div class="s07-bubble" id="s07-bubble">“老妹，发个小红包吧。”</div>
    <div class="s07-tag1" id="s07-tag1">冷幽默 · 谁都能接两句</div>
    <div class="s07-tag2" id="s07-tag2">流量密码</div>`;
  const tl = [
    `tl.fromTo("#s07-pill", { opacity: 0, x: -36 }, { opacity: 1, x: 0, duration: 0.26, ease: "power2.out" }, 0.04);`,
    `tl.fromTo("#s07-title", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.32, ease: "power2.out" }, 0.12);`,
    `tl.fromTo("#s07-face", { opacity: 0, scale: 0.7, y: 40 }, { opacity: 1, scale: 1, y: 0, duration: 0.42, ease: "back.out(1.6)" }, 0.18);`,
    `tl.fromTo("#s07-bubble", { opacity: 0, scale: 0.8, x: -40 }, { opacity: 1, scale: 1, x: 0, duration: 0.32, ease: "back.out(1.8)" }, ${tPhrase(caps, '最家常的台词', 1.3)});`,
    `tl.fromTo("#s07-tail", { opacity: 0 }, { opacity: 1, duration: 0.14 }, ${(tPhrase(caps, '最家常的台词', 1.3) + 0.1).toFixed(2)});`,
    `tl.fromTo("#s07-tag1", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" }, ${tPhrase(caps, '谁都能接两句', 3.4)});`,
    `tl.fromTo("#s07-tag2", { opacity: 0, scale: 0.6, rotate: -8 }, { opacity: 1, scale: 1, rotate: -2, duration: 0.3, ease: "back.out(2)" }, ${tPhrase(caps, '流量密码', 5.8)});`,
  ];
  return { css, body, tl };
}

function steps(sc, meta) {
  const caps = meta.captions;
  const css = `
    .s08-kicker { position: absolute; left: 112px; top: 66px; font-size: 42px; font-weight: 800; color: #b79cff; letter-spacing: 0.06em; }
    .s08-title { position: absolute; left: 108px; top: 120px; font-size: 96px; font-weight: 900; text-shadow: 10px 10px 0 rgba(0,0,0,0.85); }
    .s08-title .hl { color: #ffc53d; }
    .s08-mods { position: absolute; left: 110px; top: 300px; width: 1700px; height: 470px; }
    .s08-mod { position: absolute; top: 0; width: 520px; height: 452px; background: #1e1033; border: 5px solid rgba(247,241,227,0.4); border-radius: 24px; box-shadow: 12px 12px 0 rgba(0,0,0,0.8); padding: 30px 32px; }
    .s08-mod1 { left: 0; } .s08-mod2 { left: 590px; } .s08-mod3 { left: 1180px; }
    .s08-ring { position: absolute; inset: -6px; border: 6px solid #ffc53d; border-radius: 28px; opacity: 0; }
    .s08-badge { display: inline-block; background: #ffc53d; color: #140b20; font-size: 40px; font-weight: 900; padding: 6px 22px; border-radius: 12px; }
    .s08-mt { margin-top: 24px; font-size: 64px; font-weight: 900; }
    .s08-ms { margin-top: 14px; font-size: 34px; font-weight: 700; color: #d8cbe8; line-height: 1.4; }
    .s08-ico { margin-top: 26px; }
    .s08-arrow { position: absolute; top: 420px; width: 58px; text-align: center; font-size: 64px; font-weight: 900; color: #ffc53d; opacity: 0; }
    .s08-a1 { left: 536px; } .s08-a2 { left: 1126px; }
  `;
  const body = `
    <div class="bg"></div>
    <div class="s08-kicker" id="s08-kicker">看懂梗，再说手艺</div>
    <div class="s08-title" id="s08-title">用 AI 做灭霸视频，就<span class="hl">三步</span></div>
    <div class="s08-mods">
      <div class="s08-mod s08-mod1" id="s08-m1"><div class="s08-ring" id="s08-r1"></div><span class="s08-badge">①</span><div class="s08-mt">写提示词</div><div class="s08-ms">把提示词发给灵光 AI</div>
        <div class="s08-ico"><svg viewBox="0 0 300 120" width="300" height="120" aria-hidden="true"><rect x="12" y="14" width="276" height="80" rx="22" fill="#241238" stroke="#f7f1e3" stroke-width="4" /><rect x="38" y="40" width="170" height="10" rx="5" fill="#d8cbe8" /><rect x="38" y="62" width="110" height="10" rx="5" fill="#b79cff" /></svg></div>
      </div>
      <div class="s08-mod s08-mod2" id="s08-m2"><div class="s08-ring" id="s08-r2"></div><span class="s08-badge">②</span><div class="s08-mt">生成 8 秒</div><div class="s08-ms">换个词再来一段，凑齐镜头</div>
        <div class="s08-ico"><svg viewBox="0 0 300 120" width="300" height="120" aria-hidden="true"><circle cx="68" cy="60" r="42" fill="none" stroke="#d8cbe8" stroke-width="10" /><path d="M68 18 A42 42 0 0 1 110 60" fill="none" stroke="#ffc53d" stroke-width="10" stroke-linecap="round" /><rect x="146" y="28" width="126" height="64" rx="14" fill="#7c4dff" stroke="#f7f1e3" stroke-width="4" /><text x="209" y="72" text-anchor="middle" font-size="36" font-weight="900" fill="#ffffff" font-family="YaHei">8 秒</text></svg></div>
      </div>
      <div class="s08-mod s08-mod3" id="s08-m3"><div class="s08-ring" id="s08-r3"></div><span class="s08-badge">③</span><div class="s08-mt">剪映拼起来</div><div class="s08-ms">配乐 · 字幕 · 导出</div>
        <div class="s08-ico"><svg viewBox="0 0 300 120" width="300" height="120" aria-hidden="true"><rect x="12" y="26" width="82" height="66" rx="10" fill="#7c4dff" /><rect x="109" y="26" width="82" height="66" rx="10" fill="#ff8a3d" /><rect x="206" y="26" width="82" height="66" rx="10" fill="#ff4d6d" /><rect x="12" y="98" width="276" height="8" rx="4" fill="#ffc53d" /></svg></div>
      </div>
      <div class="s08-arrow s08-a1" id="s08-a1">→</div>
      <div class="s08-arrow s08-a2" id="s08-a2">→</div>
    </div>`;
  const t1 = 0.3;
  const t2 = tPhrase(caps, '它回你一段', 4.0);
  const t3 = tPhrase(caps, '丢进剪映', 6.2);
  const tl = [
    `tl.fromTo("#s08-kicker", { opacity: 0, x: -36 }, { opacity: 1, x: 0, duration: 0.26, ease: "power2.out" }, 0.04);`,
    `tl.fromTo("#s08-title", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.32, ease: "power2.out" }, 0.12);`,
    `tl.fromTo("#s08-m1", { opacity: 0.3, y: 24 }, { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" }, ${t1});`,
    `tl.fromTo("#s08-r1", { opacity: 0 }, { opacity: 1, duration: 0.24 }, ${(t1 + 0.1).toFixed(2)});`,
    `tl.fromTo("#s08-a1", { opacity: 0, x: -14 }, { opacity: 1, x: 0, duration: 0.24 }, ${(t2 - 0.16).toFixed(2)});`,
    `tl.fromTo("#s08-m2", { opacity: 0.3, y: 24 }, { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" }, ${t2});`,
    `tl.fromTo("#s08-r2", { opacity: 0 }, { opacity: 1, duration: 0.24 }, ${(t2 + 0.1).toFixed(2)});`,
    `tl.fromTo("#s08-a2", { opacity: 0, x: -14 }, { opacity: 1, x: 0, duration: 0.24 }, ${(t3 - 0.16).toFixed(2)});`,
    `tl.fromTo("#s08-m3", { opacity: 0.3, y: 24 }, { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" }, ${t3});`,
    `tl.fromTo("#s08-r3", { opacity: 0 }, { opacity: 1, duration: 0.24 }, ${(t3 + 0.1).toFixed(2)});`,
  ];
  return { css, body, tl };
}

function rule(sc, meta) {
  const caps = meta.captions;
  const css = `
    .s09-tag { position: absolute; left: 110px; top: 78px; background: #ffc53d; color: #140b20; font-size: 62px; font-weight: 900; padding: 4px 30px 8px; border-radius: 14px; letter-spacing: 0.12em; }
    .s09-row { position: absolute; left: 110px; top: 206px; width: 1700px; height: 220px; display: flex; align-items: center; gap: 32px; }
    .s09-big { font-size: 196px; font-weight: 900; color: #ffc53d; line-height: 1; text-shadow: 10px 10px 0 rgba(0,0,0,0.85); white-space: nowrap; }
    .s09-eq { font-size: 146px; font-weight: 900; line-height: 1; }
    .s09-card { width: 470px; height: 200px; background: #1e1033; border: 5px solid #f7f1e3; border-radius: 20px; box-shadow: 12px 12px 0 rgba(0,0,0,0.85); display: flex; align-items: center; justify-content: center; font-size: 72px; font-weight: 900; white-space: nowrap; }
    .s09-bar { position: absolute; left: 110px; top: 500px; width: 1700px; height: 110px; display: flex; gap: 10px; }
    .s09-cell { position: relative; flex: 1; border: 3px solid rgba(247,241,227,0.28); border-radius: 12px; background: #2a1a44; overflow: hidden; display: flex; align-items: center; justify-content: center; font-size: 32px; font-weight: 900; }
    .s09-cell.on { background: #ffc53d; border-color: #f7f1e3; color: #140b20; flex: 2.2; }
    .s09-ticks { position: absolute; left: 112px; top: 620px; width: 1696px; display: flex; justify-content: space-between; font-size: 32px; font-weight: 700; color: #b9a8d6; }
    .s09-bubble-wrap { position: absolute; left: 1080px; top: 700px; width: 620px; height: 140px; }
    .s09-bubble { position: absolute; inset: 0; border: 4px dashed #b9a8d6; border-radius: 20px; background: #1e1033; display: flex; align-items: center; justify-content: center; font-size: 50px; font-weight: 900; }
    .s09-stamp { position: absolute; left: 50%; top: 50%; margin-left: -190px; margin-top: -78px; width: 380px; height: 156px; border: 9px solid #ff5a4e; border-radius: 14px; background: rgba(20,11,32,0.94); color: #ff5a4e; font-size: 92px; font-weight: 900; display: flex; align-items: center; justify-content: center; letter-spacing: 0.06em; opacity: 0; }
  `;
  const body = `
    <div class="bg"></div>
    <div class="s09-tag" id="s09-tag">铁律</div>
    <div class="s09-row">
      <div class="s09-big" id="s09-big">8 秒</div>
      <div class="s09-eq" id="s09-eq">=</div>
      <div class="s09-card" id="s09-c1">1 个镜头</div>
      <div class="s09-card" id="s09-c2">1 句台词</div>
    </div>
    <div class="s09-bar" id="s09-bar">
      <div class="s09-cell on">镜头 + 一句台词</div>
      <div class="s09-cell"></div><div class="s09-cell"></div><div class="s09-cell"></div><div class="s09-cell"></div><div class="s09-cell"></div><div class="s09-cell"></div><div class="s09-cell"></div>
    </div>
    <div class="s09-ticks" id="s09-ticks"><span>0 秒</span><span>8 秒 = 上限</span></div>
    <div class="s09-bubble-wrap" id="s09-bw" data-layout-allow-overlap>
      <div class="s09-bubble">第二句台词</div>
      <div class="s09-stamp" id="s09-stamp">被切掉</div>
    </div>`;
  const tc1 = tPhrase(caps, '一个镜头', 3.0);
  const tc2 = tPhrase(caps, '一句台词', 3.6);
  const tbub = tPhrase(caps, '塞两句', 4.2);
  const tstamp = tPhrase(caps, '被切掉', 5.5);
  const tl = [
    `tl.fromTo("#s09-tag", { x: -60, rotate: -3 }, { x: 0, rotate: 0, duration: 0.28, ease: "power3.out" }, 0);`,
    `tl.fromTo("#s09-big", { opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(1.6)" }, 0.08);`,
    `tl.fromTo("#s09-eq", { opacity: 0 }, { opacity: 1, duration: 0.18 }, 0.2);`,
    `tl.fromTo("#s09-bar", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" }, 0.3);`,
    `tl.fromTo("#s09-ticks", { opacity: 0 }, { opacity: 1, duration: 0.24 }, 0.42);`,
    `tl.fromTo("#s09-c1", { opacity: 0, y: 44, scale: 0.86 }, { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: "back.out(1.5)" }, ${tc1});`,
    `tl.fromTo("#s09-c2", { opacity: 0, y: 44, scale: 0.86 }, { opacity: 1, y: 0, scale: 1, duration: 0.3, ease: "back.out(1.5)" }, ${tc2});`,
    `tl.fromTo("#s09-bw", { opacity: 0, y: 30, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.26, ease: "back.out(1.6)" }, ${tbub});`,
    `tl.fromTo("#s09-stamp", { opacity: 0, scale: 2.4, rotate: -24 }, { opacity: 1, scale: 1, rotate: -9, duration: 0.2, ease: "power4.in" }, ${tstamp});`,
    `tl.to("#s09-bw", { x: 170, y: -50, rotate: 12, opacity: 0, duration: 0.5, ease: "power2.in" }, ${(tstamp + 0.32).toFixed(2)});`,
  ];
  return { css, body, tl };
}

module.exports = { hookMarvel, memeJianguo, smallTheaters, feedBridge, explainReversal, explainDeadpan, steps, rule };
