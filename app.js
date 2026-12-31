'use strict';

const el = id => document.getElementById(id);
const LANG_KEY = 'regex-lab.language';
const SAVED_KEY = 'regex-lab.saved';
const WORK_KEY = 'regex-lab.workspace';
const MOBILE_MQ = matchMedia('(max-width: 899px)');

const UI = {
  en: {
    appTitle: 'Regex Lab',
    share: 'Share',
    shareLink: 'Copy share link',
    patternLabel: 'Regular expression pattern',
    patternPlaceholder: 'Enter regex pattern…',
    flagsLabel: 'Regex flags',
    copyRegex: 'Copy /…/',
    savePattern: 'Save',
    clearShort: 'Clear',
    runAnyway: 'Run anyway',
    testTextTitle: 'Test string',
    testPlaceholder: 'Paste or type test text here…',
    copy: 'Copy',
    tabMatches: 'Matches',
    tabExplain: 'Explain',
    tabReplace: 'Replace',
    tabTemplates: 'Templates',
    tabCheat: 'Cheat',
    tabMatchesGroups: 'Matches & Groups',
    tabReplacePreview: 'Replace preview',
    tabCheatSheet: 'Cheat sheet',
    copyJson: 'Copy JSON',
    replaceWith: 'Replace with',
    replacePlaceholder: 'e.g. $1-$2 or $<user>',
    copyResult: 'Copy result',
    replaceHint: 'Supports $&, $1, $2, $<name>, $$, \\n, \\t',
    explainHint: 'Click any row to highlight that segment in the pattern.',
    savedTitle: 'Saved locally',
    builtInTitle: 'Common templates',
    exportJson: 'Export JSON',
    importJson: 'Import JSON',
    cheatSearchPlaceholder: 'Filter syntax, e.g. digit, lookahead…',
    cheatHint: 'Tap an item to insert it at the cursor in the pattern.',
    saveDialogTitle: 'Save pattern',
    saveNameLabel: 'Snippet name',
    saveNamePlaceholder: 'e.g. Support email extractor',
    cancel: 'Cancel',
    saveConfirm: 'Save',
    privacyNote: 'Everything runs 100% locally in your browser. Patterns, test strings, and saved snippets never leave your device.',
    noPattern: 'Enter a pattern above to start matching.',
    noMatches: 'No matches found.',
    matchOne: '1 match',
    matchMany: '{n} matches',
    matchTruncated: '{n}+ matches (display capped)',
    charsCount: '{n} chars',
    groupsCount: '{n} groups',
    fullMatch: 'Full match',
    emptyGroup: '(not matched)',
    legendMatch: 'Match',
    legendGroup: 'Group {n}',
    warnNested: 'Potentially slow pattern detected (nested quantifiers). Auto-run paused for safety.',
    warnAlt: 'Potentially slow pattern detected (repeated alternation). Auto-run paused for safety.',
    warnLong: 'Test string exceeds 200,000 characters limit.',
    invalidRegex: 'Invalid pattern: ',
    copied: 'Copied to clipboard.',
    copyFailed: 'Copy failed — select and copy manually.',
    shareCopied: 'Private link copied (stored only in #hash).',
    savedOk: 'Saved locally.',
    deletedOk: 'Removed.',
    noSaved: 'No saved patterns yet. Click Save to keep one here.',
    loadedTpl: 'Loaded: {name}',
    insertedToken: 'Inserted {tok}',
    flagToggled: 'Flag /{f}/ toggled',
    exportedOk: 'JSON backup exported.',
    importedOk: 'Imported {n} saved pattern(s).',
    importInvalid: 'Invalid backup JSON file.',
    deleteLabel: 'Delete',
    noCheatMatch: 'No matching syntax found.',
    emptyExplain: 'Type a regular expression to see a plain-language breakdown.',
    catAnchors: 'Anchors',
    catClasses: 'Character classes',
    catQuantifiers: 'Quantifiers',
    catGroups: 'Groups & lookaround',
    catFlags: 'Flags',
    catEscapes: 'Escapes & replacement'
  },
  'zh-TW': {
    appTitle: '正規表達式除錯器',
    share: '分享',
    shareLink: '複製分享連結',
    patternLabel: '正規表達式',
    patternPlaceholder: '輸入正則表達式…',
    flagsLabel: '旗標選項',
    copyRegex: '複製 /…/',
    savePattern: '收藏',
    clearShort: '清空',
    runAnyway: '仍要執行',
    testTextTitle: '測試文字',
    testPlaceholder: '在此貼上或輸入測試文字…',
    copy: '複製',
    tabMatches: '匹配',
    tabExplain: '拆解',
    tabReplace: '取代',
    tabTemplates: '範本',
    tabCheat: '速查',
    tabMatchesGroups: '匹配與群組',
    tabReplacePreview: '取代預覽',
    tabCheatSheet: '離線速查表',
    copyJson: '複製 JSON',
    replaceWith: '取代為',
    replacePlaceholder: '例如 $1-$2 或 $<user>',
    copyResult: '複製結果',
    replaceHint: '支援 $&、$1、$2、$<name>、$$、\\n、\\t',
    explainHint: '點擊任一列可在正則輸入框反白對應區段。',
    savedTitle: '本機收藏',
    builtInTitle: '常見範本庫',
    exportJson: '匯出 JSON',
    importJson: '匯入 JSON',
    cheatSearchPlaceholder: '篩選語法，例如 數字、斷言、lazy…',
    cheatHint: '點擊任一語法即可插入到正則游標位置。',
    saveDialogTitle: '收藏正則表達式',
    saveNameLabel: '收藏名稱',
    saveNamePlaceholder: '例如：客服信箱擷取',
    cancel: '取消',
    saveConfirm: '儲存',
    privacyNote: '100% 純本機運算：正則語法、測試文字與收藏皆只保存在你的裝置，不會上傳任何伺服器。',
    noPattern: '請在上方輸入正則表達式以開始匹配。',
    noMatches: '沒有找到匹配結果。',
    matchOne: '1 筆匹配',
    matchMany: '{n} 筆匹配',
    matchTruncated: '{n}+ 筆匹配（已達顯示上限）',
    charsCount: '{n} 字元',
    groupsCount: '{n} 個群組',
    fullMatch: '完整匹配',
    emptyGroup: '（未匹配）',
    legendMatch: '匹配',
    legendGroup: '群組 {n}',
    warnNested: '偵測到巢狀量詞，可能造成嚴重回溯卡頓；為保護裝置已暫停自動執行。',
    warnAlt: '偵測到重複分支結構，可能造成嚴重回溯卡頓；為保護裝置已暫停自動執行。',
    warnLong: '測試文字超過 200,000 字元上限。',
    invalidRegex: '語法錯誤：',
    copied: '已複製到剪貼簿。',
    copyFailed: '複製失敗，請手動選取複製。',
    shareCopied: '已複製分享連結（內容僅存於網址 #hash，不上傳）。',
    savedOk: '已儲存至本機收藏。',
    deletedOk: '已移除收藏。',
    noSaved: '尚無本機收藏。按上方「收藏」即可保存常用規則。',
    loadedTpl: '已載入：{name}',
    insertedToken: '已插入 {tok}',
    flagToggled: '已切換旗標 /{f}/',
    exportedOk: '已匯出 JSON 備份。',
    importedOk: '已匯入 {n} 筆收藏。',
    importInvalid: 'JSON 備份格式無法辨識。',
    deleteLabel: '刪除',
    noCheatMatch: '找不到符合條件的語法。',
    emptyExplain: '輸入正則表達式後，這裡會逐段白話拆解。',
    catAnchors: '邊界與錨點',
    catClasses: '字元類別',
    catQuantifiers: '量詞（重複次數）',
    catGroups: '群組與斷言',
    catFlags: '旗標',
    catEscapes: '跳脫字元與取代'
  }
};

const CAT_LABELS = {
  anchors: 'catAnchors',
  classes: 'catClasses',
  quantifiers: 'catQuantifiers',
  groups: 'catGroups',
  flags: 'catFlags',
  escapes: 'catEscapes'
};

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try {
  choice ||= matchLanguage(localStorage.getItem(LANG_KEY));
} catch {}

let currentLang = choice || detectLanguage(navigator.languages, navigator.language);
const uiLang = () => (currentLang === 'zh-TW' ? 'zh-TW' : 'en');
const tr = (key, vars) => {
  const dict = UI[uiLang()] || UI.en;
  let str = dict[key] ?? UI.en[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) str = str.replaceAll('{' + k + '}', String(v));
  }
  return str;
};

// State
const defaultTpl = TEMPLATES[0];
let state = {
  pattern: defaultTpl.pattern,
  flags: defaultTpl.flags,
  sample: defaultTpl.sample,
  replacement: defaultTpl.replacement
};
let savedSnippets = [];
let initialSnapshot = '';
let lastMatches = [];
let desktopLeftTab = 'matches';
let desktopRightTab = 'explain';
let mobileTab = 'matches';
let toastTimer = 0;
let forceRunOnce = false;
let activeTokenIdx = -1;

// DOM references
const language = el('language');
const helpDialog = el('helpDialog');
const saveDialog = el('saveDialog');
const toast = el('toast');
const patternInput = el('patternInput');
const testText = el('testText');
const highlightBackdrop = el('highlightBackdrop');
const replaceInput = el('replaceInput');
const replaceOutput = el('replaceOutput');
const matchSummary = el('matchSummary');
const evalTime = el('evalTime');
const patternAlert = el('patternAlert');
const patternAlertText = el('patternAlertText');
const forceRunBtn = el('forceRunBtn');
const textLength = el('textLength');
const groupLegend = el('groupLegend');
const matchesMeta = el('matchesMeta');
const matchesList = el('matchesList');
const breakdownList = el('breakdownList');
const savedList = el('savedList');
const templateList = el('templateList');
const cheatSearch = el('cheatSearch');
const cheatList = el('cheatList');
const workspace = document.querySelector('.workspace');
const flagButtons = [...document.querySelectorAll('#flagsGroup .flag-btn')];

function showToast(message, durationMs = 1900) {
  if (!toast) return;
  clearTimeout(toastTimer);
  toast.textContent = String(message ?? '');
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

async function copyText(str, okMsg) {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(str);
      showToast(okMsg || tr('copied'));
      return true;
    }
  } catch {}
  // Fallback for file:// or restricted contexts
  try {
    const ta = document.createElement('textarea');
    ta.value = str;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.append(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    showToast(ok ? (okMsg || tr('copied')) : tr('copyFailed'));
    return ok;
  } catch {
    showToast(tr('copyFailed'));
    return false;
  }
}

function loadStorage() {
  try {
    const rawSaved = localStorage.getItem(SAVED_KEY);
    if (rawSaved) savedSnippets = validateSavedList(JSON.parse(rawSaved));
  } catch {
    savedSnippets = [];
  }

  // Share hash takes precedence over last workspace
  const fromHash = decodeShareHash(location.hash);
  if (fromHash) {
    state = fromHash;
    return;
  }
  try {
    const rawWork = localStorage.getItem(WORK_KEY);
    if (rawWork) {
      const parsed = JSON.parse(rawWork);
      if (parsed && typeof parsed === 'object' && typeof parsed.pattern === 'string') {
        state = {
          pattern: parsed.pattern.slice(0, 5000),
          flags: normalizeFlags(parsed.flags),
          sample: typeof parsed.sample === 'string' ? parsed.sample.slice(0, REGEX_MAX_TEXT) : '',
          replacement: typeof parsed.replacement === 'string' ? parsed.replacement.slice(0, 5000) : ''
        };
      }
    }
  } catch {
    // Ignore corrupt workspace cache cleanly
  }
}

function persistWorkspace() {
  try {
    localStorage.setItem(WORK_KEY, JSON.stringify(state));
  } catch {}
}

function persistSaved() {
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify(savedSnippets));
  } catch {}
}

// Used by site.js canApplyUpdate() to avoid reloading over active edits.
function isDirtySession() {
  return JSON.stringify(state) !== initialSnapshot;
}
window.isDirtySession = isDirtySession;

function autoSizePatternInput() {
  patternInput.style.height = 'auto';
  patternInput.style.height = Math.max(44, patternInput.scrollHeight) + 'px';
}

function syncInputsFromState() {
  patternInput.value = state.pattern;
  autoSizePatternInput();
  testText.value = state.sample;
  replaceInput.value = state.replacement;
  for (const btn of flagButtons) {
    const active = state.flags.includes(btn.dataset.flag);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  }
}

function renderHighlight(matches) {
  const text = state.sample;
  const frag = document.createDocumentFragment();
  if (!matches.length) {
    frag.append(document.createTextNode(text + (text.endsWith('\n') ? ' ' : '')));
    highlightBackdrop.replaceChildren(frag);
    return;
  }

  let cursor = 0;
  matches.forEach((m, mi) => {
    if (m.index < cursor || m.end === m.index) return;
    if (m.index > cursor) frag.append(document.createTextNode(text.slice(cursor, m.index)));

    const mSpan = document.createElement('mark');
    mSpan.className = mi % 2 === 1 ? 'hl-match hl-alt' : 'hl-match';

    // Render non-overlapping inner capture group highlights when indices are available
    const validGroups = m.groups
      .filter(g => Number.isInteger(g.start) && Number.isInteger(g.end) && g.start >= m.index && g.end <= m.end && g.end > g.start)
      .sort((a, b) => a.start - b.start || b.end - a.end);

    let gCursor = m.index;
    for (const g of validGroups) {
      if (g.start < gCursor) continue;
      if (g.start > gCursor) mSpan.append(document.createTextNode(text.slice(gCursor, g.start)));
      const gs = document.createElement('span');
      const colorSlot = ((g.index - 1) % 4) + 1;
      gs.className = 'hl-g' + colorSlot;
      gs.textContent = text.slice(g.start, g.end);
      mSpan.append(gs);
      gCursor = g.end;
    }
    if (gCursor < m.end) mSpan.append(document.createTextNode(text.slice(gCursor, m.end)));

    frag.append(mSpan);
    cursor = m.end;
  });

  if (cursor < text.length) frag.append(document.createTextNode(text.slice(cursor)));
  if (text.endsWith('\n')) frag.append(document.createTextNode(' '));
  highlightBackdrop.replaceChildren(frag);
}

function renderLegend(matches) {
  const frag = document.createDocumentFragment();
  if (matches.length) {
    const mChip = document.createElement('span');
    mChip.className = 'legend-chip lg-m';
    mChip.textContent = tr('legendMatch');
    frag.append(mChip);

    const seen = new Map();
    for (const m of matches) {
      for (const g of m.groups) {
        if (!seen.has(g.index) && g.value !== null) seen.set(g.index, g.name || null);
      }
    }
    for (const [idx, name] of [...seen.entries()].sort((a, b) => a[0] - b[0]).slice(0, 8)) {
      const chip = document.createElement('span');
      chip.className = 'legend-chip lg-g' + (((idx - 1) % 4) + 1);
      chip.textContent = name ? `$${idx} <${name}>` : tr('legendGroup', { n: idx });
      frag.append(chip);
    }
  }
  groupLegend.replaceChildren(frag);
}

function renderMatches(res) {
  if (res.empty) {
    matchesMeta.textContent = '';
    matchesList.replaceChildren(makeEmpty(tr('noPattern')));
    return;
  }
  if (!res.ok) {
    matchesMeta.textContent = '';
    matchesList.replaceChildren(makeEmpty(res.error ? tr('invalidRegex') + res.error : tr(res.warning === 'textTooLong' ? 'warnLong' : res.warning === 'repeatedAlternation' ? 'warnAlt' : 'warnNested')));
    return;
  }
  if (!res.matches.length) {
    matchesMeta.textContent = '';
    matchesList.replaceChildren(makeEmpty(tr('noMatches')));
    return;
  }

  const totalGroups = res.matches.reduce((acc, m) => acc + m.groups.length, 0);
  matchesMeta.textContent = totalGroups ? tr('groupsCount', { n: totalGroups }) : '';

  const frag = document.createDocumentFragment();
  res.matches.slice(0, 120).forEach((m, i) => {
    const card = document.createElement('article');
    card.className = 'match-item';

    const head = document.createElement('div');
    head.className = 'match-item-head';
    const label = document.createElement('span');
    label.textContent = `#${i + 1} · [${m.index}..${m.end}]`;
    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'mini-btn';
    copyBtn.textContent = tr('copy');
    copyBtn.onclick = () => copyText(m.text);
    head.append(label, copyBtn);

    const val = document.createElement('div');
    val.className = 'match-val';
    val.dir = 'ltr';
    val.textContent = m.text === '' ? '""' : m.text;
    card.append(head, val);

    if (m.groups.length) {
      const gWrap = document.createElement('div');
      gWrap.className = 'group-rows';
      for (const g of m.groups) {
        const row = document.createElement('div');
        row.className = 'group-row';
        const badge = document.createElement('span');
        badge.className = 'group-badge gb-' + (((g.index - 1) % 4) + 1);
        badge.textContent = g.name ? `$${g.index} <${g.name}>` : `$${g.index}`;
        const gVal = document.createElement('span');
        gVal.className = 'group-val';
        gVal.dir = 'ltr';
        gVal.textContent = g.value === null ? tr('emptyGroup') : g.value;
        row.append(badge, gVal);
        gWrap.append(row);
      }
      card.append(gWrap);
    }
    frag.append(card);
  });
  matchesList.replaceChildren(frag);
}

function renderBreakdown() {
  if (!state.pattern) {
    breakdownList.replaceChildren(makeEmpty(tr('emptyExplain')));
    return;
  }
  const ast = parseRegex(state.pattern);
  const flat = flattenAST(ast);
  if (!flat.length) {
    breakdownList.replaceChildren(makeEmpty(tr('emptyExplain')));
    return;
  }
  const lang = uiLang();
  const frag = document.createDocumentFragment();
  flat.forEach((node, idx) => {
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'token-row' + (idx === activeTokenIdx ? ' active' : '');
    row.style.paddingInlineStart = (10 + Math.min(node.depth || 0, 5) * 14) + 'px';

    const code = document.createElement('span');
    let cls = 'token-code';
    if (node.kind === 'group') cls += ' tk-group';
    else if (node.kind === 'anchor') cls += ' tk-anchor';
    else if (node.kind === 'alt') cls += ' tk-alt';
    else if (node.kind === 'charSet') cls += ' tk-charSet';
    code.className = cls;
    code.dir = 'ltr';
    code.textContent = node.raw.length > 26 ? node.raw.slice(0, 24) + '…' : node.raw;

    const desc = document.createElement('span');
    desc.className = 'token-desc';
    desc.textContent = describeNode(node, lang);

    row.append(code, desc);
    row.onclick = () => {
      activeTokenIdx = idx;
      for (const r of breakdownList.querySelectorAll('.token-row')) r.classList.remove('active');
      row.classList.add('active');
      patternInput.focus();
      try { patternInput.setSelectionRange(node.start, node.end); } catch {}
    };
    frag.append(row);
  });
  breakdownList.replaceChildren(frag);
}

function renderReplace() {
  const rep = runReplace(state.pattern, state.flags, state.sample, state.replacement, { force: forceRunOnce });
  if (!rep.ok) {
    replaceOutput.textContent = rep.blocked
      ? tr(rep.error === 'repeatedAlternation' ? 'warnAlt' : 'warnNested')
      : rep.error === 'textTooLong' ? tr('warnLong') : (tr('invalidRegex') + rep.error);
    return;
  }
  replaceOutput.textContent = rep.output;
}

function makeEmpty(text) {
  const box = document.createElement('div');
  box.className = 'empty-state';
  box.textContent = text;
  return box;
}

function evaluate() {
  textLength.textContent = tr('charsCount', { n: state.sample.length });
  const res = runRegex(state.pattern, state.flags, state.sample, { force: forceRunOnce });
  forceRunOnce = false;
  lastMatches = res.ok ? res.matches : [];

  matchSummary.classList.remove('has-match', 'is-error', 'is-warn');
  patternAlert.hidden = true;
  patternAlert.classList.remove('is-warn');
  forceRunBtn.hidden = true;

  if (res.empty) {
    matchSummary.textContent = tr('matchMany', { n: 0 });
    evalTime.textContent = '0.0 ms';
  } else if (!res.ok) {
    evalTime.textContent = '—';
    patternAlert.hidden = false;
    if (res.error) {
      matchSummary.textContent = 'Error';
      matchSummary.classList.add('is-error');
      patternAlertText.textContent = tr('invalidRegex') + res.error;
    } else if (res.warning === 'textTooLong') {
      matchSummary.textContent = 'Limit';
      matchSummary.classList.add('is-warn');
      patternAlert.classList.add('is-warn');
      patternAlertText.textContent = tr('warnLong');
    } else {
      matchSummary.textContent = 'Guard';
      matchSummary.classList.add('is-warn');
      patternAlert.classList.add('is-warn');
      patternAlertText.textContent = tr(res.warning === 'repeatedAlternation' ? 'warnAlt' : 'warnNested');
      forceRunBtn.hidden = false;
    }
  } else {
    evalTime.textContent = res.durationMs.toFixed(1) + ' ms';
    if (res.truncated) {
      matchSummary.textContent = tr('matchTruncated', { n: res.matches.length });
      matchSummary.classList.add('has-match');
    } else if (res.matches.length === 1) {
      matchSummary.textContent = tr('matchOne');
      matchSummary.classList.add('has-match');
    } else if (res.matches.length > 1) {
      matchSummary.textContent = tr('matchMany', { n: res.matches.length });
      matchSummary.classList.add('has-match');
    } else {
      matchSummary.textContent = tr('matchMany', { n: 0 });
    }
  }

  renderHighlight(lastMatches);
  renderLegend(lastMatches);
  renderMatches(res);
  renderReplace();
  renderBreakdown();
  syncScroll();
}

function syncScroll() {
  highlightBackdrop.scrollTop = testText.scrollTop;
  highlightBackdrop.scrollLeft = testText.scrollLeft;
}

function renderSavedAndTemplates() {
  const lang = uiLang();
  // Saved list
  if (!savedSnippets.length) {
    savedList.replaceChildren(makeEmpty(tr('noSaved')));
  } else {
    const sFrag = document.createDocumentFragment();
    for (const item of savedSnippets) {
      const card = document.createElement('div');
      card.className = 'tpl-card';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tpl-load';
      const title = document.createElement('span');
      title.className = 'tpl-title';
      title.textContent = item.name;
      const pat = document.createElement('span');
      pat.className = 'tpl-pattern';
      pat.dir = 'ltr';
      pat.textContent = `/${item.pattern}/${item.flags}`;
      btn.append(title, pat);
      btn.onclick = () => {
        state = {
          pattern: item.pattern,
          flags: item.flags,
          sample: item.sample,
          replacement: item.replacement
        };
        syncInputsFromState();
        persistWorkspace();
        evaluate();
        showToast(tr('loadedTpl', { name: item.name }));
        if (MOBILE_MQ.matches) setMobileTab('matches');
      };
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'tpl-del';
      del.setAttribute('aria-label', tr('deleteLabel') + ' ' + item.name);
      del.textContent = '×';
      del.onclick = () => {
        savedSnippets = savedSnippets.filter(x => x.id !== item.id);
        persistSaved();
        renderSavedAndTemplates();
        showToast(tr('deletedOk'));
      };
      card.append(btn, del);
      sFrag.append(card);
    }
    savedList.replaceChildren(sFrag);
  }

  // Built-in templates
  const tFrag = document.createDocumentFragment();
  for (const tpl of TEMPLATES) {
    const card = document.createElement('div');
    card.className = 'tpl-card';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tpl-load';
    const title = document.createElement('span');
    title.className = 'tpl-title';
    title.textContent = tpl.title[lang] || tpl.title.en;
    const pat = document.createElement('span');
    pat.className = 'tpl-pattern';
    pat.dir = 'ltr';
    pat.textContent = `/${tpl.pattern}/${tpl.flags}`;
    const note = document.createElement('span');
    note.className = 'tpl-note';
    note.textContent = tpl.note[lang] || tpl.note.en;
    btn.append(title, pat, note);
    btn.onclick = () => {
      state = {
        pattern: tpl.pattern,
        flags: tpl.flags,
        sample: tpl.sample,
        replacement: tpl.replacement
      };
      activeTokenIdx = -1;
      syncInputsFromState();
      persistWorkspace();
      evaluate();
      showToast(tr('loadedTpl', { name: tpl.title[lang] || tpl.title.en }));
      if (MOBILE_MQ.matches) setMobileTab('matches');
    };
    card.append(btn);
    tFrag.append(card);
  }
  templateList.replaceChildren(tFrag);
}

function insertAtPatternCursor(snippet) {
  if (!snippet) return;
  const start = patternInput.selectionStart ?? state.pattern.length;
  const end = patternInput.selectionEnd ?? state.pattern.length;
  const next = state.pattern.slice(0, start) + snippet + state.pattern.slice(end);
  state.pattern = next;
  patternInput.value = next;
  autoSizePatternInput();
  const caret = snippet.endsWith(')') && snippet.length >= 2 && !snippet.includes('\\')
    ? start + snippet.length - 1
    : start + snippet.length;
  persistWorkspace();
  evaluate();
  showToast(tr('insertedToken', { tok: snippet }));
  if (!MOBILE_MQ.matches) {
    patternInput.focus();
    try { patternInput.setSelectionRange(caret, caret); } catch {}
  }
}

function renderCheatSheet() {
  const q = cheatSearch.value.trim().toLowerCase();
  const lang = uiLang();
  const grouped = new Map();
  for (const item of CHEATSHEET) {
    const desc = item[lang] || item.en;
    if (q) {
      const hay = (item.token + ' ' + item.en + ' ' + item['zh-TW'] + ' ' + item.cat).toLowerCase();
      if (!hay.includes(q)) continue;
    }
    if (!grouped.has(item.cat)) grouped.set(item.cat, []);
    grouped.get(item.cat).push({ ...item, desc });
  }
  if (!grouped.size) {
    cheatList.replaceChildren(makeEmpty(tr('noCheatMatch')));
    return;
  }
  const frag = document.createDocumentFragment();
  for (const [cat, items] of grouped.entries()) {
    const heading = document.createElement('h3');
    heading.className = 'cheat-cat-title';
    heading.textContent = tr(CAT_LABELS[cat] || cat);
    const grid = document.createElement('div');
    grid.className = 'cheat-grid';
    for (const item of items) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cheat-item';
      const tok = document.createElement('code');
      tok.className = 'cheat-token';
      tok.dir = 'ltr';
      tok.textContent = item.token;
      const desc = document.createElement('span');
      desc.className = 'cheat-desc';
      desc.textContent = item.desc;
      btn.append(tok, desc);
      btn.onclick = () => {
        if (item.flagToggle) {
          toggleFlag(item.flagToggle);
          showToast(tr('flagToggled', { f: item.flagToggle }));
        } else if (item.insert) {
          insertAtPatternCursor(item.insert);
        } else {
          copyText(item.token);
        }
      };
      grid.append(btn);
    }
    frag.append(heading, grid);
  }
  cheatList.replaceChildren(frag);
}

function toggleFlag(flag) {
  const set = new Set(state.flags.split(''));
  if (set.has(flag)) set.delete(flag);
  else set.add(flag);
  state.flags = normalizeFlags([...set].join(''));
  syncInputsFromState();
  persistWorkspace();
  evaluate();
}

function applyTabs() {
  const panes = {
    matches: el('paneMatches'),
    replace: el('paneReplace'),
    explain: el('paneExplain'),
    templates: el('paneTemplates'),
    cheat: el('paneCheat')
  };
  if (MOBILE_MQ.matches) {
    workspace.dataset.mobileView = mobileTab;
    for (const [name, node] of Object.entries(panes)) node.hidden = name !== mobileTab;
    for (const btn of document.querySelectorAll('[data-mtab]')) {
      const on = btn.dataset.mtab === mobileTab;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    }
  } else {
    delete workspace.dataset.mobileView;
    panes.matches.hidden = desktopLeftTab !== 'matches';
    panes.replace.hidden = desktopLeftTab !== 'replace';
    panes.explain.hidden = desktopRightTab !== 'explain';
    panes.templates.hidden = desktopRightTab !== 'templates';
    panes.cheat.hidden = desktopRightTab !== 'cheat';
    for (const btn of document.querySelectorAll('[data-ltab]')) {
      const on = btn.dataset.ltab === desktopLeftTab;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    }
    for (const btn of document.querySelectorAll('[data-rtab]')) {
      const on = btn.dataset.rtab === desktopRightTab;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    }
  }
}

function setMobileTab(tab) {
  mobileTab = tab;
  applyTabs();
}

function translate() {
  currentLang = choice || detectLanguage(navigator.languages, navigator.language);
  const t = messages[currentLang] || messages.en;
  document.documentElement.lang = currentLang;
  document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
  document.title = tr('appTitle');
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) el(id).setAttribute('aria-label', t[id]);
  el('saveCloseBtn').setAttribute('aria-label', t.close);
  for (const node of document.querySelectorAll('[data-text]')) node.textContent = t[node.dataset.text];
  for (const node of document.querySelectorAll('[data-ui]')) node.textContent = tr(node.dataset.ui);
  for (const node of document.querySelectorAll('[data-ui-placeholder]')) node.setAttribute('placeholder', tr(node.dataset.uiPlaceholder));
  for (const node of document.querySelectorAll('[data-ui-aria]')) node.setAttribute('aria-label', tr(node.dataset.uiAria));
  for (const node of document.querySelectorAll('[data-ui-title]')) node.setAttribute('title', tr(node.dataset.uiTitle));

  const langKey = uiLang();
  for (const btn of flagButtons) {
    const info = FLAG_INFO.find(f => f.flag === btn.dataset.flag);
    if (info) btn.setAttribute('title', info[langKey] || info.en);
  }

  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'regex-lab', v: ver, lang: currentLang });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }

  renderSavedAndTemplates();
  renderCheatSheet();
  evaluate();
}

// Initialize language options
el('version').textContent = RELEASE + ' · Beta';
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(LANG_KEY, choice);
    else localStorage.removeItem(LANG_KEY);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => {
  if (!choice) translate();
});

// Wire controls
el('help').onclick = () => helpDialog.showModal();

el('shareBtn').onclick = () => {
  const hash = encodeShareHash(state);
  const url = location.href.split('#')[0] + hash;
  if (location.protocol !== 'file:') {
    try { history.replaceState(null, '', url); } catch {}
  }
  copyText(url, tr('shareCopied'));
};

patternInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') e.preventDefault();
});

patternInput.addEventListener('input', () => {
  const clean = patternInput.value.replace(/[\r\n]+/g, '');
  if (clean !== patternInput.value) {
    const pos = patternInput.selectionStart ?? clean.length;
    patternInput.value = clean;
    try { patternInput.setSelectionRange(Math.min(pos, clean.length), Math.min(pos, clean.length)); } catch {}
  }
  state.pattern = clean;
  autoSizePatternInput();
  activeTokenIdx = -1;
  persistWorkspace();
  evaluate();
});
window.addEventListener('resize', autoSizePatternInput);

testText.addEventListener('input', () => {
  state.sample = testText.value;
  persistWorkspace();
  evaluate();
});

testText.addEventListener('scroll', syncScroll);

replaceInput.addEventListener('input', () => {
  state.replacement = replaceInput.value;
  persistWorkspace();
  renderReplace();
});

for (const btn of flagButtons) {
  btn.onclick = () => toggleFlag(btn.dataset.flag);
}

forceRunBtn.onclick = () => {
  forceRunOnce = true;
  evaluate();
};

el('copyRegexBtn').onclick = () => copyText(`/${state.pattern}/${state.flags}`);
el('clearPatternBtn').onclick = () => {
  state.pattern = '';
  activeTokenIdx = -1;
  syncInputsFromState();
  persistWorkspace();
  evaluate();
  patternInput.focus();
};

el('copyTextBtn').onclick = () => copyText(state.sample);
el('clearTextBtn').onclick = () => {
  state.sample = '';
  syncInputsFromState();
  persistWorkspace();
  evaluate();
  testText.focus();
};

el('copyMatchesBtn').onclick = () => {
  const data = lastMatches.map(m => ({
    match: m.text,
    index: m.index,
    end: m.end,
    groups: m.groups.map(g => ({ index: g.index, name: g.name, value: g.value }))
  }));
  copyText(JSON.stringify(data, null, 2));
};

el('copyReplaceBtn').onclick = () => copyText(replaceOutput.textContent || '');

// Save snippet dialog
el('saveSnippetBtn').onclick = () => {
  if (!state.pattern.trim()) return;
  el('saveNameInput').value = '';
  el('savePreview').textContent = `/${state.pattern}/${state.flags}`;
  saveDialog.showModal();
  el('saveNameInput').focus();
};

el('saveCancelBtn').onclick = () => saveDialog.close();
el('saveConfirmBtn').onclick = () => {
  if (!state.pattern.trim()) { saveDialog.close(); return; }
  const name = el('saveNameInput').value.trim() || state.pattern.slice(0, 32);
  savedSnippets.unshift({
    id: 's_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    name: name.slice(0, 80),
    pattern: state.pattern,
    flags: state.flags,
    sample: state.sample,
    replacement: state.replacement,
    createdAt: new Date().toISOString().slice(0, 10)
  });
  persistSaved();
  renderSavedAndTemplates();
  saveDialog.close();
  showToast(tr('savedOk'));
};

el('saveNameInput').addEventListener('keydown', event => {
  if (event.key === 'Enter') {
    event.preventDefault();
    el('saveConfirmBtn').click();
  }
});

// JSON Backup export / import
el('exportBackupBtn').onclick = () => {
  const payload = {
    app: 'regex-lab',
    version: RELEASE,
    exportedAt: new Date().toISOString(),
    saved: savedSnippets
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.setAttribute('href', url);
  a.download = 'regex-lab-backup.json';
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast(tr('exportedOk'));
};

el('importBackupBtn').onclick = () => el('importBackupFile').click();
el('importBackupFile').onchange = async event => {
  const file = event.target.files?.[0];
  event.target.value = '';
  if (!file) return;
  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    const list = Array.isArray(parsed) ? parsed : parsed?.saved;
    const cleaned = validateSavedList(list);
    if (!cleaned.length && (!Array.isArray(list) || list.length > 0)) throw Error('invalid');
    const seen = new Set(savedSnippets.map(s => s.pattern + '\0' + s.flags + '\0' + s.name));
    let added = 0;
    for (const item of cleaned) {
      const k = item.pattern + '\0' + item.flags + '\0' + item.name;
      if (seen.has(k)) continue;
      seen.add(k);
      savedSnippets.unshift(item);
      added++;
    }
    persistSaved();
    renderSavedAndTemplates();
    showToast(tr('importedOk', { n: added }));
  } catch {
    showToast(tr('importInvalid'));
  }
};

cheatSearch.addEventListener('input', renderCheatSheet);

// Tab buttons
for (const btn of document.querySelectorAll('[data-ltab]')) {
  btn.onclick = () => { desktopLeftTab = btn.dataset.ltab; applyTabs(); };
}
for (const btn of document.querySelectorAll('[data-rtab]')) {
  btn.onclick = () => { desktopRightTab = btn.dataset.rtab; applyTabs(); };
}
for (const btn of document.querySelectorAll('[data-mtab]')) {
  btn.onclick = () => setMobileTab(btn.dataset.mtab);
}

MOBILE_MQ.addEventListener('change', applyTabs);

// Boot
loadStorage();
initialSnapshot = JSON.stringify(state);
syncInputsFromState();
applyTabs();
translate();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();
