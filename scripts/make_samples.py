#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Recert 표본 두 장(고칠 것투성이 / 갖춘)을 만든다. 가상 기관(한빛기록관)·가상 인물.

  python3 scripts/make_samples.py        → data/samples.js
"""
from __future__ import annotations

import copy
import datetime
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]

PEOPLE = [
    ("E-201", "김서연", "Kim Seoyeon"),
    ("E-202", "이도현", "Lee Dohyeon"),
    ("E-203", "박정우", "Park Jeongwoo"),
    ("E-204", "최민지", "Choi Minji"),
    ("E-205", "정하람", "Jeong Haram"),
    ("E-206", "한지훈", "Han Jihun"),
    ("E-207", "오세라", "Oh Sera"),
    ("E-208", "배준호", "Bae Junho"),
]
# 과정, 영문, 유효기간, 영문, 구분, 영문, 이수시간, 기관, 기관 영문
COURSES = [
    ("개인정보보호 교육", "Privacy protection", "12개월", "12 months", "필수", "Required", "2", "국가기록원", "National Archives of Korea"),
    ("기록물관리 교육", "Records management", "24개월", "24 months", "필수", "Required", "6", "국가기록원", "National Archives of Korea"),
    ("청렴 교육", "Integrity training", "12개월", "12 months", "필수", "Required", "1", "국민권익위원회", "Anti-Corruption Agency"),
    ("정보보안 교육", "Information security", "12개월", "12 months", "선택", "Optional", "2", "한국인터넷진흥원", "KISA"),
]
HEAD = {
    "ko": "사번,성명,과정,이수일,유효기간,필수,이수시간,증빙번호,기관,비고",
    "en": "staff,name,course,completed,validity,required,hours,evidence,org,note",
}
BASE = ["2026-05-10", "2025-06-16", "2026-04-01", "2026-06-20"]


def shift(date: str, days: int) -> str:
    y, m, d = (int(x) for x in date.split("-"))
    return (datetime.date(y, m, d) + datetime.timedelta(days=days)).isoformat()


def rows(lang: str) -> list[list[str]]:
    out = []
    n = 0
    for i, (pid, ko, en) in enumerate(PEOPLE):
        name = ko if lang == "ko" else en
        for j, c in enumerate(COURSES):
            n += 1
            out.append([
                pid, name,
                c[0] if lang == "ko" else c[1],
                shift(BASE[j], i),
                c[2] if lang == "ko" else c[3],
                c[4] if lang == "ko" else c[5],
                c[6],
                f"EVD-26-{n:04d}",
                c[7] if lang == "ko" else c[8],
                "",
            ])
    return out


def make_bad(base: list[list[str]]) -> list[list[str]]:
    """갖춘 대장에서 결함을 하나씩 심는다. 줄 순서는 사람 × 과정으로 고정돼 있다."""
    out = [list(r) for r in base]
    ids = [p[0] for p in PEOPLE]

    def get(pid: str, cj: int) -> list[str]:
        return out[ids.index(pid) * len(COURSES) + cj]

    # 1) 만료 — 김서연 개인정보(12개월)를 2025-11-10 으로
    get("E-201", 0)[3] = "2025-11-10"
    # 2) 만료 — 김서연 기록물관리(24개월)를 2024-11-01 으로
    get("E-201", 1)[3] = "2024-11-01"
    # 3) 필수 과정 누락 — 이도현 청렴 삭제
    drop = get("E-202", 2)
    # 4) 증빙번호 없음 — 박정우 기록물관리
    get("E-203", 1)[7] = ""
    # 5) 이수시간 0 — 한지훈 개인정보
    get("E-206", 0)[6] = "0"
    # 6) 도래(90일 이내) — 최민지 청렴
    get("E-204", 2)[3] = "2025-12-20"
    # 7) 재이수 지연 — 정하람 청렴(2024-09-01) + 2026-08-15 재이수
    old = get("E-205", 2)
    old[3] = "2024-09-01"
    retake = list(old)
    retake[3] = "2026-08-15"
    retake[7] = "EVD-26-9001"
    # 8) 필수 구분 없음 — 한지훈 기록물관리
    get("E-206", 1)[5] = ""
    # 9) 사번 없음 — 오세라 청렴
    get("E-207", 2)[0] = ""
    # 10) 미래 날짜 — 배준호 정보보안
    get("E-208", 3)[3] = "2027-03-01"
    # 11) 같은 날 중복 — 박정우 개인정보 한 줄 더
    dup = list(get("E-203", 0))
    dup[7] = "EVD-26-9002"
    # 12) 유효기간 없음 — 정하람 기록물관리
    get("E-205", 1)[4] = ""

    out = [r for r in out if r is not drop]
    out.append(retake)
    out.append(dup)
    return out


def main() -> None:
    payload = {}
    for lang in ("ko", "en"):
        base = rows(lang)
        bad = make_bad(copy.deepcopy(base))
        payload[lang] = {
            "bad": "\n".join([HEAD[lang]] + [",".join(r) for r in bad]),
            "clean": "\n".join([HEAD[lang]] + [",".join(r) for r in base]),
        }

    js = "/*!\n * samples.js — Recert 표본 이수 대장. 한빛기록관의 가상 인물과 가상 이수 기록이다.\n */\n"
    js += "const KO = " + json.dumps(payload["ko"], ensure_ascii=False, indent=2) + ";\n\n"
    js += "const EN = " + json.dumps(payload["en"], ensure_ascii=False, indent=2) + ";\n\n"
    js += "export function sample(kind, lang = \"ko\") {\n  const box = lang === \"en\" ? EN : KO;\n  return box[kind] || box.bad;\n}\n\n"
    js += "export const SAMPLES = { ko: KO, en: EN };\n"
    (ROOT / "data" / "samples.js").write_text(js, encoding="utf-8")
    print("data/samples.js written — bad %d rows · clean %d rows" % (
        len(payload["ko"]["bad"].split("\n")) - 1, len(payload["ko"]["clean"].split("\n")) - 1))


if __name__ == "__main__":
    main()
