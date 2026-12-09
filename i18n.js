/*!
 * i18n.template.js v2.1 — KO/EN bilingual overlay, zero network requests.
 *
 *   <script src="./i18n.js" data-base="ko" data-slot=".topbar__inner" data-theme="light" defer></script>
 *
 * Language resolution, highest priority first:
 *   1. URL            ?lang=ko | ?lang=en      (explicit; remembered for this browser)
 *   2. localStorage   i18n-lang                (the visitor pressed KO | EN)
 *   3. automatic      timezone Asia/Seoul or navigator.language "ko*" → ko, else en
 * Search/preview bots are left on the base language so the Korean original stays indexed.
 *
 * The KO/EN control sits in the header (data-slot); on ≤640px, or inside a header that
 * has backdrop-filter/transform, it moves to <body> as a fixed 44×44 pill (a fixed child
 * of a filtered element would be positioned by that element, not the viewport).
 * <html lang> and data-lang are set synchronously so hub-nav.js (which watches them)
 * follows without extra wiring.
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Inline markup (<em>, <b>, <a>) is allowed in values.
 */
(function () {
  'use strict';

  var DICT = {
"01 — 이수 대장": "01 — Ledger",
"02 — 판정": "02 — Verdict",
"03 — 사람": "03 — People",
"04 — 할 일": "04 — To do",
"05 — 보고서": "05 — Report",
"06 — 기준": "06 — Rules",
"8명 · 33건 · 필수 3과정": "8 staff · 33 records · 3 required courses",
"CSV 저장": "Save CSV",
"GitHub 저장소": "GitHub repository",
"MIT 라이선스": "MIT licence",
"Markdown 저장": "Save Markdown",
"Recert 홈": "Recert home",
"© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Song Chang-gi · MIT License · no personal data (no server)",
"· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
"「개인정보 보호법」 제29조(개인정보 취급자의 교육), 「공공기록물 관리에 관한 법률」 시행령 제85조(기록물관리 전문요원의 보수교육), 「부패방지 및 국민권익위원회의 설치와 운영에 관한 법률」의 청렴 교육은 정해진 주기로 다시 이수하게 합니다. 이 도구는 이수일 + 유효기간(개월) 또는 적힌 만료일로 끝나는 날을 계산해, 오늘 기준으로 남았는지 봅니다. 만료까지 90일 안이면 ‘도래’로 따로 세어 아직 실패로 치지 않습니다.": "Article 29 of the Personal Information Protection Act (training for handlers), Article 85 of the Enforcement Decree of the Public Records Management Act (refresher training for records specialists), and the integrity-training duty under the Anti-Corruption and Civil Rights Commission Act all require retaking on a set cycle. This tool computes the end date from the completion date plus the validity in months, or from the expiry written in, and checks it against today. Within 90 days of expiry it is counted separately as “soon” and not yet treated as a failure.",
"교육 이수 유효성 판정": "Training validity check",
"기준": "Rules",
"김서연": "Kim Seoyeon",
"낮음": "Low",
"내 대장 넣기": "Try my own ledger",
"높음": "High",
"누구의 자격이 끊겼나": "Whose qualification has broken",
"대상 인원": "people",
"대상자별 자격": "Qualification by person",
"대장 파일 고르기": "Choose a ledger file",
"대장에 ‘필수’로 적힌 과정은 대상자 전원이 들어야 하는 것으로 봅니다. 표시가 하나도 없으면 대장의 모든 과정을 필수로 봅니다. 과정 이름은 공백·가운뎃점·괄호와 ‘교육/과정’ 꼬리를 지우고 묶으므로, 표기가 조금 달라도 같은 과목으로 셉니다. 다시 이수한 기록이 있으면 가장 최근 것을 봅니다.": "A course marked required is read as needed by every person in the ledger. With no marking at all, every course in the ledger is read as required. Course names are matched after removing spaces, middle dots, brackets and the “training/course” tail, so slightly different spellings count as the same subject. When there is more than one completion, the latest is used.",
"대장은 남지 않는다": "The ledger does not stay",
"도래": "soon",
"막대 하나가 사람 한 명이고, 길이는 그 사람이 지금 유효하게 가진 필수 과정의 비율입니다. 짧은 막대부터 보면 교육 계획이 가장 급한 사람이 먼저 나옵니다. 표는 사람마다 필수·유효·만료·도래 과목 수를 나란히 놓습니다.": "One bar is one person and its length is the share of required courses that person holds valid today. Reading from the shortest bar shows who needs the next training first. The table puts the required, valid, expired and expiring counts side by side for each person.",
"만든 사람": "Made by",
"만료": "expired",
"만료 2과목": "2 expired",
"머리글 예 — 사번, 성명, 과정, 이수일, 유효기간, 필수, 이수시간, 증빙번호, 기관, 비고. 유효기간은 12개월·2년 또는 2028-06-30처럼 적습니다. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — staff id, name, course, completed, validity, required, hours, evidence, org, note. Write validity as 12 months, 2 years, or 2028-06-30. Column names may differ slightly; absent columns are skipped.",
"머리글 한 줄과 이수 기록 한 건마다 한 줄이면 됩니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 그대로 붙여넣어도 됩니다. 사번이 같은 줄끼리 한 사람으로 묶고, 과정 이름이 같은 줄끼리 한 과목으로 묶어 가장 최근 이수를 봅니다. 대장은 브라우저 안에서만 읽습니다.": "One header line and one line per completion is enough. Commas and tabs both work, and a table copied from a spreadsheet pastes as is. Lines with the same staff id are read as one person, lines with the same course as one subject, and the most recent completion is used. The ledger is read in the browser only.",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
"문장 복사": "Copy sentences",
"문장마다 그 숫자가 나온 조건(대상 인원, 이수 기록 수, 적용한 규칙과 그 근거)을 함께 적습니다. 이 보고서는 교육을 대신 이수하지 않고, 교육 계획과 감사 자료에 올릴 근거만 남깁니다.": "Every sentence carries the conditions that produced the number — staff count, record count, the rules applied and their source. This report does not complete the training; it leaves the evidence for the training plan and an audit file.",
"미이수": "missing",
"바닥글 링크": "Footer links",
"바로 판정하기": "Judge the sample",
"발견한 것": "What was found",
"버전": "Version",
"법정교육·자격 이수 대장": "Training and certification ledger",
"법정교육·자격 이수 대장을 그대로 넣으면 사람마다 여덟 신호 — 필수 과정을 들었는지, 유효기간이 남았는지, 만료 전에 다시 들었는지, 증빙이 있는지, 이수시간이 채워졌는지, 대상자가 빠지지 않았는지, 이수일이 맞는지, 필수와 선택이 구분됐는지 — 를 견주어 만료된 자격과 비어 있는 과정을 행 번호로 짚습니다. 유효기간은 조용히 지나갑니다. 대장은 저장되지도 전송되지도 않습니다.": "Paste a training and certification ledger as it is: for each person eight signals — whether the required course was taken, whether its validity remains, whether it was retaken before expiry, whether there is evidence, whether the hours are recorded, whether anyone is missing, whether the dates hold, and whether required is marked apart from optional — are compared, and expired qualifications and empty courses are pointed out by row. Validity passes quietly. The ledger is neither stored nor sent.",
"법정교육·자격 이수 대장을 필수 이수·유효기간·재이수 시점·증빙·이수시간·대상자·이수일·필수 구분의 여덟 신호로 판정하고, 만료된 자격과 빈 과정을 행 번호로 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that judges a training and certification ledger on eight signals — required courses, validity, retake timing, evidence, hours, people, dates and designation — and points at expired qualifications and empty courses by row. It neither stores nor sends the ledger.",
"보고서": "Report",
"보통": "Medium",
"붙여넣은 대장은 브라우저 안에서만 읽고, 판정이 끝나면 아무것도 저장하지 않습니다. 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본은 모두 가상 기관의 가상 인물과 가상 이수 기록입니다.": "A pasted ledger is read in the browser only, and nothing is kept once the check ends. The report and CSV are created only when you save them. Every sample is an invented institution, invented people and invented records.",
"비우기": "Clear",
"사람": "Person",
"사람별 유효율": "Validity by person",
"사번": "Staff",
"사용 안내": "User guide",
"성명": "Name",
"숫자에 조건을 붙여": "Put the conditions next to the numbers",
"신호별 점수는 이수 기록과 사람마다의 충족 비율을 합한 값입니다. 여기에 높은 지적이 붙은 사람의 비율만큼 감점을 적용합니다 — 자격이 끊긴 사람이 한 명이라도 있으면 평균이 높아도 명단을 그대로 올릴 수 없기 때문입니다. 점수와 별도로, 높은 지적은 교육 계획 전에 반드시 고칩니다.": "Each signal score sums the pass rate across records and people. A deduction is then applied for the share of people carrying a high finding — if one person's qualification has lapsed, the roster cannot go forward on a high average. Apart from the score, every high finding must be fixed before the training plan.",
"심각도 필터": "Filter by severity",
"아직 유효한가": "still valid",
"여덟 신호": "Eight signals",
"여덟 신호 가운데 넷": "Four of the eight signals",
"유효": "Valid",
"유효기간": "Still valid",
"이 도구는 대장에 적힌 값만 봅니다. 수료증이 실제로 발급됐는지, 교육이 기관의 인정 과정인지, 대체 과목으로 인정되는지, 대상자 명단이 완전한지는 확인하지 못합니다. 기관의 교육 규정이 이 기준과 다르면 기관 규정을 먼저 따르세요.": "This tool sees only the values written in the ledger. It cannot verify that a certificate was issued, that a course is recognised, that a substitute is accepted, or that the list of staff is complete. Where an institution's own training rules differ, follow those first.",
"이 도구는 브라우저에서 대장을 셉니다. JavaScript를 켜 주세요.": "This tool counts the ledger in your browser. Please turn on JavaScript.",
"이 사람은 지금 자격을 갖췄는가": "Is this person qualified today",
"이 이수는": "Is this training",
"이도현": "Lee Dohyeon",
"이번 분기에 채울 세 가지": "Three things to fill this quarter",
"이수 기록": "completions",
"이수 대장": "Ledger",
"이수 대장 넣기로 바로 가기": "Skip to the ledger",
"이수 대장을 그대로 넣으세요": "Paste the completion ledger as it is",
"이수 유효성 점수": "Training validity score",
"이수시간": "Course hours",
"인쇄 · PDF": "Print · PDF",
"일 전 도래": "days to expiry",
"일부 만료·도래": "some expired or soon",
"자격은 이수일과 유효기간으로 끝난다": "A qualification ends with its date and validity",
"재이수 시점": "Refreshed in time",
"재이수 지연": "retaken late",
"전송": "sent",
"전체": "All",
"절반 이하": "half or less",
"점수를 가장 많이 잃은 신호부터 정합니다. 만료는 다시 들으면 풀리고, 미이수는 다음 교육 일정에 넣으면 풀립니다. 도래(90일 안에 끝나는 자격)는 아직 실패가 아니지만, 지금 명단에 올려 두지 않으면 다음 분기에 만료로 바뀝니다.": "They start from the signal that lost the most. Expiry clears with a retake and a missing course clears on the next schedule. Expiring qualifications (ending within 90 days) are not failures yet, but left off the list they become expiries next quarter.",
"정하람": "Jeong Haram",
"주요 섹션": "Main sections",
"지적 13건": "13 findings",
"청렴 미이수": "integrity missing",
"판정": "Verdict",
"판정 기준": "Verdict rules",
"판정 신호": "decision signals",
"판정하기": "Judge",
"표본 · 한빛기록관 2026년 이수 대장": "Sample · Hanbit Records Centre, 2026 completion ledger",
"표본 — 만료가 섞인 대장": "Sample — a ledger with lapsed records",
"표본 — 모두 유효한 대장": "Sample — a ledger with everything valid",
"표본 이수 대장 판정 요약": "Sample completion ledger verdict summary",
"필수": "Required",
"필수 과정": "required courses",
"필수 이수": "Required courses",
"필수 전부 유효": "all required valid",
"필수는 사람 모두에게 있다": "What is required applies to everyone",
"할 일": "To do",
"확인 목록": "Checklist"
};
  var RULES = [];
  var TITLE_EN = "Recert — is this training still valid";
  var META_EN = {"og:locale": "en_US", "og:title": "Is this training still valid", "og:description": "Paste a training and certification ledger and Recert judges each person on required courses, validity, retake timing, evidence, course hours, identity, dates and required or optional marking — with expired qualifications and missing courses pointed out by row. The ledger is never sent.", "twitter:title": "Recert — is this training still valid", "twitter:description": "Expired qualifications and missing required courses, by row. In the browser only.", "description": "Judge a training and certification ledger on required courses, validity, retake timing, evidence, hours, people, dates and designation, and see expired qualifications by row. The ledger never leaves the browser."};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
