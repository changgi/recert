import test from "node:test";
import assert from "node:assert/strict";
import { analyze, parseDate, parseValidity, expiryOf, toCsv, AXES } from "../assets/recert.js";
import { sample } from "../data/samples.js";

const run = (text) => analyze(text, { today: "2026-12-09T23:59:59+09:00" });
const HEAD = "사번,성명,과정,이수일,유효기간,필수,이수시간,증빙번호,기관,비고\n";

test("the lapsed ledger fails and names each break", () => {
  const r = run(sample("bad", "ko"));
  assert.equal(r.ok, true);
  assert.ok(r.score < 65, `score ${r.score}`);
  assert.equal(r.grade, "F");
  assert.equal(r.band, "poor");
  const codes = r.findings.map((f) => f.code);
  for (const c of ["expired", "missing_course", "expiring", "refresh_gap", "evidence_missing", "hours_missing", "person_missing", "date_future", "designation_missing", "validity_missing", "date_dup"]) {
    assert.ok(codes.includes(c), c);
  }
  assert.equal(r.stats.people, 8);
  assert.equal(r.stats.records, 33);
  assert.equal(r.stats.courses, 3);
  assert.equal(r.stats.expired, 2);
  assert.equal(r.stats.missing, 2);
});

test("a valid ledger scores 100 and leaves no finding", () => {
  const r = run(sample("clean", "ko"));
  assert.equal(r.score, 100);
  assert.equal(r.grade, "A");
  assert.equal(r.band, "ready");
  assert.equal(r.findings.length, 0);
  assert.equal(r.stats.records, 32);
  assert.equal(r.stats.expired, 0);
});

test("Korean and English editions of each sample agree", () => {
  for (const kind of ["bad", "clean"]) {
    const ko = run(sample(kind, "ko"));
    const en = run(sample(kind, "en"));
    assert.equal(ko.score, en.score, kind);
    assert.deepEqual(ko.axes, en.axes, kind);
    assert.equal(ko.findings.length, en.findings.length, kind);
  }
});

test("validity is read as months, years or a fixed date", () => {
  assert.deepEqual(parseValidity("12개월"), { kind: "months", months: 12 });
  assert.deepEqual(parseValidity("2년"), { kind: "months", months: 24 });
  assert.deepEqual(parseValidity("36 month"), { kind: "months", months: 36 });
  assert.deepEqual(parseValidity("2028-06-30"), { kind: "until", at: Date.UTC(2028, 5, 30) });
  assert.deepEqual(parseValidity(""), { kind: "none" });
  assert.equal(parseValidity("매년").kind, "bad");
});

test("expiry handles month ends without rolling over", () => {
  const jan31 = Date.UTC(2026, 0, 31);
  assert.equal(expiryOf(jan31, { kind: "months", months: 1 }), Date.UTC(2026, 1, 28));
  assert.equal(expiryOf(Date.UTC(2026, 11, 20), { kind: "months", months: 12 }), Date.UTC(2027, 11, 20));
});

test("an expired required course is high, and its days are counted", () => {
  const text = HEAD +
    "E-1,김,개인정보보호 교육,2025-11-10,12개월,필수,2,EV-1,국가기록원,\n" +
    "E-1,김,기록물관리 교육,2025-06-16,24개월,필수,6,EV-2,국가기록원,\n" +
    "E-1,김,청렴 교육,2026-04-01,12개월,필수,1,EV-3,국민권익위원회,\n";
  const r = run(text);
  const f = r.findings.find((x) => x.code === "expired");
  assert.ok(f);
  assert.equal(f.data.expiry, "2026-11-10");
  assert.equal(f.data.days, 29);
  assert.deepEqual(f.data.course, "개인정보보호 교육");
});

test("a missing required course is found per person", () => {
  const text = HEAD +
    "E-1,김,개인정보보호 교육,2026-05-10,12개월,필수,2,EV-1,국가기록원,\n" +
    "E-2,이,개인정보보호 교육,2026-05-10,12개월,필수,2,EV-2,국가기록원,\n" +
    "E-2,이,청렴 교육,2026-04-01,12개월,필수,1,EV-3,국민권익위원회,\n";
  const r = run(text);
  const f = r.findings.filter((x) => x.code === "missing_course");
  assert.equal(f.length, 1);
  assert.deepEqual(f[0].records, ["E-1"]);
  assert.equal(f[0].data.course, "청렴 교육");
});

test("the latest completion decides validity", () => {
  const text = HEAD +
    "E-1,김,개인정보보호 교육,2024-01-10,12개월,필수,2,EV-1,국가기록원,\n" +
    "E-1,김,개인정보보호 교육,2026-06-10,12개월,필수,2,EV-2,국가기록원,\n" +
    "E-2,이,개인정보보호 교육,2026-06-10,12개월,필수,2,EV-3,국가기록원,\n";
  const r = run(text);
  assert.equal(r.findings.filter((x) => x.code === "expired").length, 0);
  assert.equal(r.people.find((p) => p.id === "E-1").valid, 1);
});

test("a retake after expiry is a gap, a retake before expiry is not", () => {
  const late = HEAD +
    "E-1,김,청렴 교육,2024-09-01,12개월,필수,1,EV-1,권익위,\n" +
    "E-1,김,청렴 교육,2026-08-15,12개월,필수,1,EV-2,권익위,\n";
  const f = run(late).findings.find((x) => x.code === "refresh_gap");
  assert.ok(f);
  assert.equal(f.data.gap, 348);

  const inTime = HEAD +
    "E-1,김,청렴 교육,2025-09-01,12개월,필수,1,EV-1,권익위,\n" +
    "E-1,김,청렴 교육,2026-08-15,12개월,필수,1,EV-2,권익위,\n";
  assert.equal(run(inTime).findings.filter((x) => x.code === "refresh_gap").length, 0);
});

test("expiring within 90 days is reported but still valid", () => {
  const text = HEAD +
    "E-1,김,청렴 교육,2025-12-20,12개월,필수,1,EV-1,권익위,\n" +
    "E-1,김,개인정보보호 교육,2026-06-10,12개월,필수,2,EV-2,국가기록원,\n" +
    "E-2,이,청렴 교육,2026-04-01,12개월,필수,1,EV-3,권익위,\n" +
    "E-2,이,개인정보보호 교육,2026-06-10,12개월,필수,2,EV-4,국가기록원,\n";
  const r = run(text);
  const f = r.findings.find((x) => x.code === "expiring");
  assert.ok(f);
  assert.equal(f.data.days, 11);
  assert.equal(r.findings.filter((x) => x.code === "expired").length, 0);
  assert.equal(r.people.find((p) => p.id === "E-1").valid, 2);
});

test("a missing validity means expiry cannot be counted", () => {
  const text = HEAD + "E-1,김,청렴 교육,2026-04-01,,필수,1,EV-1,권익위,\n";
  const f = run(text).findings.find((x) => x.code === "validity_missing");
  assert.ok(f);
  assert.equal(f.severity, "med");
});

test("course spellings that differ by spaces and brackets count as one", () => {
  const text = HEAD +
    "E-1,김,개인정보 보호 교육,2026-05-10,12개월,필수,2,EV-1,국가기록원,\n" +
    "E-2,이,개인정보보호교육,2026-05-10,12개월,필수,2,EV-2,국가기록원,\n";
  const r = run(text);
  assert.equal(r.stats.courses, 1);
  assert.equal(r.findings.filter((x) => x.code === "missing_course").length, 0);
});

test("without any required marking every course counts as required", () => {
  const text = "사번,성명,과정,이수일,유효기간,이수시간,증빙번호,기관\n" +
    "E-1,김,개인정보보호 교육,2026-05-10,12개월,2,EV-1,국가기록원\n" +
    "E-2,이,개인정보보호 교육,2026-05-10,12개월,2,EV-2,국가기록원\n";
  const r = run(text);
  assert.equal(r.stats.courses, 1);
  assert.equal(r.score, 100);
});

test("a row without a staff id is high and does not become a person", () => {
  const text = HEAD + ",오세라,청렴 교육,2026-04-01,12개월,필수,1,EV-1,권익위,\n";
  const r = run(text);
  const f = r.findings.find((x) => x.code === "person_missing");
  assert.ok(f);
  assert.equal(f.severity, "high");
  assert.equal(r.stats.people, 0);
});

test("a future completion date is high", () => {
  const text = HEAD + "E-1,김,정보보안 교육,2027-03-01,12개월,선택,2,EV-1,KISA,\n";
  const f = run(text).findings.find((x) => x.code === "date_future");
  assert.ok(f);
  assert.equal(f.severity, "high");
});

test("a duplicate evidence number is found", () => {
  const text = HEAD +
    "E-1,김,청렴 교육,2026-04-01,12개월,필수,1,EV-9,권익위,\n" +
    "E-2,이,청렴 교육,2026-04-01,12개월,필수,1,EV-9,권익위,\n";
  const f = run(text).findings.find((x) => x.code === "evidence_dup");
  assert.ok(f);
  assert.equal(f.data.evidence, "EV-9");
});

test("zero hours on a required course is flagged", () => {
  const text = HEAD + "E-1,김,청렴 교육,2026-04-01,12개월,필수,0,EV-1,권익위,\n";
  const f = run(text).findings.find((x) => x.code === "hours_missing");
  assert.ok(f);
  assert.equal(f.severity, "med");
});

test("a missing column is a header error naming what is missing", () => {
  const r = run("사번,성명,이수일\nE-1,김,2026-04-01\n");
  assert.equal(r.ok, false);
  assert.equal(r.error, "header");
  assert.deepEqual(r.missing, ["course"]);
});

test("an empty ledger is reported as empty", () => {
  assert.equal(run("").error, "empty");
  assert.equal(run("사번,성명,과정,이수일\n").error, "empty");
});

test("dates accept the formats a Korean office writes", () => {
  assert.equal(parseDate("2026-12-09"), Date.UTC(2026, 11, 9));
  assert.equal(parseDate("2026.12.09"), Date.UTC(2026, 11, 9));
  assert.equal(parseDate("2026년 12월 9일"), Date.UTC(2026, 11, 9));
  assert.equal(parseDate("2026-13-01"), null);
});

test("the CSV export carries one line per person", () => {
  const r = run(sample("clean", "ko"));
  const csv = toCsv(r, "en").trim().split("\n");
  assert.equal(csv.length, r.people.length + 1);
  assert.ok(csv[0].startsWith("staff,name,required"));
  assert.ok(toCsv(r, "ko").trim().split("\n")[0].startsWith("사번,성명,필수"));
});

test("no axis can exceed its ceiling and the sum is 100", () => {
  assert.equal(AXES.reduce((a, s) => a + s.max, 0), 100);
  const r = run(sample("bad", "ko"));
  for (const s of AXES) {
    assert.ok(r.axes[s.key] >= 0 && r.axes[s.key] <= s.max, s.key);
  }
});
