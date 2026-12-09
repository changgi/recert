#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Recert 영문 사전을 만든다(키 = 화면에 보이는 한국어 그대로).

  python3 scripts/build_dict.py     → data/i18n-ko-en.json
"""
from __future__ import annotations

import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]

DICT = {
    "__title_en": "Recert — is this training still valid",
    "__meta": {
        "og:locale": "en_US",
        "og:title": "Is this training still valid",
        "og:description": "Paste a training and certification ledger and Recert judges each person on required courses, validity, retake timing, evidence, course hours, identity, dates and required or optional marking — with expired qualifications and missing courses pointed out by row. The ledger is never sent.",
        "twitter:title": "Recert — is this training still valid",
        "twitter:description": "Expired qualifications and missing required courses, by row. In the browser only.",
        "description": "Judge a training and certification ledger on required courses, validity, retake timing, evidence, hours, people, dates and designation, and see expired qualifications by row. The ledger never leaves the browser.",
    },
    "__css": "",
    # ── 머리말 · 내비 ─────────────────────────────────────────────
    "Recert 홈": "Recert home",
    "교육 이수 유효성 판정": "Training validity check",
    "주요 섹션": "Main sections",
    "이수 대장": "Ledger",
    "판정": "Verdict",
    "사람": "People",
    "할 일": "To do",
    "보고서": "Report",
    "기준": "Rules",
    "이수 대장 넣기로 바로 가기": "Skip to the ledger",
    # ── 히어로 ───────────────────────────────────────────────────
    "이 이수는": "Is this training",
    "아직 유효한가": "still valid",
    "법정교육·자격 이수 대장을 그대로 넣으면 사람마다 여덟 신호 — 필수 과정을 들었는지, 유효기간이 남았는지, 만료 전에 다시 들었는지, 증빙이 있는지, 이수시간이 채워졌는지, 대상자가 빠지지 않았는지, 이수일이 맞는지, 필수와 선택이 구분됐는지 — 를 견주어 만료된 자격과 비어 있는 과정을 행 번호로 짚습니다. 유효기간은 조용히 지나갑니다. 대장은 저장되지도 전송되지도 않습니다.": "Paste a training and certification ledger as it is: for each person eight signals — whether the required course was taken, whether its validity remains, whether it was retaken before expiry, whether there is evidence, whether the hours are recorded, whether anyone is missing, whether the dates hold, and whether required is marked apart from optional — are compared, and expired qualifications and empty courses are pointed out by row. Validity passes quietly. The ledger is neither stored nor sent.",
    "바로 판정하기": "Judge the sample",
    "내 대장 넣기": "Try my own ledger",
    "판정 기준": "Verdict rules",
    "판정 신호": "decision signals",
    "일 전 도래": "days to expiry",
    "필수 과정": "required courses",
    "필수": "Required",
    "전송": "sent",
    "표본 · 한빛기록관 2026년 이수 대장": "Sample · Hanbit Records Centre, 2026 completion ledger",
    "8명 · 33건 · 필수 3과정": "8 staff · 33 records · 3 required courses",
    "지적 13건": "13 findings",
    "필수 이수": "Required courses",
    "유효기간": "Still valid",
    "재이수 시점": "Refreshed in time",
    "이수시간": "Course hours",
    "사람": "Person",
    "김서연": "Kim Seoyeon",
    "만료 2과목": "2 expired",
    "이도현": "Lee Dohyeon",
    "청렴 미이수": "integrity missing",
    "정하람": "Jeong Haram",
    "재이수 지연": "retaken late",
    "만료": "expired",
    "미이수": "missing",
    "높음": "High",
    # ── 01 이수 대장 ─────────────────────────────────────────────
    "01 — 이수 대장": "01 — Ledger",
    "이수 대장을 그대로 넣으세요": "Paste the completion ledger as it is",
    "머리글 한 줄과 이수 기록 한 건마다 한 줄이면 됩니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 그대로 붙여넣어도 됩니다. 사번이 같은 줄끼리 한 사람으로 묶고, 과정 이름이 같은 줄끼리 한 과목으로 묶어 가장 최근 이수를 봅니다. 대장은 브라우저 안에서만 읽습니다.": "One header line and one line per completion is enough. Commas and tabs both work, and a table copied from a spreadsheet pastes as is. Lines with the same staff id are read as one person, lines with the same course as one subject, and the most recent completion is used. The ledger is read in the browser only.",
    "법정교육·자격 이수 대장": "Training and certification ledger",
    "대장 파일 고르기": "Choose a ledger file",
    "표본 — 만료가 섞인 대장": "Sample — a ledger with lapsed records",
    "표본 — 모두 유효한 대장": "Sample — a ledger with everything valid",
    "판정하기": "Judge",
    "비우기": "Clear",
    "머리글 예 — 사번, 성명, 과정, 이수일, 유효기간, 필수, 이수시간, 증빙번호, 기관, 비고. 유효기간은 12개월·2년 또는 2028-06-30처럼 적습니다. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — staff id, name, course, completed, validity, required, hours, evidence, org, note. Write validity as 12 months, 2 years, or 2028-06-30. Column names may differ slightly; absent columns are skipped.",
    # ── 02 판정 ──────────────────────────────────────────────────
    "02 — 판정": "02 — Verdict",
    "이 사람은 지금 자격을 갖췄는가": "Is this person qualified today",
    "신호별 점수는 이수 기록과 사람마다의 충족 비율을 합한 값입니다. 여기에 높은 지적이 붙은 사람의 비율만큼 감점을 적용합니다 — 자격이 끊긴 사람이 한 명이라도 있으면 평균이 높아도 명단을 그대로 올릴 수 없기 때문입니다. 점수와 별도로, 높은 지적은 교육 계획 전에 반드시 고칩니다.": "Each signal score sums the pass rate across records and people. A deduction is then applied for the share of people carrying a high finding — if one person's qualification has lapsed, the roster cannot go forward on a high average. Apart from the score, every high finding must be fixed before the training plan.",
    "이수 유효성 점수": "Training validity score",
    "보통": "Medium",
    "낮음": "Low",
    "여덟 신호": "Eight signals",
    "발견한 것": "What was found",
    "전체": "All",
    # ── 03 사람 ──────────────────────────────────────────────────
    "03 — 사람": "03 — People",
    "누구의 자격이 끊겼나": "Whose qualification has broken",
    "막대 하나가 사람 한 명이고, 길이는 그 사람이 지금 유효하게 가진 필수 과정의 비율입니다. 짧은 막대부터 보면 교육 계획이 가장 급한 사람이 먼저 나옵니다. 표는 사람마다 필수·유효·만료·도래 과목 수를 나란히 놓습니다.": "One bar is one person and its length is the share of required courses that person holds valid today. Reading from the shortest bar shows who needs the next training first. The table puts the required, valid, expired and expiring counts side by side for each person.",
    "대상 인원": "people",
    "이수 기록": "completions",
    "도래": "soon",
    "사람별 유효율": "Validity by person",
    "필수 전부 유효": "all required valid",
    "일부 만료·도래": "some expired or soon",
    "절반 이하": "half or less",
    "대상자별 자격": "Qualification by person",
    "사번": "Staff",
    "성명": "Name",
    "유효": "Valid",
    # ── 04 할 일 ─────────────────────────────────────────────────
    "04 — 할 일": "04 — To do",
    "이번 분기에 채울 세 가지": "Three things to fill this quarter",
    "점수를 가장 많이 잃은 신호부터 정합니다. 만료는 다시 들으면 풀리고, 미이수는 다음 교육 일정에 넣으면 풀립니다. 도래(90일 안에 끝나는 자격)는 아직 실패가 아니지만, 지금 명단에 올려 두지 않으면 다음 분기에 만료로 바뀝니다.": "They start from the signal that lost the most. Expiry clears with a retake and a missing course clears on the next schedule. Expiring qualifications (ending within 90 days) are not failures yet, but left off the list they become expiries next quarter.",
    "확인 목록": "Checklist",
    # ── 05 보고서 ────────────────────────────────────────────────
    "05 — 보고서": "05 — Report",
    "숫자에 조건을 붙여": "Put the conditions next to the numbers",
    "문장마다 그 숫자가 나온 조건(대상 인원, 이수 기록 수, 적용한 규칙과 그 근거)을 함께 적습니다. 이 보고서는 교육을 대신 이수하지 않고, 교육 계획과 감사 자료에 올릴 근거만 남깁니다.": "Every sentence carries the conditions that produced the number — staff count, record count, the rules applied and their source. This report does not complete the training; it leaves the evidence for the training plan and an audit file.",
    "문장 복사": "Copy sentences",
    "Markdown 저장": "Save Markdown",
    "CSV 저장": "Save CSV",
    "인쇄 · PDF": "Print · PDF",
    # ── 06 기준 ──────────────────────────────────────────────────
    "06 — 기준": "06 — Rules",
    "무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
    "자격은 이수일과 유효기간으로 끝난다": "A qualification ends with its date and validity",
    "「개인정보 보호법」 제29조(개인정보 취급자의 교육), 「공공기록물 관리에 관한 법률」 시행령 제85조(기록물관리 전문요원의 보수교육), 「부패방지 및 국민권익위원회의 설치와 운영에 관한 법률」의 청렴 교육은 정해진 주기로 다시 이수하게 합니다. 이 도구는 이수일 + 유효기간(개월) 또는 적힌 만료일로 끝나는 날을 계산해, 오늘 기준으로 남았는지 봅니다. 만료까지 90일 안이면 ‘도래’로 따로 세어 아직 실패로 치지 않습니다.": "Article 29 of the Personal Information Protection Act (training for handlers), Article 85 of the Enforcement Decree of the Public Records Management Act (refresher training for records specialists), and the integrity-training duty under the Anti-Corruption and Civil Rights Commission Act all require retaking on a set cycle. This tool computes the end date from the completion date plus the validity in months, or from the expiry written in, and checks it against today. Within 90 days of expiry it is counted separately as “soon” and not yet treated as a failure.",
    "필수는 사람 모두에게 있다": "What is required applies to everyone",
    "대장에 ‘필수’로 적힌 과정은 대상자 전원이 들어야 하는 것으로 봅니다. 표시가 하나도 없으면 대장의 모든 과정을 필수로 봅니다. 과정 이름은 공백·가운뎃점·괄호와 ‘교육/과정’ 꼬리를 지우고 묶으므로, 표기가 조금 달라도 같은 과목으로 셉니다. 다시 이수한 기록이 있으면 가장 최근 것을 봅니다.": "A course marked required is read as needed by every person in the ledger. With no marking at all, every course in the ledger is read as required. Course names are matched after removing spaces, middle dots, brackets and the “training/course” tail, so slightly different spellings count as the same subject. When there is more than one completion, the latest is used.",
    "대장은 남지 않는다": "The ledger does not stay",
    "붙여넣은 대장은 브라우저 안에서만 읽고, 판정이 끝나면 아무것도 저장하지 않습니다. 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본은 모두 가상 기관의 가상 인물과 가상 이수 기록입니다.": "A pasted ledger is read in the browser only, and nothing is kept once the check ends. The report and CSV are created only when you save them. Every sample is an invented institution, invented people and invented records.",
    "이 도구는 대장에 적힌 값만 봅니다. 수료증이 실제로 발급됐는지, 교육이 기관의 인정 과정인지, 대체 과목으로 인정되는지, 대상자 명단이 완전한지는 확인하지 못합니다. 기관의 교육 규정이 이 기준과 다르면 기관 규정을 먼저 따르세요.": "This tool sees only the values written in the ledger. It cannot verify that a certificate was issued, that a course is recognised, that a substitute is accepted, or that the list of staff is complete. Where an institution's own training rules differ, follow those first.",
    # ── 바닥글 ───────────────────────────────────────────────────
    "법정교육·자격 이수 대장을 필수 이수·유효기간·재이수 시점·증빙·이수시간·대상자·이수일·필수 구분의 여덟 신호로 판정하고, 만료된 자격과 빈 과정을 행 번호로 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that judges a training and certification ledger on eight signals — required courses, validity, retake timing, evidence, hours, people, dates and designation — and points at expired qualifications and empty courses by row. It neither stores nor sends the ledger.",
    "바닥글 링크": "Footer links",
    "GitHub 저장소": "GitHub repository",
    "사용 안내": "User guide",
    "MIT 라이선스": "MIT licence",
    "만든 사람": "Made by",
    "© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Song Chang-gi · MIT License · no personal data (no server)",
    "버전": "Version",
    "· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
    "이 도구는 브라우저에서 대장을 셉니다. JavaScript를 켜 주세요.": "This tool counts the ledger in your browser. Please turn on JavaScript.",
    # ── 속성 ─────────────────────────────────────────────────────
    "표본 이수 대장 판정 요약": "Sample completion ledger verdict summary",
    "여덟 신호 가운데 넷": "Four of the eight signals",
    "심각도 필터": "Filter by severity",
}


def main() -> None:
    (ROOT / "data" / "i18n-ko-en.json").write_text(
        json.dumps(DICT, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    keys = [k for k in DICT if not k.startswith("__")]
    print(f"{len(keys)} keys written")


if __name__ == "__main__":
    main()
