'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const { AGENT_DIR, WORKSPACE_ROOT, getEnv, getSkill } = require('./lib/config');
const { createJob, getJob, listJobs, jobDirOf } = require('./lib/pipeline');

const PUBLIC_DIR = path.join(AGENT_DIR, 'public');
const MAX_BODY = 64 * 1024;
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.log': 'text/plain; charset=utf-8',
  '.mp4': 'video/mp4',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};
const ARTIFACTS = new Set([
  'storyboard.json',
  'storyboard.md',
  'manifest.json',
  'report.md',
  'input.json',
  'check-round-1.json',
  'check-round-2.json',
  'check-round-3.json',
  'logs/pipeline.log',
]);

function baseHeaders(extra) {
  return Object.assign(
    {
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      'Cache-Control': 'no-store',
    },
    extra || {}
  );
}

function sendJson(res, code, obj) {
  const body = Buffer.from(JSON.stringify(obj), 'utf8');
  res.writeHead(code, baseHeaders({ 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': body.length }));
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY) {
        reject(new Error('请求体超过 64KB 上限'));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function streamFile(req, res, file, mime, downloadName) {
  const stat = fs.statSync(file);
  const headers = baseHeaders({ 'Content-Type': mime, 'Accept-Ranges': 'bytes' });
  if (downloadName) headers['Content-Disposition'] = `attachment; filename="${downloadName}"`;
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
  if (range && stat.size > 0) {
    let start = range[1] === '' ? stat.size - Number(range[2] || 0) : Number(range[1]);
    let end = range[2] === '' ? stat.size - 1 : Number(range[2]);
    start = Math.max(0, Math.min(start, stat.size - 1));
    end = Math.max(start, Math.min(end, stat.size - 1));
    headers['Content-Range'] = `bytes ${start}-${end}/${stat.size}`;
    headers['Content-Length'] = end - start + 1;
    res.writeHead(206, headers);
    fs.createReadStream(file, { start, end }).pipe(res);
    return;
  }
  headers['Content-Length'] = stat.size;
  res.writeHead(200, headers);
  fs.createReadStream(file).pipe(res);
}

function healthPayload() {
  const skill = getSkill();
  const rules = skill.rules;
  return {
    ok: true,
    service: 'video-agent',
    skill: {
      path: path.relative(WORKSPACE_ROOT, skill.path).replace(/\\/g, '/'),
      schemaVersion: rules.schemaVersion,
      name: 'video-production',
    },
    models: { llm: rules.llm.model, tts: rules.tts.model },
    voices: rules.tts.voices,
    defaults: { targetDuration: 30, aspect: '16:9', voice: rules.tts.defaultVoice, mode: 'auto' },
    limits: {
      minDuration: rules.duration.min,
      maxDuration: rules.duration.max,
      minShots: rules.shots.min,
      maxShots: rules.shots.max,
      maxTopicChars: rules.input.maxTopicChars,
      maxMaterialChars: rules.input.maxMaterialChars,
      maxBodyBytes: MAX_BODY,
    },
    contentTypes: ['知识科普', '微课', '小故事', '广告宣传'],
  };
}

async function handle(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const pathname = decodeURIComponent(url.pathname);
  const method = req.method || 'GET';

  if (method === 'GET' && (pathname === '/' || pathname === '/index.html')) {
    const file = path.join(PUBLIC_DIR, 'index.html');
    if (!fs.existsSync(file)) return sendJson(res, 500, { ok: false, error: '缺少 public/index.html' });
    return streamFile(req, res, file, MIME['.html']);
  }
  if (method === 'GET' && pathname === '/favicon.ico') {
    res.writeHead(204, baseHeaders());
    return res.end();
  }
  if (method === 'GET' && pathname === '/api/health') return sendJson(res, 200, healthPayload());

  if (pathname === '/api/jobs' && method === 'GET') return sendJson(res, 200, { ok: true, jobs: listJobs() });

  if (pathname === '/api/jobs' && method === 'POST') {
    let body;
    try {
      body = JSON.parse((await readBody(req)) || '{}');
    } catch (err) {
      return sendJson(res, 400, { ok: false, error: '请求体不是合法 JSON 或过大' });
    }
    if (!body || typeof body !== 'object' || Array.isArray(body)) return sendJson(res, 400, { ok: false, error: '请求体必须是 JSON 对象' });
    const result = createJob(body, {});
    if (!result.ok) return sendJson(res, 400, { ok: false, errors: result.errors || [result.error || '创建任务失败'] });
    return sendJson(res, 200, { ok: true, taskId: result.taskId });
  }

  const m = /^\/api\/jobs\/([a-zA-Z0-9-]+)(?:\/(download|artifact))?$/.exec(pathname);
  if (m) {
    const taskId = m[1];
    const action = m[2] || '';
    let jobDir;
    try {
      jobDir = jobDirOf(taskId);
    } catch (_) {
      return sendJson(res, 400, { ok: false, error: '非法任务 ID' });
    }
    if (!fs.existsSync(jobDir)) return sendJson(res, 404, { ok: false, error: '任务不存在' });

    if (!action && method === 'GET') {
      const job = getJob(taskId);
      if (!job) return sendJson(res, 404, { ok: false, error: '任务不存在' });
      return sendJson(res, 200, { ok: true, job });
    }
    if (action === 'download' && method === 'GET') {
      const file = path.join(jobDir, 'renders', `${taskId}.mp4`);
      if (!fs.existsSync(file)) return sendJson(res, 404, { ok: false, error: '成片尚未生成' });
      return streamFile(req, res, file, 'video/mp4', `${taskId}.mp4`);
    }
    if (action === 'artifact' && method === 'GET') {
      const name = url.searchParams.get('name') || '';
      if (!ARTIFACTS.has(name)) return sendJson(res, 400, { ok: false, error: '不允许访问该产物' });
      const file = path.join(jobDir, ...name.split('/'));
      if (!fs.existsSync(file)) return sendJson(res, 404, { ok: false, error: '产物不存在' });
      const mime = MIME[path.extname(file)] || 'application/octet-stream';
      return streamFile(req, res, file, mime, name.replace(/\//g, '_'));
    }
    return sendJson(res, 405, { ok: false, error: '不支持的请求方法' });
  }

  return sendJson(res, 404, { ok: false, error: 'Not Found' });
}

function createServer() {
  return http.createServer((req, res) => {
    handle(req, res).catch((err) => {
      if (!res.headersSent) sendJson(res, 500, { ok: false, error: '服务端错误：' + String(err && err.message ? err.message : err).slice(0, 200) });
      else res.end();
    });
  });
}

function start() {
  let skill;
  try {
    skill = getSkill();
  } catch (err) {
    console.error('[video-agent] 启动失败：' + err.message);
    process.exit(1);
  }
  const env = getEnv();
  if (!env.apiKey || !env.baseUrl) {
    console.warn('[video-agent] 警告：未在根 .env 或环境变量中找到 DASHSCOPE_API_KEY / DASHSCOPE_BASE_URL，任务将在 LLM 阶段失败。请参考 .env.example。');
  }
  const server = createServer();
  server.on('error', (err) => {
    console.error('[video-agent] 监听失败：' + err.message);
    process.exit(1);
  });
  server.listen(env.port, env.host, () => {
    console.log(`video-agent 已启动：http://${env.host}:${env.port}/`);
    console.log(`SKILL：${skill.path}（分镜/合成/验收规则在运行时注入 prompt）`);
    console.log(`LLM：${skill.rules.llm.model} · TTS：${skill.rules.tts.model}（默认音色 ${skill.rules.tts.defaultVoice}）`);
    console.log('按 Ctrl+C 停止。任务单线程串行执行。');
  });
  return server;
}

if (require.main === module) start();

module.exports = { createServer, handle, healthPayload };
