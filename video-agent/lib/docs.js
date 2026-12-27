'use strict';

function mdEsc(s) {
  return String(s == null ? '' : s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
}

function storyboardMarkdown(sb) {
  const rows = sb.shots
    .map((s) => {
      const caps = (s.captions || []).map((c) => `${c.start.toFixed(2)}–${c.end.toFixed(2)} ${c.text}`).join('；');
      return `| ${s.id} | ${s.start.toFixed(2)}–${(s.start + s.duration).toFixed(2)} | ${s.duration.toFixed(2)} | ${s.layout} | ${mdEsc(s.spoken)} | ${mdEsc(s.onScreenText.join('／'))} | ${mdEsc(s.visual)} | ${mdEsc(s.animation)} | ${mdEsc(caps)} |`;
    })
    .join('\n');
  return `# 分镜 · ${sb.id}

- 片名：${sb.title || sb.id}
- 题材：${sb.type} · 画幅：${sb.aspect}（${sb.resolution} / ${sb.fps}fps） · 总时长：${sb.totalDuration}s
- 音色：${sb.voice}（${sb.ttsModel}） · 生成方式：video-agent 读取 skills/video-production/SKILL.md

| 镜号 | 时间(s) | 时长 | 版式 | 旁白（spoken） | 屏幕文字（onScreenText） | 视觉 | 动画 | 字幕（起–止 文本） |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
${rows}
`;
}

function jobReport(manifest) {
  const v = manifest.verify || {};
  const fp = (v.ffprobe && v.ffprobe.video) || {};
  const fa = (v.ffprobe && v.ffprobe.audio) || {};
  const lines = [];
  lines.push(`# 生成报告 · ${manifest.taskId}`);
  lines.push('');
  lines.push(`- 状态：${manifest.status} · 耗时：${((new Date(manifest.finishedAt).getTime() - new Date(manifest.createdAt).getTime()) / 1000).toFixed(1)}s`);
  lines.push(`- 输入：${manifest.input.type} / ${manifest.input.mode} / 目标 ${manifest.input.targetDuration}s / 音色 ${manifest.input.voice}`);
  lines.push(`- 主题：${manifest.input.topic || '（以素材为准）'}`);
  lines.push(`- SKILL：${manifest.skill.path}（sha256 ${manifest.skill.sha256.slice(0, 12)}…，运行时注入 prompt 与规则）`);
  lines.push(`- LLM：${manifest.llm.model}，调用 ${manifest.llm.calls.length} 次（缓存命中 ${manifest.llm.calls.filter((c) => c.cached).length} 次）`);
  lines.push(`- TTS：${manifest.tts.model} / ${manifest.tts.voice}，共 ${manifest.tts.shots.length} 镜（缓存命中 ${manifest.tts.shots.filter((s) => s.cached).length} 镜）`);
  lines.push(`- 时间轴：${manifest.timeline.totalDuration}s，${manifest.timeline.shots.length} 镜`);
  lines.push('');
  lines.push('## 时间轴');
  lines.push('');
  lines.push('| 镜号 | 起点 | 时长 | 音频起点 | 音频时长 | 旁白 |');
  lines.push('| --- | --- | --- | --- | --- | --- |');
  for (const s of manifest.timeline.shots) {
    lines.push(`| ${s.id} | ${s.start} | ${s.duration} | ${s.audioStart} | ${s.audioDuration} | ${mdEsc(s.spoken)} |`);
  }
  lines.push('');
  lines.push('## check 与自动修复');
  lines.push('');
  for (const r of manifest.checkRounds || []) {
    lines.push(`- 第 ${r.round} 轮：exit ${r.exitCode} / ${r.ms}ms / errors ${r.errors.length} / warnings ${r.warningCount} / 修复 ${r.fixes.length} 项`);
    for (const e of r.errors.slice(0, 8)) lines.push(`  - error [${e.section}] ${e.code} ${e.selector || ''} ${e.message}`.slice(0, 200));
    for (const f of r.fixes.slice(0, 12)) lines.push(`  - fix ${f.selector} → ${f.attr || `duration ${f.oldDuration}→${f.newDuration}`}`);
    for (const u of r.unfixed || []) lines.push(`  - 未修复 [${u.section}] ${u.code} ${u.selector} ${u.message}`.slice(0, 200));
  }
  lines.push('');
  lines.push('## 渲染与验证');
  lines.push('');
  lines.push(`- render：exit ${manifest.render.exitCode} / ${(manifest.render.ms / 1000).toFixed(1)}s / 输出 ${manifest.render.output}`);
  if (fp.width) lines.push(`- ffprobe：${fp.codec} ${fp.width}x${fp.height} ${fp.fps}fps / ${fa.codec || '无'} / ${v.ffprobe.duration}s / ${v.ffprobe.sizeBytes} 字节`);
  if (v.blackdetect) lines.push(`- blackdetect：${v.blackdetect.clean ? '无黑段' : JSON.stringify(v.blackdetect.segments)}`);
  if (v.volumedetect) lines.push(`- volumedetect：mean ${v.volumedetect.meanDb} dB / max ${v.volumedetect.maxDb} dB`);
  if (v.frames) lines.push(`- 抽帧：${v.frames.frames.map((f) => f.split(/[\\/]/).pop()).join('、')}（帧号 ${v.frames.frameIndices.join('/')}）`);
  lines.push(`- 验证结论：${v.ok ? '通过' : '未通过：' + (v.problems || []).join('；')}`);
  lines.push('- 说明：抽帧已生成供人工复核；本流水线以 check layout/contrast 报告、ffmpeg 黑帧/响度检测与 ffprobe 元数据作为程序化证据。');
  lines.push('');
  return lines.join('\n');
}

module.exports = { storyboardMarkdown, jobReport };
