#!/usr/bin/env node
/**
 * Qwen-Audio-3.1-TTS 命令行合成脚本（零依赖，Node 18+）
 *
 * 用法：
 *   node qwen-tts.mjs "要合成的文本" [--out output.wav] [--model qwen-audio-3.1-tts-plus]
 *   node qwen-tts.mjs "文本" --model qwen-audio-3.1-tts-flash --voice longanhuan_v3.1 --out out/demo.wav
 *   echo "从标准输入读取" | node qwen-tts.mjs --out out/stdin.wav
 *   node qwen-tts.mjs --help
 *
 * 密钥等配置从同目录 .env 读取（也可直接设置环境变量，环境变量优先）。
 * 不会打印或回显任何密钥。
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function loadDotEnv(file) {
  try {
    const raw = await fs.readFile(file, 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      const t = line.trim();
      if (!t || t.startsWith('#')) continue;
      const i = t.indexOf('=');
      if (i < 1) continue;
      const k = t.slice(0, i).trim();
      let v = t.slice(i + 1).trim();
      if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
        v = v.slice(1, -1);
      }
      if (process.env[k] === undefined) process.env[k] = v;
    }
  } catch {
    /* .env 不存在时忽略，依赖环境变量 */
  }
}

const HELP = `Qwen-Audio-3.1-TTS 合成脚本

用法:
  node qwen-tts.mjs "文本" [选项]
  echo "文本" | node qwen-tts.mjs [选项]

选项:
  -o, --out <文件>           输出文件，默认 output.<format>
  --model <id>               模型 ID，默认 ${process.env.QWEN_TTS_MODEL || 'qwen-audio-3.1-tts-plus'}
                             可选: qwen-audio-3.1-tts-plus / qwen-audio-3.1-tts-flash
  --voice <id>               音色，默认 ${process.env.QWEN_TTS_VOICE || 'longanlingxin_v3.1'}
                             音色必须与模型匹配，plus 只有 4 个系统音色：
                             longanlingxin_v3.1 / xunanchuan_v3.1 / longanhuan_v3.1 / longanfengyue_v3.1
  --format <格式>            mp3 | pcm | wav | opus，默认 ${process.env.QWEN_TTS_FORMAT || 'wav'}
  --sample-rate <Hz>         采样率，默认 24000
  --speed <倍率>             语速 0.5 ~ 2.0，默认 1.0
  --instruction <指令>       指令控制（情感/方言/角色），部分音色支持
  --print-url                额外打印音频临时链接（24 小时有效）
  --help, -h                 显示帮助

配置（.env 或环境变量）:
  DASHSCOPE_API_KEY          百炼工作空间 API Key（必填）
  DASHSCOPE_BASE_URL         默认 https://dashscope.aliyuncs.com（也可填你的百炼工作空间专属地址）
  QWEN_TTS_MODEL             默认模型
  QWEN_TTS_VOICE             默认音色
`;

function parseArgs(argv) {
  const opts = {};
  const positionals = [];
  const takesValue = new Set([
    '--text', '--out', '-o', '--model', '--voice', '--format',
    '--sample-rate', '--speed', '--instruction',
  ]);
  for (let i = 0; i < argv.length; i++) {
    let a = argv[i];
    if (a === '--help' || a === '-h') {
      opts.help = true;
    } else if (a === '--print-url') {
      opts.printUrl = true;
    } else if (a.startsWith('--') && a.includes('=')) {
      const idx = a.indexOf('=');
      opts[a.slice(0, idx)] = a.slice(idx + 1);
    } else if (takesValue.has(a)) {
      const v = argv[i + 1];
      if (v === undefined) throw new Error(`参数 ${a} 缺少值`);
      opts[a] = v;
      i++;
    } else if (a.startsWith('-')) {
      throw new Error(`未知参数: ${a}`);
    } else {
      positionals.push(a);
    }
  }
  return { opts, positionals };
}

async function readStdin() {
  if (process.stdin.isTTY) return '';
  const chunks = [];
  for await (const c of process.stdin) chunks.push(c);
  return Buffer.concat(chunks).toString('utf8').trim();
}

async function main() {
  await loadDotEnv(path.join(__dirname, '.env'));
  const { opts, positionals } = parseArgs(process.argv.slice(2));

  if (opts.help) {
    console.log(HELP);
    return;
  }

  const model = opts['--model'] || process.env.QWEN_TTS_MODEL || 'qwen-audio-3.1-tts-plus';
  const voice = opts['--voice'] || process.env.QWEN_TTS_VOICE || 'longanlingxin_v3.1';
  const format = (opts['--format'] || process.env.QWEN_TTS_FORMAT || 'wav').toLowerCase();
  const sampleRate = Number(opts['--sample-rate'] || 24000);
  const speed = opts['--speed'] !== undefined ? Number(opts['--speed']) : undefined;
  const instruction = opts['--instruction'];

  if (!['mp3', 'pcm', 'wav', 'opus'].includes(format)) {
    throw new Error(`不支持的 format: ${format}`);
  }

  let text = opts['--text'] || positionals.join(' ').trim();
  if (!text) text = await readStdin();
  if (!text) {
    console.error('没有待合成文本。用法：node qwen-tts.mjs "你好"');
    process.exitCode = 1;
    return;
  }

  const apiKey = process.env.DASHSCOPE_API_KEY;
  if (!apiKey) {
    console.error('缺少 DASHSCOPE_API_KEY。请在同目录 .env 中设置，或先设置环境变量。');
    process.exitCode = 1;
    return;
  }

  const baseUrl = (process.env.DASHSCOPE_BASE_URL || 'https://dashscope.aliyuncs.com').replace(/\/+$/, '');
  const endpoint = `${baseUrl}/api/v1/services/audio/tts/SpeechSynthesizer`;

  const input = {
    text,
    voice,
    format,
    sample_rate: sampleRate,
  };
  if (speed !== undefined) {
    if (!Number.isFinite(speed) || speed < 0.5 || speed > 2.0) {
      throw new Error('--speed 取值范围为 0.5 ~ 2.0');
    }
    input.rate = speed;
  }
  if (instruction) input.instruction = instruction;

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ model, input }),
  });

  const raw = await res.text();
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    throw new Error(`接口返回非 JSON（HTTP ${res.status}）: ${raw.slice(0, 300)}`);
  }

  if (!res.ok) {
    const err = data.error || {};
    console.error(
      `合成失败：HTTP ${res.status} code=${err.code || data.code || '?'} ` +
        `message=${err.message || data.message || '未知错误'} request_id=${data.request_id || '?'}`
    );
    process.exitCode = 2;
    return;
  }

  const audio = data.output && data.output.audio;
  if (!audio) {
    throw new Error(`响应中缺少 output.audio: ${raw.slice(0, 300)}`);
  }

  let bytes;
  if (audio.data) {
    bytes = Buffer.from(audio.data, 'base64');
  } else if (audio.url) {
    const dl = await fetch(audio.url);
    if (!dl.ok) throw new Error(`下载音频失败：HTTP ${dl.status}`);
    bytes = Buffer.from(await dl.arrayBuffer());
  } else {
    throw new Error('响应既没有 output.audio.data 也没有 output.audio.url');
  }

  const outPath = path.resolve(opts['--out'] || opts['-o'] || `output.${format}`);
  await fs.mkdir(path.dirname(outPath), { recursive: true });
  await fs.writeFile(outPath, bytes);

  const usage = data.usage || {};
  console.log(`已保存: ${outPath}`);
  console.log(`字节数: ${bytes.length}`);
  console.log(`模型: ${model}  音色: ${voice}  格式: ${format}`);
  console.log(`用量: characters=${usage.characters ?? '?'}  request_id=${data.request_id || '?'}`);
  if (opts.printUrl && audio.url) console.log(`临时链接: ${audio.url}`);
}

main().catch((e) => {
  console.error(`错误: ${e.message}`);
  process.exitCode = 1;
});
