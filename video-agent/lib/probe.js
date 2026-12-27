'use strict';

const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const { resolveTool } = require('./config');

function quoteCmdArg(a) {
  return '"' + String(a).replace(/"/g, '""') + '"';
}

/**
 * 异步运行外部命令（不阻塞 HTTP 服务），统一返回 { code, stdout, stderr, timedOut, ms }。
 * Windows 下 .cmd/.bat 通过 cmd.exe /d /s /c 执行并正确加引号，兼容中文/空格路径。
 */
function runAsync(command, args, opts = {}) {
  const started = Date.now();
  const timeoutMs = opts.timeoutMs || 10 * 60 * 1000;
  const env = Object.assign({}, process.env, opts.env || {}, { NO_COLOR: '1' });
  const isWinBatch = process.platform === 'win32' && /\.(cmd|bat)$/i.test(command);

  return new Promise((resolve) => {
    let child;
    try {
      if (isWinBatch) {
        const line = `${quoteCmdArg(command)} ${args.map(quoteCmdArg).join(' ')}`;
        // cmd /d /s /c：/s 会剥掉最外层一对引号，因此需要再包一对；
        // windowsVerbatimArguments 避免 Node 二次转义引号（否则中文路径 + 空格会 "不是内部或外部命令"）
        child = spawn(process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', `"${line}"`], {
          cwd: opts.cwd,
          env,
          windowsHide: true,
          windowsVerbatimArguments: true,
        });
      } else {
        child = spawn(command, args.map(String), { cwd: opts.cwd, env, windowsHide: true });
      }
    } catch (err) {
      resolve({ code: -1, stdout: '', stderr: err.message, timedOut: false, ms: Date.now() - started });
      return;
    }

    let stdout = '';
    let stderr = '';
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      try {
        child.kill();
      } catch (_) {
        /* ignore */
      }
    }, timeoutMs);

    child.stdout.on('data', (d) => {
      stdout += d.toString('utf8');
      if (opts.maxBuffer && stdout.length > opts.maxBuffer) stdout = stdout.slice(-opts.maxBuffer);
    });
    child.stderr.on('data', (d) => {
      stderr += d.toString('utf8');
      if (opts.maxBuffer && stderr.length > opts.maxBuffer) stderr = stderr.slice(-opts.maxBuffer);
    });
    child.on('error', (err) => {
      clearTimeout(timer);
      resolve({ code: -1, stdout, stderr: stderr + '\n' + err.message, timedOut, ms: Date.now() - started });
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      resolve({ code: typeof code === 'number' ? code : -1, stdout, stderr, timedOut, ms: Date.now() - started });
    });
  });
}

async function probeJson(file) {
  const r = await runAsync(resolveTool('ffprobe'), ['-v', 'error', '-print_format', 'json', '-show_format', '-show_streams', file], { timeoutMs: 60000 });
  if (r.code !== 0) throw new Error('ffprobe 失败：' + (r.stderr || r.stdout).slice(0, 400));
  return JSON.parse(r.stdout);
}

function parseFps(rate) {
  if (!rate) return 0;
  const [a, b] = String(rate).split('/').map(Number);
  if (!b) return Number(a) || 0;
  return Math.round((a / b) * 1000) / 1000;
}

async function probeMedia(file) {
  const j = await probeJson(file);
  const v = (j.streams || []).find((s) => s.codec_type === 'video');
  const a = (j.streams || []).find((s) => s.codec_type === 'audio');
  return {
    file,
    duration: Number(j.format && j.format.duration) || 0,
    sizeBytes: Number(j.format && j.format.size) || (fs.existsSync(file) ? fs.statSync(file).size : 0),
    formatName: j.format && j.format.format_name,
    video: v ? { codec: v.codec_name, width: v.width, height: v.height, fps: parseFps(v.r_frame_rate), pixFmt: v.pix_fmt } : null,
    audio: a ? { codec: a.codec_name, sampleRate: Number(a.sample_rate), channels: a.channels } : null,
  };
}

async function audioDuration(file) {
  const j = await probeJson(file);
  const d = Number(j.format && j.format.duration);
  if (!Number.isFinite(d) || d <= 0) throw new Error('无法读取音频时长：' + path.basename(file));
  return d;
}

async function blackdetect(file) {
  const r = await runAsync(resolveTool('ffmpeg'), ['-hide_banner', '-i', file, '-vf', 'blackdetect=d=0.1:pix_th=0.05', '-an', '-f', 'null', '-'], { timeoutMs: 180000 });
  const segments = [];
  const re = /black_start:([\d.]+)\s+black_end:([\d.]+)\s+black_duration:([\d.]+)/g;
  let m;
  while ((m = re.exec(r.stderr))) segments.push({ start: Number(m[1]), end: Number(m[2]), duration: Number(m[3]) });
  return { segments, clean: segments.length === 0, ok: r.code === 0 };
}

async function volumedetect(file) {
  const r = await runAsync(resolveTool('ffmpeg'), ['-hide_banner', '-i', file, '-vn', '-af', 'volumedetect', '-f', 'null', '-'], { timeoutMs: 180000 });
  const mean = /mean_volume:\s*(-?[\d.]+) dB/.exec(r.stderr);
  const max = /max_volume:\s*(-?[\d.]+) dB/.exec(r.stderr);
  return {
    ok: r.code === 0,
    meanDb: mean ? Number(mean[1]) : null,
    maxDb: max ? Number(max[1]) : null,
  };
}

/** 抽取 0% / 25% / 50% / 75% / 100% 五帧 */
async function extractFrames(mp4, outDir, prefix, duration, fps) {
  fs.mkdirSync(outDir, { recursive: true });
  const total = Math.max(1, Math.round(duration * (fps || 30)));
  const idxs = Array.from(new Set([0, Math.round((total - 1) * 0.25), Math.round((total - 1) * 0.5), Math.round((total - 1) * 0.75), total - 1]));
  const expr = idxs.map((n) => `eq(n\\,${n})`).join('+');
  const pattern = path.join(outDir, `${prefix}-%02d.jpg`);
  const r = await runAsync(resolveTool('ffmpeg'), ['-y', '-v', 'error', '-i', mp4, '-vf', `select='${expr}'`, '-fps_mode', 'passthrough', '-q:v', '2', pattern], { timeoutMs: 180000 });
  const files = fs.readdirSync(outDir).filter((f) => f.startsWith(prefix + '-') && f.endsWith('.jpg')).sort();
  return { ok: r.code === 0, frameIndices: idxs, frames: files.map((f) => path.join(outDir, f)), stderr: r.stderr.slice(0, 300) };
}

module.exports = { runAsync, probeJson, probeMedia, audioDuration, blackdetect, volumedetect, extractFrames };
