// 按原时间轴混合 01 完整版音频：23 段旁白 + 18 个音效 + 5 段素材原声。
// 画面由 5 个分段工程并行渲染后 concat；各分段实际帧数取整会带来毫秒级累计偏移，
// 这里按分段实际时长对音频事件做同样的偏移，保证音画严格对齐。
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const PROJ = path.resolve(__dirname, '..');
const WS = path.resolve(PROJ, '../..');
const FFMPEG = path.join(WS, 'hyperframes/tools/ffmpeg/bin/ffmpeg.exe');
const FFPROBE = path.join(WS, 'hyperframes/tools/ffmpeg/bin/ffprobe.exe');
const sb = JSON.parse(fs.readFileSync(path.join(WS, 'storyboards/01-skill-demo.json'), 'utf8'));

const PARTS = [
  { id: 'p1', first: 's01', last: 's07', file: path.join(WS, 'out/parts-01/p1/renders/01-p1.mp4') },
  { id: 'p2', first: 's08', last: 's13', file: path.join(WS, 'out/parts-01/p2/renders/01-p2.mp4') },
  { id: 'p3', first: 's14', last: 's19', file: path.join(WS, 'out/parts-01/p3/renders/01-p3.mp4') },
  { id: 'p4', first: 's20', last: 's26', file: path.join(WS, 'out/parts-01/p4/renders/01-p4.mp4') },
  { id: 'p5', first: 's27', last: 's29', file: path.join(WS, 'out/parts-01/p5/renders/01-p5.mp4') },
];
let acc = 0;
for (const p of PARTS) {
  const r = spawnSync(FFPROBE, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p.file], { encoding: 'utf8' });
  p.actualDur = +r.stdout.trim();
  p.actualStart = +acc.toFixed(6);
  acc += p.actualDur;
  p.planStart = sb.shots.find((s) => s.id === p.first).start;
  p.shift = +(p.actualStart - p.planStart).toFixed(6);
  p.shots = sb.shots.filter((s) => s.id >= p.first && s.id <= p.last);
  console.log(p.id, 'planStart', p.planStart, 'actualStart', p.actualStart, 'dur', p.actualDur.toFixed(6), 'shift', p.shift.toFixed(4));
}
const TOTAL = +acc.toFixed(6);
console.log('TOTAL video', TOTAL);

const html = fs.readFileSync(path.join(PROJ, 'index.html'), 'utf8');
const tracks = [];
for (const m of html.matchAll(/<audio [^>]*src="([^"]+)"[^>]*data-start="([^"]+)"[^>]*data-duration="([^"]+)"[^>]*data-track-index="([^"]+)"[^>]*data-volume="([^"]+)"/g)) {
  tracks.push({ src: m[1], start: +m[2], dur: +m[3], vol: +m[5], kind: m[4] === '1' ? 'vo' : m[4] === '3' ? 'bgm' : 'sfx' });
}
for (const s of sb.shots.filter((x) => x.material)) {
  tracks.push({ src: s.material.projectFile, start: +s.start, dur: +s.material.duration, vol: 1, kind: 'material' });
}
for (const t of tracks) {
  const p = PARTS.find((pp) => pp.shots.some((s) => t.start >= s.start - 0.005 && t.start < s.start + s.duration - 0.005));
  if (!p) throw new Error('no part for track start ' + t.start);
  t.part = p.id;
  t.start = +(t.start + p.shift).toFixed(6);
}
tracks.sort((a, b) => a.start - b.start);
console.log('tracks', tracks.length, 'vo', tracks.filter((t) => t.kind === 'vo').length, 'sfx', tracks.filter((t) => t.kind === 'sfx').length, 'bgm', tracks.filter((t) => t.kind === 'bgm').length, 'material', tracks.filter((t) => t.kind === 'material').length);

const inputs = [];
const filters = [];
tracks.forEach((t, i) => {
  inputs.push('-i', path.join(PROJ, t.src));
  const ms = Math.round(t.start * 1000);
  const chain = [
    'aresample=48000:first_pts=0',
    'aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo',
    `volume=${t.vol}`,
    `atrim=start=0:end=${t.dur.toFixed(3)}`,
    'asetpts=N/SR/TB',
  ];
  if (ms > 0) chain.push(`adelay=${ms}:all=1`);
  filters.push(`[${i}:a]${chain.join(',')}[a${i}]`);
});
const mixIn = tracks.map((_, i) => `[a${i}]`).join('');
filters.push(`${mixIn}amix=inputs=${tracks.length}:normalize=0:dropout_transition=0[mix]`);
filters.push(`[mix]apad=whole_dur=${TOTAL},atrim=start=0:end=${TOTAL},aresample=48000[aout]`);

const outDir = path.join(WS, 'out');
fs.mkdirSync(outDir, { recursive: true });
const out = path.join(outDir, 'mix-01.wav');
const args = ['-y', '-hide_banner', '-loglevel', 'error', ...inputs, '-filter_complex', filters.join(';'), '-map', '[aout]', '-c:a', 'pcm_s16le', '-ar', '48000', '-ac', '2', out];
const r = spawnSync(FFMPEG, args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
console.log('ffmpeg exit', r.status);
if (r.stderr) console.log(r.stderr.slice(-1500));
if (r.status === 0) console.log('written', out, fs.statSync(out).size, 'bytes');
