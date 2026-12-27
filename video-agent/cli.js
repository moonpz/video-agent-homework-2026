'use strict';

const fs = require('fs');
const path = require('path');
const { WORKSPACE_ROOT, getSkill, getEnv } = require('./lib/config');
const { createJob, getJob, listJobs } = require('./lib/pipeline');

function parseFlags(list) {
  const out = {};
  for (let i = 0; i < list.length; i++) {
    const a = list[i];
    if (!a.startsWith('--')) continue;
    const key = a.slice(2);
    const next = list[i + 1];
    if (next !== undefined && !next.startsWith('--')) {
      out[key] = next;
      i++;
    } else {
      out[key] = true;
    }
  }
  return out;
}

function printHelp() {
  console.log(`video-agent CLI（读取 skills/video-production/SKILL.md 作为规则来源）

用法：
  node cli.js run --type 微课 --topic "TTS 是怎么把文字变成声音的" --duration 30 [选项]
  node cli.js list
  node cli.js status <taskId>

run 选项：
  --type <知识科普|微课|小故事|广告宣传>   视频类型（必填）
  --mode <auto|material>                   auto=AI 自动补全分镜文案；material=基于用户素材（默认 auto）
  --topic "<文本>"                         主题 / 选题（≤200 字）
  --material "<文本>"                      素材正文（≤3000 字），与 --material-file 二选一
  --material-file <path>                   从 .txt/.md 文件读取素材（相对工作区根目录）
  --duration <15-40>                       目标时长秒数（默认 30）
  --voice <音色>                           默认 longanlingxin_v3.1
  --audience "<文本>"                      受众（可选，≤100 字）
  --style "<文本>"                         风格（可选，≤100 字）
  --id <taskId>                            指定任务 ID（小写字母/数字/连字符）
  --force                                  覆盖已存在的同 ID 任务目录
  --deliver <相对路径.mp4>                 完成后把成片复制到工作区内指定路径
  --deliver-meta <相对目录>                完成后复制 input/storyboard/manifest/report/logs/frames

示例：
  node cli.js run --id 03-agent-demo --type 微课 --mode auto --topic "TTS 是怎么把文字变成声音的" --duration 30 --audience "对 AI 语音好奇的初学者" --style "清晰、有节奏、深浅色对比鲜明的微课" --deliver deliverables/03-agent-demo.mp4 --deliver-meta deliverables/agent-run-03 --force
`);
}

async function cmdRun(flags) {
  let skill;
  try {
    skill = getSkill();
  } catch (err) {
    console.error('读取 skill 失败：' + err.message);
    process.exit(1);
  }
  const env = getEnv();
  if (!env.apiKey || !env.baseUrl) {
    console.error('缺少 DASHSCOPE_API_KEY / DASHSCOPE_BASE_URL（请配置根目录 .env，参考 .env.example）');
    process.exit(1);
  }
  let material = typeof flags.material === 'string' ? flags.material : '';
  if (typeof flags['material-file'] === 'string') {
    const file = path.resolve(WORKSPACE_ROOT, flags['material-file']);
    if (!file.startsWith(WORKSPACE_ROOT + path.sep) && file !== WORKSPACE_ROOT) {
      console.error('--material-file 必须位于工作区内');
      process.exit(2);
    }
    if (!/\.(txt|md)$/i.test(file)) {
      console.error('--material-file 只支持 .txt / .md');
      process.exit(2);
    }
    if (!fs.existsSync(file)) {
      console.error('找不到素材文件：' + flags['material-file']);
      process.exit(2);
    }
    const text = fs.readFileSync(file, 'utf8').trim();
    if (text.length > 200000) {
      console.error('素材文件过大');
      process.exit(2);
    }
    material = material ? material + '\n' + text : text;
  }
  const input = {
    type: flags.type || '',
    mode: flags.mode || 'auto',
    topic: typeof flags.topic === 'string' ? flags.topic : '',
    material,
    targetDuration: flags.duration !== undefined ? Number(flags.duration) : 30,
    aspect: '16:9',
    voice: typeof flags.voice === 'string' ? flags.voice : skill.rules.tts.defaultVoice,
    audience: typeof flags.audience === 'string' ? flags.audience : '',
    style: typeof flags.style === 'string' ? flags.style : '',
  };
  const created = createJob(input, {
    id: typeof flags.id === 'string' ? flags.id : undefined,
    force: !!flags.force,
    deliver: typeof flags.deliver === 'string' ? flags.deliver : undefined,
    deliverMeta: typeof flags['deliver-meta'] === 'string' ? flags['deliver-meta'] : undefined,
  });
  if (!created.ok) {
    console.error('输入校验失败：');
    for (const e of created.errors || []) console.error(' - ' + e);
    process.exit(2);
  }
  console.log(`任务 ${created.taskId} 已创建`);
  console.log(`SKILL：${skill.path}`);
  console.log(`LLM：${skill.rules.llm.model} · TTS：${skill.rules.tts.model} / ${input.voice}`);
  const seen = new Set();
  const timer = setInterval(() => {
    const job = getJob(created.taskId);
    if (!job) return;
    for (const line of job.logs) {
      if (!seen.has(line)) {
        seen.add(line);
        console.log(line);
      }
    }
  }, 400);
  const result = await created.promise;
  clearInterval(timer);
  const job = getJob(created.taskId);
  if (job) {
    for (const line of job.logs) {
      if (!seen.has(line)) {
        seen.add(line);
        console.log(line);
      }
    }
  }
  if (!result.ok) {
    console.error('\n任务失败：' + result.error);
    console.error('产物与日志保留在 video-agent/jobs/' + created.taskId + '/');
    process.exit(1);
  }
  const m = result.manifest;
  console.log('\n===== 完成 =====');
  console.log(`任务 ID：${m.taskId}`);
  console.log(`成片：video-agent/jobs/${m.taskId}/${m.render.output}（${m.render.sizeBytes} 字节）`);
  if (m.deliverables && m.deliverables.mp4) console.log(`已复制成片：${m.deliverables.mp4}`);
  if (m.deliverables && m.deliverables.meta) console.log(`已复制元数据：${m.deliverables.meta}`);
  console.log(`时长：${m.timeline.totalDuration}s · ${m.verify.ffprobe.video.width}x${m.verify.ffprobe.video.height} ${m.verify.ffprobe.video.fps}fps ${m.verify.ffprobe.video.codec} + ${m.verify.ffprobe.audio.codec}`);
  console.log(`check：${m.checkRounds.map((r) => `第${r.round}轮 exit ${r.exitCode} errors ${r.errors.length} 修复 ${r.fixes.length}`).join('；')}`);
  console.log(`ffprobe 时长：${m.verify.ffprobe.duration}s · 黑帧：${m.verify.blackdetect.clean ? '无' : '有'} · 响度 mean ${m.verify.volumedetect.meanDb}dB / max ${m.verify.volumedetect.maxDb}dB`);
  console.log(`抽帧：${m.verify.frames.frames.map((f) => path.basename(f)).join(', ')}`);
  console.log(`LLM 调用 ${m.llm.calls.length} 次（缓存 ${m.llm.calls.filter((c) => c.cached).length}）· TTS ${m.tts.shots.length} 镜（缓存 ${m.tts.shots.filter((s) => s.cached).length}）`);
  console.log(`总耗时：${(m.timings.totalMs / 1000).toFixed(1)}s（render ${(m.timings.renderMs / 1000).toFixed(1)}s）`);
}

function cmdList() {
  const list = listJobs();
  if (!list.length) {
    console.log('暂无任务');
    return;
  }
  for (const j of list) {
    console.log(`${j.taskId}\t${j.status}\t${j.pct}%\t${j.type || '-'}\t${j.topic || ''}\t${j.createdAt}`);
  }
}

function cmdStatus(id) {
  if (!id) {
    console.error('用法：node cli.js status <taskId>');
    process.exit(2);
  }
  const job = getJob(id);
  if (!job) {
    console.error('任务不存在：' + id);
    process.exit(1);
  }
  console.log(JSON.stringify(job, null, 2));
}

(async () => {
  const cmd = process.argv[2] || 'help';
  const flags = parseFlags(process.argv.slice(3));
  if (cmd === 'run') return cmdRun(flags);
  if (cmd === 'list') return cmdList();
  if (cmd === 'status') return cmdStatus(process.argv[3]);
  printHelp();
})();
