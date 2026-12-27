// 把 29 镜完整版拆成 5 个无声分段工程（用于并行渲染；音频由 ffmpeg 按原时间轴混音后合回）。
// 生成到 <workspace>/out/parts-01/p1..p5，不进入 Git。
const fs = require('fs');
const path = require('path');

const PROJ = path.resolve(__dirname, '..');
const WS = path.resolve(PROJ, '../..');
const OUT = path.join(WS, 'out', 'parts-01');
const sb = JSON.parse(fs.readFileSync(path.join(WS, 'storyboards/01-skill-demo.json'), 'utf8'));
const shots = sb.shots.map((s) => ({ ...s, start: +s.start.toFixed(2), end: +(s.start + s.duration).toFixed(2) }));
const mm = (t) => t.toFixed(2);

const PARTS = [
  ['p1', 's01', 's07'],
  ['p2', 's08', 's13'],
  ['p3', 's14', 's19'],
  ['p4', 's20', 's26'],
  ['p5', 's27', 's29'],
];

fs.rmSync(OUT, { recursive: true, force: true });
for (const [pid, a, b] of PARTS) {
  const i0 = shots.findIndex((s) => s.id === a);
  const i1 = shots.findIndex((s) => s.id === b);
  const list = shots.slice(i0, i1 + 1);
  const t0 = list[0].start;
  const t1 = list[list.length - 1].end;
  const dur = +(t1 - t0).toFixed(2);
  const dir = path.join(OUT, pid);
  fs.mkdirSync(path.join(dir, 'compositions'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'assets/vendor'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'assets/video'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'renders'), { recursive: true });
  fs.copyFileSync(path.join(PROJ, 'assets/vendor/gsap.min.js'), path.join(dir, 'assets/vendor/gsap.min.js'));
  const hosts = [];
  const vids = new Set();
  for (const s of list) {
    let html = fs.readFileSync(path.join(PROJ, 'compositions', s.id + '.html'), 'utf8');
    for (const m of html.matchAll(/assets\/video\/([\w.-]+\.mp4)/g)) vids.add(m[1]);
    html = html.replace('data-has-audio="true"', 'data-has-audio="false"').replace(/<video /g, '<video muted ');
    fs.writeFileSync(path.join(dir, 'compositions', s.id + '.html'), html);
    const localStart = +(s.start - t0).toFixed(2);
    hosts.push(
      `      <div id="${s.id}" class="clip" data-composition-id="${s.id}" data-composition-src="compositions/${s.id}.html" data-start="${localStart}" data-duration="${mm(s.duration)}" data-track-index="0" data-track-kind="graphics"></div>`
    );
  }
  for (const v of vids) fs.copyFileSync(path.join(PROJ, 'assets/video', v), path.join(dir, 'assets/video', v));
  console.log(pid, 'videos:', [...vids].join(',') || '(none)');
  const index = `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <title>用灭霸做灭霸视频 · 分段 ${pid}（${mm(t0)}–${mm(t1)}s，${dur}s）</title>
    <script src="assets/vendor/gsap.min.js"></script>
    <style>
      html, body { margin: 0; padding: 0; width: 1920px; height: 1080px; overflow: hidden; background: #140b20; }
      #root { position: relative; width: 1920px; height: 1080px; overflow: hidden; background: #140b20; }
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${dur}" data-width="1920" data-height="1080">
${hosts.join('\n')}
    </div>
    <script>
      const tl = gsap.timeline({ paused: true });
      window.__timelines = window.__timelines || {};
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
`;
  fs.writeFileSync(path.join(dir, 'index.html'), index);
  console.log(pid, `${a}..${b}`, `${mm(t0)}-${mm(t1)}s`, `dur=${dur}`, 'frames≈', Math.round(dur * 30));
}
