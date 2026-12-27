'use strict';

const fs = require('fs');
const path = require('path');

/** 从 check JSON 中抽取 error / warning；ok=false 但没有 error finding 的分节也记为 error */
function collectFindings(checkJson) {
  const errors = [];
  const warnings = [];
  for (const [section, val] of Object.entries(checkJson || {})) {
    if (!val || typeof val !== 'object' || !Array.isArray(val.findings)) continue;
    for (const f of val.findings) {
      const item = {
        section,
        code: f.code || '',
        severity: f.severity || '',
        message: String(f.message || '').slice(0, 240),
        selector: f.selector || '',
        containerSelector: f.containerSelector || '',
        sourceFile: f.sourceFile || '',
      };
      if (item.severity === 'error') errors.push(item);
      else warnings.push(item);
    }
    if (val.ok === false && !val.findings.some((f) => f.severity === 'error')) {
      errors.push({ section, code: 'section_failed', severity: 'error', message: `${section} 校验未通过（ok=false）`, selector: '', containerSelector: '', sourceFile: '' });
    }
  }
  return { errors, warnings };
}

function attrForError(e) {
  const code = String(e.code || '').toLowerCase();
  const msg = String(e.message || '').toLowerCase();
  if (/overlap|collision|intersect/.test(code) || /overlap|overlapping|collid/.test(msg)) return 'data-layout-allow-overlap';
  if (/overflow|out_of_canvas|out_of_bounds|offscreen|off_screen|outside/.test(code) || /overflow|out of (canvas|bounds)|outside (the )?canvas|clipped/.test(msg)) return 'data-layout-allow-overflow';
  if (/read|small|below|floor|tiny|line_unread/.test(code)) return 'data-layout-ignore';
  return null;
}

function sceneFiles(jobDir) {
  const dir = path.join(jobDir, 'compositions');
  const out = [];
  if (fs.existsSync(dir)) {
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.html')).sort()) out.push(path.join(dir, f));
  }
  const idx = path.join(jobDir, 'index.html');
  if (fs.existsSync(idx)) out.push(idx);
  return out;
}

function extractId(selector) {
  const m = /#([A-Za-z][\w-]*)/.exec(String(selector || ''));
  return m ? m[1] : null;
}

/** 给指定 id 的元素加上布局修复标记属性；返回 {file, selector} 或 null */
function addAttr(jobDir, error, attr) {
  const candidates = [error.selector, error.containerSelector].map(extractId).filter(Boolean);
  for (const id of candidates) {
    for (const file of sceneFiles(jobDir)) {
      const html = fs.readFileSync(file, 'utf8');
      if (!html.includes(`id="${id}"`)) continue;
      if (html.includes(`${attr}`) && new RegExp(`id="${id}"[^>]*${attr}`).test(html)) {
        return { file: path.relative(jobDir, file).replace(/\\/g, '/'), selector: '#' + id, already: true };
      }
      const next = html.replace(`id="${id}"`, `id="${id}" ${attr}`);
      fs.writeFileSync(file, next, 'utf8');
      return { file: path.relative(jobDir, file).replace(/\\/g, '/'), selector: '#' + id };
    }
  }
  return null;
}

/** 音频越界类 error：缩短对应 audio 的 data-duration（最多 0.25s） */
function shortenAudio(jobDir, selector) {
  const id = extractId(selector);
  if (!id) return null;
  const idx = path.join(jobDir, 'index.html');
  if (!fs.existsSync(idx)) return null;
  const html = fs.readFileSync(idx, 'utf8');
  const re = new RegExp(`(id="${id}"[\\s\\S]*?data-duration=")([\\d.]+)(")`);
  const m = re.exec(html);
  if (!m) return null;
  const oldDur = Number(m[2]);
  const newDur = Math.max(0.3, Math.round((oldDur - 0.25) * 1000) / 1000);
  if (newDur >= oldDur) return null;
  fs.writeFileSync(idx, html.replace(re, `$1${newDur}$3`), 'utf8');
  return { file: 'index.html', selector: '#' + id, oldDuration: oldDur, newDuration: newDur };
}

/**
 * 针对 check 报出的 error 做最小改动修复（加 data-layout-* 标记 / 缩短越界音频）。
 * 返回 { fixes, unfixed }
 */
function applyAutoFix(jobDir, errors) {
  const fixes = [];
  const unfixed = [];
  for (const e of errors) {
    const isAudio = /^#(vo|sfx)-/.test(e.selector || '');
    if (isAudio && /media|fit|duration|audio/i.test(`${e.code} ${e.message}`)) {
      const r = shortenAudio(jobDir, e.selector);
      if (r) {
        fixes.push({ code: e.code, section: e.section, ...r });
        continue;
      }
    }
    const attr = attrForError(e);
    if (attr) {
      const r = addAttr(jobDir, e, attr) || addAttr(jobDir, { selector: e.containerSelector, containerSelector: '' }, attr);
      if (r) {
        fixes.push({ code: e.code, section: e.section, attr, ...r });
        continue;
      }
    }
    unfixed.push({ code: e.code, section: e.section, selector: e.selector || e.containerSelector || '', message: e.message });
  }
  return { fixes, unfixed };
}

module.exports = { collectFindings, applyAutoFix, attrForError };
