'use strict';

/**
 * 生成 01 完整版 BGM 床：assets/music/carefree-bed.mp3（225.9667s，按 5 段分段渲染后的实际时间轴）。
 * - 源曲：Kevin MacLeod《Carefree》（CC BY 3.0，见 assets/music/CREDITS.md）
 * - 只在非素材镜头铺底（旁白下音量 0.30）；5 段用户素材播放区间完全静音（保证原声不被叠加）；
 *   s29「下课」无旁白彩蛋抬高到 0.55 并随曲尾自然收束。
 * 用法：node video-projects/01-skill-demo/tools/build-bgm.cjs
 */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const PROJ = path.resolve(__dirname, '..');
const WS = path.resolve(PROJ, '../..');
const FFMPEG = path.join(WS, 'hyperframes/tools/ffmpeg/bin/ffmpeg.exe');
const SRC = path.join(PROJ, 'assets/music/carefree.ogg');
const OUT = path.join(PROJ, 'assets/music/carefree-bed.mp3');

// 5 段素材在成片里的实际播放区间（分段渲染帧取整后的 concat 时间轴：p3 +0.0067 / p4 +0.0333 / p5 +0.0467）
const TOTAL = 225.9667;
const MATERIAL_WINDOWS = [
  [25.54, 33.58],
  [92.32, 100.36],
  [126.5667, 134.6067],
  [163.7233, 171.7633],
  [187.8667, 212.6467],
];

// 非素材区间：素材间隙 + 结尾 s29（225.9667 前）
const gaps = [];
let cursor = 0;
for (const [a, b] of MATERIAL_WINDOWS) {
  gaps.push([cursor, a]);
  cursor = b;
}
gaps.push([cursor, TOTAL]);

// 每个非素材区间在源曲里的起始位置（按歌曲自然段顺序取，最后一段取曲尾 13.32s 自然收尾）；
// 音量：旁白下 0.30（约 -10.5dB，源曲 mean -22.6dB → 铺底约 -33dB，低于人声约 10dB）；s29 抬高到 0.55
const PLAN = [
  { srcStart: 0.0, gain: 0.30, fadeIn: 0.5, fadeOut: 0.35 },
  { srcStart: 26.0, gain: 0.30, fadeIn: 0.4, fadeOut: 0.45 },
  { srcStart: 85.5, gain: 0.30, fadeIn: 0.4, fadeOut: 0.45 },
  { srcStart: 112.5, gain: 0.30, fadeIn: 0.4, fadeOut: 0.45 },
  { srcStart: 142.6, gain: 0.30, fadeIn: 0.4, fadeOut: 0.45 },
  { srcStart: 185.0, gain: 0.55, fadeIn: 0.6, fadeOut: 1.4 },
];

const filters = [];
const labels = [];
gaps.forEach(([t0, t1], i) => {
  const plan = PLAN[i];
  const dur = +(t1 - t0).toFixed(4);
  const srcEnd = +(plan.srcStart + dur).toFixed(4);
  const delayMs = Math.round(t0 * 1000);
  const chain = [
    `atrim=start=${plan.srcStart}:end=${srcEnd}`,
    'asetpts=PTS-STARTPTS',
    'aresample=48000',
    'aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo',
    `afade=t=in:st=0:d=${plan.fadeIn}`,
    `afade=t=out:st=${(dur - plan.fadeOut).toFixed(3)}:d=${plan.fadeOut}`,
    `volume=${plan.gain}`,
  ];
  if (delayMs > 0) chain.push(`adelay=${delayMs}:all=1`);
  filters.push(`[0:a]${chain.join(',')}[g${i}]`);
  labels.push(`[g${i}]`);
  console.log(`gap${i + 1}: timeline ${t0.toFixed(3)}–${t1.toFixed(3)}s (${dur}s) ← src ${plan.srcStart}–${srcEnd}s gain ${plan.gain}`);
});
filters.push(`${labels.join('')}amix=inputs=${gaps.length}:normalize=0:dropout_transition=0,apad=whole_dur=${TOTAL},atrim=start=0:end=${TOTAL},aresample=48000[aout]`);

const args = ['-y', '-hide_banner', '-loglevel', 'error', '-i', SRC, '-filter_complex', filters.join(';'), '-map', '[aout]', '-c:a', 'libmp3lame', '-b:a', '192k', '-ar', '48000', '-ac', '2', OUT];
const r = spawnSync(FFMPEG, args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
console.log('ffmpeg exit', r.status);
if (r.stderr) console.log(r.stderr.slice(-1500));
if (r.status !== 0) process.exit(1);
console.log('written', OUT, fs.statSync(OUT).size, 'bytes');
