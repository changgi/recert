#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Rota 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용.

실행: python3 scripts/make_og.py
"""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

FONT_SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
FONT_SANS_B = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothicBold.ttf"]
FONT_SERIF_B = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjoBold.ttf"]
FONT_MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (245, 242, 233)
CARD = (255, 253, 247)
INK = (22, 29, 47)
INK2 = (42, 51, 71)
MUT = (74, 83, 102)
FAINT = (95, 89, 76)
RULE = (215, 210, 196)
NAVY = (34, 48, 77)
SIGNAL = (161, 63, 38)
GREEN = (28, 92, 70)
AMBER = (125, 98, 8)
TRACK = (231, 226, 212)

NAME = "Recert"
KO_SUB = "교육 이수 유효성 판정 · training validity"
H1 = ("이 이수는", "아직 유효한가")
LEAD = ("필수 과정·유효기간·재이수 시점·증빙·이수시간을", "여덟 신호로 판정하고, 만료된 자격을 행 번호로 짚습니다.")
CARD_HEAD = "표본 · 한빛기록관 2026년"
SCORE = "59.7"
GRADE = "F"
NOTE = "8명 · 만료 2 · 지적 13건"


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


def sans(size):
    return _font(FONT_SANS, size)


def sans_b(size):
    return _font(FONT_SANS_B, size)


def serif_b(size):
    return _font(FONT_SERIF_B, size)


def mono(size):
    return _font(FONT_MONO, size)


SVG = (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Recert">\n'
    '<rect width="64" height="64" rx="13" fill="#22304d"/>\n'
    '<rect x="12" y="11" width="34" height="42" rx="4" fill="#f6f3e9"/>\n'
    '<rect x="18" y="19" width="22" height="3" rx="1.5" fill="#8a8f9c"/>\n'
    '<rect x="18" y="26" width="16" height="3" rx="1.5" fill="#8a8f9c"/>\n'
    '<circle cx="45" cy="42" r="11" fill="#a13f26"/>\n'
    '<path d="M39.5 42l3.6 3.6 7.6-7.6" stroke="#f6f3e9" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>\n'
    "</svg>\n"
)


def grid(d, s):
    """64 격자 안의 아이콘을 PNG 크기 s 로 그린다."""
    u = s / 64
    d.rounded_rectangle([0, 0, s - 1, s - 1], radius=int(13 * u), fill=NAVY)
    d.rounded_rectangle([12 * u, 11 * u, 46 * u, 53 * u], radius=max(1, int(4 * u)), fill=(246, 243, 233))
    d.rectangle([18 * u, 19 * u, 40 * u, 22 * u], fill=(138, 143, 156))
    d.rectangle([18 * u, 26 * u, 34 * u, 29 * u], fill=(138, 143, 156))
    d.ellipse([34 * u, 31 * u, 56 * u, 53 * u], fill=SIGNAL)
    w = max(2, int(3 * u))
    d.line([(39.5 * u, 42 * u), (43.1 * u, 45.6 * u), (50.7 * u, 38 * u)], fill=(246, 243, 233), width=w, joint="curve")


def icons() -> None:
    (ASSETS / "favicon.svg").write_text(SVG, encoding="utf-8")
    for size, name in [(32, "favicon-32.png"), (180, "apple-touch-icon.png"), (192, "icon-192.png"), (512, "icon-512.png")]:
        img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        grid(ImageDraw.Draw(img), size)
        img.save(ASSETS / name)


def og_card() -> None:
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for x in range(0, W, 40):
        d.line([x, 0, x, H], fill=(238, 234, 224), width=1)
    for y in range(0, H, 40):
        d.line([0, y, W, y], fill=(238, 234, 224), width=1)
    d.rectangle([0, 0, W, 10], fill=NAVY)

    d.rounded_rectangle([64, 54, 118, 108], radius=12, fill=NAVY)
    d.rounded_rectangle([76, 60, 102, 102], radius=3, fill=(246, 243, 233))
    d.rectangle([80, 68, 98, 71], fill=(150, 150, 150))
    d.rectangle([80, 75, 94, 78], fill=(150, 150, 150))
    d.ellipse([88, 80, 110, 102], fill=SIGNAL)
    d.line([(93, 91), (96.5, 94.5), (105, 86)], fill=(246, 243, 233), width=3)
    d.text((136, 50), NAME, font=serif_b(40), fill=INK)
    d.text((138, 106), KO_SUB, font=sans(17), fill=MUT)

    d.text((64, 168), H1[0], font=serif_b(52), fill=INK)
    d.text((64, 234), H1[1], font=serif_b(52), fill=INK)
    d.text((64, 330), LEAD[0], font=sans(21), fill=INK2)
    d.text((64, 364), LEAD[1], font=sans(21), fill=INK2)

    d.rounded_rectangle([742, 128, 1142, 512], radius=18, fill=CARD, outline=RULE, width=2)
    d.text((770, 152), CARD_HEAD, font=sans_b(19), fill=INK)
    d.rounded_rectangle([770, 188, 846, 266], radius=12, fill=(247, 230, 224), outline=SIGNAL, width=2)
    d.text((794, 206), GRADE, font=serif_b(40), fill=SIGNAL)
    d.text((866, 196), SCORE, font=serif_b(50), fill=NAVY)
    d.text((1004, 224), "/ 100", font=mono(21), fill=FAINT)

    bars = [0.92, 0.86, 0.05, 0.97, 0.96, 0.97, 0.97, 0.98]
    y = 288
    for num, ratio in enumerate(bars, start=1):
        d.text((770, y - 1), f"{num:02d}", font=mono(13), fill=MUT)
        L, R = 806, 1108
        d.rounded_rectangle([L, y, R, y + 13], radius=5, fill=TRACK)
        col = SIGNAL if ratio < 0.85 else GREEN
        if ratio > 0:
            d.rounded_rectangle([L, y, L + int((R - L) * ratio), y + 13], radius=5, fill=col)
        y += 21
    d.text((770, 474), NOTE, font=sans(15), fill=MUT)
    d.text((64, 536), "changgi.github.io/recert · MIT · no server", font=mono(19), fill=MUT)
    img.save(ROOT / "og.png")


if __name__ == "__main__":
    icons()
    og_card()
    print("icons + og.png written")
