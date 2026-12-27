'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { getSkill } = require('../lib/config');
const { validateInput, validateStoryboardPlan, validateTimeline } = require('../lib/validate');
const { extractJson } = require('../lib/llm');

const rules = getSkill().rules;

function baseInput(over) {
  return Object.assign({ type: '微课', mode: 'auto', topic: 'TTS 是怎么把文字变成声音的', targetDuration: 30, aspect: '16:9', voice: rules.tts.defaultVoice }, over || {});
}

function validPlan() {
  return {
    title: '文字怎么变成声音',
    shots: [
      { id: 's1', index: 1, layout: 'hook', spoken: '你有没有想过，手机里的语音是怎么读出来的？', onScreenText: ['文字怎么变声音', 'TTS 入门微课', '一句文字', '一段语音'], visual: '', animation: '', transition: '硬切' },
      { id: 's2', index: 2, layout: 'steps', spoken: '其实只需要三步：先拆成音素，再预测节奏，最后合成波形。', onScreenText: ['三步看懂', '拆成音素', '预测韵律', '合成波形'], visual: '', animation: '', transition: '硬切' },
      { id: 's3', index: 3, layout: 'stat', spoken: '声音每秒采样上万次，才能把细节留下来。', onScreenText: ['每秒上万次采样', '采样率决定清晰度', '细节都藏在波形里'], visual: '', animation: '', transition: '硬切' },
      { id: 's4', index: 4, layout: 'list', spoken: '第一是音素，第二是韵律，第三是波形拼接。', onScreenText: ['三个关键', '音素拆分', '韵律预测', '波形拼接'], visual: '', animation: '', transition: '硬切' },
      { id: 's5', index: 5, layout: 'end', spoken: '让文字开口说话，其实就这么简单。', onScreenText: ['让文字开口说话', '文字', '声音', '波形'], visual: '', animation: '', transition: '硬切' },
    ],
  };
}

test('validateInput 接受合法的两种入口', () => {
  const a = validateInput(baseInput(), rules);
  assert.equal(a.ok, true, a.errors.join(';'));
  const b = validateInput(baseInput({ mode: 'material', topic: '', material: '一段故事素材。'.repeat(5) }), rules);
  assert.equal(b.ok, true, b.errors.join(';'));
});

test('validateInput 拒绝非法类型/空输入/超长/非法音色/越界时长/画幅', () => {
  assert.equal(validateInput(baseInput({ type: '纪录片' }), rules).ok, false);
  assert.equal(validateInput(baseInput({ topic: '', material: '' }), rules).ok, false);
  assert.equal(validateInput(baseInput({ topic: '字'.repeat(201) }), rules).ok, false);
  assert.equal(validateInput(baseInput({ mode: 'material', topic: '只有标题', material: '' }), rules).ok, false);
  assert.equal(validateInput(baseInput({ voice: 'qwen-plus' }), rules).ok, false);
  assert.equal(validateInput(baseInput({ targetDuration: 14 }), rules).ok, false);
  assert.equal(validateInput(baseInput({ targetDuration: 41 }), rules).ok, false);
  assert.equal(validateInput(baseInput({ aspect: '9:16' }), rules).ok, false);
  assert.equal(validateInput(baseInput({ mode: 'hack' }), rules).ok, false);
  assert.equal(validateInput(baseInput({ material: 'x'.repeat(3001) }), rules).ok, false);
});

test('validateStoryboardPlan 通过结构完整的分镜', () => {
  const r = validateStoryboardPlan(validPlan(), rules, { value: baseInput() });
  assert.equal(r.ok, true, r.errors.join('\n'));
  assert.equal(r.normalized.shots.length, 5);
  assert.ok(r.estimate.total >= 23.4 && r.estimate.total <= 33.6, 'estimate=' + r.estimate.total);
});

test('validateStoryboardPlan 拒绝 material 版式、超条数、超字数、过短旁白', () => {
  const p1 = validPlan();
  p1.shots[2].layout = 'material';
  assert.equal(validateStoryboardPlan(p1, rules, { value: baseInput() }).ok, false);

  const p2 = validPlan();
  p2.shots[1].onScreenText.push('多出来的一条');
  assert.equal(validateStoryboardPlan(p2, rules, { value: baseInput() }).ok, false);

  const p3 = validPlan();
  p3.shots[0].onScreenText[0] = '这是一条超过十四个字的屏幕文字';
  assert.equal(validateStoryboardPlan(p3, rules, { value: baseInput() }).ok, false);

  const p4 = validPlan();
  p4.shots[0].spoken = '太短';
  assert.equal(validateStoryboardPlan(p4, rules, { value: baseInput() }).ok, false);

  const p5 = validPlan();
  p5.shots[0].id = 'bad';
  assert.equal(validateStoryboardPlan(p5, rules, { value: baseInput() }).ok, false);
});

test('validateStoryboardPlan 拒绝与目标时长偏差过大的分镜', () => {
  const p = validPlan();
  p.shots.forEach((s, i) => { s.spoken = '这是一段明显过长的旁白文案用来测试总时长超出目标区间的校验逻辑是否生效并提示模型压缩字数'.slice(0, 44) + i; });
  const r = validateStoryboardPlan(p, rules, { value: baseInput() });
  assert.equal(r.ok, false);
  assert.ok(r.errors.some((e) => e.includes('估算总时长')));
});

test('validateStoryboardPlan 对 shots 数量上下限生效', () => {
  const p = validPlan();
  p.shots = p.shots.slice(0, 3);
  const r = validateStoryboardPlan(p, rules, { value: baseInput() });
  assert.equal(r.ok, false);
  assert.ok(r.errors.some((e) => e.includes('shots 数量')));
});

test('validateTimeline 对不连续的时间轴报错', () => {
  const sb = { totalDuration: 10, shots: [{ id: 's1', layout: 'hook', start: 0, duration: 4, spoken: '一二三四五六七八', onScreenText: ['a', 'b'], captions: [{ text: '一二三四五六七八', start: 0.25, end: 3.9 }] }, { id: 's2', layout: 'end', start: 5, duration: 5, spoken: '一二三四五六七八', onScreenText: ['a', 'b'], captions: [] }] };
  assert.equal(validateTimeline(sb, rules).ok, false);
});

test('extractJson 能处理代码围栏与前后说明文字', () => {
  assert.deepEqual(extractJson('```json\n{"a":1}\n```'), { a: 1 });
  assert.deepEqual(extractJson('好的，分镜如下：{"a":{"b":"含}括号"},"c":[1,2]} 希望有帮助'), { a: { b: '含}括号' }, c: [1, 2] });
  assert.equal(extractJson('没有 JSON'), null);
  assert.equal(extractJson('{不是合法 json}'), null);
});
