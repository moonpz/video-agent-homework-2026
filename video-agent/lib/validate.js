'use strict';

const path = require('path');

const TASK_ID_RE = /^[a-z0-9][a-z0-9-]{2,63}$/;
const TYPES = ['知识科普', '微课', '小故事', '广告宣传'];
const MODES = ['auto', 'material'];
const APP_LAYOUTS = ['hook', 'steps', 'stat', 'quote', 'list', 'compare', 'end'];

function charLen(s) {
  return Array.from(String(s).trim()).length;
}

function isPlainObject(v) {
  return !!v && typeof v === 'object' && !Array.isArray(v);
}

function validateInput(raw, rules) {
  const errors = [];
  const src = isPlainObject(raw) ? raw : {};
  const value = {};

  value.topic = typeof src.topic === 'string' ? src.topic.trim() : '';
  value.material = typeof src.material === 'string' ? src.material.trim() : '';
  value.type = typeof src.type === 'string' ? src.type.trim() : '';
  value.mode = typeof src.mode === 'string' ? src.mode.trim() : 'auto';
  value.aspect = typeof src.aspect === 'string' ? src.aspect.trim() : '16:9';
  value.voice = typeof src.voice === 'string' ? src.voice.trim() : rules.tts.defaultVoice;
  value.audience = typeof src.audience === 'string' ? src.audience.trim() : '';
  value.style = typeof src.style === 'string' ? src.style.trim() : '';
  value.targetDuration = src.targetDuration === undefined || src.targetDuration === '' ? 30 : Number(src.targetDuration);

  if (!TYPES.includes(value.type)) errors.push('type 必须是：' + TYPES.join(' / '));
  if (!MODES.includes(value.mode)) errors.push('mode 必须是 auto 或 material');

  const maxTopic = rules.input.maxTopicChars;
  const maxMaterial = rules.input.maxMaterialChars;
  if (charLen(value.topic) > maxTopic) errors.push(`topic 超过 ${maxTopic} 字上限`);
  if (charLen(value.material) > maxMaterial) errors.push(`material 超过 ${maxMaterial} 字上限`);

  const meaningfulMaterial = value.material.length > 0;
  const meaningfulTopic = value.topic.length > 0;
  if (!meaningfulTopic && !meaningfulMaterial) errors.push('topic 与 material 至少填写一项');
  if (value.mode === 'material' && !meaningfulMaterial) errors.push('mode=material 时必须提供素材文本');

  if (/\u0000/.test(value.topic + value.material)) errors.push('输入包含非法控制字符');
  if (value.aspect !== '16:9') errors.push('aspect 仅支持 16:9');
  if (!rules.tts.voices.includes(value.voice)) errors.push('voice 不在可用音色白名单内');
  const [minD, maxD] = [rules.duration.min, rules.duration.max];
  if (!Number.isFinite(value.targetDuration) || value.targetDuration < minD || value.targetDuration > maxD) {
    errors.push(`targetDuration 必须在 ${minD}–${maxD} 秒之间`);
  }
  if (charLen(value.audience) > 100) errors.push('audience 超过 100 字');
  if (charLen(value.style) > 100) errors.push('style 超过 100 字');

  // 只允许文本型视频素材字段为空；App 端到端视频由 HTML/CSS/SVG 自绘
  if (src.materialClips !== undefined && src.materialClips !== null && (!Array.isArray(src.materialClips) || src.materialClips.length > rules.material.maxClips)) {
    errors.push('materialClips 不合法（最多 ' + rules.material.maxClips + ' 段）');
  }

  return { ok: errors.length === 0, errors, value };
}

function isValidTaskId(id) {
  return typeof id === 'string' && TASK_ID_RE.test(id) && !id.includes('..');
}

/** 把相对路径安全拼接到 base 下，拒绝 ..、绝对路径、盘符、NUL */
function safeJoin(base, ...parts) {
  const baseResolved = path.resolve(base);
  for (const p of parts) {
    if (typeof p !== 'string' || p.length === 0) throw new Error('非法路径片段');
    if (p.includes('\u0000')) throw new Error('路径包含非法字符');
    if (path.isAbsolute(p) || /^[A-Za-z]:/.test(p) || p.startsWith('\\\\')) throw new Error('不允许绝对路径：' + p);
    if (p.split(/[\\/]+/).some((seg) => seg === '..')) throw new Error('不允许路径穿越：' + p);
  }
  const target = path.resolve(baseResolved, ...parts);
  const rel = path.relative(baseResolved, target);
  if (rel.startsWith('..') || path.isAbsolute(rel)) throw new Error('目标超出允许目录');
  return target;
}

const LAYOUT_TEXT_RULES = {
  hook: { min: 2, max: 4, hint: '[主标题(≤10字), 副标题/引导语, 标签卡1, 标签卡2]' },
  steps: { min: 4, max: 4, hint: '[标题, 步骤1, 步骤2, 步骤3]（每项≤10字）' },
  stat: { min: 2, max: 4, hint: '[核心数字/等式(≤10字), 说明卡1, 说明卡2, 底部小标签]' },
  quote: { min: 1, max: 2, hint: '[金句(≤14字，可用标点分两行), 标签/出处]' },
  list: { min: 3, max: 4, hint: '[标题, 要点1, 要点2, 要点3]（每条≤10字）' },
  compare: { min: 3, max: 4, hint: '[标题, 左栏文字(≤8字), 右栏文字(≤8字), 底部结论]' },
  end: { min: 2, max: 4, hint: '[主旨行(≤10字), 关键词1, 关键词2, 关键词3]' },
};

/**
 * 对 LLM 产出的"计划分镜"做严格 schema 校验。
 * 此时还没有 TTS 时长，用 SKILL.md 的估算公式（4.3 字/秒 + 留白）校验总时长。
 */
function validateStoryboardPlan(plan, rules, input, opts) {
  const errors = [];
  const speed = (opts && opts.speed) || rules.tts.defaultSpeed || 1.05;
  const target = input.value.targetDuration;
  const leadIn = rules.tts.leadIn;
  const tail = 0.3;
  const endHold = 2.2;

  if (!isPlainObject(plan)) return { ok: false, errors: ['分镜必须是 JSON 对象'], normalized: null, estimate: null };
  if (!Array.isArray(plan.shots)) return { ok: false, errors: ['缺少 shots 数组'], normalized: null, estimate: null };

  const shots = plan.shots;
  if (shots.length < rules.shots.min || shots.length > rules.shots.max) {
    errors.push(`shots 数量必须在 ${rules.shots.min}–${rules.shots.max} 之间（当前 ${shots.length}）`);
  }

  const normalized = [];
  let estTotal = 0;
  shots.forEach((s, i) => {
    const idx = i + 1;
    const tag = `shots[${i}]`;
    if (!isPlainObject(s)) {
      errors.push(`${tag} 不是对象`);
      return;
    }
    const id = typeof s.id === 'string' && s.id.trim() ? s.id.trim() : `s${idx}`;
    if (id !== `s${idx}`) errors.push(`${tag}.id 应为 s${idx}`);
    if (s.kind !== undefined && s.kind !== 'graphics') errors.push(`${tag}.kind 只允许 graphics（App 视频全部 HTML/CSS/SVG 自绘）`);
    const layout = typeof s.layout === 'string' ? s.layout.trim() : '';
    if (!APP_LAYOUTS.includes(layout)) errors.push(`${tag}.layout 必须是 ${APP_LAYOUTS.join('/')} 之一`);
    const spoken = typeof s.spoken === 'string' ? s.spoken.trim().replace(/\s+/g, ' ') : '';
    const spokenLen = charLen(spoken);
    if (spokenLen < 8) errors.push(`${tag}.spoken 过短（${spokenLen} 字，至少 8 字）`);
    if (spokenLen > 45) errors.push(`${tag}.spoken 过长（${spokenLen} 字，最多 45 字）`);
    if (/[A-Za-z]{12,}/.test(spoken)) errors.push(`${tag}.spoken 含超长英文串，请改写为中文表达`);

    const texts = Array.isArray(s.onScreenText) ? s.onScreenText : [];
    if (texts.length < 1 || texts.length > 4) errors.push(`${tag}.onScreenText 需要 1–4 条`);
    const cleanedTexts = [];
    texts.forEach((t, j) => {
      if (typeof t !== 'string') {
        errors.push(`${tag}.onScreenText[${j}] 必须是字符串`);
        return;
      }
      const tx = t.trim().replace(/\s+/g, ' ');
      if (charLen(tx) < 1) errors.push(`${tag}.onScreenText[${j}] 为空`);
      if (charLen(tx) > 14) errors.push(`${tag}.onScreenText[${j}] 超过 14 字：「${tx}」`);
      if (/[\r\n]/.test(t)) errors.push(`${tag}.onScreenText[${j}] 不能换行`);
      cleanedTexts.push(tx);
    });
    const lr = LAYOUT_TEXT_RULES[layout];
    if (lr && layout !== 'hook') {
      if (cleanedTexts.length < lr.min || cleanedTexts.length > lr.max) {
        errors.push(`${tag}.onScreenText 数量与版式 ${layout} 不匹配：需要 ${lr.min}–${lr.max} 条 ${lr.hint}`);
      }
    }
    if (layout === 'hook' && cleanedTexts.length > 1) {
      // hook 第 2 条是副标题，可略长但不超过 14 字
    }

    const estAudio = spokenLen / (4.3 * speed) + 0.12;
    const isLast = i === shots.length - 1;
    const estShot = Math.max(2.2, leadIn + estAudio + (isLast ? endHold : tail));
    estTotal += estShot;

    normalized.push({
      id: `s${idx}`,
      index: idx,
      kind: 'graphics',
      layout,
      spoken,
      onScreenText: cleanedTexts,
      visual: typeof s.visual === 'string' ? s.visual.trim().slice(0, 200) : '',
      animation: typeof s.animation === 'string' ? s.animation.trim().slice(0, 200) : '',
      transition: typeof s.transition === 'string' ? s.transition.trim().slice(0, 80) : '硬切',
    });
  });

  estTotal = Math.round(estTotal * 100) / 100;
  const lo = Math.max(rules.duration.min, Math.round(target * 0.75 * 100) / 100);
  const hi = Math.min(rules.duration.max, Math.round(target * 1.25 * 100) / 100);
  if (errors.length === 0 && (estTotal < lo || estTotal > hi)) {
    errors.push(`估算总时长 ${estTotal}s 与目标 ${target}s 偏差过大（允许 ${lo}–${hi}s）：请整体增减旁白字数（约 ${Math.round((target - estTotal) * 4.3)} 字）`);
  }

  return {
    ok: errors.length === 0,
    errors,
    normalized: {
      id: plan.id || input.value.type,
      title: typeof plan.title === 'string' ? plan.title.trim().slice(0, 24) : '',
      type: input.value.type,
      audience: input.value.audience,
      aspect: '16:9',
      resolution: `${rules.resolution.width}x${rules.resolution.height}`,
      fps: rules.resolution.fps,
      voice: input.value.voice,
      ttsModel: rules.tts.model,
      shots: normalized,
    },
    estimate: { total: estTotal, lo, hi, perShot: normalized.map((s) => ({ id: s.id, est: Math.round((leadIn + charLen(s.spoken) / (4.3 * speed) + 0.12 + (s.index === normalized.length ? endHold : tail)) * 100) / 100 })) },
  };
}

/** 校验已计算时间轴后的完整分镜（用于测试与最终产物校验） */
function validateTimeline(storyboard, rules) {
  const errors = [];
  if (!isPlainObject(storyboard) || !Array.isArray(storyboard.shots)) return { ok: false, errors: ['分镜缺少 shots'] };
  let cursor = 0;
  for (let i = 0; i < storyboard.shots.length; i++) {
    const s = storyboard.shots[i];
    if (Math.abs(s.start - cursor) > 0.011) errors.push(`${s.id}.start=${s.start} 与上一镜结束 ${cursor} 不连续`);
    cursor = Math.round((s.start + s.duration) * 100) / 100;
    if (s.duration < 2.2) errors.push(`${s.id}.duration=${s.duration} 小于 2.2s`);
    if (s.duration > 10.5) errors.push(`${s.id}.duration=${s.duration} 超过 10.5s`);
    const caps = Array.isArray(s.captions) ? s.captions : [];
    if (caps.length > rules.captions.maxGroupsPerShot) errors.push(`${s.id} 字幕组超过 ${rules.captions.maxGroupsPerShot} 组`);
    for (const c of caps) {
      if (charLen(c.text) > 19) errors.push(`${s.id} 字幕过长（>18字）：${c.text}`);
      if (c.start < s.start - 0.02 || c.end > s.start + s.duration + 0.02) errors.push(`${s.id} 字幕时间超出镜头范围`);
      if (c.end <= c.start) errors.push(`${s.id} 字幕时间倒置`);
    }
  }
  if (Math.abs(cursor - storyboard.totalDuration) > 0.02) errors.push(`totalDuration=${storyboard.totalDuration} 与镜头累计 ${cursor} 不符`);
  if (storyboard.totalDuration < rules.duration.min || storyboard.totalDuration > rules.duration.max + 0.05) {
    errors.push(`totalDuration=${storyboard.totalDuration} 超出 ${rules.duration.min}–${rules.duration.max}s`);
  }
  return { ok: errors.length === 0, errors };
}

module.exports = {
  TASK_ID_RE,
  TYPES,
  APP_LAYOUTS,
  LAYOUT_TEXT_RULES,
  charLen,
  validateInput,
  isValidTaskId,
  safeJoin,
  validateStoryboardPlan,
  validateTimeline,
};
