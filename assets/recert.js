/*!
 * recert.js — 법정교육·자격 이수 대장의 판정 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES 만 쓴다. 서버·외부 요청 없음.
 *
 * 기준의 출처는 「개인정보 보호법」 제29조(교육), 「공공기록물 관리에 관한 법률」
 * 시행령 제85조(기록물관리 전문요원의 보수교육)와 국가기록원 교육 이수 관리 지침,
 * 「부패방지 및 국민권익위원회의 설치와 운영에 관한 법률」의 청렴 교육 이수 의무다.
 * 이 파일은 대장에 적힌 값만 본다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-09";
export const SOON_DAYS = 90;

export const AXES = [
  { key: "required", ko: "필수 이수", en: "Required courses", max: 20 },
  { key: "valid", ko: "유효기간", en: "Still valid", max: 18 },
  { key: "refresh", ko: "재이수 시점", en: "Refreshed in time", max: 12 },
  { key: "evidence", ko: "증빙", en: "Evidence", max: 10 },
  { key: "hours", ko: "이수시간", en: "Course hours", max: 8 },
  { key: "people", ko: "대상자", en: "People", max: 12 },
  { key: "dates", ko: "이수일", en: "Completion dates", max: 12 },
  { key: "designation", ko: "필수 구분", en: "Designation", max: 8 },
];

const COLS = {
  id: ["사번", "직원번호", "사원번호", "교번", "id", "staff", "staffid", "empno"],
  name: ["성명", "이름", "대상자", "name", "staffname"],
  course: ["과정", "교육과정", "과정명", "교과목", "교육명", "course", "program"],
  date: ["이수일", "수료일", "이수날짜", "교육일", "date", "completed", "completedon"],
  valid: ["유효기간", "재이수기간", "유효", "차기이수", "validity", "valid", "expires"],
  required: ["필수", "필수구분", "구분", "이수구분", "required", "type"],
  hours: ["이수시간", "시간", "교육시간", "hours", "credit", "credits"],
  evidence: ["증빙번호", "수료번호", "이수번호", "증빙", "evidence", "certificate"],
  org: ["기관", "교육기관", "주관", "주관기관", "org", "institution", "provider"],
  note: ["비고", "메모", "사유", "note", "remark", "remarks"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\uFEFF/g, "").replace(/\s+/g, " ").trim();
const cut = (v, max) => Math.max(0, Math.min(max, Math.round(v * 10) / 10));
const pct = (bad, total, max) => cut(max * (1 - bad / Math.max(total, 1)), max);
const d1 = (v) => Math.round(v * 10) / 10;

function splitLines(text) {
  return String(text || "").replace(/\r\n?/g, "\n").split("\n").filter((l) => l.trim() !== "");
}

function detectDelim(line) {
  const tabs = (line.match(/\t/g) || []).length;
  const commas = (line.match(/,/g) || []).length;
  return tabs > commas ? "\t" : ",";
}

export function parseCsvLine(line, delim) {
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((v) => v.trim());
}

function mapHeader(header) {
  const map = {};
  const used = new Set();
  for (const [field, aliases] of Object.entries(COLS)) {
    const idx = header.findIndex((h, i) => !used.has(i) && aliases.includes(norm(h).toLowerCase().replace(/\s+/g, "")));
    if (idx >= 0) { map[field] = idx; used.add(idx); }
  }
  return map;
}

export function parseTable(text) {
  const lines = splitLines(text);
  if (!lines.length) return { ok: false, error: "empty" };
  const delim = detectDelim(lines[0]);
  const header = parseCsvLine(lines[0], delim);
  const map = mapHeader(header);
  const missing = ["id", "course", "date"].filter((k) => map[k] === undefined);
  if (missing.length) return { ok: false, error: "header", missing };
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const pick = (k) => (map[k] === undefined ? "" : norm(cells[map[k]]));
    rows.push({
      i: rows.length + 1,
      line: i + 1,
      id: pick("id"),
      name: pick("name"),
      course: pick("course"),
      dateRaw: pick("date"),
      validRaw: pick("valid"),
      requiredRaw: pick("required"),
      hoursRaw: pick("hours"),
      evidence: pick("evidence"),
      org: pick("org"),
      note: pick("note"),
    });
  }
  return { ok: true, rows, header, map, has: { required: map.required !== undefined, evidence: map.evidence !== undefined } };
}

/* ── 날짜 ───────────────────────────────────────────────────── */
export function parseDate(s) {
  const m = String(s || "").match(/(\d{4})\s*[.\-/년]\s*(\d{1,2})\s*[.\-/월]\s*(\d{1,2})\s*일?/);
  if (!m) return null;
  const [y, mo, da] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (mo < 1 || mo > 12 || da < 1 || da > 31) return null;
  const d = new Date(Date.UTC(y, mo - 1, da));
  if (d.getUTCFullYear() !== y || d.getUTCMonth() !== mo - 1 || d.getUTCDate() !== da) return null;
  return d.getTime();
}

const pad2 = (n) => String(n).padStart(2, "0");
export const dayLabel = (ms) => {
  const d = new Date(ms);
  return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
};

const DAY = 86400000;

/* 유효기간 → 개월 수 또는 고정 만료일 */
export function parseValidity(s) {
  const t = norm(s).toLowerCase();
  if (!t) return { kind: "none" };
  let m = t.match(/^(\d{4})\s*[.\-/년]\s*(\d{1,2})\s*[.\-/월]\s*(\d{1,2})\s*일?$/);
  if (m) {
    const ms = parseDate(`${m[1]}-${m[2]}-${m[3]}`);
    return ms == null ? { kind: "bad", raw: s } : { kind: "until", at: ms };
  }
  m = t.match(/(\d+)\s*(?:개월|달|month|months|mo)/);
  if (m) return { kind: "months", months: Number(m[1]) };
  m = t.match(/(\d+)\s*(?:년|year|years|yr)/);
  if (m) return { kind: "months", months: Number(m[1]) * 12 };
  m = t.match(/^(\d+)$/);
  if (m) return { kind: "months", months: Number(m[1]) };   // 숫자만 적으면 개월
  return { kind: "bad", raw: s };
}

function addMonths(ms, months) {
  const d = new Date(ms);
  const y = d.getUTCFullYear();
  const m = d.getUTCMonth() + months;
  const day = d.getUTCDate();
  const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return Date.UTC(y, m, Math.min(day, last));
}

export function expiryOf(completedMs, validity) {
  if (!validity) return null;
  if (validity.kind === "until") return validity.at;
  if (validity.kind === "months") return addMonths(completedMs, validity.months);
  return null;
}

const todayMs = (opts) => {
  const t = Date.parse(opts && opts.today ? opts.today : "2026-12-09T23:59:59+09:00");
  return Number.isFinite(t) ? t : Date.parse("2026-12-09T23:59:59+09:00");
};

const courseKey = (s) => norm(s).toLowerCase().replace(/[\s·・()（）\[\]-]/g, "");
/* 표기가 달라도 같은 과정으로 묶는다: 괄호·가운뎃점·공백 제거, ‘교육/과정’ 꼬리 통일 */
const courseRoot = (s) => courseKey(s).replace(/(교육|과정|연수)$/u, "");

const REQUIRED_TRUE = /^(필수|의무|required|mandatory|y|yes|o)$/i;
const REQUIRED_FALSE = /^(선택|권장|optional|elective|n|no|x)$/i;

/* ── 판정 ───────────────────────────────────────────────────── */
export function analyze(text, opts = {}) {
  const parsed = parseTable(text);
  if (parsed.ok === false) return parsed;
  const rows = parsed.rows;
  if (!rows.length) return { ok: false, error: "empty" };

  const today = todayMs(opts);
  const findings = [];
  const add = (code, severity, records, data = {}) => findings.push({ code, severity, records, data });

  const records = [];
  const people = new Map();

  for (const r of rows) {
    if (!r.id || !r.name) add("person_missing", "high", [r.id || "?"], { line: r.line, id: r.id, name: r.name });
    if (r.id) {
      if (!people.has(r.id)) people.set(r.id, { id: r.id, name: r.name, rows: [] });
      const p = people.get(r.id);
      if (r.name && !p.name) p.name = r.name;
      p.rows.push(r);
    }

    const ms = parseDate(r.dateRaw);
    if (ms == null) {
      add("date_unparsable", "high", [r.id], { line: r.line, sample: r.dateRaw });
      continue;
    }
    if (ms > today) add("date_future", "high", [r.id], { line: r.line, sample: r.dateRaw });
    if (ms < Date.UTC(2000, 0, 1)) add("date_old", "low", [r.id], { line: r.line, sample: r.dateRaw });

    const validity = parseValidity(r.validRaw);
    const required = REQUIRED_TRUE.test(norm(r.requiredRaw)) ? true : REQUIRED_FALSE.test(norm(r.requiredRaw)) ? false : null;
    if (required === null && parsed.has.required) {
      add("designation_missing", "med", [r.id], { line: r.line, value: r.requiredRaw, course: r.course });
    }
    const hours = r.hoursRaw === "" ? null : Number(String(r.hoursRaw).replace(/[^\d.]/g, ""));
    const expiry = validity.kind === "none" ? null : expiryOf(ms, validity);
    if (validity.kind === "bad") add("validity_unreadable", "med", [r.id], { line: r.line, sample: r.validRaw });

    records.push({
      id: r.id, name: r.name, course: r.course, key: courseRoot(r.course), courseRaw: r.course,
      line: r.line, ms, date: dayLabel(ms), validity, required, hours, evidence: r.evidence,
      org: r.org, note: r.note, expiry, expiryLabel: expiry == null ? "" : dayLabel(expiry),
    });
  }

  if (!records.length) return { ok: false, error: "empty" };

  /* 필수 과정 — 표시가 하나도 없으면 대장의 모든 과정을 필수로 본다 */
  const anyRequiredMark = records.some((r) => r.required !== null);
  let requiredKeys;
  if (anyRequiredMark) {
    requiredKeys = new Map();
    for (const r of records) if (r.required === true) requiredKeys.set(r.key, r.course);
  } else {
    requiredKeys = new Map();
    for (const r of records) requiredKeys.set(r.key, r.course);
  }

  const courseCount = new Map();
  for (const r of records) courseCount.set(r.courseRaw, (courseCount.get(r.courseRaw) || 0) + 1);

  /* ── 대상자별 ───────────────────────────────────────────── */
  const byPerson = new Map();
  for (const r of records) {
    if (!r.id) continue;
    if (!byPerson.has(r.id)) byPerson.set(r.id, []);
    byPerson.get(r.id).push(r);
  }

  let reqChecks = 0;
  let reqBad = 0;
  let validChecks = 0;
  let validBad = 0;
  let soonCount = 0;

  const perPerson = [];
  for (const [id, list] of byPerson) {
    const person = people.get(id) || { name: "" };
    const names = [...new Set(list.map((r) => r.name).filter(Boolean))];
    if (names.length > 1) add("name_conflict", "med", [id], { n: names.length });

    const byCourse = new Map();
    for (const r of list) {
      if (!byCourse.has(r.key)) byCourse.set(r.key, []);
      byCourse.get(r.key).push(r);
    }

    let ok = 0;
    let expired = 0;
    let soon = 0;
    const missing = [];
    for (const [key, label] of requiredKeys) {
      reqChecks += 1;
      const recs = byCourse.get(key);
      if (!recs || !recs.length) {
        reqBad += 1;
        missing.push(label);
        add("missing_course", "high", [id], { course: label });
        continue;
      }
      validChecks += 1;
      const latest = recs.reduce((a, b) => (b.ms > a.ms ? b : a), recs[0]);
      if (latest.expiry == null) {
        validBad += 1;
        add("validity_missing", "med", [id], { course: label, line: latest.line });
        continue;
      }
      if (latest.expiry < today) {
        validBad += 1;
        expired += 1;
        add("expired", "high", [id], {
          course: label, date: latest.date, expiry: latest.expiryLabel,
          days: Math.floor((today - latest.expiry) / DAY),
        });
      } else if (latest.expiry - today <= SOON_DAYS * DAY) {
        soon += 1;
        soonCount += 1;
        add("expiring", "med", [id], {
          course: label, expiry: latest.expiryLabel,
          days: Math.max(0, Math.ceil((latest.expiry - today) / DAY)),
        });
      }
      ok += 0;
    }

    /* 재이수: 앞 이수증의 만료 전에 다시 이수했는가 */
    for (const [key, recs] of byCourse) {
      if (recs.length < 2) continue;
      const sorted = [...recs].sort((a, b) => a.ms - b.ms);
      for (let i = 1; i < sorted.length; i++) {
        const prev = sorted[i - 1];
        const cur = sorted[i];
        if (prev.expiry == null || cur.ms <= prev.expiry) continue;
        add("refresh_gap", "med", [id], {
          course: cur.courseRaw, prev: prev.date, expiry: dayLabel(prev.expiry),
          date: cur.date, gap: Math.floor((cur.ms - prev.expiry) / DAY),
        });
      }
    }

    const validNow = [...requiredKeys.keys()].filter((key) => {
      const recs = byCourse.get(key);
      if (!recs || !recs.length) return false;
      const latest = recs.reduce((a, b) => (b.ms > a.ms ? b : a), recs[0]);
      return latest.expiry != null && latest.expiry >= today;
    }).length;

    perPerson.push({
      id, name: person.name || list[0].name, required: requiredKeys.size, valid: validNow,
      expired, soon, missing, records: list.length,
      score: cut((validNow / Math.max(requiredKeys.size, 1)) * 100, 100),
    });
  }

  /* ── 기록 단위 ──────────────────────────────────────────── */
  let evChecks = 0;
  let evBad = 0;
  const seenEvidence = new Map();
  let hourChecks = 0;
  let hourBad = 0;
  let dateChecks = 0;
  let dateBad = 0;
  let desChecks = 0;
  let desBad = 0;
  let peopleChecks = 0;
  let peopleBad = 0;
  const seenDates = new Map();

  for (const r of records) {
    /* 증빙 */
    evChecks += 1;
    if (!r.evidence) {
      evBad += 1;
      add("evidence_missing", "med", [r.id], { line: r.line, course: r.courseRaw });
    } else if (seenEvidence.has(r.evidence) && seenEvidence.get(r.evidence) !== r.id) {
      evBad += 1;
      add("evidence_dup", "med", [r.id], { line: r.line, evidence: r.evidence });
    } else {
      seenEvidence.set(r.evidence, r.id);
    }

    /* 이수시간 */
    if (requiredKeys.has(r.key)) {
      hourChecks += 1;
      if (r.hours == null || !Number.isFinite(r.hours) || r.hours <= 0) {
        hourBad += 1;
        add("hours_missing", "med", [r.id], { line: r.line, course: r.courseRaw, value: r.hoursRaw });
      }
    }

    /* 이수일 — 같은 사람·과정·날짜 중복 */
    dateChecks += 1;
    const dk = `${r.id}|${r.key}|${r.date}`;
    if (seenDates.has(dk)) {
      dateBad += 1;
      add("date_dup", "low", [r.id], { line: r.line, course: r.courseRaw, date: r.date });
    } else {
      seenDates.set(dk, true);
    }

    /* 필수 구분 */
    if (parsed.has.required) {
      desChecks += 1;
      if (r.required === null) desBad += 1;
    }

    /* 대상자 */
    peopleChecks += 1;
    if (!r.id || !r.name) peopleBad += 1;
  }

  const axes = {
    required: pct(reqBad, reqChecks, AXES[0].max),
    valid: pct(validBad, validChecks, AXES[1].max),
    refresh: pct(0, 1, AXES[2].max),
    evidence: pct(evBad, evChecks, AXES[3].max),
    hours: pct(hourBad, hourChecks, AXES[4].max),
    people: pct(peopleBad, peopleChecks, AXES[5].max),
    dates: pct(dateBad, dateChecks, AXES[6].max),
    designation: desChecks ? pct(desBad, desChecks, AXES[7].max) : AXES[7].max,
  };

  /* 재이수 축은 겹(간격)을 세어 매긴다 — 간격이 없으면 만점 */
  {
    let gaps = 0;
    let gapsBad = 0;
    for (const r of records) {
      const same = records.filter((x) => x.id === r.id && x.key === r.key && x.ms < r.ms);
      if (!same.length) continue;
      gaps += 1;
      const prev = same.reduce((a, b) => (b.ms > a.ms ? b : a), same[0]);
      if (prev.expiry != null && r.ms > prev.expiry) gapsBad += 1;
    }
    axes.refresh = gaps ? pct(gapsBad, gaps, AXES[2].max) : AXES[2].max;
  }

  const rawScore = cut(Object.values(axes).reduce((a, b) => a + b, 0), 100);
  const highPeople = new Set(findings.filter((f) => f.severity === "high").flatMap((f) => f.records).filter((x) => byPerson.has(x)));
  const penalty = cut(45 * (highPeople.size / Math.max(byPerson.size, 1)), 45);
  const score = cut(Math.max(0, rawScore - penalty), 100);
  const grade = score >= 90 ? "A" : score >= 80 ? "B" : score >= 70 ? "C" : score >= 60 ? "D" : "F";
  const band = score >= 90 && findings.every((f) => f.severity !== "high") ? "ready" : score >= 75 ? "partial" : "poor";

  const stats = {
    people: byPerson.size,
    records: records.length,
    courses: requiredKeys.size,
    expired: perPerson.reduce((a, p) => a + p.expired, 0),
    soon: soonCount,
    missing: perPerson.reduce((a, p) => a + p.missing.length, 0),
    highCount: findings.filter((f) => f.severity === "high").length,
    medCount: findings.filter((f) => f.severity === "med").length,
    lowCount: findings.filter((f) => f.severity === "low").length,
    highPeople: highPeople.size,
    rawScore,
    penalty,
    worst: perPerson.reduce((a, p) => (p.score < (a?.score ?? 101) ? p : a), null),
  };

  return {
    ok: true, score, grade, band, axes, findings, ruleDate: RULE_DATE, version: VERSION,
    has: parsed.has, stats, people: perPerson.sort((a, b) => a.score - b.score), records,
    courses: [...requiredKeys.values()],
  };
}

/* ── 내보내기 ───────────────────────────────────────────────── */
export function toCsv(r, lang = "en") {
  const head = lang === "en"
    ? ["staff", "name", "required", "valid", "expired", "expiring", "records", "score"]
    : ["사번", "성명", "필수", "유효", "만료", "도래", "이수 기록", "점수"];
  const rows = r.people.map((p) => [
    p.id, p.name, p.required, p.valid, p.expired, p.soon, p.records, p.score.toFixed(1),
  ]);
  const esc = (v) => {
    const s = String(v == null ? "" : v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [head, ...rows].map((r2) => r2.map(esc).join(",")).join("\n") + "\n";
}
