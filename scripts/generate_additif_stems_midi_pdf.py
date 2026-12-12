#!/usr/bin/env python3
"""
Generates the 1-page standalone Addendum PDF for FALLEN75 STEMS + MIDI PACK:
  /public/FALLEN75_Additif_Stems_Midi_2026.pdf
Matches the exact black & gold aesthetic of FALLEN75_Official_Licenses_2026.pdf,
with zero occurrences of AZZOULA, Licensor FALLEN75 only, and compact round vector
stamp "FALLEN75 2026 TOUS DROITS RESERVE" + cursive "AZL" signature.
"""
import math
import os

from generate_licenses_pdf import (
    BLACK,
    CHARCOAL,
    CONTENT_W,
    DARK_BAR,
    GOLD,
    GOLD_BOX,
    GOLD_BRIGHT,
    GOLD_LIGHT,
    MARGIN,
    MUTED,
    PAGE_H,
    PAGE_W,
    WHITE,
    PageCanvas,
    write_pdf,
)


def build_addendum_page() -> PageCanvas:
    p = PageCanvas(1, 1)

    # Top Black + Gold Hero Banner
    card_top = PAGE_H - 48
    card_h = 74
    p.rect(MARGIN, card_top - card_h, CONTENT_W, card_h, fill=BLACK, stroke=GOLD, stroke_w=2.0)
    p.rect(MARGIN + 5, card_top - card_h + 5, CONTENT_W - 10, card_h - 10, fill=None, stroke=GOLD, stroke_w=0.6)
    p.text(
        PAGE_W / 2,
        card_top - 29,
        "FALLEN75  -  ADDITIF LICENCE  -  STEMS + MIDI PACK",
        size=13.6,
        font="F2",
        color=GOLD_BRIGHT,
        align="center",
    )
    p.line(PAGE_W / 2 - 90, card_top - 38, PAGE_W / 2 + 90, card_top - 38, color=GOLD, width=0.8)
    p.text(
        PAGE_W / 2,
        card_top - 55,
        "ADDENDUM TO OFFICIAL LICENSES 2026  -  Valid Worldwide",
        size=9.5,
        font="F2",
        color=WHITE,
        align="center",
    )

    # Dark Info Bar (Price + License No + Format)
    y = card_top - card_h - 14
    bar_h = 26
    p.rect(MARGIN, y - bar_h, CONTENT_W, bar_h, fill=DARK_BAR, stroke=GOLD, stroke_w=1.0)
    p.text(MARGIN + 10, y - 16, "LICENSE ADDENDUM - STEMS + MIDI PACK", size=8.4, font="F2", color=WHITE)
    p.text(MARGIN + 228, y - 16, "PRICE: $50.00 USD", size=8.8, font="F2", color=GOLD_BRIGHT)
    p.text(PAGE_W - MARGIN - 10, y - 16, "LICENSE NO.: F75-STEMS-MIDI-2026", size=8.2, font="F2", color=WHITE, align="right")
    y -= bar_h + 10

    # Warm Cream Intro Box
    intro_h = 36
    p.rect(MARGIN, y - intro_h, CONTENT_W, intro_h, fill=GOLD_LIGHT, stroke=GOLD, stroke_w=0.8)
    p.paragraph(
        MARGIN + 11,
        y - 13,
        "This Addendum completes the Official Licenses 2026 (7 pages) and applies only to the STEMS + MIDI PACK purchase. Keep this Addendum with your Official Licenses PDF and your Creem Order ID.",
        CONTENT_W - 22,
        size=8.3,
        leading=11.6,
        font="F2",
        color=BLACK,
    )
    y -= intro_h + 16

    # Section 1: WHAT YOU RECEIVE
    y = p.section_heading(y, "1. WHAT YOU RECEIVE")
    y = p.bullet_list(
        MARGIN,
        y,
        [
            "10 Separated Stems in WAV 24-bit: Drums, Bass, 808, Melody, Keys, Pads, Strings, FX, Percussion, Vocals.",
            "1 MIDI File: Melody + Bass + Chords, compatible with FL Studio, Ableton Live, and Logic Pro.",
            "1 Instrumental Stereo WAV, fully mixed.",
            "This Addendum applies to 1 track only, the track named in your Creem Order.",
        ],
        CONTENT_W,
        size=8.6,
        leading=12.0,
    )

    # Section 2: PERMITTED USES
    y -= 6
    y = p.section_heading(y, "2. PERMITTED USES")
    y = p.bullet_list(
        MARGIN,
        y,
        [
            "Make your own mix, change instruments, mute, cut, and add your vocals.",
            "Release your version on Spotify, Apple Music, Deezer, Tidal, and YouTube, with credit \"Prod. FALLEN75\".",
            "Use on TikTok, Instagram, Facebook, YouTube Shorts, and live shows, with credit \"Prod. FALLEN75\".",
        ],
        CONTENT_W,
        size=8.6,
        leading=12.0,
    )

    # Section 3: NOT PERMITTED
    y -= 6
    y = p.section_heading(y, "3. NOT PERMITTED")
    y = p.bullet_list(
        MARGIN,
        y,
        [
            "No resale, redistribution, or sublicensing of the Stems or MIDI files as-is.",
            "No uploading the Stems or MIDI alone as your own beat.",
            "No claiming you created the original beat. Copyright remains 100% with FALLEN75.",
        ],
        CONTENT_W,
        size=8.6,
        leading=12.0,
    )

    # Section 4: DELIVERY & GENERAL TERMS
    y -= 6
    y = p.section_heading(y, "4. DELIVERY & GENERAL TERMS")
    y = p.bullet_list(
        MARGIN,
        y,
        [
            "Instant delivery via Creem after purchase. You will receive your download link directly from Creem (ZIP file with all Stems + MIDI + License PDF).",
            "All digital audio deliveries are final once download links are generated.",
            "Origin: Created under Suno Pro subscription, with full commercial rights held by FALLEN75. Receipts available on request at contact@fallen75.com.",
            "Credit: Prod. FALLEN75 - fallen75.com",
        ],
        CONTENT_W,
        size=8.6,
        leading=12.0,
    )

    # Bottom Authentication Area: Signature/Details Box on Left + Compact Round Stamp on Right
    auth_top = 176.0
    auth_h = 104.0
    stamp_r = 46.0
    stamp_cx = PAGE_W - MARGIN - stamp_r - 6.0
    stamp_cy = auth_top - auth_h / 2.0

    left_w = CONTENT_W - (stamp_r * 2 + 22.0)
    p.rect(MARGIN, auth_top - auth_h, left_w, auth_h, fill=GOLD_LIGHT, stroke=GOLD, stroke_w=1.0)

    p.text(MARGIN + 13, auth_top - 20, "OFFICIAL AUTHENTICATION  -  STEMS + MIDI PACK", size=8.0, font="F2", color=GOLD)
    p.line(MARGIN + 13, auth_top - 25, MARGIN + left_w - 13, auth_top - 25, color=GOLD, width=0.6)

    p.text(MARGIN + 13, auth_top - 41, "LICENSOR:", size=7.8, font="F2", color=GOLD)
    p.text(MARGIN + 64, auth_top - 41, "FALLEN75 (https://fallen75.com)", size=8.6, font="F2", color=BLACK)

    p.text(MARGIN + 13, auth_top - 58, "SIGNED:", size=7.8, font="F2", color=GOLD)
    p.text(MARGIN + 64, auth_top - 58, "AZL", size=11.0, font="F4", color=BLACK)
    p.line(MARGIN + 62, auth_top - 61, MARGIN + 114, auth_top - 61, color=GOLD, width=0.7)

    p.text(MARGIN + 13, auth_top - 75, "CONTACT:", size=7.8, font="F2", color=GOLD)
    p.text(MARGIN + 64, auth_top - 75, "contact@fallen75.com  |  Store: https://fallen75.com", size=8.1, font="F1", color=CHARCOAL)

    p.text(
        MARGIN + 13,
        auth_top - 92,
        "© 2026 FALLEN75. All Rights Reserved.  -  FALLEN75 2026 TOUS DROITS RESERVE",
        size=7.4,
        font="F2",
        color=BLACK,
    )

    # Compact Round Vector Stamp cleanly positioned on the right
    p.draw_round_stamp(stamp_cx, stamp_cy, radius=stamp_r)

    return p


if __name__ == "__main__":
    root = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    out_pdf = os.path.join(root, "public", "FALLEN75_Additif_Stems_Midi_2026.pdf")
    page = build_addendum_page()
    write_pdf(out_pdf, [page])
