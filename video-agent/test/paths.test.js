'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const { isValidTaskId, safeJoin } = require('../lib/validate');
const { JOBS_DIR, WORKSPACE_ROOT, resolveTool } = require('../lib/config');

test('isValidTaskId 只接受 3-64 位小写字母/数字/连字符', () => {
  for (const id of ['03-agent-demo', 'abc', 'job-20261227-153000-ab12']) assert.equal(isValidTaskId(id), true, id);
  for (const id of ['', 'ab', 'A-b-c', '../x', 'a/b', 'a\\b', 'abc def', '任务-01', '-abc', 'abc..def', 'a'.repeat(65), 'abc%20']) {
    assert.equal(isValidTaskId(id), false, id);
  }
});

test('safeJoin 允许子路径，拒绝穿越/绝对路径/盘符/NUL', () => {
  const base = WORKSPACE_ROOT;
  const ok = safeJoin(base, 'deliverables', 'frames', '01.jpg');
  assert.ok(ok.startsWith(base + path.sep));
  assert.throws(() => safeJoin(base, '..', 'outside.txt'), /穿越|超出/);
  assert.throws(() => safeJoin(base, 'a/../../outside.txt'), /穿越|超出/);
  assert.throws(() => safeJoin(base, '..\\outside.txt'), /穿越|超出/);
  assert.throws(() => safeJoin(base, 'C:\\Windows\\system.ini'), /绝对路径/);
  assert.throws(() => safeJoin(base, '/etc/passwd'), /绝对路径/);
  assert.throws(() => safeJoin(base, '\\\\server\\share\\x'), /绝对路径/);
  assert.throws(() => safeJoin(base, 'a\u0000b'), /非法字符/);
  assert.throws(() => safeJoin(base, ''), /非法路径/);
});

test('safeJoin 用于任务目录时无法逃出 jobs 目录', () => {
  assert.equal(path.relative(JOBS_DIR, safeJoin(JOBS_DIR, '03-agent-demo')), '03-agent-demo');
  assert.throws(() => safeJoin(JOBS_DIR, '../server.js'), /穿越|超出/);
  assert.throws(() => safeJoin(JOBS_DIR, '../../.env'), /穿越|超出/);
});

test('resolveTool 在本机解析到工作区内的 hyperframes.cmd 与 ffprobe', () => {
  const hf = resolveTool('hyperframes');
  assert.ok(/hyperframes(\.cmd)?$/.test(hf), hf);
  const fp = resolveTool('ffprobe');
  assert.ok(/ffprobe(\.exe)?$/.test(fp), fp);
});
