'use strict';

/**
 * 生成 29 镜场景 HTML、根 index.html、分镜 JSON（完整版《用灭霸做灭霸视频》）。
 * 用法：node video-projects/01-skill-demo/tools/build.cjs
 */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { SCENES, MATERIALS, TTS } = require('./content.cjs');
const { BASE_CSS, captionsBlock, esc } = require('./common.cjs');
const LA = require('./layouts-a.cjs');
const LB = require('./layouts-b.cjs');
const LC = require('./layouts-c.cjs');

const ROOT = path.resolve(__dirname, '../../..');
const PROJ = path.resolve(__dirname, '..');
const COMP_DIR = path.join(PROJ, 'compositions');
const META = JSON.parse(fs.readFileSync(path.join(__dirname, 'audio-meta.json'), 'utf8'));
const FFPROBE = path.join(ROOT, 'hyperframes', 'tools', 'ffmpeg', 'bin', 'ffprobe.exe');

const BUILDERS = {
  hookMarvel: LA.hookMarvel,
  memeJianguo: LA.memeJianguo,
  smallTheaters: LA.smallTheaters,
  feedBridge: LA.feedBridge,
  explainReversal: LA.explainReversal,
  explainDeadpan: LA.explainDeadpan,
  steps: LA.steps,
  rule: LA.rule,
  promptDoc: LB.promptDoc,
  highlight: LB.highlight,
  send: LB.send,
  comment: LB.comment,
  material: LC.material,
  materialFinal: LC.materialFinal,
  edit: LC.edit,
  export: LC.exportScene,
  formula: LC.formula,
  end: LC.endScene,
};

function round2(n) {
  return Math.round(n * 100) / 100;
}

function probe(file) {
  const r = spawnSync(FFPROBE, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], { encoding: 'utf8' });
  if (r.status !== 0) return null;
  return Number(String(r.stdout).trim());
}

function computeTimeline() {
  let cursor = 0;
  return SCENES.map((sc) => {
    const meta = sc.spoken ? META.scenes[sc.id] : null;
    let duration;
    if (sc.kind === 'material') {
      duration = MATERIALS[sc.material].duration;
    } else if (sc.id === 's29') {
      duration = 3.2;
    } else {
      if (!meta) throw new Error(`缺少 TTS 元数据：${sc.id}`);
      duration = Math.max(2.7, round2(TTS.leadIn + meta.duration + TTS.tail));
    }
    const start = round2(cursor);
    cursor = round2(cursor + duration);
    return { ...sc, start, duration, meta };
  });
}

function sceneFile(sc) {
  const builder = BUILDERS[sc.layout];
  if (!builder) throw new Error(`未知布局：${sc.layout}`);
  const meta = sc.meta || { captions: [] };
  const built = builder(sc, meta);
  const cap = captionsBlock(sc, meta);
  const bodyFull = `${built.body}\n    <!-- 字幕 -->\n    ${cap.html}`;
  const tlLines = [...built.tl, ...cap.js];
  return `<template>
  <style>
${BASE_CSS}
    #root { background: #140b20; }
${built.css}
  </style>
  <div id="root" data-composition-id="${sc.id}" data-width="1920" data-height="1080">
    ${bodyFull}
  </div>
  <script>
    (function () {
      const tl = gsap.timeline({ paused: true });
      ${tlLines.join('\n      ')}
      window.__timelines = window.__timelines || {};
      window.__timelines["${sc.id}"] = tl;
    })();
  </script>
</template>
`;
}

function audioTags(shots) {
  const lines = [];
  shots.forEach((sc) => {
    if (sc.spoken && sc.meta) {
      const st = round2(sc.start + TTS.leadIn);
      lines.push(`      <audio id="vo-${sc.id}" class="clip" src="${sc.meta.file}" preload="auto" data-start="${st}" data-duration="${sc.meta.duration}" data-track-index="1" data-volume="1"></audio>`);
    }
  });
  return lines.join('\n');
}

function sfxTags(shots) {
  const sfxDir = path.join(PROJ, 'assets', 'sfx');
  const dur = {};
  for (const f of ['whoosh-short.mp3', 'pop.mp3', 'click.mp3', 'impact-bass-1.mp3']) {
    const p = path.join(sfxDir, f);
    if (fs.existsSync(p)) dur[f] = Math.round((probe(p) || 0.5) * 1000) / 1000;
  }
  const byId = Object.fromEntries(shots.map((s) => [s.id, s]));
  const list = [];
  let n = 0;
  const add = (file, sceneId, offset, volume) => {
    if (!dur[file] || !byId[sceneId]) return;
    n += 1;
    const start = Math.max(0, round2(byId[sceneId].start + offset));
    const name = file.replace('.mp3', '');
    list.push(`      <audio id="sfx-${name}-${n}" class="clip" src="assets/sfx/${file}" preload="auto" data-start="${start}" data-duration="${dur[file]}" data-track-index="2" data-volume="${volume}"></audio>`);
  };
  ['s06', 's10', 's15', 's20'].forEach((id) => add('whoosh-short.mp3', id, -0.05, 0.14));
  ['s05', 's13', 's18', 's23', 's27'].forEach((id) => add('whoosh-short.mp3', id, -0.04, 0.16));
  ['s14', 's19', 's24'].forEach((id) => add('pop.mp3', id, 0.72, 0.2));
  add('pop.mp3', 's26', 1.15, 0.2);
  add('click.mp3', 's12', 0.62, 0.22);
  add('click.mp3', 's17', 0.5, 0.22);
  add('click.mp3', 's22', 0.5, 0.22);
  add('click.mp3', 's25', 8.05, 0.2);
  add('impact-bass-1.mp3', 's29', 0.5, 0.32);
  return list.join('\n');
}

function rootHtml(shots, totalDuration) {
  const hosts = shots
    .map(
      (sc) => `      <div
        id="${sc.id}"
        class="clip"
        data-composition-id="${sc.id}"
        data-composition-src="compositions/${sc.id}.html"
        data-start="${sc.start}"
        data-duration="${sc.duration}"
        data-track-index="0"
        data-track-kind="graphics"
      ></div>`
    )
    .join('\n');
  const vo = audioTags(shots);
  const sfx = sfxTags(shots);
  return `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <title>用灭霸做灭霸视频 · 完整版（${totalDuration}s）</title>
    <script src="assets/vendor/gsap.min.js"></script>
    <style>
      html, body { margin: 0; padding: 0; width: 1920px; height: 1080px; overflow: hidden; background: #140b20; }
      #root { position: relative; width: 1920px; height: 1080px; overflow: hidden; background: #140b20; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${totalDuration}" data-width="1920" data-height="1080">
      <!-- ${shots.length} 个分镜场景（lane 0，时间不重叠） -->
${hosts}

      <!-- 旁白（逐镜 TTS，全局时间 = 镜头起点 + audioStart） -->
${vo}

      <!-- 音效（Pixabay / media-use 内置，见 assets/sfx/CREDITS.md） -->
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

function writeStoryboardJson(shots, totalDuration) {
  const out = {
    id: '01-skill-demo',
    title: '用灭霸做灭霸视频（完整版）',
    type: '知识科普',
    audience: '刷到过灭霸 AI 梗、想自己复刻一条的普通用户',
    aspect: '16:9',
    resolution: '1920x1080',
    fps: 30,
    voice: TTS.voice,
    ttsModel: TTS.model,
    ttsSpeed: TTS.speed,
    source: '用户提供的《用灭霸做灭霸视频》分镜脚本 + 用户重做要求：先漫威高高在上的灭霸 → “灭霸的霸爸爸是灭建国”玩梗爆火 → 各种灭霸小剧场现象 → 梗科普 → AI 制作教学（三个回合 + 素材原声完整播放 + 剪映拼接 + 成片完整播放）→ 公式收尾；5 段素材均来自用户重命名后的 视频素材/ 并完整播放',
    totalDuration,
    theme: {
      look: '漫画分镜海报：深紫墨底 + 暖白大字 + 金色重点 + 硬边投影',
      ground: '#140b20',
      ink: '#f7f1e3',
      accent: '#ffc53d',
      purple: '#7c4dff',
      red: '#ff4d6d',
      green: '#3ddc97',
      font: 'Microsoft YaHei（本机 @font-face local）',
    },
    shots: shots.map((sc, i) => {
      const base = {
        id: sc.id,
        index: i + 1,
        start: sc.start,
        duration: sc.duration,
        kind: sc.kind === 'material' ? 'material' : 'graphics',
        title: sc.title,
        spoken: sc.spoken || '',
        onScreenText: sc.onScreenText,
        visual: sc.visual,
        animation: sc.animation,
        transition: sc.transition,
        captions: sc.meta ? sc.meta.captions.map((c) => ({ text: c.text, start: round2(sc.start + c.start), end: round2(sc.start + c.end) })) : [],
      };
      if (sc.spoken && sc.meta) {
        base.tts = {
          file: sc.meta.file,
          speed: TTS.speed,
          duration: sc.meta.duration,
          audioStart: round2(sc.start + TTS.leadIn),
          audioEnd: round2(sc.start + sc.meta.audioEnd),
        };
      }
      if (sc.kind === 'material') {
        const m = MATERIALS[sc.material];
        base.material = {
          mode: sc.layout === 'materialFinal' ? 'material-full-final' : 'material-original-full',
          source: m.src,
          projectFile: m.file,
          duration: m.duration,
          keepOriginalAudio: true,
          playedInFull: true,
        };
      }
      return base;
    }),
  };
  fs.writeFileSync(path.join(ROOT, 'storyboards', '01-skill-demo.json'), JSON.stringify(out, null, 2) + '\n');
  return out;
}

function main() {
  const shots = computeTimeline();
  fs.mkdirSync(COMP_DIR, { recursive: true });
  for (const f of fs.readdirSync(COMP_DIR)) {
    if (/^s\d+\.html$/i.test(f)) fs.unlinkSync(path.join(COMP_DIR, f));
  }
  let total = 0;
  for (const sc of shots) {
    const html = sceneFile(sc);
    fs.writeFileSync(path.join(COMP_DIR, `${sc.id}.html`), html);
    total = round2(sc.start + sc.duration);
    const capsN = sc.meta ? sc.meta.captions.length : 0;
    console.log(`${sc.id} | ${sc.layout.padEnd(14)} | start ${String(sc.start).padStart(7)} | dur ${String(sc.duration).padStart(6)} | 字幕 ${capsN}`);
  }
  fs.writeFileSync(path.join(PROJ, 'index.html'), rootHtml(shots, total));
  writeStoryboardJson(shots, total);
  console.log(`\n总时长 ${total}s = ${Math.floor(total / 60)}:${String(Math.round(total % 60)).padStart(2, '0')}`);
}

main();
