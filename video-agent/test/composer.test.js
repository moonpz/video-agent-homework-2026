'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { getSkill } = require('../lib/config');
const { computeTimeline } = require('../lib/timeline');
const { validateTimeline } = require('../lib/validate');
const { generateProject, buildSfxPlan } = require('../lib/composer');

const rules = getSkill().rules;

function sampleStoryboard() {
  const plan = [
    { id: 's1', index: 1, layout: 'hook', spoken: '你有没有想过，手机里的语音是怎么读出来的？', onScreenText: ['文字怎么变声音', 'TTS 入门微课', '一句文字 & 语音', '3 步拆解'], visual: 'v', animation: 'a', transition: '硬切' },
    { id: 's2', index: 2, layout: 'steps', spoken: '其实只需要三步：先拆成音素，再预测节奏，最后合成波形。', onScreenText: ['三步看懂', '拆成音素', '预测韵律', '合成波形'], visual: '', animation: '', transition: '硬切' },
    { id: 's3', index: 3, layout: 'stat', spoken: '声音每秒采样上万次，才能把细节留下来。', onScreenText: ['每秒上万次', '采样率决定清晰度', '细节都在波形里', '采样率'], visual: '', animation: '', transition: '硬切' },
    { id: 's4', index: 4, layout: 'quote', spoken: '好的语音不是念出来，而是被算出来的。', onScreenText: ['好的语音是算出来的', '核心观点'], visual: '', animation: '', transition: '硬切' },
    { id: 's5', index: 5, layout: 'list', spoken: '第一是音素，第二是韵律，第三是波形拼接。', onScreenText: ['三个关键', '音素拆分', '韵律预测', '波形拼接'], visual: '', animation: '', transition: '硬切' },
    { id: 's6', index: 6, layout: 'compare', spoken: '传统拼接生硬，神经网络更自然连贯。', onScreenText: ['两种路线', '拼接', '神经网络', '神经网络更自然'], visual: '', animation: '', transition: '硬切' },
    { id: 's7', index: 7, layout: 'end', spoken: '让文字开口说话，其实就这么简单。', onScreenText: ['让文字开口说话', '文字', '声音', '波形'], visual: '', animation: '', transition: '硬切' },
  ];
  const audio = { s1: 3.0, s2: 3.4, s3: 3.0, s4: 2.8, s5: 3.0, s6: 2.6, s7: 2.8 };
  const tl = computeTimeline(plan, audio, rules);
  const sb = {
    id: 'unit-test',
    title: '文字怎么变成声音',
    type: '微课',
    audience: '',
    aspect: '16:9',
    resolution: '1920x1080',
    fps: 30,
    voice: rules.tts.defaultVoice,
    ttsModel: rules.tts.model,
    totalDuration: tl.totalDuration,
    shots: tl.shots,
  };
  return sb;
}

test('sample storyboard 是合法时间轴', () => {
  const sb = sampleStoryboard();
  const v = validateTimeline(sb, rules);
  assert.equal(v.ok, true, v.errors.join(';'));
  assert.ok(sb.totalDuration >= 15 && sb.totalDuration <= 40, 'total=' + sb.totalDuration);
});

test('generateProject 产出完整的 HyperFrames 项目结构', () => {
  const sb = sampleStoryboard();
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'video-agent-test-'));
  try {
    const out = generateProject({ projectDir: dir, storyboard: sb, rules });
    assert.ok(out.files.includes('index.html'));
    assert.equal(out.sfxPlan.length, 6 + 3); // 6 个切场 whoosh + hook/list/end 三个 pop
    assert.ok(fs.existsSync(path.join(dir, 'assets', 'vendor', 'gsap.min.js')));
    assert.ok(fs.existsSync(path.join(dir, 'assets', 'sfx', 'whoosh-short.mp3')));
    assert.ok(fs.existsSync(path.join(dir, 'hyperframes.json')));
    assert.ok(fs.existsSync(path.join(dir, 'meta.json')));

    const index = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
    assert.ok(index.includes(`data-duration="${sb.totalDuration}"`));
    assert.ok(index.includes('window.__timelines["main"]'));
    assert.ok(index.includes('assets/vendor/gsap.min.js'));
    for (const s of sb.shots) {
      assert.ok(index.includes(`data-composition-src="compositions/${s.id}.html"`));
      assert.ok(index.includes(`id="vo-${s.id}"`));
      assert.ok(index.includes(`data-start="${s.tts.audioStart}"`));
    }

    const theme = rules.themes['微课'];
    for (const s of sb.shots) {
      const html = fs.readFileSync(path.join(dir, 'compositions', `${s.id}.html`), 'utf8');
      assert.ok(html.startsWith('<template>'), s.id + ' 应以 <template> 开头');
      assert.ok(!/<!doctype|<html|<head|<body/i.test(html), s.id + ' 不应包含文档级标签');
      assert.ok(html.includes(`window.__timelines["${s.id}"]`), s.id + ' 未注册时间轴');
      assert.ok(html.includes(`data-composition-id="${s.id}"`));
      assert.ok(html.includes(theme.ground), s.id + ' 未使用 SKILL 主题底色');
      assert.ok(!/tl\.from\(/.test(html), s.id + ' 使用了禁用的 tl.from');
      assert.ok(!/repeat:\s*-1/.test(html), s.id + ' 使用了无限循环（本 App 不需要）');
      assert.ok(html.includes(`id="${s.id}-cap-0"`), s.id + ' 缺少字幕元素');
      const hidden = s.captions[0];
      assert.ok(html.includes(`>${hidden.text}</span>`), s.id + ' 字幕文本缺失：' + hidden.text);
    }

    const s1 = fs.readFileSync(path.join(dir, 'compositions', 's1.html'), 'utf8');
    assert.ok(s1.includes('一句文字 &amp; 语音'), 'HTML 特殊字符必须转义');
    assert.ok(!s1.includes('一句文字 & 语音'));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('buildSfxPlan 的音效不会超出成片总时长', () => {
  const sb = sampleStoryboard();
  const plan = buildSfxPlan(sb);
  for (const x of plan) {
    assert.ok(x.start >= 0 && x.start + x.duration <= sb.totalDuration + 0.001, JSON.stringify(x));
  }
});
