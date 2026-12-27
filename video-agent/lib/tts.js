'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { WORKSPACE_ROOT, getTtsScript, loadEnvFile } = require('./config');
const { runAsync, audioDuration } = require('./probe');

function ttsCacheKey(text, voice, speed) {
  return crypto.createHash('sha1').update(`${voice}|${speed}|${text}`).digest('hex').slice(0, 16);
}

/**
 * 调用工作区根目录 qwen-tts.mjs 合成单镜旁白（密钥只经子进程环境传入，不落日志）。
 */
async function synthesize({ text, outPath, voice, speed, timeoutMs = 90000 }) {
  const script = getTtsScript();
  if (!fs.existsSync(script)) return { ok: false, error: '找不到 TTS 脚本：' + script };
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const env = Object.assign({}, loadEnvFile(), { QWEN_TTS_VOICE: voice });
  const started = Date.now();
  const r = await runAsync(process.execPath, [script, text, '--out', outPath, '--voice', voice, '--speed', String(speed)], {
    cwd: WORKSPACE_ROOT,
    env,
    timeoutMs,
    maxBuffer: 200000,
  });
  const ms = Date.now() - started;
  // 日志里绝不回显环境变量；qwen-tts 的 stderr 本身不含密钥，仍做一次兜底脱敏
  const safeStderr = String(r.stderr || '').replace(/sk-[A-Za-z0-9_-]{8,}/g, '[REDACTED]').slice(0, 500);
  if (r.code !== 0 || !fs.existsSync(outPath) || fs.statSync(outPath).size < 1000) {
    return { ok: false, ms, error: r.timedOut ? 'TTS 超时' : `TTS 失败（exit ${r.code}）：${safeStderr}` };
  }
  try {
    const duration = await audioDuration(outPath);
    return { ok: true, ms, duration: Math.round(duration * 1000) / 1000, bytes: fs.statSync(outPath).size };
  } catch (err) {
    return { ok: false, ms, error: 'TTS 产物无法解析：' + err.message };
  }
}

module.exports = { synthesize, ttsCacheKey };
