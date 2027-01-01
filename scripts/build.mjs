#!/usr/bin/env node
/**
 * Zero-dependency safe build & minification script for Family Card Pro.
 * Strips comments (respecting strings, nested template literals, and regex character classes),
 * leading/trailing indentation, and blank lines, then verifies every emitted JS file with `node --check`.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const DIST = path.join(ROOT, 'dist');

const JS_FILES = [
  'bookmarklet.js',
  'fc-core.js',
  'helper.js',
  'inject.js',
  'sidepanel.js',
];

const COPY_FILES = [
  'PDFJS-LICENSE.txt',
  'bookmarklet.txt',
  'pdf.min.js',
  'pdf.worker.min.js',
  'sidepanel.html',
];

const REGEX_PRECEDING_KEYWORDS = new Set([
  'return', 'case', 'throw', 'in', 'of', 'typeof', 'void', 'delete',
  'instanceof', 'new', 'yield', 'await', 'else', 'do',
]);

function safeMinifyJs(src) {
  const out = [];
  const n = src.length;
  let i = 0;
  let state = 'code'; // code | sq | dq | tpl | line_comment | block_comment | regex
  let regexInClass = false;
  let lineBuf = '';
  let lastNonWs = '';
  let lastWord = '';
  const tplBraceDepths = [];
  let braceDepth = 0;

  const canStartRegex = () =>
    !lastNonWs ||
    '([{:;,=!?&|+-*%^~<>'.includes(lastNonWs) ||
    lastNonWs === '\n' ||
    REGEX_PRECEDING_KEYWORDS.has(lastWord);

  while (i < n) {
    const ch = src[i];
    const next = i + 1 < n ? src[i + 1] : '';

    if (state === 'line_comment') {
      if (ch === '\n') {
        state = 'code';
        const trimmed = lineBuf.trim();
        if (trimmed) out.push(trimmed);
        lineBuf = '';
        lastWord = '';
      }
      i++;
      continue;
    }

    if (state === 'block_comment') {
      if (ch === '*' && next === '/') {
        state = 'code';
        i += 2;
      } else {
        if (ch === '\n') {
          const trimmed = lineBuf.trim();
          if (trimmed) out.push(trimmed);
          lineBuf = '';
          lastWord = '';
        }
        i++;
      }
      continue;
    }

    if (state === 'sq' || state === 'dq') {
      const quote = state === 'sq' ? "'" : '"';
      lineBuf += ch;
      if (ch === '\\' && i + 1 < n) {
        lineBuf += src[i + 1];
        i += 2;
        continue;
      }
      if (ch === quote) {
        state = 'code';
        lastNonWs = quote;
        lastWord = '';
      }
      i++;
      continue;
    }

    if (state === 'tpl') {
      lineBuf += ch;
      if (ch === '\\' && i + 1 < n) {
        lineBuf += src[i + 1];
        i += 2;
        continue;
      }
      if (ch === '$' && next === '{') {
        lineBuf += '{';
        tplBraceDepths.push(braceDepth);
        braceDepth++;
        state = 'code';
        lastNonWs = '{';
        lastWord = '';
        i += 2;
        continue;
      }
      if (ch === '`') {
        state = 'code';
        lastNonWs = '`';
        lastWord = '';
      }
      i++;
      continue;
    }

    if (state === 'regex') {
      lineBuf += ch;
      if (ch === '\\' && i + 1 < n) {
        lineBuf += src[i + 1];
        i += 2;
        continue;
      }
      if (ch === '[' && !regexInClass) regexInClass = true;
      else if (ch === ']' && regexInClass) regexInClass = false;
      else if (ch === '/' && !regexInClass) {
        state = 'code';
        lastNonWs = '/';
        lastWord = '';
      } else if (ch === '\n') {
        // Safety abort if misdetected as regex
        state = 'code';
        regexInClass = false;
      }
      i++;
      continue;
    }

    // state === 'code'
    if (ch === '/' && next === '/') {
      state = 'line_comment';
      i += 2;
      continue;
    }
    if (ch === '/' && next === '*') {
      state = 'block_comment';
      i += 2;
      continue;
    }
    if (ch === "'") {
      state = 'sq';
      lineBuf += ch;
      i++;
      continue;
    }
    if (ch === '"') {
      state = 'dq';
      lineBuf += ch;
      i++;
      continue;
    }
    if (ch === '`') {
      state = 'tpl';
      lineBuf += ch;
      i++;
      continue;
    }
    if (ch === '/' && canStartRegex()) {
      state = 'regex';
      regexInClass = false;
      lineBuf += ch;
      i++;
      continue;
    }
    if (ch === '{') {
      braceDepth++;
      lineBuf += ch;
      lastNonWs = '{';
      lastWord = '';
      i++;
      continue;
    }
    if (ch === '}') {
      braceDepth--;
      lineBuf += ch;
      if (tplBraceDepths.length && tplBraceDepths[tplBraceDepths.length - 1] === braceDepth) {
        tplBraceDepths.pop();
        state = 'tpl';
      }
      lastNonWs = '}';
      lastWord = '';
      i++;
      continue;
    }
    if (ch === '\n') {
      const trimmed = lineBuf.trim();
      if (trimmed) out.push(trimmed);
      lineBuf = '';
      lastNonWs = '\n';
      lastWord = '';
      i++;
      continue;
    }

    lineBuf += ch;
    if (/[a-zA-Z0-9_$]/.test(ch)) {
      lastWord = /[a-zA-Z0-9_$]/.test(lastNonWs) ? lastWord + ch : ch;
      lastNonWs = ch;
    } else if (!/\s/.test(ch)) {
      lastWord = '';
      lastNonWs = ch;
    }
    i++;
  }

  const tail = lineBuf.trim();
  if (tail) out.push(tail);
  return out.join('\n') + '\n';
}

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

let totalBefore = 0;
let totalAfter = 0;

for (const fn of JS_FILES) {
  const srcPath = path.join(ROOT, fn);
  const dstPath = path.join(DIST, fn);
  const raw = fs.readFileSync(srcPath, 'utf8');
  let out = safeMinifyJs(raw);

  fs.writeFileSync(dstPath, out, 'utf8');
  try {
    execFileSync(process.execPath, ['--check', dstPath], { stdio: 'pipe' });
  } catch (err) {
    console.warn(`[build] Fallback to comment-line-trimmed copy for ${fn}:`, err.stderr?.toString().split('\n')[0]);
    out = raw
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l !== '' && !l.startsWith('//'))
      .join('\n') + '\n';
    fs.writeFileSync(dstPath, out, 'utf8');
    execFileSync(process.execPath, ['--check', dstPath], { stdio: 'pipe' });
  }

  const before = Buffer.byteLength(raw, 'utf8');
  const after = Buffer.byteLength(out, 'utf8');
  totalBefore += before;
  totalAfter += after;
  const pct = (((before - after) / before) * 100).toFixed(1);
  console.log(`Built dist/${fn}: ${(before / 1024).toFixed(1)} KB -> ${(after / 1024).toFixed(1)} KB (-${pct}%)`);
}

for (const fn of COPY_FILES) {
  fs.copyFileSync(path.join(ROOT, fn), path.join(DIST, fn));
}

fs.cpSync(path.join(ROOT, 'data'), path.join(DIST, 'data'), { recursive: true });

const totalPct = (((totalBefore - totalAfter) / totalBefore) * 100).toFixed(1);
console.log(`Total JS: ${(totalBefore / 1024).toFixed(1)} KB -> ${(totalAfter / 1024).toFixed(1)} KB (-${totalPct}%)`);
