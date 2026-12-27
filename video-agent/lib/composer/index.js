'use strict';

const fs = require('fs');
const path = require('path');
const { AGENT_DIR } = require('../config');
const { esc, themeCtx, baseSceneCss, captionTweenCode, captionHtml } = require('./util');
const A = require('./layoutsA');
const B = require('./layoutsB');

const BUILDERS = {
  hook: A.buildHook,
  steps: A.buildSteps,
  stat: A.buildStat,
  quote: A.buildQuote,
  list: B.buildList,
  compare: B.buildCompare,
  end: B.buildEnd,
};

function round2(n) {
  return Math.round(n * 100) / 100;
}

function sceneDocument(storyboard, shot, ctx, rules) {
  const builder = BUILDERS[shot.layout];
  if (!builder) throw new Error('未知版式：' + shot.layout);
  const part = builder(shot, ctx);
  const t = ctx.t;
  return `<template>
  <style>
    @font-face { font-family: "YaHei"; src: local("Microsoft YaHei"), local("微软雅黑"); font-weight: 100 900; }
    * { margin: 0; padding: 0; box-sizing: border-box; }
    #root { position: absolute; inset: 0; overflow: hidden; font-family: "YaHei", sans-serif; color: ${t.ink}; background: ${t.ground}; }
    ${baseSceneCss(ctx)}
    ${part.css}
  </style>
  <div id="root" data-composition-id="${shot.id}" data-width="${rules.resolution.width}" data-height="${rules.resolution.height}">
    <div class="bg"></div>
    ${part.html}
${captionHtml(shot)}
  </div>
  <script>
    (function () {
      const tl = gsap.timeline({ paused: true });
      ${part.tl}
      ${captionTweenCode(shot)}
      window.__timelines = window.__timelines || {};
      window.__timelines["${shot.id}"] = tl;
    })();
  </script>
</template>
`;
}

function buildSfxPlan(storyboard) {
  const plan = [];
  const shots = storyboard.shots;
  shots.forEach((s, i) => {
    if (i > 0) {
      plan.push({
        id: `sfx-whoosh-${i}`,
        file: 'assets/sfx/whoosh-short.mp3',
        start: round2(Math.max(0, s.start - 0.08)),
        duration: 0.575,
        volume: 0.18,
      });
    }
  });
  shots.forEach((s) => {
    if (['hook', 'list', 'end'].includes(s.layout)) {
      const start = round2(s.start + Math.min(0.7, s.duration * 0.22));
      if (start + 0.72 <= storyboard.totalDuration + 0.001) {
        plan.push({ id: `sfx-pop-${s.id}`, file: 'assets/sfx/pop.mp3', start, duration: 0.72, volume: 0.18 });
      }
    }
  });
  return plan;
}

function rootIndexHtml(storyboard, rules, sfxPlan) {
  const shots = storyboard.shots;
  const hosts = shots
    .map(
      (s) => `      <div
        id="${s.id}"
        class="clip"
        data-composition-id="${s.id}"
        data-composition-src="compositions/${s.id}.html"
        data-start="${s.start}"
        data-duration="${s.duration}"
        data-track-index="0"
        data-track-kind="graphics"
      ></div>`
    )
    .join('\n');
  const vos = shots
    .map(
      (s) => `      <audio
        id="vo-${s.id}"
        class="clip"
        src="${s.tts.file}"
        preload="auto"
        data-start="${s.tts.audioStart}"
        data-duration="${s.tts.duration}"
        data-track-index="1"
        data-volume="1"
      ></audio>`
    )
    .join('\n');
  const sfx = sfxPlan
    .map(
      (x, i) => `      <audio
        id="${x.id}"
        class="clip"
        src="${x.file}"
        preload="auto"
        data-start="${x.start}"
        data-duration="${x.duration}"
        data-track-index="${2 + i}"
        data-volume="${x.volume}"
      ></audio>`
    )
    .join('\n');

  return `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=${rules.resolution.width}, height=${rules.resolution.height}" />
    <title>${esc(storyboard.title || 'AI 生成视频')}</title>
    <script src="assets/vendor/gsap.min.js"></script>
    <style>
      html, body { margin: 0; padding: 0; width: ${rules.resolution.width}px; height: ${rules.resolution.height}px; overflow: hidden; background: #000; }
      #root { position: relative; width: ${rules.resolution.width}px; height: ${rules.resolution.height}px; overflow: hidden; }
    </style>
  </head>
  <body>
    <div
      id="root"
      data-composition-id="main"
      data-start="0"
      data-duration="${storyboard.totalDuration}"
      data-width="${rules.resolution.width}"
      data-height="${rules.resolution.height}"
    >
${hosts}

${vos}

${sfx}
    </div>
    <script>
      const tl = gsap.timeline({ paused: true });
      window.__timelines = window.__timelines || {};
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
`;
}

/**
 * 在 projectDir 生成完整 HyperFrames 项目：index.html + compositions/sN.html + 复制的 gsap / sfx。
 * 不包含音频（音频由 pipeline 逐镜 TTS 写入 assets/audio/sN.wav）。
 */
function generateProject({ projectDir, storyboard, rules }) {
  const dirs = ['compositions', 'assets/audio', 'assets/vendor', 'assets/sfx', 'renders', 'frames', 'logs', 'cache'];
  for (const d of dirs) fs.mkdirSync(path.join(projectDir, d), { recursive: true });

  const gsapSrc = path.join(AGENT_DIR, 'assets', 'vendor', 'gsap.min.js');
  const gsapDst = path.join(projectDir, 'assets', 'vendor', 'gsap.min.js');
  if (!fs.existsSync(gsapDst)) fs.copyFileSync(gsapSrc, gsapDst);
  for (const f of ['whoosh-short.mp3', 'pop.mp3', 'CREDITS.md']) {
    const src = path.join(AGENT_DIR, 'assets', 'sfx', f);
    const dst = path.join(projectDir, 'assets', 'sfx', f);
    if (fs.existsSync(src) && !fs.existsSync(dst)) fs.copyFileSync(src, dst);
  }

  const theme = rules.themes[storyboard.type];
  if (!theme) throw new Error('SKILL 主题表中缺少题材：' + storyboard.type);
  const ctx = themeCtx(theme, storyboard.type);
  const sfxPlan = buildSfxPlan(storyboard);

  const files = [];
  for (const shot of storyboard.shots) {
    const doc = sceneDocument(storyboard, shot, ctx, rules);
    const out = path.join(projectDir, 'compositions', `${shot.id}.html`);
    fs.writeFileSync(out, doc, 'utf8');
    files.push(`compositions/${shot.id}.html`);
  }
  const index = path.join(projectDir, 'index.html');
  fs.writeFileSync(index, rootIndexHtml(storyboard, rules, sfxPlan), 'utf8');
  files.push('index.html');

  const hfJson = path.join(projectDir, 'hyperframes.json');
  if (!fs.existsSync(hfJson)) {
    fs.writeFileSync(hfJson, JSON.stringify({ $schema: 'https://hyperframes.heygen.com/schema/hyperframes.json', paths: { blocks: 'compositions', components: 'compositions/components', assets: 'assets' }, media: { autoProxy: true } }, null, 2) + '\n', 'utf8');
  }
  const metaJson = path.join(projectDir, 'meta.json');
  if (!fs.existsSync(metaJson)) {
    fs.writeFileSync(metaJson, JSON.stringify({ id: storyboard.id, name: storyboard.id, createdAt: new Date().toISOString() }, null, 2) + '\n', 'utf8');
  }
  files.push('hyperframes.json', 'meta.json');

  return { projectDir, files, sfxPlan, theme };
}

module.exports = { generateProject, buildSfxPlan, sceneDocument, rootIndexHtml, BUILDERS };
