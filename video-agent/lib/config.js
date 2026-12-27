'use strict';

const fs = require('fs');
const path = require('path');

const AGENT_DIR = path.resolve(__dirname, '..');
const WORKSPACE_ROOT = path.resolve(AGENT_DIR, '..');
const JOBS_DIR = path.join(AGENT_DIR, 'jobs');
const SKILL_PATH = process.env.SKILL_PATH || path.join(WORKSPACE_ROOT, 'skills', 'video-production', 'SKILL.md');

function parseEnvText(text) {
  const out = {};
  for (const rawLine of String(text).split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq <= 0) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    out[key] = val;
  }
  return out;
}

function loadEnvFile() {
  const p = path.join(WORKSPACE_ROOT, '.env');
  if (!fs.existsSync(p)) return {};
  return parseEnvText(fs.readFileSync(p, 'utf8'));
}

let _env = null;
function getEnv() {
  if (_env) return _env;
  const fileEnv = loadEnvFile();
  const pick = (k, fallback) => (process.env[k] !== undefined && process.env[k] !== '' ? process.env[k] : fileEnv[k] || fallback || '');
  _env = {
    apiKey: pick('DASHSCOPE_API_KEY'),
    baseUrl: pick('DASHSCOPE_BASE_URL').replace(/\/+$/, ''),
    port: Number(pick('PORT', '8787')),
    host: pick('HOST', '127.0.0.1'),
  };
  return _env;
}

let _skill = null;
function getSkill() {
  if (_skill) return _skill;
  if (!fs.existsSync(SKILL_PATH)) throw new Error('找不到 skill 文件：' + SKILL_PATH);
  const text = fs.readFileSync(SKILL_PATH, 'utf8');
  const m = text.match(/<!--\s*RULES:START\s*-->\s*```json\s*([\s\S]*?)```\s*<!--\s*RULES:END\s*-->/);
  if (!m) throw new Error('SKILL.md 缺少 RULES 机器可读区块');
  const rules = JSON.parse(m[1]);
  _skill = { text, rules, path: SKILL_PATH };
  return _skill;
}

function resolveTool(name) {
  const envKey = { hyperframes: 'HYPERFRAMES_BIN', ffprobe: 'FFPROBE_BIN', ffmpeg: 'FFMPEG_BIN' }[name];
  if (process.env[envKey]) return process.env[envKey];
  const exe = process.platform === 'win32' ? '.exe' : '';
  const local =
    name === 'hyperframes'
      ? path.join(WORKSPACE_ROOT, process.platform === 'win32' ? 'hyperframes.cmd' : 'hyperframes')
      : path.join(WORKSPACE_ROOT, 'hyperframes', 'tools', 'ffmpeg', 'bin', name + exe);
  if (fs.existsSync(local)) return local;
  return name; // 回退到 PATH
}

function getTtsScript() {
  return process.env.TTS_SCRIPT || path.join(WORKSPACE_ROOT, 'qwen-tts.mjs');
}

module.exports = {
  AGENT_DIR,
  WORKSPACE_ROOT,
  JOBS_DIR,
  SKILL_PATH,
  parseEnvText,
  loadEnvFile,
  getEnv,
  getSkill,
  resolveTool,
  getTtsScript,
};
