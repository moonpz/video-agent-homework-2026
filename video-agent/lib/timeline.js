'use strict';

const { charLen } = require('./validate');

/**
 * 把旁白按标点拆成 1–4 组字幕，每组 ≤ 18 字；短尾句优先并入前一组。
 */
function splitCaptions(spoken, rules) {
  const maxGroups = rules.captions.maxGroupsPerShot;
  const maxChars = rules.captions.maxCharsPerLine;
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
  // 尾部 ≤5 字的短句并入前组，避免一闪而过
  while (groups.length > 1 && charLen(groups[groups.length - 1]) <= 5 && charLen(groups[groups.length - 2]) + charLen(groups[groups.length - 1]) <= maxChars) {
    const tail = groups.pop();
    groups[groups.length - 1] += tail;
  }
  // 仍超过 maxGroups：合并最短的相邻两组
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

/** 按字数比例把字幕组分配到 [audioStart, audioEnd]，保留两位小数 */
function assignCaptionTimes(groups, audioStart, audioEnd) {
  if (!groups.length) return [];
  const total = groups.reduce((n, g) => n + Math.max(1, charLen(g)), 0);
  const span = Math.max(0.05, audioEnd - audioStart);
  let cursor = audioStart;
  const out = [];
  groups.forEach((g, i) => {
    const w = Math.max(1, charLen(g)) / total;
    const start = i === 0 ? audioStart : Math.round(cursor * 100) / 100;
    const end = i === groups.length - 1 ? Math.round(audioEnd * 100) / 100 : Math.round((audioStart + span * (groups.slice(0, i + 1).reduce((n, x) => n + Math.max(1, charLen(x)), 0) / total)) * 100) / 100;
    out.push({ text: g, start, end: Math.max(end, Math.round((start + 0.05) * 100) / 100) });
    cursor = end;
  });
  return out;
}

/**
 * 用 ffprobe 实测到的每镜音频时长，按 SKILL.md 公式排时间轴。
 * @param {Array} planShots 来自 validateStoryboardPlan 的 normalized.shots
 * @param {Object} audioDur   { s1: 3.276, ... }
 * @param {Object} rules
 */
function computeTimeline(planShots, audioDur, rules) {
  const leadIn = rules.tts.leadIn;
  const tail = 0.3;
  const endHold = 2.2;
  const shots = [];
  let start = 0;
  planShots.forEach((s, i) => {
    const audio = Number(audioDur[s.id]);
    if (!Number.isFinite(audio) || audio <= 0) throw new Error(`缺少 ${s.id} 的音频时长`);
    const isLast = i === planShots.length - 1;
    const dur = Math.max(isLast ? 3.2 : 2.2, leadIn + audio + (isLast ? endHold : tail));
    const duration = Math.round(dur * 100) / 100;
    const startR = Math.round(start * 100) / 100;
    const audioStart = Math.round((startR + leadIn) * 100) / 100;
    const audioEnd = Math.round((audioStart + audio) * 100) / 100;
    const groups = splitCaptions(s.spoken, rules);
    const captions = assignCaptionTimes(groups, audioStart, audioEnd);
    shots.push({
      ...s,
      start: startR,
      duration,
      tts: {
        file: `assets/audio/${s.id}.wav`,
        speed: rules.tts.defaultSpeed,
        duration: Math.round(audio * 1000) / 1000,
        audioStart,
        audioEnd,
      },
      captions,
      sfx: [],
    });
    start += duration;
  });
  const totalDuration = Math.round(start * 100) / 100;
  return { shots, totalDuration };
}

/** 估算镜头时长（供 LLM 阶段预算用） */
function estimateShotDuration(spoken, rules, isLast, speed) {
  const sp = speed || rules.tts.defaultSpeed || 1.05;
  const estAudio = charLen(spoken) / (4.3 * sp) + 0.12;
  return Math.max(isLast ? 3.2 : 2.2, rules.tts.leadIn + estAudio + (isLast ? 2.2 : 0.3));
}

module.exports = { splitCaptions, assignCaptionTimes, computeTimeline, estimateShotDuration };
