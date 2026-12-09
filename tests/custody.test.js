import test from "node:test";
import assert from "node:assert/strict";
import { analyze, parseDate, parseTable, conditionRank, toCsv, AXES } from "../assets/custody.js";
import { sample } from "../data/samples.js";

const run = (text) => analyze(text, { today: "2026-12-09T23:59:59+09:00" });

test("the flawed ledger is poor and names each broken chain", () => {
  const r = run(sample("bad", "ko"));
  assert.equal(r.ok, true);
  assert.ok(r.score < 60, `score ${r.score}`);
  assert.equal(r.grade, "F");
  assert.equal(r.band, "poor");
  const codes = r.findings.map((f) => f.code);
  for (const c of ["seq_gap", "seq_dup", "party_break", "sign_missing", "date_reverse", "date_future", "condition_drop", "seal_missing", "open_end", "place_missing"]) {
    assert.ok(codes.includes(c), c);
  }
  assert.equal(r.stats.records, 12);
  assert.equal(r.stats.events, 29);
  assert.equal(r.stats.signed, 27);
  assert.equal(r.stats.open, 1);
});

test("a clean ledger scores 100 and leaves no finding", () => {
  const r = run(sample("clean", "ko"));
  assert.equal(r.score, 100);
  assert.equal(r.grade, "A");
  assert.equal(r.findings.length, 0);
  assert.equal(r.band, "ready");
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

test("a custody break is found when the previous holder is not the next hander", () => {
  const text = `기록물번호,기록물명,순번,일시,인계자,인수자,인계서명,인수서명,장소,상태,봉인번호,비고
R-1,시험 기록물,1,2026-01-01,김,이,서명,서명,수장고,정상,,
R-1,시험 기록물,2,2026-02-01,박,최,서명,서명,수장고,정상,,`;
  const r = run(text);
  const f = r.findings.find((x) => x.code === "party_break");
  assert.ok(f);
  assert.equal(f.severity, "high");
  assert.equal(f.data.prev, "이");
  assert.equal(f.data.now, "박");
});

test("dates are read in Korean and ISO forms, and impossible dates are refused", () => {
  assert.equal(parseDate("2026-12-09"), Date.UTC(2026, 11, 9));
  assert.equal(parseDate("2026.12.09 14:30"), Date.UTC(2026, 11, 9, 14, 30));
  assert.equal(parseDate("2026년 12월 9일"), Date.UTC(2026, 11, 9));
  assert.equal(parseDate("2026-02-30"), null);
  assert.equal(parseDate("2027-13-01"), null);
  assert.equal(parseDate("어제"), null);
});

test("partial damage is graded below damage, and damage needs an action note", () => {
  assert.equal(conditionRank("정상"), 0);
  assert.equal(conditionRank("일부 손상"), 1);
  assert.equal(conditionRank("손상"), 2);
  assert.equal(conditionRank("이동 중"), 3);
  const text = `기록물번호,기록물명,순번,일시,인계자,인수자,인계서명,인수서명,장소,상태,봉인번호,비고
R-1,시험 기록물,1,2026-01-01,김,이,서명,서명,수장고,정상,,
R-1,시험 기록물,2,2026-02-01,이,박,서명,서명,수장고,손상,,`;
  const r = run(text);
  assert.ok(r.findings.some((x) => x.code === "condition_drop"));
  assert.equal(r.records[0].axes.condition, 6);
});

test("an external move without a seal number is a high finding", () => {
  const text = `기록물번호,기록물명,순번,일시,인계자,인수자,인계서명,인수서명,장소,상태,봉인번호,비고
R-1,시험 기록물,1,2026-01-01,김,이,서명,서명,수장고,정상,,
R-1,시험 기록물,2,2026-02-01,이,박,서명,서명,외부 반출,정상,,`;
  const r = run(text);
  const f = r.findings.find((x) => x.code === "seal_missing");
  assert.ok(f);
  assert.equal(f.severity, "high");
  assert.equal(r.records[0].axes.seal, 0);
});

test("a record still in transit at its last handover is open", () => {
  const text = `기록물번호,기록물명,순번,일시,인계자,인수자,인계서명,인수서명,장소,상태,봉인번호,비고
R-1,시험 기록물,1,2026-01-01,김,이,서명,서명,수장고,정상,,
R-1,시험 기록물,2,2026-02-01,이,,서명,,수장고,이동 중,,`;
  const r = run(text);
  assert.ok(r.findings.some((x) => x.code === "open_end"));
  assert.equal(r.records[0].axes.close, 0);
});

test("a missing record id column is reported as a header error", () => {
  const r = parseTable("이름,날짜\n김,2026-01-01");
  assert.equal(r.ok, false);
  assert.equal(r.error, "header");
});

test("all eight axes sum to 100 and a clean record scores 100", () => {
  assert.equal(AXES.reduce((a, b) => a + b.max, 0), 100);
  const r = run(sample("clean", "ko"));
  assert.equal(Object.values(r.axes).reduce((a, b) => a + b, 0), 100);
});

test("toCsv quotes fields that contain commas", () => {
  const text = `기록물번호,기록물명,순번,일시,인계자,인수자,인계서명,인수서명,장소,상태,봉인번호,비고
R-1,"감사, 결과",1,2026-01-01,김,이,서명,서명,수장고,정상,,`;
  const csv = toCsv(run(text), "ko");
  assert.ok(csv.startsWith("기록물번호,기록물명,인수인계"));
  assert.ok(csv.includes('"감사, 결과"'));
});
