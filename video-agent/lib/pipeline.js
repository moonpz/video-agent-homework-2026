'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { JOBS_DIR, WORKSPACE_ROOT, getSkill, resolveTool, getEnv } = require('./config');
const { validateInput, isValidTaskId, safeJoin, validateTimeline } = require('./validate');
const { computeTimeline } = require('./timeline');
const { runAsync, probeMedia, blackdetect, volumedetect, extractFrames, audioDuration } = require('./probe');
const { synthesize, ttsCacheKey } = require('./tts');
const { generateStoryboard, refineStoryboard } = require('./llm');
const { generateProject } = require('./composer');
const { collectFindings, applyAutoFix } = require('./autofix');
const { storyboardMarkdown, jobReport } = require('./docs');

const PIPELINE_VERSION = '1.0.0';
const jobs = new Map();
let chain = Promise.resolve();

function enqueue(fn) {
  const p = chain.then(fn, fn);
  chain = p.then(() => {}, () => {});
  return p;
}

function redact(text) {
  let s = String(text || '');
  const env = getEnv();
  if (env.apiKey) s = s.split(env.apiKey).join('[REDACTED]');
  if (env.baseUrl) s = s.split(env.baseUrl).join('[BASE_URL]');
  return s.replace(/sk-[A-Za-z0-9_-]{8,}/g, '[REDACTED]').replace(/Bearer\s+\S+/gi, 'Bearer [REDACTED]');
}

function tail(text, n) {
  const s = String(text || '');
  return s.length > n ? s.slice(-n) : s;
}

function filterProgress(text) {
  return String(text || '')
    .split(/\r?\n/)
    .filter((l) => l.trim() && !l.startsWith('@hf-progress'))
    .slice(-40)
    .join('\n');
}

function nowIso() {
  return new Date().toISOString();
}

function newTaskId() {
  const d = new Date();
  const p = (x) => String(x).padStart(2, '0');
  const stamp = `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
  const rand = crypto.randomBytes(2).toString('hex');
  return `job-${stamp}-${rand}`;
}

function jobArtifacts(jobDir, taskId) {
  const has = (rel) => fs.existsSync(path.join(jobDir, rel));
  const framesDir = path.join(jobDir, 'frames');
  const frames = fs.existsSync(framesDir) ? fs.readdirSync(framesDir).filter((f) => f.endsWith('.jpg')) : [];
  return {
    video: has(`renders/${taskId}.mp4`) ? `renders/${taskId}.mp4` : null,
    storyboard: has('storyboard.json') ? 'storyboard.json' : null,
    storyboardMd: has('storyboard.md') ? 'storyboard.md' : null,
    manifest: has('manifest.json') ? 'manifest.json' : null,
    report: has('report.md') ? 'report.md' : null,
    check: has('check-round-1.json') ? 'check-round-1.json' : null,
    frames,
    logs: has('logs/pipeline.log') ? 'logs/pipeline.log' : null,
  };
}

function writeStatus(jobDir, state) {
  const payload = {
    taskId: state.taskId,
    status: state.status,
    phase: state.phase,
    pct: state.pct,
    message: state.message,
    error: state.error || null,
    createdAt: state.createdAt,
    updatedAt: state.updatedAt || nowIso(),
    artifacts: jobArtifacts(jobDir, state.taskId),
  };
  try {
    fs.writeFileSync(path.join(jobDir, 'status.json'), JSON.stringify(payload, null, 2) + '\n', 'utf8');
  } catch (_) {
    /* 状态文件写入失败不阻断流水线 */
  }
}

async function runCheck(jobDir, log) {
  const started = Date.now();
  const r = await runAsync(resolveTool('hyperframes'), ['check'], { cwd: jobDir, timeoutMs: 420000, maxBuffer: 600000 });
  const ms = Date.now() - started;
  log(`[check] hyperframes check → exit ${r.code}（${ms}ms）`);
  if (r.timedOut) throw new Error('HyperFrames check 超时');
  const dir = path.join(jobDir, '.hyperframes', 'artifacts', 'checks');
  let report = null;
  let jsonFile = null;
  if (fs.existsSync(dir)) {
    const files = fs
      .readdirSync(dir)
      .filter((f) => f.endsWith('.json'))
      .map((f) => ({ f, m: fs.statSync(path.join(dir, f)).mtimeMs }))
      .sort((a, b) => b.m - a.m);
    if (files.length) {
      jsonFile = files[0].f;
      report = JSON.parse(fs.readFileSync(path.join(dir, jsonFile), 'utf8'));
    }
  }
  if (!report) {
    return {
      exitCode: r.code,
      ms,
      ok: false,
      errors: [{ section: 'cli', code: 'check_no_report', severity: 'error', message: redact(tail(r.stderr || r.stdout, 400)) || 'check 未生成报告' }],
      warnings: [],
      jsonFile: null,
      report: null,
    };
  }
  const { errors, warnings } = collectFindings(report);
  const ok = errors.length === 0 && report.ok !== false && r.code === 0;
  return { exitCode: r.code, ms, ok, errors, warnings, jsonFile, report };
}

async function synthAll(shots, { jobDir, rules, voice, log, onProgress }) {
  const durMap = {};
  const list = [];
  const cacheDir = path.join(jobDir, 'cache');
  fs.mkdirSync(cacheDir, { recursive: true });
  for (let i = 0; i < shots.length; i++) {
    const s = shots[i];
    const speed = rules.tts.defaultSpeed;
    const key = ttsCacheKey(s.spoken, voice, speed);
    const out = path.join(jobDir, 'assets', 'audio', `${s.id}.wav`);
    const cached = path.join(cacheDir, `tts-${key}.wav`);
    let duration;
    let cachedHit = false;
    let ms = 0;
    if (fs.existsSync(cached) && fs.statSync(cached).size > 1000) {
      fs.copyFileSync(cached, out);
      duration = await audioDuration(out);
      cachedHit = true;
      log(`[tts] ${s.id} 命中缓存：${duration.toFixed(3)}s`);
    } else {
      const r = await synthesize({ text: s.spoken, outPath: out, voice, speed });
      if (!r.ok) throw new Error(`TTS 失败（${s.id}）：${redact(r.error)}`);
      ms = r.ms;
      duration = r.duration;
      fs.copyFileSync(out, cached);
      log(`[tts] ${s.id} 合成完成：${duration.toFixed(3)}s（${ms}ms）`);
    }
    durMap[s.id] = duration;
    list.push({
      id: s.id,
      text: s.spoken,
      voice,
      speed,
      file: `assets/audio/${s.id}.wav`,
      duration: Math.round(duration * 1000) / 1000,
      cacheKey: key,
      cached: cachedHit,
      ms,
    });
    if (onProgress) onProgress(i + 1, shots.length);
  }
  return { durMap, list };
}

async function runPipeline({ taskId, jobDir, input, rules, skillText, state, deliver, deliverMeta }) {
  const logPath = path.join(jobDir, 'logs', 'pipeline.log');
  fs.mkdirSync(path.dirname(logPath), { recursive: true });
  const log = (line) => {
    const s = `[${nowIso().slice(11, 19)}] ${redact(line)}`;
    state.logs.push(s);
    if (state.logs.length > 300) state.logs.splice(0, state.logs.length - 300);
    try {
      fs.appendFileSync(logPath, s + '\n', 'utf8');
    } catch (_) {
      /* ignore */
    }
  };
  const update = (phase, pct, message, status) => {
    state.phase = phase;
    state.pct = pct;
    state.message = message;
    if (status) state.status = status;
    state.updatedAt = nowIso();
    writeStatus(jobDir, state);
  };

  const skill = getSkill();
  const manifest = {
    pipelineVersion: PIPELINE_VERSION,
    taskId,
    status: 'running',
    createdAt: state.createdAt,
    finishedAt: null,
    skill: {
      path: path.relative(WORKSPACE_ROOT, skill.path).replace(/\\/g, '/'),
      sha256: crypto.createHash('sha256').update(skill.text).digest('hex'),
      rulesHash: crypto.createHash('sha256').update(JSON.stringify(skill.rules)).digest('hex'),
    },
    input: input.value,
    llm: { model: rules.llm.model, calls: [] },
    tts: { model: rules.tts.model, voice: input.value.voice, speed: rules.tts.defaultSpeed, shots: [] },
    timeline: null,
    compose: null,
    checkRounds: [],
    render: null,
    verify: null,
    timings: {},
    deliverables: { mp4: deliver || null, meta: deliverMeta || null },
    files: [],
  };
  const tStart = Date.now();
  log(`[pipeline] 任务 ${taskId} 开始：${input.value.type} / ${input.value.mode} / 目标 ${input.value.targetDuration}s`);

  try {
    // ---------- prepare ----------
    update('prepare', 2, '准备工作目录与规则');
    const { id, createdAt, ...inputCore } = JSON.parse(fs.readFileSync(path.join(jobDir, 'input.json'), 'utf8'));
    fs.writeFileSync(path.join(jobDir, 'input.json'), JSON.stringify({ id, createdAt, ...inputCore }, null, 2) + '\n', 'utf8');
    log(`[prepare] 读取 SKILL.md（${skill.text.length} 字符，rules ${Object.keys(rules).length} 项）并注入提示词`);

    // ---------- llm + tts + timeline（实测时长越界时允许 1 次 LLM 微调） ----------
    let final = null;
    let audioInfo = null;
    let plan = null;
    let lastErrors = [];
    for (let attempt = 0; attempt < 2; attempt++) {
      update('llm', attempt === 0 ? 8 : 30, attempt === 0 ? '调用百炼 LLM 生成分镜 JSON' : '实测时长偏离目标，请求 LLM 微调旁白');
      const gen = attempt === 0 ? await generateStoryboard({ input, rules, skillText, jobDir, log }) : await refineStoryboard({ storyboard: plan, input, rules, skillText, jobDir, log, errors: lastErrors });
      (gen.metas || []).forEach((m) => manifest.llm.calls.push({ label: m.label, model: m.model, requestId: m.requestId, usage: m.usage, latencyMs: m.latencyMs, cached: m.cached }));
      if (!gen.ok) {
        lastErrors = gen.errors || ['分镜生成失败'];
        log(`[llm] ${attempt === 0 ? '生成' : '微调'}未通过：${lastErrors.slice(0, 4).join('；')}`);
        if (attempt === 0) throw new Error('分镜生成/校验失败：' + lastErrors.slice(0, 5).join('；'));
        break;
      }
      plan = gen.storyboard;
      log(`[llm] 分镜通过校验：${plan.title}，${plan.shots.length} 镜（${plan.shots.map((s) => s.layout).join(' → ')}）`);

      update('tts', 25, `逐镜头合成旁白（0/${plan.shots.length}）`);
      audioInfo = await synthAll(plan.shots, {
        jobDir,
        rules,
        voice: input.value.voice,
        log,
        onProgress: (done, total) => update('tts', Math.round(25 + (done / total) * 18), `逐镜头合成旁白（${done}/${total}）`),
      });
      manifest.tts.shots = audioInfo.list;

      update('timeline', 45, '按 ffprobe 实测时长排时间轴');
      const tl = computeTimeline(plan.shots, audioInfo.durMap, rules);
      const total = tl.totalDuration;
      final = {
        id: taskId,
        title: plan.title || taskId,
        type: plan.type,
        audience: plan.audience,
        aspect: plan.aspect,
        resolution: plan.resolution,
        fps: plan.fps,
        voice: input.value.voice,
        ttsModel: rules.tts.model,
        palette: rules.themes[plan.type],
        totalDuration: total,
        shots: tl.shots,
      };
      const lo = Math.max(rules.duration.min, Math.round(input.value.targetDuration * 0.75 * 100) / 100);
      const hi = Math.min(rules.duration.max, Math.round(input.value.targetDuration * 1.25 * 100) / 100);
      log(`[timeline] 实测总时长 ${total}s（目标 ${input.value.targetDuration}s，允许区间 ${lo}–${hi}s）`);
      const tv = validateTimeline(final, rules);
      if (!tv.ok) {
        lastErrors = tv.errors;
        log('[timeline] 校验失败：' + tv.errors.slice(0, 5).join('；'));
        if (attempt === 0) continue;
        throw new Error('时间轴校验失败：' + tv.errors.slice(0, 4).join('；'));
      }
      if (total < lo || total > hi) {
        lastErrors = [`实测总时长 ${total}s，超出允许范围 ${lo}–${hi}s（目标 ${input.value.targetDuration}s），请据此增减旁白字数`];
        if (attempt === 0) continue;
        log('[timeline] 微调后仍偏离目标区间，但处于 15–40s 合法区间，继续渲染');
      }
      break;
    }
    if (!final) throw new Error('分镜与时间轴生成失败：' + lastErrors.join('；'));
    manifest.timeline = {
      totalDuration: final.totalDuration,
      shots: final.shots.map((s) => ({
        id: s.id,
        layout: s.layout,
        start: s.start,
        duration: s.duration,
        audioStart: s.tts.audioStart,
        audioEnd: s.tts.audioEnd,
        audioDuration: s.tts.duration,
        spoken: s.spoken,
        onScreenText: s.onScreenText,
        captions: s.captions,
      })),
    };
    manifest.timings.llmAndTtsMs = Date.now() - tStart;

    // ---------- compose ----------
    update('compose', 50, '生成 HyperFrames 项目（index.html + 场景 + 时间轴）');
    const proj = generateProject({ projectDir: jobDir, storyboard: final, rules });
    fs.writeFileSync(path.join(jobDir, 'storyboard.json'), JSON.stringify(final, null, 2) + '\n', 'utf8');
    fs.writeFileSync(path.join(jobDir, 'storyboard.md'), storyboardMarkdown(final), 'utf8');
    manifest.compose = { files: proj.files, sfx: proj.sfxPlan, theme: proj.theme };
    log(`[compose] 写入 ${proj.files.length} 个项目文件 + 音效 ${proj.sfxPlan.length} 条，参考配色 ${proj.theme.ground}`);

    // ---------- check + 自动修复 ----------
    update('check', 60, '运行 HyperFrames check');
    const maxRepair = rules.llm.maxRepairRounds || 2;
    let checkOk = false;
    let lastCheckErrors = [];
    for (let round = 0; round <= maxRepair; round++) {
      const r = await runCheck(jobDir, log);
      const rec = {
        round: round + 1,
        exitCode: r.exitCode,
        ms: r.ms,
        ok: r.ok,
        errors: r.errors,
        warningCount: r.warnings.length,
        warningCodes: [...new Set(r.warnings.map((w) => w.code))],
        reportFile: r.jsonFile ? `.hyperframes/artifacts/checks/${r.jsonFile}` : null,
        fixes: [],
        unfixed: [],
      };
      if (r.report) fs.writeFileSync(path.join(jobDir, `check-round-${round + 1}.json`), JSON.stringify(r.report, null, 2) + '\n', 'utf8');
      if (r.ok) {
        manifest.checkRounds.push(rec);
        checkOk = true;
        log(`[check] 第 ${round + 1} 轮通过：0 error，${r.warnings.length} warning（${rec.warningCodes.join(', ') || '无'}）`);
        break;
      }
      lastCheckErrors = r.errors;
      log(`[check] 第 ${round + 1} 轮未通过：${r.errors.length} error（${[...new Set(r.errors.map((e) => e.code))].join(', ')}）`);
      if (round === maxRepair) {
        manifest.checkRounds.push(rec);
        break;
      }
      const fix = applyAutoFix(jobDir, r.errors);
      rec.fixes = fix.fixes;
      rec.unfixed = fix.unfixed;
      manifest.checkRounds.push(rec);
      fix.fixes.forEach((f) => log(`[autofix] ${f.selector} 应用 ${f.attr || `data-duration ${f.oldDuration}→${f.newDuration}`}（${f.code}）`));
      fix.unfixed.forEach((u) => log(`[autofix] 无法自动修复：${u.code} ${u.selector}`));
      if (fix.fixes.length === 0) {
        log('[autofix] 没有可应用的修复，停止重试');
        break;
      }
      update('check', 62, `自动修复第 ${round + 1} 轮：${fix.fixes.length} 项，重新 check`);
    }
    if (!checkOk) throw new Error('check 未通过：' + lastCheckErrors.slice(0, 4).map((e) => `${e.code} ${e.message}`.slice(0, 120)).join('；'));
    manifest.timings.checkMs = manifest.checkRounds.reduce((n, r) => n + r.ms, 0);

    // ---------- render ----------
    update('render', 70, 'HyperFrames 渲染中（软件 GPU，约需数分钟）');
    const outRel = `renders/${taskId}.mp4`;
    const outAbs = path.join(jobDir, 'renders', `${taskId}.mp4`);
    if (fs.existsSync(outAbs)) fs.rmSync(outAbs, { force: true });
    const args = ['render', '--workers', String(rules.render.workers || 4)];
    if (rules.render.browserGpu === false) args.push('--no-browser-gpu');
    args.push('--output', outRel);
    const rr = await runAsync(resolveTool('hyperframes'), args, { cwd: jobDir, timeoutMs: 1800000, maxBuffer: 4000000 });
    const rendered = fs.existsSync(outAbs);
    manifest.render = {
      command: `hyperframes ${args.join(' ')}`,
      exitCode: rr.code,
      ms: rr.ms,
      timedOut: rr.timedOut,
      output: outRel,
      exists: rendered,
      sizeBytes: rendered ? fs.statSync(outAbs).size : 0,
      logTail: redact(filterProgress(rr.stdout + '\n' + rr.stderr)),
    };
    manifest.timings.renderMs = rr.ms;
    log(`[render] exit ${rr.code}，${(rr.ms / 1000).toFixed(1)}s，${manifest.render.sizeBytes} 字节`);
    if (rr.code !== 0 || !rendered) throw new Error(`渲染失败（exit ${rr.code}${rr.timedOut ? '，超时' : ''}）：${redact(filterProgress(rr.stderr || rr.stdout)).slice(-300)}`);

    // ---------- verify ----------
    update('verify', 92, 'ffprobe / 黑帧 / 响度 / 抽帧验证');
    const pr = await probeMedia(outAbs);
    const bd = await blackdetect(outAbs);
    const vd = await volumedetect(outAbs);
    const fr = await extractFrames(outAbs, path.join(jobDir, 'frames'), taskId, pr.duration, rules.resolution.fps);
    const problems = [];
    if (!pr.video) problems.push('缺少视频流');
    else {
      if (pr.video.width !== rules.resolution.width || pr.video.height !== rules.resolution.height) problems.push(`分辨率 ${pr.video.width}x${pr.video.height} 不符合 ${rules.resolution.width}x${rules.resolution.height}`);
      if (Math.abs(pr.video.fps - rules.resolution.fps) > 0.05) problems.push(`帧率 ${pr.video.fps} 不符合 ${rules.resolution.fps}`);
      if (pr.video.codec !== 'h264') problems.push('视频编码不是 h264：' + pr.video.codec);
    }
    if (!pr.audio) problems.push('缺少音频流');
    if (Math.abs(pr.duration - final.totalDuration) > 0.45) problems.push(`成片时长 ${pr.duration}s 与时间轴 ${final.totalDuration}s 偏差超过 0.45s`);
    if (!bd.clean) problems.push('检测到黑帧段：' + JSON.stringify(bd.segments));
    if (vd.meanDb === null || vd.maxDb === null || vd.maxDb < -50) problems.push('成片音频接近静音');
    if (!fr.ok || fr.frames.length < 5) problems.push(`抽帧不足 5 张（${fr.frames.length}）`);
    manifest.verify = { ok: problems.length === 0, problems, ffprobe: pr, blackdetect: bd, volumedetect: vd, frames: fr };
    log(`[verify] ${problems.length ? '未通过：' + problems.join('；') : `通过：${pr.video.width}x${pr.video.height} ${pr.video.fps}fps ${pr.duration}s，无黑帧，mean ${vd.meanDb}dB，抽帧 ${fr.frames.length} 张`}`);
    if (problems.length) throw new Error('成片验证未通过：' + problems.join('；'));

    // ---------- finalize ----------
    manifest.finishedAt = nowIso();
    manifest.status = 'done';
    manifest.timings.totalMs = Date.now() - tStart;
    manifest.files = collectFiles(jobDir);
    fs.writeFileSync(path.join(jobDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');
    fs.writeFileSync(path.join(jobDir, 'report.md'), jobReport(manifest), 'utf8');
    const delivered = deliverArtifacts({ jobDir, taskId, manifest, deliver, deliverMeta });
    manifest.deliverables = delivered;
    fs.writeFileSync(path.join(jobDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');
    log(`[done] 任务完成，成片 ${outRel}（${(manifest.timings.totalMs / 1000).toFixed(1)}s）`);
    update('done', 100, '完成', 'done');
    return { ok: true, taskId, manifest, jobDir };
  } catch (err) {
    const message = redact(err && err.message ? err.message : String(err));
    log(`[failed] ${message}`);
    manifest.status = 'failed';
    manifest.error = message;
    manifest.finishedAt = nowIso();
    manifest.timings.totalMs = Date.now() - tStart;
    manifest.files = collectFiles(jobDir);
    try {
      fs.writeFileSync(path.join(jobDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');
      fs.writeFileSync(path.join(jobDir, 'report.md'), jobReport(manifest), 'utf8');
    } catch (_) {
      /* ignore */
    }
    state.error = message;
    state.status = 'failed';
    state.updatedAt = nowIso();
    writeStatus(jobDir, state);
    return { ok: false, taskId, error: message, manifest, jobDir };
  }
}

function collectFiles(jobDir, rel = '', out = [], depth = 0) {
  if (depth > 2) return out;
  const abs = path.join(jobDir, rel);
  if (!fs.existsSync(abs)) return out;
  for (const name of fs.readdirSync(abs)) {
    if (['cache', '.hyperframes', 'node_modules'].includes(name) && depth === 0) continue;
    const childRel = rel ? `${rel}/${name}` : name;
    const st = fs.statSync(path.join(jobDir, childRel));
    if (st.isDirectory()) {
      if (name === 'frames') {
        out.push(...fs.readdirSync(path.join(jobDir, childRel)).map((f) => `${childRel}/${f}`));
      } else collectFiles(jobDir, childRel, out, depth + 1);
    } else out.push(childRel);
  }
  return out;
}

function deliverArtifacts({ jobDir, taskId, deliver, deliverMeta }) {
  const result = { mp4: null, meta: null };
  try {
    if (deliver) {
      const dst = safeJoin(WORKSPACE_ROOT, deliver);
      fs.mkdirSync(path.dirname(dst), { recursive: true });
      fs.copyFileSync(path.join(jobDir, 'renders', `${taskId}.mp4`), dst);
      result.mp4 = path.relative(WORKSPACE_ROOT, dst).replace(/\\/g, '/');
    }
  } catch (err) {
    result.mp4Error = redact(err.message);
  }
  try {
    if (deliverMeta) {
      const dir = safeJoin(WORKSPACE_ROOT, deliverMeta);
      fs.mkdirSync(dir, { recursive: true });
      for (const f of ['input.json', 'storyboard.json', 'storyboard.md', 'manifest.json', 'report.md']) {
        const src = path.join(jobDir, f);
        if (fs.existsSync(src)) fs.copyFileSync(src, path.join(dir, f));
      }
      const logs = path.join(dir, 'logs');
      fs.mkdirSync(logs, { recursive: true });
      for (const m of fs.readdirSync(path.join(jobDir, 'logs'))) {
        fs.copyFileSync(path.join(jobDir, 'logs', m), path.join(logs, m));
      }
      const framesDir = path.join(jobDir, 'frames');
      if (fs.existsSync(framesDir)) {
        fs.mkdirSync(path.join(dir, 'frames'), { recursive: true });
        for (const f of fs.readdirSync(framesDir)) fs.copyFileSync(path.join(framesDir, f), path.join(dir, 'frames', f));
      }
      for (const f of ['check-round-1.json', 'check-round-2.json', 'check-round-3.json']) {
        const src = path.join(jobDir, f);
        if (fs.existsSync(src)) fs.copyFileSync(src, path.join(dir, f));
      }
      result.meta = path.relative(WORKSPACE_ROOT, dir).replace(/\\/g, '/');
    }
  } catch (err) {
    result.metaError = redact(err.message);
  }
  return result;
}

function createJob(rawInput, opts = {}) {
  let skill;
  try {
    skill = getSkill();
  } catch (err) {
    return { ok: false, errors: [err.message] };
  }
  const v = validateInput(rawInput, skill.rules);
  if (!v.ok) return { ok: false, errors: v.errors };
  const taskId = opts.id || newTaskId();
  if (!isValidTaskId(taskId)) return { ok: false, errors: ['任务 ID 仅允许 3–64 位小写字母/数字/连字符，且以字母或数字开头'] };
  let jobDir;
  try {
    jobDir = safeJoin(JOBS_DIR, taskId);
  } catch (err) {
    return { ok: false, errors: [err.message] };
  }
  const running = jobs.get(taskId);
  if (running && running.status !== 'done' && running.status !== 'failed') return { ok: false, errors: ['任务正在运行：' + taskId] };
  if (fs.existsSync(path.join(jobDir, 'status.json')) && !opts.force) return { ok: false, errors: ['任务 ID 已存在（请换新 ID，或传 force 覆盖）：' + taskId] };
  if (opts.force && fs.existsSync(jobDir)) fs.rmSync(jobDir, { recursive: true, force: true });
  fs.mkdirSync(path.join(jobDir, 'logs'), { recursive: true });
  const createdAt = nowIso();
  fs.writeFileSync(path.join(jobDir, 'input.json'), JSON.stringify({ id: taskId, createdAt, ...v.value }, null, 2) + '\n', 'utf8');
  const state = { taskId, status: 'queued', phase: 'queued', pct: 0, message: '排队中', logs: [], error: null, createdAt, updatedAt: createdAt, jobDir, promise: null };
  jobs.set(taskId, state);
  writeStatus(jobDir, state);
  state.promise = enqueue(() =>
    runPipeline({ taskId, jobDir, input: v, rules: skill.rules, skillText: skill.text, state, deliver: opts.deliver, deliverMeta: opts.deliverMeta })
  );
  return { ok: true, taskId, jobDir, promise: state.promise };
}

async function runJob(rawInput, opts = {}) {
  const created = createJob(rawInput, opts);
  if (!created.ok) return created;
  const result = await created.promise;
  return { ...result, taskId: created.taskId, promise: created.promise };
}

function readStatus(jobDir) {
  try {
    return JSON.parse(fs.readFileSync(path.join(jobDir, 'status.json'), 'utf8'));
  } catch (_) {
    return null;
  }
}

function getJob(taskId) {
  if (!isValidTaskId(taskId)) return null;
  let jobDir;
  try {
    jobDir = safeJoin(JOBS_DIR, taskId);
  } catch (_) {
    return null;
  }
  const mem = jobs.get(taskId);
  const disk = readStatus(jobDir);
  if (!mem && !disk) return null;
  const base = disk || { taskId, status: mem.status, phase: mem.phase, pct: mem.pct, message: mem.message, error: mem.error, createdAt: mem.createdAt, updatedAt: mem.updatedAt };
  return {
    ...base,
    artifacts: jobArtifacts(jobDir, taskId),
    logs: mem ? mem.logs.slice(-80) : readLogTail(jobDir, 80),
    running: !!(mem && mem.status !== 'done' && mem.status !== 'failed'),
  };
}

function readLogTail(jobDir, n) {
  try {
    return fs
      .readFileSync(path.join(jobDir, 'logs', 'pipeline.log'), 'utf8')
      .split(/\r?\n/)
      .filter(Boolean)
      .slice(-n);
  } catch (_) {
    return [];
  }
}

function listJobs() {
  if (!fs.existsSync(JOBS_DIR)) return [];
  const out = [];
  for (const name of fs.readdirSync(JOBS_DIR)) {
    const st = readStatus(path.join(JOBS_DIR, name));
    if (st) out.push({ taskId: st.taskId, status: st.status, phase: st.phase, pct: st.pct, message: st.message, createdAt: st.createdAt, updatedAt: st.updatedAt, type: undefined, artifacts: st.artifacts });
  }
  for (const st of out) {
    const mem = jobs.get(st.taskId);
    if (mem) {
      st.status = mem.status;
      st.phase = mem.phase;
      st.pct = mem.pct;
      st.message = mem.message;
      st.updatedAt = mem.updatedAt;
    }
    try {
      const inp = JSON.parse(fs.readFileSync(path.join(JOBS_DIR, st.taskId, 'input.json'), 'utf8'));
      st.type = inp.type;
      st.topic = inp.topic;
    } catch (_) {
      /* ignore */
    }
  }
  return out.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
}

function jobDirOf(taskId) {
  if (!isValidTaskId(taskId)) throw new Error('非法任务 ID');
  return safeJoin(JOBS_DIR, taskId);
}

module.exports = { createJob, runJob, getJob, listJobs, jobDirOf, newTaskId, PIPELINE_VERSION };
