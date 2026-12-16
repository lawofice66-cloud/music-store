#!/usr/bin/env python3
"""
Zero-dependency PDF 1.4 generator for FALLEN75 Official Licenses 2026.
Outputs identical 8-page English black & gold PDFs to:
  - /public/FALLEN75_Official_Licenses_2026.pdf
  - /public/licenses.pdf
Rules enforced:
  - 8 pages, black & gold design, Licensor: FALLEN75 only (zero AZZOULA anywhere)
  - Consistent 2026 pricing: Released $2, Acapella $5, Unreleased $15,
    Instrumental $30, Stems + MIDI Pack $50, Pack of 10 $60, Lifetime $100, Exclusive $500
  - Lifetime $100 = UNLIMITED - NO REMOVAL (track REMAINS on sale on fallen75.com)
  - Exclusive $500 = WITH REMOVAL (removed from fallen75.com within 24 hours)
  - Round vector stamp "FALLEN75 2026 TOUS DROITS RESERVE" + cursive "AZL" signature
"""
import math
import os
import shutil

PAGE_W = 595.28  # A4 portrait width (pt)
PAGE_H = 841.89  # A4 portrait height (pt)
MARGIN = 44.0
CONTENT_W = PAGE_W - 2 * MARGIN

# Palette (0..1 RGB)
BLACK = (0.06, 0.06, 0.07)
DARK_BAR = (0.09, 0.09, 0.11)
CHARCOAL = (0.20, 0.20, 0.22)
MUTED = (0.42, 0.42, 0.45)
GOLD = (0.71, 0.58, 0.29)       # #B59449
GOLD_BRIGHT = (0.85, 0.70, 0.36)
GOLD_LIGHT = (0.98, 0.96, 0.91) # #FBF7EE
GOLD_BOX = (0.99, 0.97, 0.92)
WHITE = (1.0, 1.0, 1.0)
LINE_GRAY = (0.86, 0.84, 0.78)


def pdf_escape(text: str) -> str:
    """Encode Unicode string into WinAnsi (cp1252) PDF literal string."""
    replacements = {
        "\u2014": "-",
        "\u2013": "-",
        "\u2019": "'",
        "\u2018": "'",
        "\u201c": '"',
        "\u201d": '"',
        "\u2022": "\x95",
    }
    raw_bytes = bytearray()
    for ch in text:
        try:
            raw_bytes.extend(ch.encode("cp1252"))
        except UnicodeEncodeError:
            fb = replacements.get(ch, "?")
            raw_bytes.extend(fb.encode("cp1252", errors="replace"))
    out = []
    for b in raw_bytes:
        if b in (0x28, 0x29, 0x5C):
            out.append("\\" + chr(b))
        elif 0x20 <= b <= 0x7E:
            out.append(chr(b))
        else:
            out.append(f"\\{b:03o}")
    return "(" + "".join(out) + ")"


def estimate_width(text: str, font_size: float, bold: bool = False) -> float:
    scale = 1.04 if bold else 1.0
    total = 0.0
    for ch in text:
        if ch in "ilI1.,;:'!| ":
            w = 0.28
        elif ch in "fjrt()-[]/":
            w = 0.35
        elif ch in "mwMW@%":
            w = 0.82
        elif ch.isupper():
            w = 0.67
        elif ch.isdigit() or ch in "$":
            w = 0.56
        else:
            w = 0.52
        total += w * font_size * scale
    return total


def wrap_text(text: str, max_w: float, font_size: float, bold: bool = False) -> list[str]:
    words = text.split(" ")
    lines: list[str] = []
    current = ""
    for w in words:
        candidate = f"{current} {w}".strip() if current else w
        if estimate_width(candidate, font_size, bold) <= max_w or not current:
            current = candidate
        else:
            lines.append(current)
            current = w
    if current:
        lines.append(current)
    return lines


class PageCanvas:
    def __init__(self, page_num: int, total_pages: int = 8):
        self.page_num = page_num
        self.total_pages = total_pages
        self.ops: list[str] = []
        self._draw_chrome()

    def _rgb_fill(self, c):
        self.ops.append(f"{c[0]:.3f} {c[1]:.3f} {c[2]:.3f} rg")

    def _rgb_stroke(self, c):
        self.ops.append(f"{c[0]:.3f} {c[1]:.3f} {c[2]:.3f} RG")

    def line(self, x1, y1, x2, y2, color=GOLD, width=0.8):
        self.ops.append(f"q {width:.2f} w")
        self._rgb_stroke(color)
        self.ops.append(f"{x1:.2f} {y1:.2f} m {x2:.2f} {y2:.2f} l S Q")

    def rect(self, x, y, w, h, fill=None, stroke=None, stroke_w=0.8):
        self.ops.append("q")
        if fill is not None:
            self._rgb_fill(fill)
        if stroke is not None:
            self.ops.append(f"{stroke_w:.2f} w")
            self._rgb_stroke(stroke)
        op = "B" if (fill is not None and stroke is not None) else ("f" if fill is not None else "S")
        self.ops.append(f"{x:.2f} {y:.2f} {w:.2f} {h:.2f} re {op} Q")

    def circle(self, cx, cy, r, fill=None, stroke=GOLD, stroke_w=1.2):
        k = 0.5522847498 * r
        self.ops.append("q")
        if fill is not None:
            self._rgb_fill(fill)
        if stroke is not None:
            self.ops.append(f"{stroke_w:.2f} w")
            self._rgb_stroke(stroke)
        self.ops.append(f"{cx + r:.2f} {cy:.2f} m")
        self.ops.append(f"{cx + r:.2f} {cy + k:.2f} {cx + k:.2f} {cy + r:.2f} {cx:.2f} {cy + r:.2f} c")
        self.ops.append(f"{cx - k:.2f} {cy + r:.2f} {cx - r:.2f} {cy + k:.2f} {cx - r:.2f} {cy:.2f} c")
        self.ops.append(f"{cx - r:.2f} {cy - k:.2f} {cx - k:.2f} {cy - r:.2f} {cx:.2f} {cy - r:.2f} c")
        self.ops.append(f"{cx + k:.2f} {cy - r:.2f} {cx + r:.2f} {cy - k:.2f} {cx + r:.2f} {cy:.2f} c")
        op = "B" if (fill is not None and stroke is not None) else ("f" if fill is not None else "S")
        self.ops.append(f"{op} Q")

    def text(self, x, y, s: str, size=10.0, font="F1", color=BLACK, align="left"):
        bold = font in ("F2", "F4")
        if align == "center":
            x = x - estimate_width(s, size, bold) / 2.0
        elif align == "right":
            x = x - estimate_width(s, size, bold)
        self.ops.append("q BT")
        self._rgb_fill(color)
        self.ops.append(f"/{font} {size:.2f} Tf")
        self.ops.append(f"1 0 0 1 {x:.2f} {y:.2f} Tm")
        self.ops.append(f"{pdf_escape(s)} Tj ET Q")

    def text_rotated(self, cx, cy, angle_rad: float, s: str, size=8.0, font="F2", color=BLACK):
        c = math.cos(angle_rad)
        sn = math.sin(angle_rad)
        w = estimate_width(s, size, bold=(font in ("F2", "F4")))
        tx = cx - (w / 2.0) * c
        ty = cy - (w / 2.0) * sn
        self.ops.append("q BT")
        self._rgb_fill(color)
        self.ops.append(f"/{font} {size:.2f} Tf")
        self.ops.append(f"{c:.4f} {sn:.4f} {-sn:.4f} {c:.4f} {tx:.2f} {ty:.2f} Tm")
        self.ops.append(f"{pdf_escape(s)} Tj ET Q")

    def paragraph(self, x, y, text: str, max_w: float, size=9.3, leading=13.2, font="F1", color=CHARCOAL, align="left") -> float:
        bold = font in ("F2", "F4")
        lines = wrap_text(text, max_w, size, bold)
        cur_y = y
        for ln in lines:
            self.text(x, cur_y, ln, size=size, font=font, color=color, align=align)
            cur_y -= leading
        return cur_y

    def bullet_list(self, x, y, items: list[str], max_w: float, size=9.0, leading=12.8, color=CHARCOAL) -> float:
        cur_y = y
        for item in items:
            self.text(x, cur_y, "-", size=size, font="F2", color=GOLD)
            cur_y = self.paragraph(x + 11, cur_y, item, max_w - 11, size=size, leading=leading, font="F1", color=color)
            cur_y -= 2.2
        return cur_y

    def section_heading(self, y, title: str) -> float:
        self.text(MARGIN, y, title, size=10.2, font="F2", color=BLACK)
        self.line(MARGIN, y - 4, PAGE_W - MARGIN, y - 4, color=GOLD, width=0.8)
        return y - 16.5

    def _draw_chrome(self):
        self.rect(0, 0, PAGE_W, PAGE_H, fill=WHITE)
        # Top header
        self.text(MARGIN, PAGE_H - 28, "FALLEN75", size=8.5, font="F2", color=BLACK)
        self.text(MARGIN + 52, PAGE_H - 28, "/  OFFICIAL LICENSES 2026", size=8.0, font="F1", color=GOLD)
        self.text(PAGE_W - MARGIN, PAGE_H - 28, "fallen75.com", size=8.0, font="F1", color=MUTED, align="right")
        self.line(MARGIN, PAGE_H - 36, PAGE_W - MARGIN, PAGE_H - 36, color=GOLD, width=0.9)

        # Bottom footer (FALLEN75 only)
        self.line(MARGIN, 44, PAGE_W - MARGIN, 44, color=GOLD, width=0.9)
        self.text(MARGIN, 29, "FALLEN75  -  2026 TOUS DROITS RESERVE  -  OFFICIAL LICENSES", size=7.4, font="F1", color=MUTED)
        self.text(PAGE_W - MARGIN, 29, f"PAGE {self.page_num} / {self.total_pages}", size=8.0, font="F2", color=GOLD, align="right")

    def draw_signature_block(self, y: float):
        box_h = 64
        self.rect(MARGIN, y - box_h, CONTENT_W, box_h, fill=GOLD_LIGHT, stroke=GOLD, stroke_w=0.9)
        self.text(MARGIN + 14, y - 19, "LICENSOR:", size=8.0, font="F2", color=GOLD)
        self.text(MARGIN + 68, y - 19, "FALLEN75 (https://fallen75.com)", size=9.0, font="F2", color=BLACK)
        self.text(MARGIN + 14, y - 35, "SIGNED:", size=8.0, font="F2", color=GOLD)
        self.text(MARGIN + 68, y - 35, "AZL", size=11.5, font="F4", color=BLACK)
        self.line(MARGIN + 66, y - 39, MARGIN + 122, y - 39, color=GOLD, width=0.8)
        self.text(MARGIN + 14, y - 51, "STATUS:", size=8.0, font="F2", color=GOLD)
        self.text(MARGIN + 68, y - 51, "Official 2026 License Agreement - Valid Worldwide", size=8.3, font="F1", color=CHARCOAL)

        self.text(PAGE_W - MARGIN - 14, y - 19, "YEAR: 2026", size=8.4, font="F2", color=BLACK, align="right")
        self.text(PAGE_W - MARGIN - 14, y - 35, "CONTACT: contact@fallen75.com", size=8.0, font="F1", color=CHARCOAL, align="right")
        self.text(PAGE_W - MARGIN - 14, y - 51, "FALLEN75 2026 TOUS DROITS RESERVE", size=7.2, font="F2", color=GOLD, align="right")

    def draw_round_stamp(self, cx: float, cy: float, radius: float = 56.0):
        """Compact circular gold + black official stamp: FALLEN75 2026 TOUS DROITS RESERVE + AZL cursive signature."""
        s = radius / 92.0
        k = radius / 56.0
        self.circle(cx, cy, radius, fill=GOLD_BOX, stroke=GOLD, stroke_w=1.8 * k)
        self.circle(cx, cy, radius - 3.0 * k, fill=None, stroke=BLACK, stroke_w=0.7 * k)
        inner_r = radius - 14.0 * k
        self.circle(cx, cy, inner_r, fill=WHITE, stroke=GOLD, stroke_w=1.1 * k)
        self.circle(cx, cy, inner_r - 2.2 * k, fill=None, stroke=GOLD, stroke_w=0.5 * k)

        ring_text = "FALLEN75 2026 TOUS DROITS RESERVE  *  "
        text_r = radius - 8.8 * k
        n = len(ring_text)
        start_angle = math.radians(160.0)
        step = (2.0 * math.pi) / n
        for i, ch in enumerate(ring_text):
            theta = start_angle - i * step
            px = cx + text_r * math.cos(theta)
            py = cy + text_r * math.sin(theta)
            rot = theta - math.pi / 2.0
            if ch != " ":
                self.text_rotated(px, py, rot, ch, size=5.4 * k, font="F2", color=BLACK)

        self.text(cx, cy + 17.6 * k, "OFFICIAL SEAL", size=4.8 * k, font="F2", color=GOLD, align="center")
        self.text(cx, cy + 9.2 * k, "FALLEN75", size=8.4 * k, font="F2", color=BLACK, align="center")
        self.line(cx - 22.0 * k, cy + 5.8 * k, cx + 22.0 * k, cy + 5.8 * k, color=GOLD, width=0.65 * k)

        # Cursive handwritten vector signature "AZL" scaled proportionally
        self.ops.append(f"q {max(1.2, 2.2 * s):.2f} w 1 J 1 j")
        self._rgb_stroke(BLACK)
        # A
        self.ops.append(
            f"{cx - 32*s:.2f} {cy - 18*s:.2f} m "
            f"{cx - 24*s:.2f} {cy + 2*s:.2f} {cx - 18*s:.2f} {cy + 4*s:.2f} {cx - 14*s:.2f} {cy - 17*s:.2f} c S"
        )
        self.ops.append(f"{cx - 29*s:.2f} {cy - 9*s:.2f} m {cx - 12*s:.2f} {cy - 7*s:.2f} l S")
        # Z
        self.ops.append(
            f"{cx - 8*s:.2f} {cy - 2*s:.2f} m {cx + 8*s:.2f} {cy - 1*s:.2f} l "
            f"{cx - 7*s:.2f} {cy - 17*s:.2f} l {cx + 10*s:.2f} {cy - 16*s:.2f} l S"
        )
        # L
        self.ops.append(f"{cx + 15*s:.2f} {cy + 2*s:.2f} m {cx + 13*s:.2f} {cy - 16*s:.2f} l {cx + 28*s:.2f} {cy - 16*s:.2f} l S")
        # Gold underline flourish
        self._rgb_stroke(GOLD)
        self.ops.append(f"{0.9 * k:.2f} w")
        self.ops.append(
            f"{cx - 36*s:.2f} {cy - 23*s:.2f} m "
            f"{cx - 5*s:.2f} {cy - 27*s:.2f} {cx + 16*s:.2f} {cy - 21*s:.2f} {cx + 36*s:.2f} {cy - 24*s:.2f} c S"
        )
        self.ops.append("Q")

        self.text(cx, cy - 23.5 * k, "SIGNATURE: AZL", size=4.6 * k, font="F2", color=GOLD, align="center")
        self.text(cx, cy - 30.5 * k, "2026", size=5.2 * k, font="F2", color=BLACK, align="center")

    def content_stream(self) -> bytes:
        return ("\n".join(self.ops) + "\n").encode("latin1")


def build_pages() -> list[PageCanvas]:
    pages: list[PageCanvas] = []

    # =========================================================================
    # PAGE 1: COVER + 8-TIER LICENSE SUMMARY TABLE + COMMON RULES + CONTACT
    # =========================================================================
    p1 = PageCanvas(1, 8)

    card_top = PAGE_H - 46
    card_h = 92
    p1.rect(MARGIN, card_top - card_h, CONTENT_W, card_h, fill=BLACK, stroke=GOLD, stroke_w=2.0)
    p1.rect(MARGIN + 5, card_top - card_h + 5, CONTENT_W - 10, card_h - 10, fill=None, stroke=GOLD, stroke_w=0.6)
    p1.text(PAGE_W / 2, card_top - 27, "FALLEN75", size=21.5, font="F2", color=GOLD_BRIGHT, align="center")
    p1.text(PAGE_W / 2, card_top - 44, "OFFICIAL LICENSES  -  2026", size=11.2, font="F2", color=WHITE, align="center")
    p1.line(PAGE_W / 2 - 70, card_top - 52, PAGE_W / 2 + 70, card_top - 52, color=GOLD, width=0.9)
    p1.text(
        PAGE_W / 2,
        card_top - 66,
        "Official English Licensing Terms for fallen75.com & Creem Digital Delivery",
        size=8.8,
        font="F1",
        color=(0.88, 0.86, 0.80),
        align="center",
    )
    p1.text(
        PAGE_W / 2,
        card_top - 80,
        "Read-Only Official Reference  -  Valid Worldwide  -  Licensor: FALLEN75",
        size=7.7,
        font="F1",
        color=GOLD_BRIGHT,
        align="center",
    )

    # 8-Tier License Summary Table
    y = card_top - card_h - 14
    y = p1.section_heading(y, "LICENSE SUMMARY - 2026 OFFICIAL PRICING (8 TIERS)")

    col_x = [MARGIN, MARGIN + 92, MARGIN + 146, MARGIN + 298]
    row_h = 19.0

    p1.rect(MARGIN, y - row_h, CONTENT_W, row_h, fill=DARK_BAR, stroke=GOLD, stroke_w=0.8)
    headers = ["LICENSE TIER", "PRICE", "FORMAT / CONTENT", "KEY RIGHTS & TERMS"]
    for i, h in enumerate(headers):
        p1.text(col_x[i] + 6, y - 12.8, h, size=7.4, font="F2", color=GOLD_BRIGHT)
    y -= row_h

    rows = [
        ("RELEASED", "$2.00", "MP3 (320kbps) - Listening", "Social media & platform monetization. Non-commercial."),
        ("ACAPELLA", "$5.00", "WAV - Vocals Only", "Remixes with credit Prod. FALLEN75. Non-exclusive."),
        ("UNRELEASED", "$15.00", "WAV 24-bit - Full Song", "Listening & recording. Non-exclusive."),
        ("INSTRUMENTAL", "$30.00", "WAV Stereo - 1 Mixed File", "Record vocals over beat. Stems not included."),
        ("STEMS + MIDI", "$50.00", "10 Stems WAV + MIDI + Inst.", "Custom mix, streaming & socials. Credit required."),
        ("PACK OF 10", "$60.00", "10 Unreleased Titles (WAV)", "Pre-selected list (custom pick via email)."),
        ("LIFETIME", "$100.00", "WAV 24-bit + MP3 - Unlimited", "Unlimited lifetime use. Track REMAINS on sale."),
        ("EXCLUSIVE", "$500.00", "WAV 24-bit + MP3 - Removal", "Removed from fallen75.com within 24h. Sole user."),
    ]
    for idx, r in enumerate(rows):
        is_special = idx >= 6
        bg = (0.98, 0.94, 0.83) if idx == 7 else ((0.99, 0.96, 0.88) if idx == 6 else (GOLD_LIGHT if idx % 2 == 0 else WHITE))
        p1.rect(MARGIN, y - row_h, CONTENT_W, row_h, fill=bg, stroke=GOLD if is_special else LINE_GRAY, stroke_w=0.9 if is_special else 0.5)
        p1.text(col_x[0] + 6, y - 12.8, r[0], size=7.5, font="F2", color=BLACK)
        p1.text(col_x[1] + 6, y - 12.8, r[1], size=8.0, font="F2", color=BLACK if is_special else GOLD)
        p1.text(col_x[2] + 6, y - 12.8, r[2], size=7.1, font="F1", color=CHARCOAL)
        p1.text(col_x[3] + 6, y - 12.8, r[3], size=7.0, font="F2" if is_special else "F1", color=BLACK if is_special else CHARCOAL)
        y -= row_h

    # Common Rules
    y -= 13
    y = p1.section_heading(y, "COMMON RULES FOR ALL LICENSES")
    y = p1.bullet_list(
        MARGIN,
        y,
        [
            "Non-Exclusivity: Released ($2), Acapella ($5), Unreleased ($15), Instrumental ($30), Stems + MIDI Pack ($50), and Pack of 10 ($60) are non-exclusive licenses, unless upgraded to Lifetime ($100) or Exclusive ($500).",
            "ORIGIN & COMMERCIAL RIGHTS: All FALLEN75 productions are created under a Suno Pro subscription, with full commercial rights held by FALLEN75. Suno Pro payment receipts are available upon request at contact@fallen75.com.",
            "CREDIT: Mandatory credit for Released $2, Acapella $5, Unreleased $15, Instrumental $30, Stems + MIDI Pack $50, and Pack of 10 $60: Prod. FALLEN75 / Beat by FALLEN75 / Music by FALLEN75, to be placed in the video or song description. Example: Prod. FALLEN75 - fallen75.com. For Lifetime $100 and Exclusive $500: Credit recommended, but not mandatory.",
            "Lifetime ($100) vs. Exclusive ($500): Under Lifetime ($100), the track REMAINS on sale on fallen75.com for other customers. Under Exclusive ($500), the track is permanently removed from fallen75.com within 24 hours after payment and Creem Order ID verification.",
            "Copyright & Final Delivery: Copyright of every beat and composition remains with FALLEN75 (no reselling as-is or claiming authorship). All digital audio deliveries are final once download links are generated via Creem on fallen75.com.",
        ],
        CONTENT_W,
        size=7.9,
        leading=10.8,
    )

    # Official Contact & Delivery Box
    y -= 5
    box_h = 52
    p1.rect(MARGIN, y - box_h, CONTENT_W, box_h, fill=DARK_BAR, stroke=GOLD, stroke_w=1.1)
    p1.text(MARGIN + 14, y - 15, "OFFICIAL CONTACT & DELIVERY", size=8.4, font="F2", color=GOLD_BRIGHT)
    p1.text(MARGIN + 14, y - 29, "Storefront: https://fallen75.com   |   Email: contact@fallen75.com", size=8.0, font="F1", color=WHITE)
    p1.text(
        MARGIN + 14,
        y - 42,
        "For Pack of 10 ($60) tracklist selection or Exclusive ($500) removal confirmation, email contact@fallen75.com.",
        size=7.5,
        font="F1",
        color=(0.88, 0.86, 0.80),
    )

    pages.append(p1)

    # =========================================================================
    # PAGE 2: LICENSE 1 — RELEASED ($2.00) & LICENSE 2 — ACAPELLA ($5.00)
    # =========================================================================
    p2 = PageCanvas(2, 8)
    y = PAGE_H - 60

    # LICENSE 1: RELEASED $2
    p2.text(MARGIN, y, "LICENSE 1  -  RELEASED", size=14.5, font="F2", color=BLACK)
    y -= 13
    bar_h = 26
    p2.rect(MARGIN, y - bar_h, CONTENT_W, bar_h, fill=DARK_BAR, stroke=GOLD, stroke_w=1.0)
    p2.text(MARGIN + 12, y - 16, "PRICE: $2.00 USD", size=9.2, font="F2", color=GOLD_BRIGHT)
    p2.text(MARGIN + 135, y - 16, "LICENSE NO.: F75-REL-2026", size=8.8, font="F2", color=WHITE)
    p2.text(PAGE_W - MARGIN - 12, y - 16, "MP3 (320kbps) - Listening - Non-Commercial", size=8.0, font="F2", color=GOLD_BRIGHT, align="right")
    y -= bar_h + 15

    y = p2.section_heading(y, "1. FORMAT & PERMITTED USES (SOCIAL MEDIA & PLATFORM MONETIZATION)")
    y = p2.bullet_list(
        MARGIN,
        y,
        [
            "Format: MP3 (320kbps) - For listening - Non-commercial.",
            "Permitted Social Media Use: Allowed on TikTok, Instagram, Facebook, and YouTube Shorts in your videos, clips, and stories, with credit \"Prod. FALLEN75\".",
            "Platform Monetization: Platform-native monetization (TikTok Creator Fund, YouTube Shorts revenue sharing) is explicitly permitted under this $2.00 license.",
            "Personal Playback: Unlimited personal listening across all your personal devices.",
        ],
        CONTENT_W,
        size=8.8,
        leading=12.4,
    )

    y -= 6
    y = p2.section_heading(y, "2. PROHIBITED USES & RESTRICTIONS")
    y = p2.bullet_list(
        MARGIN,
        y,
        [
            "Strictly Prohibited: Commercial music distribution on Spotify, Apple Music, Deezer, or Tidal.",
            "Strictly Prohibited: YouTube Content ID registration, TV commercials/advertising, cinema, radio broadcast, and video game synchronization.",
            "Non-Exclusive: Remains non-exclusive unless upgraded to Lifetime ($100) or Exclusive ($500). No resale or redistribution of the MP3 file.",
        ],
        CONTENT_W,
        size=8.8,
        leading=12.4,
    )

    # LICENSE 2: ACAPELLA $5
    y -= 16
    p2.text(MARGIN, y, "LICENSE 2  -  ACAPELLA", size=14.5, font="F2", color=BLACK)
    y -= 13
    p2.rect(MARGIN, y - bar_h, CONTENT_W, bar_h, fill=DARK_BAR, stroke=GOLD, stroke_w=1.0)
    p2.text(MARGIN + 12, y - 16, "PRICE: $5.00 USD", size=9.2, font="F2", color=GOLD_BRIGHT)
    p2.text(MARGIN + 135, y - 16, "LICENSE NO.: F75-ACAP-2026", size=8.8, font="F2", color=WHITE)
    p2.text(PAGE_W - MARGIN - 12, y - 16, "FORMAT: WAV (VOCALS ONLY)", size=8.2, font="F2", color=GOLD_BRIGHT, align="right")
    y -= bar_h + 15

    y = p2.section_heading(y, "1. FORMAT, REMIX RIGHTS & RESTRICTIONS")
    y = p2.bullet_list(
        MARGIN,
        y,
        [
            "Format: Studio WAV file containing vocals only (isolated Acapella vocal track).",
            "Permitted Uses: Licensed for remixes, DJ edits, mashups, and vocal production with mandatory credit \"Prod. FALLEN75\".",
            "Non-Exclusive & Copyright: Non-exclusive license unless upgraded to Lifetime ($100) or Exclusive ($500). Copyright remains with FALLEN75. Do not resell or redistribute the raw Acapella WAV file as-is.",
        ],
        CONTENT_W,
        size=8.8,
        leading=12.4,
    )

    p2.draw_signature_block(128)
    pages.append(p2)

    # =========================================================================
    # PAGE 3: LICENSE 3 — UNRELEASED ($15.00) — WAV 24-BIT
    # =========================================================================
    p3 = PageCanvas(3, 8)
    y = PAGE_H - 62
    p3.text(MARGIN, y, "LICENSE 3  -  UNRELEASED", size=15.0, font="F2", color=BLACK)
    y -= 14
    bar_h = 28
    p3.rect(MARGIN, y - bar_h, CONTENT_W, bar_h, fill=DARK_BAR, stroke=GOLD, stroke_w=1.0)
    p3.text(MARGIN + 12, y - 17, "PRICE: $15.00 USD", size=9.5, font="F2", color=GOLD_BRIGHT)
    p3.text(MARGIN + 145, y - 17, "LICENSE NO.: F75-UNREL-2026", size=9.0, font="F2", color=WHITE)
    p3.text(PAGE_W - MARGIN - 12, y - 17, "FORMAT: WAV 24-BIT (FULL UNRELEASED SONG)", size=8.0, font="F2", color=GOLD_BRIGHT, align="right")
    y -= bar_h + 20

    unreleased_sections = [
        (
            "1. GRANT OF LICENSE & FORMAT",
            [
                "Upon payment of $15.00 USD on fallen75.com, Licensor (FALLEN75) grants Buyer a non-exclusive license for 1 full Unreleased song delivered in studio-grade uncompressed WAV 24-bit format.",
                "Licensed for both high-resolution listening and studio recording, with mandatory producer credit \"Prod. FALLEN75\".",
            ],
        ),
        (
            "2. PERMITTED USES",
            [
                "Personal listening in full 24-bit studio fidelity across all devices.",
                "Recording sessions, vocal demos, social media content (TikTok, Instagram, Facebook, YouTube), live showcases, and non-exclusive independent projects with credit \"Prod. FALLEN75\".",
            ],
        ),
        (
            "3. NON-EXCLUSIVITY & UPGRADE OPTIONS",
            [
                "This $15.00 Unreleased license is strictly non-exclusive, unless upgraded to Lifetime ($100) or Exclusive ($500).",
                "The song remains listed on fallen75.com and may be licensed to other buyers.",
                "For unlimited lifetime usage rights (streams, videos, live shows, sync, radio) while the track remains on sale, upgrade to Lifetime ($100). For permanent removal from fallen75.com within 24 hours, upgrade to Exclusive ($500).",
            ],
        ),
        (
            "4. COPYRIGHT & RESTRICTIONS",
            [
                "Full copyright remains with FALLEN75. Buyer may not register the unmodified track in Content ID, resell the WAV file as-is, or claim authorship of the beat or composition.",
            ],
        ),
        (
            "5. DELIVERY & GENERAL TERMS",
            [
                "Instant checkout and delivery via Creem on fallen75.com. All digital audio deliveries are final once download links are generated. Support: contact@fallen75.com.",
            ],
        ),
    ]
    for heading, bullets in unreleased_sections:
        y = p3.section_heading(y, heading)
        y = p3.bullet_list(MARGIN, y, bullets, CONTENT_W, size=9.0, leading=12.8)
        y -= 9

    p3.draw_signature_block(130)
    pages.append(p3)

    # =========================================================================
    # PAGE 4: LICENSE 4 — INSTRUMENTAL ($30.00) & LICENSE 5 — PACK OF 10 ($60.00)
    # =========================================================================
    p4 = PageCanvas(4, 8)
    y = PAGE_H - 60

    # LICENSE 4: INSTRUMENTAL $30
    p4.text(MARGIN, y, "LICENSE 4  -  INSTRUMENTAL", size=14.5, font="F2", color=BLACK)
    y -= 13
    bar_h = 26
    p4.rect(MARGIN, y - bar_h, CONTENT_W, bar_h, fill=DARK_BAR, stroke=GOLD, stroke_w=1.0)
    p4.text(MARGIN + 12, y - 16, "PRICE: $30.00 USD", size=9.2, font="F2", color=GOLD_BRIGHT)
    p4.text(MARGIN + 135, y - 16, "LICENSE NO.: F75-INST-2026", size=8.8, font="F2", color=WHITE)
    p4.text(PAGE_W - MARGIN - 12, y - 16, "WAV STEREO (1 MIXED FILE - NO STEMS)", size=8.0, font="F2", color=GOLD_BRIGHT, align="right")
    y -= bar_h + 15

    y = p4.section_heading(y, "1. STEREO WAV FORMAT & TRACKOUT / STEMS PACK OPTION")
    y = p4.bullet_list(
        MARGIN,
        y,
        [
            "Format Included: 1 single stereo WAV file, fully mixed together, ready for you to record your vocals over it. Separated track stems are NOT included in this $30.00 license.",
            "Need the 10 Separated Stems? If you want the 10 separated instrument tracks (Trackout / Stems Pack), please contact contact@fallen75.com.",
            "Permitted Uses & Credit: Record your vocals over the stereo instrumental for demos, social media, live performances, and non-exclusive releases with credit \"Prod. FALLEN75\".",
            "Non-Exclusive & Copyright: Non-exclusive unless upgraded to Lifetime ($100) or Exclusive ($500). Copyright remains with FALLEN75; buyer may not resell the beat as-is or claim authorship of the beat.",
        ],
        CONTENT_W,
        size=8.8,
        leading=12.4,
    )

    # LICENSE 5: PACK OF 10 $60
    y -= 18
    p4.text(MARGIN, y, "LICENSE 5  -  PACK OF 10 (10 UNRELEASED TITLES)", size=14.5, font="F2", color=BLACK)
    y -= 13
    p4.rect(MARGIN, y - bar_h, CONTENT_W, bar_h, fill=DARK_BAR, stroke=GOLD, stroke_w=1.0)
    p4.text(MARGIN + 12, y - 16, "PRICE: $60.00 USD", size=9.2, font="F2", color=GOLD_BRIGHT)
    p4.text(MARGIN + 135, y - 16, "LICENSE NO.: F75-PACK10-2026", size=8.8, font="F2", color=WHITE)
    p4.text(PAGE_W - MARGIN - 12, y - 16, "10 UNRELEASED WAV 24-BIT TITLES", size=8.0, font="F2", color=GOLD_BRIGHT, align="right")
    y -= bar_h + 15

    y = p4.section_heading(y, "1. BUNDLE CONTENTS, CUSTOM SELECTION & RIGHTS")
    y = p4.bullet_list(
        MARGIN,
        y,
        [
            "Bundle Contents: 10 Unreleased titles (WAV 24-bit) delivered from a curated pre-selected list for $60.00 ($6.00 per track instead of $15.00 individually).",
            "Custom Title Selection: If you prefer to choose your own 10 Unreleased titles instead of the pre-selected list, email your chosen track titles and Creem Order ID to contact@fallen75.com.",
            "Permitted Uses & Credit: Same non-exclusive listening and recording rights as the Unreleased ($15) tier, with credit \"Prod. FALLEN75\".",
            "Non-Exclusive & Upgrades: All 10 titles remain non-exclusive unless any individual title is upgraded to Lifetime ($100) or Exclusive ($500). All digital audio deliveries are final once download links are generated.",
        ],
        CONTENT_W,
        size=8.8,
        leading=12.4,
    )

    p4.draw_signature_block(128)
    pages.append(p4)

    # =========================================================================
    # PAGE 5: LICENSE 6 — LIFETIME ($100.00) — UNLIMITED — NO REMOVAL
    # =========================================================================
    p5 = PageCanvas(5, 8)
    y = PAGE_H - 62
    p5.text(MARGIN, y, "LICENSE 6  -  LIFETIME (UNLIMITED - NO REMOVAL)", size=14.6, font="F2", color=BLACK)
    y -= 14
    bar_h = 28
    p5.rect(MARGIN, y - bar_h, CONTENT_W, bar_h, fill=DARK_BAR, stroke=GOLD, stroke_w=1.2)
    p5.text(MARGIN + 12, y - 17, "PRICE: $100.00 USD", size=9.6, font="F2", color=GOLD_BRIGHT)
    p5.text(MARGIN + 145, y - 17, "LICENSE NO.: F75-LIFE-2026", size=9.0, font="F2", color=WHITE)
    p5.text(PAGE_W - MARGIN - 12, y - 17, "WAV 24-BIT + MP3 - NO REMOVAL", size=8.2, font="F2", color=GOLD_BRIGHT, align="right")
    y -= bar_h + 15

    # Prominent Highlight Callout Box
    callout_h = 104
    p5.rect(MARGIN, y - callout_h, CONTENT_W, callout_h, fill=BLACK, stroke=GOLD, stroke_w=1.8)
    p5.rect(MARGIN + 4, y - callout_h + 4, CONTENT_W - 8, callout_h - 8, fill=None, stroke=GOLD, stroke_w=0.6)
    p5.text(MARGIN + 14, y - 20, "LIFETIME LICENSE $100  -  UNLIMITED  -  NO REMOVAL", size=10.2, font="F2", color=GOLD_BRIGHT)
    p5.paragraph(
        MARGIN + 14,
        y - 36,
        "Unlimited streams, unlimited videos, unlimited live shows, unlimited commercial sync, unlimited radio. The track REMAINS on sale on fallen75.com and other customers can still purchase it. The buyer receives unlimited lifetime usage rights. Copyright remains with FALLEN75. The buyer may NOT resell the beat as-is or claim authorship of the beat.",
        CONTENT_W - 44,
        size=8.7,
        leading=12.8,
        font="F2",
        color=WHITE,
    )
    y -= callout_h + 16

    lifetime_sections = [
        (
            "1. UNLIMITED LIFETIME USAGE RIGHTS",
            [
                "Unlimited audio streams across all global platforms (Spotify, Apple Music, Deezer, Tidal, YouTube Music, Amazon Music) with zero stream caps and no renewal fees.",
                "Unlimited monetized music videos, YouTube/social content, unlimited live shows, unlimited commercial sync (TV, film, ads, games), and unlimited radio broadcast worldwide.",
                "Credit \"Prod. FALLEN75\" is optional on the Lifetime ($100) license.",
            ],
        ),
        (
            "2. NON-EXCLUSIVE - TRACK REMAINS ON SALE (NO REMOVAL)",
            [
                "The track REMAINS on sale on fallen75.com. Other customers can still purchase licenses for the same title.",
                "This Lifetime ($100) license grants unlimited lifetime usage rights without removing the track from the store. If you require permanent removal from fallen75.com within 24 hours, purchase the Exclusive License ($500).",
            ],
        ),
        (
            "3. COPYRIGHT RETENTION & PROHIBITED ACTIONS",
            [
                "Copyright remains 100% with FALLEN75. This license grants lifetime commercial usage rights, not transfer of underlying beat ownership.",
                "The buyer may NOT resell, redistribute, or sublicense the beat as-is, and may NOT claim authorship of the beat.",
            ],
        ),
        (
            "4. DELIVERY & FINAL SALE",
            [
                "Instant checkout and secure delivery via Creem on fallen75.com. All digital audio deliveries are final once download links are generated. Contact: contact@fallen75.com.",
            ],
        ),
    ]
    for heading, bullets in lifetime_sections:
        y = p5.section_heading(y, heading)
        y = p5.bullet_list(MARGIN, y, bullets, CONTENT_W, size=8.8, leading=12.3)
        y -= 7

    p5.draw_signature_block(128)
    pages.append(p5)

    # =========================================================================
    # PAGE 6: LICENSE 7 — EXCLUSIVE ($500.00) — WITH REMOVAL WITHIN 24H
    # =========================================================================
    p6 = PageCanvas(6, 8)
    y = PAGE_H - 62
    p6.text(MARGIN, y, "LICENSE 7  -  EXCLUSIVE (WITH REMOVAL WITHIN 24H)", size=14.4, font="F2", color=BLACK)
    y -= 14
    bar_h = 28
    p6.rect(MARGIN, y - bar_h, CONTENT_W, bar_h, fill=DARK_BAR, stroke=GOLD, stroke_w=1.2)
    p6.text(MARGIN + 12, y - 17, "PRICE: $500.00 USD", size=9.6, font="F2", color=GOLD_BRIGHT)
    p6.text(MARGIN + 145, y - 17, "LICENSE NO.: F75-EXCL-2026", size=9.0, font="F2", color=WHITE)
    p6.text(PAGE_W - MARGIN - 12, y - 17, "WAV 24-BIT + MP3 - WITH REMOVAL", size=8.2, font="F2", color=GOLD_BRIGHT, align="right")
    y -= bar_h + 15

    # Prominent Highlight Callout Box
    callout_h = 104
    p6.rect(MARGIN, y - callout_h, CONTENT_W, callout_h, fill=BLACK, stroke=GOLD, stroke_w=1.8)
    p6.rect(MARGIN + 4, y - callout_h + 4, CONTENT_W - 8, callout_h - 8, fill=None, stroke=GOLD, stroke_w=0.6)
    p6.text(MARGIN + 14, y - 20, "EXCLUSIVE LICENSE $500  -  WITH REMOVAL WITHIN 24 HOURS", size=10.2, font="F2", color=GOLD_BRIGHT)
    p6.paragraph(
        MARGIN + 14,
        y - 36,
        "After verification of payment and the Creem Order ID, the track will be permanently removed from fallen75.com within 24 hours. It will no longer be for sale. The buyer becomes the sole authorized user. Copyright remains with FALLEN75. The buyer may NOT resell the beat as-is or claim authorship of the beat.",
        CONTENT_W - 44,
        size=8.7,
        leading=12.8,
        font="F2",
        color=WHITE,
    )
    y -= callout_h + 16

    exclusive_sections = [
        (
            "1. PERMANENT REMOVAL FROM FALLEN75.COM WITHIN 24 HOURS",
            [
                "After verification of your $500.00 payment and Creem Order ID, FALLEN75 will permanently remove the track from fallen75.com within 24 hours.",
                "Once removed, the track will no longer be for sale on fallen75.com and no future licenses will ever be issued to any other buyer.",
            ],
        ),
        (
            "2. SOLE AUTHORIZED USER & UNLIMITED COMMERCIAL RIGHTS",
            [
                "The buyer becomes the sole authorized user worldwide with unlimited streams, unlimited videos, unlimited live shows, unlimited commercial sync, and unlimited radio broadcast.",
                "Credit \"Prod. FALLEN75\" is optional on the Exclusive ($500) license.",
            ],
        ),
        (
            "3. COPYRIGHT RETENTION & PROHIBITED ACTIONS",
            [
                "Copyright remains 100% with FALLEN75. The buyer becomes the sole authorized user of the work for commercial exploitation.",
                "The buyer may NOT resell, redistribute, or sublicense the beat as-is, and may NOT claim authorship of the beat.",
            ],
        ),
        (
            "4. REMOVAL CONFIRMATION & CONTACT",
            [
                "For Exclusive ($500) orders, please email contact@fallen75.com with your track title and Creem Order ID to receive official 24-hour store removal confirmation.",
                "All digital audio deliveries are final once download links are generated via Creem on fallen75.com.",
            ],
        ),
    ]
    for heading, bullets in exclusive_sections:
        y = p6.section_heading(y, heading)
        y = p6.bullet_list(MARGIN, y, bullets, CONTENT_W, size=8.8, leading=12.3)
        y -= 7

    p6.draw_signature_block(128)
    pages.append(p6)

    # =========================================================================
    # PAGE 7: LICENSE 8 — STEMS + MIDI PACK ($50.00)
    # =========================================================================
    p7 = PageCanvas(7, 8)
    y = PAGE_H - 62
    p7.text(MARGIN, y, "LICENSE 8  -  STEMS + MIDI PACK", size=14.8, font="F2", color=BLACK)
    y -= 14
    bar_h = 28
    p7.rect(MARGIN, y - bar_h, CONTENT_W, bar_h, fill=DARK_BAR, stroke=GOLD, stroke_w=1.2)
    p7.text(MARGIN + 12, y - 17, "PRICE: $50.00 USD", size=9.6, font="F2", color=GOLD_BRIGHT)
    p7.text(MARGIN + 145, y - 17, "LICENSE NO.: F75-STEMS-MIDI-2026", size=8.8, font="F2", color=WHITE)
    p7.text(PAGE_W - MARGIN - 12, y - 17, "10 STEMS WAV + MIDI + INST.", size=8.0, font="F2", color=GOLD_BRIGHT, align="right")
    y -= bar_h + 14

    # Format Summary Strip
    fmt_h = 34
    p7.rect(MARGIN, y - fmt_h, CONTENT_W, fmt_h, fill=GOLD_LIGHT, stroke=GOLD, stroke_w=0.9)
    p7.text(
        MARGIN + 12,
        y - 14,
        "FORMAT: 10 STEMS WAV 24-BIT + 1 MIDI FILE + 1 INSTRUMENTAL STEREO WAV",
        size=8.4,
        font="F2",
        color=BLACK,
    )
    p7.text(
        MARGIN + 12,
        y - 26,
        "Applies to 1 track only (the track named in your Creem Order). Keep this license with your Creem Order ID.",
        size=7.8,
        font="F1",
        color=CHARCOAL,
    )
    y -= fmt_h + 16

    stems_midi_sections = [
        (
            "1. WHAT YOU RECEIVE",
            [
                "10 Separated Stems in WAV 24-bit: Drums, Bass, 808, Melody, Keys, Pads, Strings, FX, Percussion, Vocals.",
                "1 MIDI File: Melody + Bass + Chords, compatible with FL Studio, Ableton Live, and Logic Pro.",
                "1 Instrumental Stereo WAV, fully mixed and ready for vocal recording.",
                "This license applies to 1 track only, the track named in your Creem Order.",
            ],
        ),
        (
            "2. PERMITTED USES",
            [
                "Make your own mix, change instruments, mute, cut, arrange, and add your own vocals.",
                "Release your version on Spotify, Apple Music, Deezer, Tidal, and YouTube, with mandatory credit \"Prod. FALLEN75\".",
                "Use on TikTok, Instagram, Facebook, YouTube Shorts, and live shows, with mandatory credit \"Prod. FALLEN75\".",
            ],
        ),
        (
            "3. NOT PERMITTED",
            [
                "No resale, redistribution, or sublicensing of the Stems or MIDI files as-is.",
                "No uploading the Stems or MIDI alone as your own beat.",
                "No claiming you created the original beat. Copyright remains 100% with FALLEN75.",
            ],
        ),
        (
            "4. DELIVERY & GENERAL TERMS",
            [
                "Instant delivery via Creem after purchase. You receive your download link directly from Creem (ZIP file with all Stems + MIDI + Instrumental + License PDF).",
                "All digital audio deliveries are final once download links are generated.",
                "Origin: Created under Suno Pro subscription, with full commercial rights held by FALLEN75. Receipts available on request at contact@fallen75.com.",
                "Mandatory Credit: Prod. FALLEN75 - fallen75.com",
            ],
        ),
    ]
    for heading, bullets in stems_midi_sections:
        y = p7.section_heading(y, heading)
        y = p7.bullet_list(MARGIN, y, bullets, CONTENT_W, size=8.6, leading=12.0)
        y -= 6

    p7.draw_signature_block(128)
    pages.append(p7)

    # =========================================================================
    # PAGE 8: END OF DOCUMENT + ROUND STAMP "FALLEN75 2026 TOUS DROITS RESERVE" + AZL
    # =========================================================================
    p8 = PageCanvas(8, 8)

    top_y = PAGE_H - 124
    banner_h = 114
    p8.rect(MARGIN + 16, top_y - banner_h, CONTENT_W - 32, banner_h, fill=BLACK, stroke=GOLD, stroke_w=1.8)
    p8.rect(MARGIN + 21, top_y - banner_h + 5, CONTENT_W - 42, banner_h - 10, fill=None, stroke=GOLD, stroke_w=0.6)
    p8.text(PAGE_W / 2, top_y - 34, "-  END OF DOCUMENT  -", size=13.5, font="F2", color=GOLD_BRIGHT, align="center")
    p8.text(PAGE_W / 2, top_y - 57, "FALLEN75  -  https://fallen75.com  -  contact@fallen75.com", size=9.4, font="F1", color=WHITE, align="center")
    p8.text(PAGE_W / 2, top_y - 76, "© 2026 FALLEN75. All Rights Reserved.  -  Licensor: FALLEN75", size=8.8, font="F2", color=GOLD_BRIGHT, align="center")
    p8.text(
        PAGE_W / 2,
        top_y - 96,
        "Released $2 | Acapella $5 | Unreleased $15 | Instrumental $30 | Stems+MIDI $50 | Pack 10 $60 | Lifetime $100 | Exclusive $500",
        size=6.8,
        font="F1",
        color=(0.86, 0.84, 0.78),
        align="center",
    )

    # Official Round Vector Stamp (compact size) centered cleanly on page 8
    p8.draw_round_stamp(PAGE_W / 2, 445.0, radius=56.0)

    # Verification Caption below stamp
    p8.line(MARGIN + 75, 355, PAGE_W - MARGIN - 75, 355, color=GOLD, width=0.9)
    p8.text(
        PAGE_W / 2,
        334,
        "AUTHENTICATED OFFICIAL LICENSING DOCUMENT - 2026 EDITION",
        size=9.5,
        font="F2",
        color=BLACK,
        align="center",
    )
    p8.text(
        PAGE_W / 2,
        316,
        "FALLEN75 2026 TOUS DROITS RESERVE   |   SIGNED: AZL",
        size=8.8,
        font="F2",
        color=GOLD,
        align="center",
    )
    p8.text(
        PAGE_W / 2,
        296,
        "Official 8-page English licensing agreement for fallen75.com and Creem Digital Delivery.",
        size=8.4,
        font="F1",
        color=MUTED,
        align="center",
    )

    pages.append(p8)
    return pages


def write_pdf(output_path: str, pages: list[PageCanvas]) -> bytes:
    objects: list[bytes] = []

    def add_obj(data: bytes) -> int:
        objects.append(data)
        return len(objects)

    f1 = add_obj(b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>")
    f2 = add_obj(b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>")
    f3 = add_obj(b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique /Encoding /WinAnsiEncoding >>")
    f4 = add_obj(b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-BoldOblique /Encoding /WinAnsiEncoding >>")

    content_ids: list[int] = []
    for p in pages:
        stream = p.content_stream()
        # Safety guard: NEVER allow AZZOULA anywhere in the PDF stream
        assert b"azzoula" not in stream.lower(), f"Forbidden name found on page {p.page_num}!"
        cid = add_obj(
            f"<< /Length {len(stream)} >>\nstream\n".encode("latin1")
            + stream
            + b"endstream"
        )
        content_ids.append(cid)

    pages_obj_num = len(objects) + len(pages) + 1
    page_ids: list[int] = []
    for cid in content_ids:
        pid = add_obj(
            (
                f"<< /Type /Page /Parent {pages_obj_num} 0 R "
                f"/MediaBox [0 0 {PAGE_W:.2f} {PAGE_H:.2f}] "
                f"/Resources << /Font << /F1 {f1} 0 R /F2 {f2} 0 R /F3 {f3} 0 R /F4 {f4} 0 R >> >> "
                f"/Contents {cid} 0 R >>"
            ).encode("latin1")
        )
        page_ids.append(pid)

    kids_str = " ".join(f"{pid} 0 R" for pid in page_ids)
    actual_pages_num = add_obj(
        f"<< /Type /Pages /Kids [{kids_str}] /Count {len(page_ids)} >>".encode("latin1")
    )
    assert actual_pages_num == pages_obj_num

    catalog_num = add_obj(f"<< /Type /Catalog /Pages {actual_pages_num} 0 R >>".encode("latin1"))
    info_num = add_obj(
        b"<< /Title (FALLEN75 - Official Licenses 2026) /Author (FALLEN75) /Subject (Official 2026 English Licensing Guide - Creem Delivery) >>"
    )

    out = bytearray()
    out.extend(b"%PDF-1.4\n%\xe2\xe3\xcf\xd3\n")
    offsets: list[int] = [0]
    for idx, obj in enumerate(objects, start=1):
        offsets.append(len(out))
        out.extend(f"{idx} 0 obj\n".encode("latin1"))
        out.extend(obj)
        out.extend(b"\nendobj\n")

    xref_pos = len(out)
    out.extend(f"xref\n0 {len(objects) + 1}\n".encode("latin1"))
    out.extend(b"0000000000 65535 f \n")
    for off in offsets[1:]:
        out.extend(f"{off:010d} 00000 n \n".encode("latin1"))

    out.extend(
        (
            f"trailer\n<< /Size {len(objects) + 1} /Root {catalog_num} 0 R /Info {info_num} 0 R >>\n"
            f"startxref\n{xref_pos}\n%%EOF\n"
        ).encode("latin1")
    )

    raw_bytes = bytes(out)
    assert b"azzoula" not in raw_bytes.lower(), "Forbidden name found in final PDF bytes!"
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    with open(output_path, "wb") as f:
        f.write(raw_bytes)
    print(f"Generated {output_path}: {len(pages)} pages, {len(raw_bytes)} bytes")
    return raw_bytes


if __name__ == "__main__":
    root = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    named_pdf = os.path.join(root, "public", "FALLEN75_Official_Licenses_2026.pdf")
    viewer_pdf = os.path.join(root, "public", "licenses.pdf")
    pages = build_pages()
    write_pdf(named_pdf, pages)
    shutil.copyfile(named_pdf, viewer_pdf)
    print(f"Copied identical PDF to {viewer_pdf}")
