/*!
 * app.js — Recert 화면. 셈은 recert.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, toCsv, AXES, VERSION, RULE_DATE } from "./recert.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");

let state = null;
let filter = "all";

const d1 = (v) => Number(v).toFixed(1);

const T = {
  ko: {
    ready: (s) => `대상 ${NF.format(s.stats.people)}명 · 이수 ${NF.format(s.stats.records)}건 · 필수 ${NF.format(s.stats.courses)}과정 · 오늘 ${s.ruleDate} 기준`,
    empty: "이수 대장을 기다리는 중입니다.",
    noDoc: "판정할 대장이 없습니다.",
    badHeader: "머리글에서 사번·과정·이수일 열을 찾지 못했습니다. 첫 줄에 열 이름을 적어 주세요.",
    emptyTable: "대장에 읽을 행이 없습니다.",
    scoreNote: (v) => `기준일 ${v}`,
    axesNote: (p) => `신호 점수 합 ${d1(p)}`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "지적한 자리가 없습니다. 남은 것은 수료증 원본과 인정 과정 여부를 확인하는 몫입니다.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    code: {
      person_missing: { title: () => "사번이나 성명이 비었습니다", text: (d) => `행 ${d.line}에 ${!d.id ? "사번" : "성명"}이 없습니다. 누구의 이수인지 대장이 말하지 못합니다.` },
      date_unparsable: { title: () => "이수일을 읽지 못했습니다", text: (d) => `행 ${d.line}: “${d.sample || "—"}”. 2026-12-09 또는 2026.12.09 형식으로 적어 주세요.` },
      date_future: { title: () => "이수일이 미래입니다", text: (d) => `행 ${d.line}: ${d.sample || "—"}. 아직 듣지 않은 교육을 이수로 적을 수 없습니다.` },
      date_old: { title: () => "이수일이 2000년 이전입니다", text: (d) => `행 ${d.line}: ${d.sample || "—"}. 연도를 다시 확인하세요.` },
      validity_unreadable: { title: () => "유효기간을 읽지 못했습니다", text: (d) => `행 ${d.line}: “${d.sample || "—"}”. 12개월·2년처럼 적거나 만료일을 적어 주세요.` },
      validity_missing: { title: () => "유효기간이 없어 만료를 셀 수 없습니다", text: (d) => `${d.course}의 유효기간이 비어 있습니다(행 ${d.line}). 이 사람의 자격이 언제 끝나는지 확인할 수 없습니다.` },
      designation_missing: { title: () => "필수인지 선택인지 모릅니다", text: (d) => `행 ${d.line}의 구분이 비었거나 알아볼 수 없습니다. 필수로 적어야 대상자 모두에게 필요하다고 셉니다.` },
      missing_course: { title: () => "필수 과정을 듣지 않았습니다", text: (d) => `${d.course} 이수 기록이 없습니다. 다음 교육 일정에 넣어야 합니다.` },
      expired: { title: () => "자격이 만료됐습니다", text: (d) => `${d.course}는 ${d.date} 이수로 ${d.expiry}에 끝났습니다. 오늘 기준 ${NF.format(d.days)}일 지났습니다.` },
      expiring: { title: () => "곧 만료됩니다", text: (d) => `${d.course}가 ${d.expiry}에 끝납니다. ${NF.format(d.days)}일 남았습니다.` },
      refresh_gap: { title: () => "재이수가 늦었습니다", text: (d) => `${d.course}는 ${d.expiry}에 끝났는데 ${d.date}에 다시 들었습니다. ${NF.format(d.gap)}일 동안 자격이 비어 있었습니다.` },
      name_conflict: { title: () => "한 사번에 이름이 여럿입니다", text: (d) => `사번 ${d.id || ""}에 이름이 ${NF.format(d.n)}가지입니다. 사번이 잘못 적혔는지 확인하세요.` },
      evidence_missing: { title: () => "증빙번호가 없습니다", text: (d) => `행 ${d.line}의 ${d.course}에 수료 증빙번호가 없습니다.` },
      evidence_dup: { title: () => "같은 증빙번호가 두 번입니다", text: (d) => `행 ${d.line}의 증빙번호 “${d.evidence}”가 다른 기록과 겹칩니다.` },
      hours_missing: { title: () => "이수시간이 비었습니다", text: (d) => `행 ${d.line}의 ${d.course}에 이수시간이 없거나 0입니다.` },
      date_dup: { title: () => "같은 과정을 같은 날 두 번 적었습니다", text: (d) => `행 ${d.line}: ${d.date} ${d.course}가 겹칩니다. 한 줄은 지우세요.` },
    },
    penaltyNote: (d) => `감점 −${d1(d.penalty)}점 · 높은 지적이 붙은 사람 ${NF.format(d.highPeople)}/${NF.format(d.people)}명`,
    fixLost: (v) => `−${d1(v)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 수료증 원본과 인정 과정 여부를 확인하는 몫입니다.",
    fixNote: (n) => `${NF.format(n)}건 확인`,
    next: {
      required: "빠진 필수 과정을 다음 교육 일정에 넣고, 이수하면 같은 대장에 한 줄 추가하세요.",
      valid: "만료된 과정부터 재이수하세요. 만료일이 지난 자격은 소급되지 않습니다.",
      refresh: "재이수는 만료일 전에 하세요. 만료 뒤에 들은 기록은 공백 기간으로 남습니다.",
      evidence: "수료증 번호와 교육기관을 채우세요. 증빙 없는 이수는 감사에서 인정되지 않습니다.",
      hours: "이수시간을 채우세요. 필수 과정은 시간이 적혀 있어야 이수로 셉니다.",
      people: "사번과 성명을 채우세요. 누구의 기록인지 없으면 명단에 올릴 수 없습니다.",
      dates: "이수일을 한 형식(2026-12-09)으로 맞추고, 같은 과정의 같은 날 중복을 지우세요.",
      designation: "필수·선택을 모든 줄에 적으세요. 필수로 적힌 과정이 대상자 전원에게 필요합니다.",
    },
    mapNote: (n) => `${NF.format(n)}명`,
    chainNote: (n) => `${NF.format(n)}명`,
    chainHint: (n) => (n ? `${NF.format(n)}명을 보여 줍니다. ‘만료’는 오늘 기준 자격이 끝난 필수 과정, ‘도래’는 90일 안에 끝나는 과정입니다.` : "—"),
    verdict: { ok: "유효", soon: "도래", exp: "만료", miss: "미이수" },
    band: {
      ready: "그대로 올려도 되는 명단 — 남은 것은 수료증 원본 확인",
      partial: "채울 자리가 있는 명단 — 만료와 미이수부터",
      poor: "자격이 끊긴 명단 — 만료와 미이수부터 다시 세우세요",
    },
    headers: { id: "사번", name: "성명", required: "필수", valid: "유효", expired: "만료", soon: "도래", verdict: "판정" },
    report: (r) => {
      const lost = AXES.map((s) => ({ k: s.key, lost: s.max - r.axes[s.key] })).filter((x) => x.lost > 0.05).sort((a, b) => b.lost - a.lost);
      return [
        `대상 ${NF.format(r.stats.people)}명의 이수 기록 ${NF.format(r.stats.records)}건을 여덟 신호, 기준일 ${r.ruleDate}에 견주었습니다.`,
        `필수 과정 ${NF.format(r.stats.courses)}과목 가운데 만료 ${NF.format(r.stats.expired)}건, 90일 안 도래 ${NF.format(r.stats.soon)}건, 미이수 ${NF.format(r.stats.missing)}건입니다.`,
        `지적은 모두 ${NF.format(r.findings.length)}가지(높음 ${NF.format(r.stats.highCount)}·보통 ${NF.format(r.stats.medCount)}·낮음 ${NF.format(r.stats.lowCount)})입니다. 신호 점수 합 ${d1(r.stats.rawScore)}점에서 높은 지적이 붙은 사람 ${NF.format(r.stats.highPeople)}명의 비율만큼 ${d1(r.stats.penalty)}점을 빼 최종 ${r.score.toFixed(1)} ${r.grade}입니다.`,
        lost.length ? `가장 많이 잃은 신호는 ${lost.slice(0, 3).map((x) => `${AXES.find((s) => s.key === x.k).ko} ${d1(x.lost)}점`).join(" · ")}입니다.` : "잃은 신호가 없습니다.",
        `이 도구는 대장에 적힌 값만 봅니다. 수료증 발급 여부, 인정 과정 여부, 대체 과목 인정, 대상자 명단의 완전성은 확인하지 못합니다. 기준은 「개인정보 보호법」 제29조, 「공공기록물 관리에 관한 법률」 시행령 제85조, 청렴 교육 이수 의무입니다.`,
      ].filter(Boolean);
    },
    savedMd: "Markdown을 저장했습니다.",
    savedCsv: "CSV를 저장했습니다.",
    fileBig: "파일이 2MB를 넘습니다. 필요한 부분만 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}행을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
  },
  en: {
    ready: (s) => `${NF.format(s.stats.people)} staff · ${NF.format(s.stats.records)} completions · ${NF.format(s.stats.courses)} required courses · as of ${s.ruleDate}`,
    empty: "Waiting for a training ledger.",
    noDoc: "No ledger to judge.",
    badHeader: "No staff, course or completion-date column was found in the header. Put the column names on the first line.",
    emptyTable: "The ledger has no readable row.",
    scoreNote: (v) => `as of ${v}`,
    axesNote: (p) => `signal total ${d1(p)}`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "Nothing was flagged. What remains is checking the certificates and whether the courses are recognised.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    code: {
      person_missing: { title: () => "No staff id or name", text: (d) => `Line ${d.line} has no ${!d.id ? "staff id" : "name"}, so the ledger cannot say whose completion this is.` },
      date_unparsable: { title: () => "The completion date cannot be read", text: (d) => `Line ${d.line}: “${d.sample || "—"}”. Write 2026-12-09 or 2026.12.09.` },
      date_future: { title: () => "The completion date is in the future", text: (d) => `Line ${d.line}: ${d.sample || "—"}. A course not yet taken cannot be recorded as completed.` },
      date_old: { title: () => "The date is before 2000", text: (d) => `Line ${d.line}: ${d.sample || "—"}. Check the year.` },
      validity_unreadable: { title: () => "The validity cannot be read", text: (d) => `Line ${d.line}: “${d.sample || "—"}”. Write 12 months, 2 years, or an expiry date.` },
      validity_missing: { title: () => "No validity, so expiry cannot be counted", text: (d) => `${d.course} has no validity (line ${d.line}). When this person's qualification ends cannot be checked.` },
      designation_missing: { title: () => "Required or optional is unclear", text: (d) => `Line ${d.line} has no readable designation. Mark it required so it counts for everyone.` },
      missing_course: { title: () => "A required course is missing", text: (d) => `No completion record for ${d.course}. It belongs in the next training schedule.` },
      expired: { title: () => "The qualification has expired", text: (d) => `${d.course} completed ${d.date} ended on ${d.expiry}, ${NF.format(d.days)} days ago.` },
      expiring: { title: () => "Expiring soon", text: (d) => `${d.course} ends on ${d.expiry}, ${NF.format(d.days)} days from now.` },
      refresh_gap: { title: () => "The retake came late", text: (d) => `${d.course} ended on ${d.expiry} but was retaken on ${d.date}; the qualification was empty for ${NF.format(d.gap)} days.` },
      name_conflict: { title: () => "One staff id, several names", text: (d) => `Staff ${d.id || ""} carries ${NF.format(d.n)} names. Check whether the id is wrong.` },
      evidence_missing: { title: () => "No evidence number", text: (d) => `Line ${d.line} (${d.course}) has no certificate number.` },
      evidence_dup: { title: () => "The same evidence number twice", text: (d) => `Line ${d.line} uses “${d.evidence}”, which another record already uses.` },
      hours_missing: { title: () => "No course hours", text: (d) => `Line ${d.line} (${d.course}) has no hours or zero.` },
      date_dup: { title: () => "The same course on the same day twice", text: (d) => `Line ${d.line}: ${d.date} ${d.course} repeats. Delete one line.` },
    },
    penaltyNote: (d) => `−${d1(d.penalty)} pts · ${NF.format(d.highPeople)} of ${NF.format(d.people)} staff carry a high finding`,
    fixLost: (v) => `−${d1(v)} pts`,
    fixEmpty: "No points lost. What remains is checking the certificates and whether the courses are recognised.",
    fixNote: (n) => `${NF.format(n)} to check`,
    next: {
      required: "Put the missing required course in the next training schedule and add one line here once completed.",
      valid: "Retake the expired courses first. A qualification never backdates.",
      refresh: "Retake before the expiry date. A retake after expiry leaves a gap on record.",
      evidence: "Fill the certificate number and provider. A completion without evidence fails an audit.",
      hours: "Fill the course hours. A required course counts only when its hours are recorded.",
      people: "Fill staff id and name. Without them the record cannot go on a roster.",
      dates: "Write every date in one format (2026-12-09) and delete duplicate course-day rows.",
      designation: "Mark required or optional on every line. Courses marked required are needed by everyone.",
    },
    mapNote: (n) => `${NF.format(n)} staff`,
    chainNote: (n) => `${NF.format(n)} staff`,
    chainHint: (n) => (n ? `${NF.format(n)} staff shown. “Expired” is a required course that ended by today; “soon” ends within 90 days.` : "—"),
    verdict: { ok: "valid", soon: "soon", exp: "expired", miss: "missing" },
    band: {
      ready: "A roster fit to submit — what remains is checking the certificates",
      partial: "A roster with gaps to fill — expired and missing first",
      poor: "A roster with broken qualifications — expired and missing first",
    },
    headers: { id: "Staff", name: "Name", required: "Required", valid: "Valid", expired: "Expired", soon: "Soon", verdict: "Verdict" },
    report: (r) => {
      const lost = AXES.map((s) => ({ k: s.key, lost: s.max - r.axes[s.key] })).filter((x) => x.lost > 0.05).sort((a, b) => b.lost - a.lost);
      return [
        `${NF.format(r.stats.records)} completion records of ${NF.format(r.stats.people)} staff were judged on eight signals as of ${r.ruleDate}.`,
        `Of ${NF.format(r.stats.courses)} required courses, ${NF.format(r.stats.expired)} have expired, ${NF.format(r.stats.soon)} end within 90 days, and ${NF.format(r.stats.missing)} are missing.`,
        `${NF.format(r.findings.length)} kinds of finding were raised (${NF.format(r.stats.highCount)} high, ${NF.format(r.stats.medCount)} medium, ${NF.format(r.stats.lowCount)} low). From a signal total of ${d1(r.stats.rawScore)}, ${d1(r.stats.penalty)} points were deducted for the share of staff with a high finding, leaving ${r.score.toFixed(1)} ${r.grade}.`,
        lost.length ? `The signals that lost the most are ${lost.slice(0, 3).map((x) => `${AXES.find((s) => s.key === x.k).en} ${d1(x.lost)} pts`).join(" · ")}.` : "No signal lost points.",
        "This tool sees only the values written in the ledger. It cannot verify that a certificate was issued, that a course is recognised, that a substitute is accepted, or that the roster of staff is complete. The rules follow Article 29 of the Personal Information Protection Act, Article 85 of the Enforcement Decree of the Public Records Management Act, and the integrity-training duty.",
      ].filter(Boolean);
    },
    savedMd: "Markdown saved.",
    savedCsv: "CSV saved.",
    fileBig: "The file is over 2 MB. Paste only the part you need.",
    fileOk: (n) => `Read ${NF.format(n)} rows.`,
    fileError: "Could not read the file.",
  },
};

const t = T[EN ? "en" : "ko"];
const signalName = (key) => t.axes[key] || key;

function renderEmpty() {
  for (const id of ["#score", "#grade"]) $(id).textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low", "#k-people", "#k-records", "#k-courses", "#k-expired"]) $(id).textContent = "0";
  for (const id of ["#axis-bars", "#findings", "#fix-cards", "#fix-list", "#report-body", "#record-chart"]) $(id).innerHTML = "";
  $("#chain-table tbody").innerHTML = "";
  $("#map-note").textContent = "—";
  $("#chain-note").textContent = "—";
  $("#chain-hint").textContent = "—";
}

function run() {
  state = analyze($("#doc-text").value, {});
  render();
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "header") $("#input-status").textContent = t.badHeader;
    else if (r && r.error === "empty") $("#input-status").textContent = t.emptyTable;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  $("#axes-note").textContent = t.axesNote(r.stats.rawScore);
  $("#penalty-note").textContent = t.penaltyNote(r.stats);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(r.stats.highCount);
  $("#c-med").textContent = String(r.stats.medCount);
  $("#c-low").textContent = String(r.stats.lowCount);

  renderAxes(r);
  renderFindings(r);
  renderPeople(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const s of AXES) {
    const v = r.axes[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= s.max * 0.9 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = signalName(s.key);
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${s.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function findingText(f) {
  const c = t.code[f.code] || { title: () => f.code, text: () => "" };
  return { title: c.title(f.data || {}), text: c.text(f.data || {}) };
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "findings__empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = title;
    head.appendChild(h);
    if (f.records && f.records.length) {
      const where = document.createElement("span");
      where.className = "finding__line";
      const list2 = f.records.slice(0, 4).join(", ");
      where.textContent = `${list2}${f.records.length > 4 ? ` +${f.records.length - 4}` : ""}`;
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = text;
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderPeople(r) {
  const box = $("#record-chart");
  box.innerHTML = "";
  $("#map-note").textContent = t.mapNote(r.people.length);
  for (const p of r.people) {
    const el = document.createElement("div");
    el.className = "srow";
    el.dataset.status = p.score >= 100 ? "ok" : p.score > 50 ? "watch" : "tight";
    el.title = `${p.id} · ${p.name}`;
    const name = document.createElement("span");
    name.className = "srow__name";
    name.textContent = p.name || p.id;
    const track = document.createElement("span");
    track.className = "srow__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, p.score))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "srow__val";
    val.textContent = `${NF.format(p.valid)}/${NF.format(p.required)}`;
    el.append(name, track, val);
    box.appendChild(el);
  }

  $("#k-people").textContent = NF.format(r.stats.people);
  $("#k-records").textContent = NF.format(r.stats.records);
  $("#k-courses").textContent = NF.format(r.stats.courses);
  $("#k-expired").textContent = NF.format(r.stats.expired);

  const tb = $("#chain-table tbody");
  tb.innerHTML = "";
  $("#chain-note").textContent = t.chainNote(r.people.length);
  $("#chain-hint").textContent = t.chainHint(r.people.length);
  for (const p of r.people) {
    const kind = p.missing.length ? "miss" : p.expired ? "exp" : p.soon ? "soon" : "ok";
    const cells = [
      [p.id, "num"],
      [p.name || "—", "name"],
      [NF.format(p.required), "num"],
      [NF.format(p.valid), "num"],
      [NF.format(p.expired), p.expired ? "bad" : "num"],
      [NF.format(p.soon), p.soon ? "name" : "num"],
      [t.verdict[kind], kind === "ok" ? "ok" : "bad"],
    ];
    const tr = document.createElement("tr");
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = text;
      if (cls === "num") td.className = "num";
      else if (cls === "name") td.className = "name";
      else if (cls === "bad") td.dataset.k = "bad";
      else if (cls === "ok") td.dataset.k = "ok";
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((s) => ({ s, lost: Math.round((s.max - r.axes[s.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = signalName(s.key);
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    next.textContent = t.next[s.key];
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.textContent = `${title} — ${text}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = EN ? "Copied." : "복사했습니다.";
  } catch (e) {
    statusEl.textContent = EN ? "Could not copy. Select the text and copy it yourself." : "복사하지 못했습니다. 문장을 골라 직접 복사해 주세요.";
  }
}

function useSample(kind, focus = true) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
  if (focus) $("#doc-text").focus({ preventScroll: true });
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    renderEmpty();
    $("#input-status").textContent = t.empty;
    $("#doc-text").focus();
  });
  $("#sample-bad").addEventListener("click", () => useSample("bad"));
  $("#sample-bad-2").addEventListener("click", () => useSample("bad"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      const text = await file.text();
      $("#doc-text").value = text;
      $("#input-status").textContent = t.fileOk(text.split(/\r?\n/).filter((l) => l.trim()).length - 1);
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${EN ? "Training validity verdict — Recert" : "이수 유효성 판정 — Recert"}\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("recert-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("recert-people.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("bad", false);
