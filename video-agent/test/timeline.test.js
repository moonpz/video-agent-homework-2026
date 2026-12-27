'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { getSkill } = require('../lib/config');
const { splitCaptions, assignCaptionTimes, computeTimeline, estimateShotDuration } = require('../lib/timeline');
const { validateTimeline, charLen } = require('../lib/validate');

const rules = getSkill().rules;

test('splitCaptions 把长旁白切成不超过 4 组、每组不超过 18 字', () => {
  const text = '三段提示词，三个关键词：人物台词写清楚，承接上一幕加动作，情绪写进括号里。';
  const g = splitCaptions(text, rules);
  assert.equal(g.join(''), text);
  assert.ok(g.length >= 2 && g.length <= 4, 'groups=' + g.length);
  for (const x of g) assert.ok(charLen(x) <= rules.captions.maxCharsPerLine, x + ' len=' + charLen(x));
});

test('splitCaptions 合并极短尾句，且绝不丢字', () => {
  assert.deepEqual(splitCaptions('下课！', rules), ['下课！']);
  const g = splitCaptions('三段八秒，拼成二十四秒。下课！', rules);
  assert.equal(g.join(''), '三段八秒，拼成二十四秒。下课！');
  assert.ok(g.length <= 2, 'groups=' + g.length);
  for (const x of g) assert.ok(charLen(x) <= 18);
});

test('assignCaptionTimes 按字数比例分配且首尾与音频对齐', () => {
  const caps = assignCaptionTimes(['一二三四', '五六七八九十'], 0.25, 4.25);
  assert.equal(caps.length, 2);
  assert.equal(caps[0].start, 0.25);
  assert.equal(caps[1].end, 4.25);
  assert.ok(caps[0].end > caps[0].start);
  assert.ok(Math.abs(caps[0].end - caps[1].start) < 0.011);
  assert.ok(Math.abs(caps[0].end - (0.25 + 4 * (4 / 10))) < 0.011);
});

test('computeTimeline 按实测音频时长连续排轴并生成字幕', () => {
  const plan = [
    { id: 's1', index: 1, layout: 'hook', spoken: '最近刷手机，首页怎么全是灭霸？', onScreenText: ['怎么又是灭霸？', 'AI 把文字变成视频', 'a', 'b'] },
    { id: 's2', index: 2, layout: 'steps', spoken: '其实就三步：写提示词，生成八秒，再拼起来。', onScreenText: ['其实就三步', '写提示词', '生成 8 秒', '拼起来'] },
    { id: 's3', index: 3, layout: 'end', spoken: '三段八秒，拼成二十四秒。下课！', onScreenText: ['8 + 8 + 8 = 24', '三段', '拼起来'] },
  ];
  const audio = { s1: 3.276, s2: 4.267, s3: 3.81 };
  const tl = computeTimeline(plan, audio, rules);
  assert.equal(tl.shots.length, 3);
  assert.equal(tl.shots[0].start, 0);
  assert.equal(tl.shots[0].duration, 3.83);
  assert.equal(tl.shots[1].start, 3.83);
  assert.equal(tl.shots[1].duration, 4.82);
  assert.equal(tl.shots[2].start, 8.65);
  assert.equal(tl.shots[2].duration, 6.26); // 末镜：0.25 + 3.81 + 2.2
  assert.equal(tl.totalDuration, 14.91);
  assert.equal(tl.shots[0].tts.audioStart, 0.25);
  assert.equal(tl.shots[0].tts.audioEnd, 3.53);
  assert.equal(tl.shots[0].captions[0].end, 3.53, '字幕末尾对齐音频末尾（两位小数）');
  assert.equal(tl.shots[1].tts.audioStart, 4.08);
  assert.equal(tl.shots[2].tts.audioEnd, 12.71);
  // 所有字幕都必须落在所属镜头内
  for (const s of tl.shots) {
    assert.ok(s.captions.length >= 1);
    for (const c of s.captions) {
      assert.ok(c.start >= s.start - 0.001 && c.end <= s.start + s.duration + 0.001, `${s.id} ${c.start}-${c.end}`);
    }
  }
  const v = validateTimeline({ totalDuration: tl.totalDuration, shots: tl.shots }, rules);
  assert.ok(v.errors.every((e) => e.includes('totalDuration') || e.includes('duration=')), v.errors.join(';'));
});

test('computeTimeline 缺少音频时长时抛错', () => {
  assert.throws(() => computeTimeline([{ id: 's1', index: 1, layout: 'hook', spoken: '一段旁白', onScreenText: ['a', 'b'] }], {}, rules), /缺少 s1 的音频时长/);
});

test('estimateShotDuration 随字数与末尾镜头变化', () => {
  const a = estimateShotDuration('一二三四五六七八九十', rules, false);
  const b = estimateShotDuration('一二三四五六七八九十一二三四五六七八九十', rules, false);
  const c = estimateShotDuration('一二三四五六七八九十', rules, true);
  assert.ok(b > a && c >= 3.2 && c > a);
});
