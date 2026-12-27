'use strict';

/**
 * 逐镜合成旁白（百炼 TTS），ffprobe 实测时长，拆分字幕组。
 * 用法：node video-projects/01-skill-demo/tools/synth.js
 * 输出：assets/audio/sNN.wav、tools/audio-meta.json
 */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { TTS, SCENES } = require('./content.cjs');

const ROOT = path.resolve(__dirname, '../../..');
const PROJ = path.resolve(__dirname, '..');
const AUDIO_DIR = path.join(PROJ, 'assets', 'audio');
const FFMPEG_BIN = path.join(ROOT, 'hyperframes', 'tools', 'ffmpeg', 'bin');
const FFPROBE = path.join(FFMPEG_BIN, 'ffprobe.exe');
const QWEN_TTS = path.join(ROOT, 'qwen-tts.mjs');

function charLen(s) {
  return Array.from(String(s || '')).length;
}

function splitCaptions(spoken, maxGroups = 4, maxChars = 18) {
  const text = String(spoken || '').trim();
  if (!text) return [];
  const clauses = text.match(/[^，。！？；：、,.!?;:]+[，。！？；：、,.!?;:]*/g) || [text];
  let groups = [];
  for (const raw of clauses) {
    const c = raw.trim();
    if (!c) continue;
    if (groups.length > 0 && charLen(groups[groups.length - 1]) + charLen(c) <= maxChars) {
      groups[groups.length - 1] += c;
    } else {
      groups.push(c);
    }
  }
  while (groups.length > 1 && charLen(groups[groups.length - 1]) <= 5 && charLen(groups[groups.length - 2]) + charLen(groups[groups.length - 1]) <= maxChars) {
    const tail = groups.pop();
    groups[groups.length - 1] += tail;
  }
  while (groups.length > maxGroups) {
    let best = 0;
    let bestLen = Infinity;
    for (let i = 0; i < groups.length - 1; i++) {
      const len = charLen(groups[i]) + charLen(groups[i + 1]);
      if (len < bestLen) {
        bestLen = len;
        best = i;
      }
    }
    groups.splice(best, 2, groups[best] + groups[best + 1]);
  }
  return groups;
}

function assignCaptionTimes(groups, audioStart, audioEnd) {
  if (!groups.length) return [];
  const total = groups.reduce((n, g) => n + Math.max(1, charLen(g)), 0);
  const span = Math.max(0.05, audioEnd - audioStart);
  let cursor = audioStart;
  const out = [];
  groups.forEach((g, i) => {
    const w = Math.max(1, charLen(g)) / total;
    const start = i === 0 ? audioStart : Math.round(cursor * 100) / 100;
    const end = i === groups.length - 1
      ? Math.round(audioEnd * 100) / 100
      : Math.round((audioStart + span * (groups.slice(0, i + 1).reduce((n, x) => n + Math.max(1, charLen(x)), 0) / total)) * 100) / 100;
    out.push({ text: g, start, end: Math.max(end, Math.round((start + 0.05) * 100) / 100) });
    cursor = end;
  });
  return out;
}

function probeDuration(file) {
  const r = spawnSync(FFPROBE, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`ffprobe 失败: ${file}\n${r.stderr}`);
  return Number(String(r.stdout).trim());
}

function main() {
  fs.mkdirSync(AUDIO_DIR, { recursive: true });
  // 删除旧的 s1.wav..s7.wav 等历史文件，保留本次生成的 sNN.wav
  for (const f of fs.readdirSync(AUDIO_DIR)) {
    if (/^s\d+\.wav$/i.test(f) && !/^s\d{2}\.wav$/.test(f)) fs.unlinkSync(path.join(AUDIO_DIR, f));
  }
  const meta = {};
  for (const sc of SCENES) {
    if (!sc.spoken) continue;
    const out = path.join(AUDIO_DIR, `${sc.id}.wav`);
    const resultFile = path.join(__dirname, '..', 'assets', 'audio', `${sc.id}.wav`);
    const r = spawnSync(process.execPath, [QWEN_TTS, sc.spoken, '--out', resultFile, '--model', TTS.model, '--voice', TTS.voice, '--speed', String(TTS.speed)], { cwd: ROOT, encoding: 'utf8' });
    if (r.status !== 0) throw new Error(`TTS 失败 ${sc.id}: ${r.stderr || r.stdout}`);
    const duration = probeDuration(out);
    const leadIn = TTS.leadIn;
    const audioStart = leadIn;
    const audioEnd = Math.round((leadIn + duration) * 100) / 100;
    const groups = splitCaptions(sc.spoken);
    const captions = assignCaptionTimes(groups, audioStart, audioEnd);
    meta[sc.id] = {
      file: `assets/audio/${sc.id}.wav`,
      chars: charLen(sc.spoken),
      duration: Math.round(duration * 1000) / 1000,
      audioStart,
      audioEnd,
      captions,
    };
    console.log(`${sc.id} | ${duration.toFixed(3)}s | ${charLen(sc.spoken)}字 | ${(charLen(sc.spoken) / duration).toFixed(2)}字/s | 字幕${groups.length}组`);
    for (const c of captions) console.log(`    [${c.start.toFixed(2)}-${c.end.toFixed(2)}] ${c.text}`);
  }
  fs.writeFileSync(path.join(__dirname, 'audio-meta.json'), JSON.stringify({ tts: TTS, scenes: meta }, null, 2));
  console.log('saved tools/audio-meta.json');
}

main();
