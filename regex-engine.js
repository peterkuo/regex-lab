'use strict';

// Pure, zero-dependency regex debugger engine:
// AST tokenizer, plain-language explainer (en / zh-TW), safe matcher with ReDoS guard,
// replace preview, offline cheat sheet, curated templates, share-hash codec, and backup validator.

const REGEX_MAX_MATCHES = 500;
const REGEX_MAX_TEXT = 200000;
const ALLOWED_FLAGS = ['g', 'i', 'm', 's', 'u'];

let SUPPORTS_INDICES = false;
try {
  new RegExp('a', 'd');
  SUPPORTS_INDICES = true;
} catch {
  SUPPORTS_INDICES = false;
}

function normalizeFlags(flags) {
  const raw = String(flags || '');
  return ALLOWED_FLAGS.filter(f => raw.includes(f)).join('');
}

// Conservative static check for classic catastrophic backtracking shapes.
// Protects mobile Safari and desktop tabs without relying on workers or eval.
function detectReDoS(pattern) {
  const expr = String(pattern || '');
  if (!expr) return null;
  let inClass = false;
  let escaped = false;
  const stack = [];
  const hasUnboundedQuant = ch => ch === '+' || ch === '*';
  const readQuant = idx => {
    const c = expr[idx];
    if (c === '+' || c === '*' || c === '?') {
      let end = idx + 1;
      if (expr[end] === '?') end++;
      return { token: c, unbounded: c === '+' || c === '*', repeat: c !== '?', end };
    }
    if (c === '{') {
      const m = expr.slice(idx).match(/^\{(\d+)(,(\d*)?)?\}/);
      if (m) {
        const min = Number(m[1]);
        const unbounded = m[2] !== undefined && (m[3] === '' || Number(m[3]) >= 10);
        const repeat = min >= 2 || m[2] !== undefined;
        let end = idx + m[0].length;
        if (expr[end] === '?') end++;
        return { token: m[0], unbounded, repeat, end };
      }
    }
    return null;
  };
  // Recognize safe literal-delimited groups like (?:\.[\w-]+)+ where the delimiter cannot repeat inside the class.
  const isDelimitedSafe = inner => {
    const m = inner.match(/^(?:\?:)?\\([.\-/:_,;])\[([^\]]+)\][+*]$/);
    if (!m) return false;
    const sep = m[1];
    const cls = m[2];
    if (cls.startsWith('^')) return cls.includes(sep);
    return !cls.includes(sep);
  };

  for (let i = 0; i < expr.length; i++) {
    const c = expr[i];
    if (escaped) { escaped = false; continue; }
    if (c === '\\') { escaped = true; continue; }
    if (c === '[') { inClass = true; continue; }
    if (c === ']' && inClass) { inClass = false; continue; }
    if (inClass) continue;

    if (c === '(') {
      let nonCapture = false;
      if (expr[i + 1] === '?') nonCapture = true;
      stack.push({ start: i + 1, hasInnerQuant: false, hasAlt: false, nonCapture });
    } else if (c === '|' && stack.length) {
      stack[stack.length - 1].hasAlt = true;
    } else if (c === ')') {
      const frame = stack.pop();
      if (!frame) continue;
      const inner = expr.slice(frame.start, i);
      const q = readQuant(i + 1);
      if (isDelimitedSafe(inner)) {
        continue;
      }
      if (q && q.unbounded && (frame.hasInnerQuant || frame.hasAlt)) {
        return { reason: frame.hasInnerQuant ? 'nestedQuantifier' : 'repeatedAlternation' };
      }
      if (q && q.repeat && frame.hasInnerQuant) {
        if (q.unbounded || (/^\{(\d+),/.test(q.token) && q.token !== '{1,}' && !/^\{0,1\}$/.test(q.token))) {
          return { reason: 'nestedQuantifier' };
        }
      }
      if (stack.length && (frame.hasInnerQuant || (q && q.unbounded))) {
        stack[stack.length - 1].hasInnerQuant = true;
      }
    } else if (hasUnboundedQuant(c) && stack.length) {
      stack[stack.length - 1].hasInnerQuant = true;
    }
  }
  return null;
}

function unescapeReplacement(str) {
  return String(str).replace(/\\([nrt\\])/g, (_, ch) => {
    if (ch === 'n') return '\n';
    if (ch === 'r') return '\r';
    if (ch === 't') return '\t';
    return '\\';
  });
}

function runRegex(pattern, flags, text, options = {}) {
  const cleanFlags = normalizeFlags(flags);
  const expr = String(pattern ?? '');
  const input = String(text ?? '');
  if (!expr) {
    return { ok: true, empty: true, flags: cleanFlags, matches: [], truncated: false, warning: null, error: null, durationMs: 0 };
  }
  if (input.length > REGEX_MAX_TEXT) {
    return { ok: false, empty: false, flags: cleanFlags, matches: [], truncated: false, warning: 'textTooLong', error: null, durationMs: 0 };
  }
  const risky = detectReDoS(expr);
  if (risky && input.length > 24 && !options.force) {
    return { ok: false, empty: false, flags: cleanFlags, matches: [], truncated: false, warning: risky.reason, blocked: true, error: null, durationMs: 0 };
  }

  let re;
  let hasIndices = false;
  try {
    if (SUPPORTS_INDICES) {
      re = new RegExp(expr, cleanFlags + 'd');
      hasIndices = true;
    } else {
      re = new RegExp(expr, cleanFlags);
    }
  } catch (err) {
    return { ok: false, empty: false, flags: cleanFlags, matches: [], truncated: false, warning: null, error: err && err.message ? err.message : String(err), durationMs: 0 };
  }

  const startTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const matches = [];
  let truncated = false;

  const extractGroups = (m) => {
    const groups = [];
    const namedMap = m.groups || null;
    const namedByIndex = new Map();
    if (namedMap && hasIndices && m.indices && m.indices.groups) {
      // Match named group indices by span tuple
      for (const [name, val] of Object.entries(namedMap)) {
        const span = m.indices.groups[name];
        if (!span) continue;
        for (let gi = 1; gi < m.length; gi++) {
          const gSpan = m.indices[gi];
          if (gSpan && gSpan[0] === span[0] && gSpan[1] === span[1] && !namedByIndex.has(gi)) {
            namedByIndex.set(gi, name);
            break;
          }
        }
      }
    }
    for (let gi = 1; gi < m.length; gi++) {
      const span = hasIndices && m.indices ? m.indices[gi] : null;
      groups.push({
        index: gi,
        name: namedByIndex.get(gi) || null,
        value: m[gi] === undefined ? null : m[gi],
        start: span ? span[0] : null,
        end: span ? span[1] : null
      });
    }
    // Fallback if named groups exist without indices support
    if (!hasIndices && namedMap) {
      let idx = 1;
      for (const [name, val] of Object.entries(namedMap)) {
        groups.push({
          index: idx++,
          name,
          value: val === undefined ? null : val,
          start: null,
          end: null
        });
      }
    }
    return groups;
  };

  try {
    if (cleanFlags.includes('g')) {
      let iter = 0;
      let m;
      while ((m = re.exec(input)) !== null) {
        matches.push({
          index: m.index,
          end: m.index + m[0].length,
          text: m[0],
          groups: extractGroups(m)
        });
        if (matches.length >= REGEX_MAX_MATCHES) {
          truncated = re.exec(input) !== null;
          break;
        }
        if (m[0].length === 0) {
          if (re.lastIndex >= input.length) break;
          re.lastIndex += cleanFlags.includes('u') && input.codePointAt(re.lastIndex) > 0xffff ? 2 : 1;
        }
        if (++iter > 5000) {
          truncated = true;
          break;
        }
      }
    } else {
      const m = re.exec(input);
      if (m) {
        matches.push({
          index: m.index,
          end: m.index + m[0].length,
          text: m[0],
          groups: extractGroups(m)
        });
      }
    }
  } catch (err) {
    return { ok: false, empty: false, flags: cleanFlags, matches: [], truncated: false, warning: null, error: err && err.message ? err.message : String(err), durationMs: 0 };
  }

  const endTime = typeof performance !== 'undefined' ? performance.now() : Date.now();
  return {
    ok: true,
    empty: false,
    flags: cleanFlags,
    matches,
    truncated,
    warning: risky ? risky.reason : null,
    error: null,
    durationMs: Math.max(0, endTime - startTime)
  };
}

function runReplace(pattern, flags, text, replacement, options = {}) {
  const cleanFlags = normalizeFlags(flags);
  const expr = String(pattern ?? '');
  const input = String(text ?? '');
  if (!expr) return { ok: true, output: input, error: null };
  if (input.length > REGEX_MAX_TEXT) return { ok: false, output: '', error: 'textTooLong' };
  const risky = detectReDoS(expr);
  if (risky && input.length > 24 && !options.force) {
    return { ok: false, output: '', blocked: true, error: risky.reason };
  }
  try {
    const re = new RegExp(expr, cleanFlags);
    const expanded = unescapeReplacement(replacement ?? '');
    return { ok: true, output: input.replace(re, expanded), error: null };
  } catch (err) {
    return { ok: false, output: '', error: err && err.message ? err.message : String(err) };
  }
}

// Recursive-descent JS regex AST parser for clear, accurate plain-language breakdowns.
function parseRegex(pattern) {
  const expr = String(pattern ?? '');
  let pos = 0;
  let groupCount = 0;

  function readEscape(inClass) {
    const start = pos;
    pos++; // skip backslash
    if (pos >= expr.length) {
      return { kind: 'escape', raw: '\\', value: '\\', start, end: pos };
    }
    const ch = expr[pos++];
    if (ch === 'u') {
      if (expr[pos] === '{') {
        const endBrace = expr.indexOf('}', pos + 1);
        if (endBrace !== -1) {
          pos = endBrace + 1;
          return { kind: 'unicode', raw: expr.slice(start, pos), start, end: pos };
        }
      } else if (/^[0-9a-fA-F]{4}/.test(expr.slice(pos, pos + 4))) {
        pos += 4;
        return { kind: 'unicode', raw: expr.slice(start, pos), start, end: pos };
      }
    }
    if (ch === 'x' && /^[0-9a-fA-F]{2}/.test(expr.slice(pos, pos + 2))) {
      pos += 2;
      return { kind: 'hex', raw: expr.slice(start, pos), start, end: pos };
    }
    if ((ch === 'p' || ch === 'P') && expr[pos] === '{') {
      const endBrace = expr.indexOf('}', pos + 1);
      if (endBrace !== -1) {
        pos = endBrace + 1;
        return { kind: 'property', negated: ch === 'P', prop: expr.slice(start + 3, endBrace), raw: expr.slice(start, pos), start, end: pos };
      }
    }
    if (ch === 'k' && expr[pos] === '<') {
      const endAngle = expr.indexOf('>', pos + 1);
      if (endAngle !== -1) {
        const name = expr.slice(pos + 1, endAngle);
        pos = endAngle + 1;
        return { kind: 'namedBackref', name, raw: expr.slice(start, pos), start, end: pos };
      }
    }
    if (!inClass && (ch === 'b' || ch === 'B')) {
      return { kind: 'anchor', token: '\\' + ch, raw: '\\' + ch, start, end: pos };
    }
    if (!inClass && /[1-9]/.test(ch)) {
      let digits = ch;
      while (pos < expr.length && /[0-9]/.test(expr[pos]) && Number(digits + expr[pos]) <= groupCount) {
        digits += expr[pos++];
      }
      return { kind: 'backref', num: Number(digits), raw: expr.slice(start, pos), start, end: pos };
    }
    if ('dDwWsS'.includes(ch)) {
      return { kind: 'class', token: '\\' + ch, raw: '\\' + ch, start, end: pos };
    }
    if ('nrtfv0'.includes(ch)) {
      return { kind: 'control', token: '\\' + ch, raw: '\\' + ch, start, end: pos };
    }
    return { kind: 'escapedLiteral', value: ch, raw: expr.slice(start, pos), start, end: pos };
  }

  function readQuantifier() {
    if (pos >= expr.length) return null;
    const start = pos;
    const c = expr[pos];
    let spec = null;
    if (c === '*' || c === '+' || c === '?') {
      pos++;
      spec = { kind: c, raw: c };
    } else if (c === '{') {
      const m = expr.slice(pos).match(/^\{(\d+)(?:,(?:(\d*))?)?\}/);
      if (m) {
        pos += m[0].length;
        const hasComma = m[0].includes(',');
        spec = {
          kind: 'range',
          min: Number(m[1]),
          max: hasComma ? (m[2] === '' || m[2] === undefined ? null : Number(m[2])) : Number(m[1]),
          exact: !hasComma,
          raw: m[0]
        };
      }
    }
    if (!spec) return null;
    let lazy = false;
    if (expr[pos] === '?') {
      lazy = true;
      pos++;
    }
    return { ...spec, lazy, raw: expr.slice(start, pos), start, end: pos };
  }

  function readCharSet() {
    const start = pos;
    pos++; // skip '['
    let negated = false;
    if (expr[pos] === '^') {
      negated = true;
      pos++;
    }
    const items = [];
    while (pos < expr.length && expr[pos] !== ']') {
      if (expr[pos] === '\\') {
        const esc = readEscape(true);
        items.push(esc.kind === 'escapedLiteral' ? esc.value : esc.raw);
      } else if (expr[pos + 1] === '-' && expr[pos + 2] && expr[pos + 2] !== ']') {
        const from = expr[pos];
        const to = expr[pos + 2];
        pos += 3;
        items.push(from + '-' + to);
      } else {
        items.push(expr[pos++]);
      }
    }
    if (expr[pos] === ']') pos++;
    return { kind: 'charSet', negated, items, raw: expr.slice(start, pos), start, end: pos };
  }

  function parseSequence(stopAtParen, depth) {
    const nodes = [];
    let literalBuf = '';
    let literalStart = 0;
    const flushLiteral = () => {
      if (literalBuf) {
        nodes.push({ kind: 'literal', value: literalBuf, raw: literalBuf, start: literalStart, end: literalStart + literalBuf.length, depth });
        literalBuf = '';
      }
    };

    while (pos < expr.length) {
      const c = expr[pos];
      if (stopAtParen && c === ')') break;
      if (c === '|') {
        flushLiteral();
        nodes.push({ kind: 'alt', raw: '|', start: pos, end: pos + 1, depth });
        pos++;
        continue;
      }

      if (c === '^' || c === '$') {
        flushLiteral();
        const node = { kind: 'anchor', token: c, raw: c, start: pos, end: pos + 1, depth };
        pos++;
        const q = readQuantifier();
        if (q) { node.quantifier = q; node.raw = expr.slice(node.start, q.end); node.end = q.end; }
        nodes.push(node);
        continue;
      }

      if (c === '.') {
        flushLiteral();
        const node = { kind: 'dot', raw: '.', start: pos, end: pos + 1, depth };
        pos++;
        const q = readQuantifier();
        if (q) { node.quantifier = q; node.raw = expr.slice(node.start, q.end); node.end = q.end; }
        nodes.push(node);
        continue;
      }

      if (c === '\\') {
        flushLiteral();
        const node = readEscape(false);
        node.depth = depth;
        const q = readQuantifier();
        if (q) { node.quantifier = q; node.raw = expr.slice(node.start, q.end); node.end = q.end; }
        nodes.push(node);
        continue;
      }

      if (c === '[') {
        flushLiteral();
        const node = readCharSet();
        node.depth = depth;
        const q = readQuantifier();
        if (q) { node.quantifier = q; node.raw = expr.slice(node.start, q.end); node.end = q.end; }
        nodes.push(node);
        continue;
      }

      if (c === '(') {
        flushLiteral();
        const start = pos;
        pos++; // skip '('
        let groupKind = 'capture';
        let groupIndex = null;
        let groupName = null;
        let headerLen = 1;
        if (expr[pos] === '?') {
          if (expr[pos + 1] === ':') { groupKind = 'nonCapture'; pos += 2; headerLen = 3; }
          else if (expr[pos + 1] === '=') { groupKind = 'lookahead'; pos += 2; headerLen = 3; }
          else if (expr[pos + 1] === '!') { groupKind = 'negLookahead'; pos += 2; headerLen = 3; }
          else if (expr[pos + 1] === '<' && expr[pos + 2] === '=') { groupKind = 'lookbehind'; pos += 3; headerLen = 4; }
          else if (expr[pos + 1] === '<' && expr[pos + 2] === '!') { groupKind = 'negLookbehind'; pos += 3; headerLen = 4; }
          else if (expr[pos + 1] === '<') {
            const endAngle = expr.indexOf('>', pos + 2);
            if (endAngle !== -1) {
              groupKind = 'namedCapture';
              groupName = expr.slice(pos + 2, endAngle);
              groupIndex = ++groupCount;
              headerLen = endAngle - start + 1;
              pos = endAngle + 1;
            }
          } else {
            groupKind = 'nonCapture';
            pos++;
          }
        } else {
          groupIndex = ++groupCount;
        }
        const children = parseSequence(true, depth + 1);
        if (expr[pos] === ')') pos++;
        const node = {
          kind: 'group',
          groupKind,
          groupIndex,
          groupName,
          headerLen,
          children,
          raw: expr.slice(start, pos),
          start,
          end: pos,
          depth
        };
        const q = readQuantifier();
        if (q) { node.quantifier = q; node.raw = expr.slice(start, q.end); node.end = q.end; }
        nodes.push(node);
        continue;
      }

      if (c === '*' || c === '+' || c === '?' || c === '{') {
        const q = readQuantifier();
        if (q) {
          flushLiteral();
          nodes.push({ kind: 'quantifierOnly', quantifier: q, raw: q.raw, start: q.start, end: q.end, depth });
          continue;
        }
      }

      const next = expr[pos + 1];
      if (next === '*' || next === '+' || next === '?' || next === '{') {
        flushLiteral();
        const start = pos;
        const ch = expr[pos++];
        const q = readQuantifier();
        nodes.push({
          kind: 'literal',
          value: ch,
          quantifier: q || null,
          raw: expr.slice(start, q ? q.end : pos),
          start,
          end: q ? q.end : pos,
          depth
        });
        continue;
      }

      if (!literalBuf) literalStart = pos;
      literalBuf += expr[pos++];
    }
    flushLiteral();
    return nodes;
  }

  return parseSequence(false, 0);
}

function describeQuantifier(q, lang) {
  if (!q) return '';
  const zh = lang === 'zh-TW';
  let base = '';
  if (q.kind === '*') base = zh ? '重複 0 次以上' : '0 or more times';
  else if (q.kind === '+') base = zh ? '重複 1 次以上' : '1 or more times';
  else if (q.kind === '?') base = zh ? '可出現 0 或 1 次（選填）' : 'optional (0 or 1 time)';
  else if (q.kind === 'range') {
    if (q.exact) base = zh ? `恰好重複 ${q.min} 次` : `exactly ${q.min} times`;
    else if (q.max === null) base = zh ? `重複至少 ${q.min} 次` : `${q.min} or more times`;
    else base = zh ? `重複 ${q.min} 到 ${q.max} 次` : `between ${q.min} and ${q.max} times`;
  }
  if (q.lazy) base += zh ? '（懶惰模式：越少越好）' : ' (lazy: as few as possible)';
  return base;
}

function describeNode(node, lang) {
  const zh = lang === 'zh-TW';
  const mapAnchor = {
    '^': zh ? '字串開頭（開啓 m 旗標時為行首）' : 'Start of string (or line with m flag)',
    '$': zh ? '字串結尾（開啓 m 旗標時為行尾）' : 'End of string (or line with m flag)',
    '\\b': zh ? '單字邊界（字母/數字與非單字字元之間）' : 'Word boundary',
    '\\B': zh ? '非單字邊界' : 'Non-word boundary'
  };
  const mapClass = {
    '\\d': zh ? '任意數字 (0–9)' : 'Any digit (0–9)',
    '\\D': zh ? '任意非數字字元' : 'Any non-digit character',
    '\\w': zh ? '單字字元 (a–z, A–Z, 0–9, _)' : 'Word character (a–z, A–Z, 0–9, _)',
    '\\W': zh ? '任意非單字字元' : 'Any non-word character',
    '\\s': zh ? '空白字元（空格、Tab、換行）' : 'Whitespace (space, tab, newline)',
    '\\S': zh ? '非空白字元' : 'Non-whitespace character'
  };
  const mapCtrl = {
    '\\n': zh ? '換行符號 (LF)' : 'Newline (LF)',
    '\\r': zh ? '歸位符號 (CR)' : 'Carriage return (CR)',
    '\\t': zh ? 'Tab 定位字元' : 'Tab character',
    '\\f': zh ? '換頁符號' : 'Form feed',
    '\\v': zh ? '垂直定位字元' : 'Vertical tab',
    '\\0': zh ? '空字元 (NUL)' : 'Null character (NUL)'
  };

  let text = '';
  switch (node.kind) {
    case 'alt':
      text = zh ? '或者（匹配左側或右側表達式）' : 'OR (match either left or right branch)';
      break;
    case 'anchor':
      text = mapAnchor[node.token] || node.token;
      break;
    case 'dot':
      text = zh ? '任意單一字元（開啓 s 旗標時含換行）' : 'Any single character (except newline unless s flag)';
      break;
    case 'class':
      text = mapClass[node.token] || node.token;
      break;
    case 'control':
      text = mapCtrl[node.token] || node.token;
      break;
    case 'unicode':
      text = zh ? `Unicode 碼點 ${node.raw}` : `Unicode character ${node.raw}`;
      break;
    case 'hex':
      text = zh ? `十六進位字元 ${node.raw}` : `Hex character ${node.raw}`;
      break;
    case 'property':
      text = zh
        ? `${node.negated ? '非 ' : ''}Unicode 屬性 {${node.prop}}`
        : `${node.negated ? 'Not ' : ''}Unicode property {${node.prop}}`;
      break;
    case 'backref':
      text = zh ? `反向參照第 ${node.num} 個捕獲群組的相同內容` : `Backreference to capture group #${node.num}`;
      break;
    case 'namedBackref':
      text = zh ? `反向參照命名群組「${node.name}」的相同內容` : `Backreference to named group "${node.name}"`;
      break;
    case 'escapedLiteral':
      text = zh ? `跳脫字面字元「${node.value}」` : `Escaped literal "${node.value}"`;
      break;
    case 'literal':
      text = zh ? `字面文字「${node.value}」` : `Literal text "${node.value}"`;
      break;
    case 'charSet': {
      const list = node.items.join(zh ? '、' : ', ');
      text = node.negated
        ? (zh ? `排除字元集合：不可為 ${list || '(空)'}` : `Negated set: any char except ${list || '(empty)'}`)
        : (zh ? `字元集合：符合 ${list || '(空)'} 任一字元` : `Character set: match any of ${list || '(empty)'}`);
      break;
    }
    case 'group': {
      const gMap = {
        capture: zh ? `捕獲群組 #${node.groupIndex}` : `Capturing group #${node.groupIndex}`,
        namedCapture: zh ? `命名捕獲群組 #${node.groupIndex} (${node.groupName})` : `Named group #${node.groupIndex} <${node.groupName}>`,
        nonCapture: zh ? '非捕獲群組（只用來分組，不記錄結果）' : 'Non-capturing group',
        lookahead: zh ? '正向先行斷言（後方必須緊接）' : 'Positive lookahead (must be followed by)',
        negLookahead: zh ? '負向先行斷言（後方不可緊接）' : 'Negative lookahead (must not be followed by)',
        lookbehind: zh ? '正向後行斷言（前方必須緊接）' : 'Positive lookbehind (must be preceded by)',
        negLookbehind: zh ? '負向後行斷言（前方不可緊接）' : 'Negative lookbehind (must not be preceded by)'
      };
      text = gMap[node.groupKind] || (zh ? '群組' : 'Group');
      break;
    }
    case 'quantifierOnly':
      text = zh ? '獨立量詞（前方沒有可重複的元素）' : 'Standalone quantifier (no preceding token)';
      break;
    default:
      text = node.raw;
  }
  if (node.quantifier && node.kind !== 'quantifierOnly') {
    text += (zh ? ' · ' : ' — ') + describeQuantifier(node.quantifier, lang);
  }
  return text;
}

function flattenAST(nodes, out = []) {
  for (const node of nodes) {
    out.push(node);
    if (node.children && node.children.length) flattenAST(node.children, out);
  }
  return out;
}

const FLAG_INFO = [
  { flag: 'g', en: 'Global — find all matches', 'zh-TW': '全域 — 尋找全部匹配' },
  { flag: 'i', en: 'Ignore case — A matches a', 'zh-TW': '忽略大小寫 — A 視同 a' },
  { flag: 'm', en: 'Multiline — ^ and $ match line edges', 'zh-TW': '多行 — ^ / $ 匹配每行頭尾' },
  { flag: 's', en: 'Dotall — dot (.) matches newlines', 'zh-TW': '單行 — 點號 (.) 含換行符' },
  { flag: 'u', en: 'Unicode — full code point & \\p{} support', 'zh-TW': 'Unicode — 支援完整碼點與 \\p{}' }
];

const TEMPLATES = [
  {
    id: 'email',
    title: { en: 'Email address', 'zh-TW': '電子信箱' },
    note: { en: 'Captures username and domain with named groups', 'zh-TW': '使用命名群組分別擷取帳號與網域' },
    pattern: '(?<user>[\\w.+-]+)@(?<domain>[\\w-]+(?:\\.[\\w-]+)+)',
    flags: 'g',
    replacement: '$<user> [at] $<domain>',
    sample: [
      'Support team: help@taione.tw',
      'Sales desk: hello.world+reg@example.org',
      'Invalid note: user@localhost (missing TLD)',
      'Archive: dev-ops@sub.domain.co.jp'
    ].join('\n')
  },
  {
    id: 'tw-mobile',
    title: { en: 'Taiwan mobile number', 'zh-TW': '台灣手機號碼' },
    note: { en: 'Matches 09xx-xxx-xxx with optional hyphens or spaces', 'zh-TW': '匹配 09 開頭十碼手機，允許連字號或空白分隔' },
    pattern: '(?<!\\d)(09\\d{2})[-\\s]?(\\d{3})[-\\s]?(\\d{3})(?!\\d)',
    flags: 'g',
    replacement: '$1-$2-$3',
    sample: [
      '聯絡人 A：0912345678',
      '聯絡人 B：0922-345-678',
      '聯絡人 C：0988 123 456',
      '訂單編號：091234567890（非手機）'
    ].join('\n')
  },
  {
    id: 'intl-phone',
    title: { en: 'International phone', 'zh-TW': '國際電話號碼' },
    note: { en: 'Matches +country code followed by grouped digits', 'zh-TW': '匹配 +國碼與分隔數字的國際電話格式' },
    pattern: '\\+(\\d{1,3})[-\\s]?(\\(?\\d{1,4}\\)?)[-\\s]?(\\d{3,4})[-\\s]?(\\d{3,4})',
    flags: 'g',
    replacement: '+$1 $2-$3-$4',
    sample: [
      'Taipei: +886 912-345-678',
      'Tokyo: +81-3-1234-5678',
      'US: +1 (415) 555-0199'
    ].join('\n')
  },
  {
    id: 'url',
    title: { en: 'HTTP/HTTPS URL', 'zh-TW': 'HTTP / HTTPS 網址' },
    note: { en: 'Extracts protocol, host, and optional path', 'zh-TW': '擷取通訊協定、主機名稱與選填路徑' },
    pattern: '(https?):\\/\\/([a-zA-Z0-9.-]+(?::\\d+)?)(\\/[^\\s]*)?',
    flags: 'g',
    replacement: '$2',
    sample: [
      'Docs: https://example.org/docs/regex?lang=en',
      'Local test: http://localhost:4173/preview',
      'Plain text: example.org without protocol'
    ].join('\n')
  },
  {
    id: 'iso-date',
    title: { en: 'ISO date (YYYY-MM-DD)', 'zh-TW': '日期格式 YYYY-MM-DD' },
    note: { en: 'Captures year, month (01–12), and day (01–31)', 'zh-TW': '擷取年、月 (01–12) 與日 (01–31)' },
    pattern: '\\b(\\d{4})-(0[1-9]|1[0-2])-(0[1-9]|[12]\\d|3[01])\\b',
    flags: 'g',
    replacement: '$1/$2/$3',
    sample: [
      'Release: 2026-12-26',
      'Review: 2027-01-15',
      'Invalid month: 2026-13-02',
      'Invalid day: 2026-04-32'
    ].join('\n')
  },
  {
    id: 'semver',
    title: { en: 'Semantic version', 'zh-TW': '語意化版號 SemVer' },
    note: { en: 'Parses major.minor.patch and optional prerelease tag', 'zh-TW': '解析主版號、次版號、修補號與預發布標籤' },
    pattern: '\\bv?(\\d+)\\.(\\d+)\\.(\\d+)(?:-([0-9A-Za-z.-]+))?\\b',
    flags: 'g',
    replacement: 'major=$1 minor=$2 patch=$3',
    sample: [
      'Stable: v2.14.3',
      'Preview: 1.0.0-beta.2',
      'Tag: v0.9.1-rc1'
    ].join('\n')
  },
  {
    id: 'ipv4',
    title: { en: 'IPv4 address', 'zh-TW': 'IPv4 位址' },
    note: { en: 'Validates each octet stays inside 0–255', 'zh-TW': '驗證四組數字皆落於 0–255 範圍內' },
    pattern: '\\b((?:25[0-5]|2[0-4]\\d|1?\\d?\\d)(?:\\.(?:25[0-5]|2[0-4]\\d|1?\\d?\\d)){3})\\b',
    flags: 'g',
    replacement: '[$1]',
    sample: [
      'Gateway: 192.168.1.1',
      'DNS: 8.8.8.8',
      'Invalid: 999.10.0.1',
      'Loopback: 127.0.0.1'
    ].join('\n')
  },
  {
    id: 'hex-color',
    title: { en: 'Hex color code', 'zh-TW': '十六進位色碼' },
    note: { en: 'Matches #RGB, #RRGGBB, or #RRGGBBAA', 'zh-TW': '匹配 3、6 或 8 碼的 CSS 十六進位色碼' },
    pattern: '#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\\b',
    flags: 'g',
    replacement: '$&',
    sample: [
      'Paper: #f5f3ec',
      'Pine: #345747',
      'Short: #fff',
      'Alpha: #2c382f80',
      'Not hex: #12345z'
    ].join('\n')
  },
  {
    id: 'strong-password',
    title: { en: 'Strong password check', 'zh-TW': '強密碼檢查（先行斷言）' },
    note: { en: '8+ chars with upper, lower, digit, and symbol', 'zh-TW': '示範 lookahead：至少 8 碼且含大小寫、數字與符號' },
    pattern: '^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9\\s]).{8,}$',
    flags: 'gm',
    replacement: '[STRONG] $&',
    sample: [
      'weakpass',
      'NoSymbol123',
      'Good!Pass99',
      'Tai0ne#2026'
    ].join('\n')
  },
  {
    id: 'markdown-link',
    title: { en: 'Markdown links', 'zh-TW': 'Markdown 連結擷取' },
    note: { en: 'Extracts label text and target URL cleanly', 'zh-TW': '擷取 [顯示文字] 與 (連結網址)' },
    pattern: '\\[([^\\]]+)\\]\\((https?:\\/\\/[^)\\s]+)\\)',
    flags: 'g',
    replacement: '$1 -> $2',
    sample: [
      'Read [Regex Guide](https://example.org/guide) first.',
      'Compare [Release Notes](https://example.org/notes).',
      'Skip [Draft](relative/path).'
    ].join('\n')
  },
  {
    id: 'duplicate-words',
    title: { en: 'Duplicate words', 'zh-TW': '重複單字偵測' },
    note: { en: 'Uses backreference \\1 to catch repeated words', 'zh-TW': '示範反向參照 \\1 抓出連續重複單字' },
    pattern: '\\b(\\w+)\\s+\\1\\b',
    flags: 'gi',
    replacement: '$1',
    sample: [
      'This is a a clean test sentence.',
      'Check the The repeated words here.',
      'Nothing duplicated on this line.'
    ].join('\n')
  },
  {
    id: 'trim-spaces',
    title: { en: 'Collapse extra spaces', 'zh-TW': '整理多餘空白' },
    note: { en: 'Replaces repeated horizontal spaces with one', 'zh-TW': '將連續空格或 Tab 壓縮成單一空格' },
    pattern: '[ \\t]{2,}',
    flags: 'g',
    replacement: ' ',
    sample: [
      'alpha    beta\t\tgamma',
      'one   two     three'
    ].join('\n')
  }
];

const CHEATSHEET = [
  // Anchors
  { cat: 'anchors', token: '^', insert: '^', en: 'Start of string or line (with m)', 'zh-TW': '字串或行首（搭配 m 旗標）' },
  { cat: 'anchors', token: '$', insert: '$', en: 'End of string or line (with m)', 'zh-TW': '字串或行尾（搭配 m 旗標）' },
  { cat: 'anchors', token: '\\b', insert: '\\b', en: 'Word boundary', 'zh-TW': '單字邊界' },
  { cat: 'anchors', token: '\\B', insert: '\\B', en: 'Non-word boundary', 'zh-TW': '非單字邊界' },
  // Classes
  { cat: 'classes', token: '.', insert: '.', en: 'Any char except newline', 'zh-TW': '任意字元（不含換行，除非開 s）' },
  { cat: 'classes', token: '\\d', insert: '\\d', en: 'Digit (0–9)', 'zh-TW': '數字 (0–9)' },
  { cat: 'classes', token: '\\D', insert: '\\D', en: 'Non-digit', 'zh-TW': '非數字' },
  { cat: 'classes', token: '\\w', insert: '\\w', en: 'Word char (A–Z, a–z, 0–9, _)', 'zh-TW': '單字字元（英數底線）' },
  { cat: 'classes', token: '\\W', insert: '\\W', en: 'Non-word char', 'zh-TW': '非單字字元' },
  { cat: 'classes', token: '\\s', insert: '\\s', en: 'Whitespace (space, tab, newline)', 'zh-TW': '空白字元（空格/Tab/換行）' },
  { cat: 'classes', token: '\\S', insert: '\\S', en: 'Non-whitespace', 'zh-TW': '非空白字元' },
  { cat: 'classes', token: '[abc]', insert: '[abc]', en: 'Any listed char (set)', 'zh-TW': '字元集合：a、b 或 c' },
  { cat: 'classes', token: '[^abc]', insert: '[^abc]', en: 'Any char NOT listed', 'zh-TW': '排除字元集合' },
  { cat: 'classes', token: '[a-z]', insert: '[a-z]', en: 'Character range', 'zh-TW': '字元範圍（小寫 a–z）' },
  // Quantifiers
  { cat: 'quantifiers', token: '*', insert: '*', en: '0 or more times', 'zh-TW': '0 次以上' },
  { cat: 'quantifiers', token: '+', insert: '+', en: '1 or more times', 'zh-TW': '1 次以上' },
  { cat: 'quantifiers', token: '?', insert: '?', en: '0 or 1 time (optional)', 'zh-TW': '0 或 1 次（選填）' },
  { cat: 'quantifiers', token: '{n}', insert: '{3}', en: 'Exactly n times', 'zh-TW': '恰好 n 次' },
  { cat: 'quantifiers', token: '{n,}', insert: '{2,}', en: 'At least n times', 'zh-TW': '至少 n 次' },
  { cat: 'quantifiers', token: '{n,m}', insert: '{2,5}', en: 'Between n and m times', 'zh-TW': 'n 到 m 次' },
  { cat: 'quantifiers', token: '*?', insert: '*?', en: 'Lazy (match as few as possible)', 'zh-TW': '懶惰模式（匹配越少越好）' },
  { cat: 'quantifiers', token: '+?', insert: '+?', en: 'Lazy 1 or more', 'zh-TW': '懶惰 1 次以上' },
  // Groups
  { cat: 'groups', token: '(...)', insert: '()', en: 'Capturing group', 'zh-TW': '捕獲群組（$1, $2…）' },
  { cat: 'groups', token: '(?:...)', insert: '(?:)', en: 'Non-capturing group', 'zh-TW': '非捕獲群組' },
  { cat: 'groups', token: '(?<n>...)', insert: '(?<name>)', en: 'Named capturing group', 'zh-TW': '命名捕獲群組' },
  { cat: 'groups', token: 'a|b', insert: '|', en: 'Alternation (OR)', 'zh-TW': '或者（左或右皆可）' },
  { cat: 'groups', token: '(?=...)', insert: '(?=)', en: 'Positive lookahead', 'zh-TW': '正向先行斷言' },
  { cat: 'groups', token: '(?!...)', insert: '(?!)', en: 'Negative lookahead', 'zh-TW': '負向先行斷言' },
  { cat: 'groups', token: '(?<=...)', insert: '(?<=)', en: 'Positive lookbehind', 'zh-TW': '正向後行斷言' },
  { cat: 'groups', token: '(?<!...)', insert: '(?<!)', en: 'Negative lookbehind', 'zh-TW': '負向後行斷言' },
  { cat: 'groups', token: '\\1', insert: '\\1', en: 'Backreference to group 1', 'zh-TW': '反向參照第 1 群組' },
  // Flags & Replacement
  { cat: 'flags', token: 'g', insert: '', flagToggle: 'g', en: 'Global: find every match', 'zh-TW': '全域：找出所有匹配' },
  { cat: 'flags', token: 'i', insert: '', flagToggle: 'i', en: 'Case-insensitive', 'zh-TW': '忽略大小寫' },
  { cat: 'flags', token: 'm', insert: '', flagToggle: 'm', en: 'Multiline ^ and $', 'zh-TW': '多行模式 ^ / $' },
  { cat: 'flags', token: 's', insert: '', flagToggle: 's', en: 'Dot matches newline', 'zh-TW': '點號 (.) 匹配換行' },
  { cat: 'flags', token: 'u', insert: '', flagToggle: 'u', en: 'Unicode full mode', 'zh-TW': 'Unicode 完整模式' },
  // Escapes & Unicode
  { cat: 'escapes', token: '\\n', insert: '\\n', en: 'Newline (LF)', 'zh-TW': '換行符號' },
  { cat: 'escapes', token: '\\t', insert: '\\t', en: 'Tab character', 'zh-TW': 'Tab 定位字元' },
  { cat: 'escapes', token: '\\.', insert: '\\.', en: 'Literal dot (escape special char)', 'zh-TW': '跳脫特殊字元（如 \.）' },
  { cat: 'escapes', token: '\\p{L}', insert: '\\p{L}', en: 'Any Unicode letter (needs u flag)', 'zh-TW': '任意語言字母（需開 u）' },
  { cat: 'escapes', token: '\\p{Han}', insert: '\\p{Han}', en: 'CJK Han characters (needs u flag)', 'zh-TW': '中文漢字（需開 u）' },
  { cat: 'escapes', token: '$1 / $&', insert: '', en: 'Replace with group 1 / full match', 'zh-TW': '取代用：第 1 群組 / 完整匹配' }
];

function bytesToBase64Url(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlToBytes(str) {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const bin = atob(padded);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function encodeShareHash(state) {
  const payload = {
    p: String(state.pattern ?? ''),
    f: normalizeFlags(state.flags),
    t: String(state.sample ?? ''),
    r: String(state.replacement ?? '')
  };
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  return '#s=' + bytesToBase64Url(bytes);
}

function decodeShareHash(hashStr) {
  if (!hashStr || !hashStr.startsWith('#s=')) return null;
  try {
    const raw = hashStr.slice(3).trim();
    if (!raw || raw.length > 100000) return null;
    const json = new TextDecoder().decode(base64UrlToBytes(raw));
    const parsed = JSON.parse(json);
    if (!parsed || typeof parsed !== 'object') return null;
    if (typeof parsed.p !== 'string') return null;
    return {
      pattern: parsed.p.slice(0, 5000),
      flags: normalizeFlags(parsed.f),
      sample: typeof parsed.t === 'string' ? parsed.t.slice(0, REGEX_MAX_TEXT) : '',
      replacement: typeof parsed.r === 'string' ? parsed.r.slice(0, 5000) : ''
    };
  } catch {
    return null;
  }
}

function validateSavedList(data) {
  if (!Array.isArray(data)) return [];
  const out = [];
  for (const item of data.slice(0, 200)) {
    if (!item || typeof item !== 'object') continue;
    if (typeof item.pattern !== 'string' || !item.pattern.trim()) continue;
    out.push({
      id: typeof item.id === 'string' && item.id.trim() ? item.id.slice(0, 64) : ('s_' + Math.random().toString(36).slice(2, 10)),
      name: typeof item.name === 'string' && item.name.trim() ? item.name.trim().slice(0, 80) : item.pattern.slice(0, 32),
      pattern: item.pattern.slice(0, 5000),
      flags: normalizeFlags(item.flags),
      sample: typeof item.sample === 'string' ? item.sample.slice(0, REGEX_MAX_TEXT) : '',
      replacement: typeof item.replacement === 'string' ? item.replacement.slice(0, 5000) : '',
      createdAt: typeof item.createdAt === 'string' ? item.createdAt.slice(0, 32) : new Date().toISOString().slice(0, 10)
    });
  }
  return out;
}

if (typeof module !== 'undefined') {
  module.exports = {
    ALLOWED_FLAGS,
    REGEX_MAX_MATCHES,
    REGEX_MAX_TEXT,
    FLAG_INFO,
    TEMPLATES,
    CHEATSHEET,
    normalizeFlags,
    detectReDoS,
    runRegex,
    runReplace,
    parseRegex,
    describeNode,
    describeQuantifier,
    flattenAST,
    encodeShareHash,
    decodeShareHash,
    validateSavedList
  };
}
