#!/usr/bin/env python3
"""Figures of the post on pipelined, superscalar and out-of-order cores.

Writes posts/images/cpu-*.svg. Each SVG embeds a subset of the fonts in
scripts/figs/fonts (Linux Biolinum, Inconsolata), so it renders the same in an
<img> on any browser. Needs fontTools:

    pip install fonttools
    python3 scripts/figs/gen_cpu_figs.py
"""
import base64
import io
import logging
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

HERE = Path(__file__).resolve().parent
OUT = HERE.parent.parent / "posts" / "images"
FONTS = HERE / "fonts"
logging.getLogger("fontTools").setLevel(logging.ERROR)

# Same skin as the figures of the MLIR GEMM paper and its slides.
PAPER, INK, MUTED, RULE = "#ffffff", "#1f1f1f", "#555555", "#c8c8c8"
ACCENT, ORANGE = "#191970", "#d35400"
TINT = ["rgba(25,25,112,0.14)", "rgba(25,25,112,0.32)", "rgba(25,25,112,0.62)", ACCENT]
TINT_TEXT = [INK, INK, "#ffffff", "#ffffff"]
STAGES = ["mul", "align", "add", "round"]

SANS, MONO = "Biolinum", "Inconsolata"
FACES = {(SANS, 400): "LinBiolinum_R.ttf", (SANS, 700): "LinBiolinum_RB.ttf",
         (MONO, 400): "Inconsolatazi4-Regular.ttf", (MONO, 700): "Inconsolatazi4-Bold.ttf"}


class Svg:
    def __init__(self, w, h, title, desc):
        self.w, self.h, self.body, self.used = w, h, [], {}
        self.title, self.desc = title, desc
        self.rect(0.5, 0.5, w - 1, h - 1, PAPER, RULE, 6)

    def add(self, s):
        self.body.append(s)

    def rect(self, x, y, w, h, fill, stroke="none", rx=4, dash=None, sw=1):
        d = f' stroke-dasharray="{dash}"' if dash else ""
        self.add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" stroke="{stroke}" '
                 f'stroke-width="{sw}"{d}/>')

    def text(self, x, y, s, size=14, fill=INK, weight=400, anchor="start", family=SANS):
        self.used.setdefault((family, weight), set()).update(s)
        s = s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
        self.add(f'<text x="{x}" y="{y}" font-family="{family}" font-size="{size}" font-weight="{weight}" '
                 f'fill="{fill}" text-anchor="{anchor}">{s}</text>')

    def save(self, name):
        faces = []
        for (family, weight), chars in sorted(self.used.items()):
            font = TTFont(FONTS / FACES[(family, weight)])
            sub = subset.Subsetter()
            sub.populate(text="".join(sorted(chars)))
            sub.subset(font)
            buf = io.BytesIO()
            font.save(buf)
            data = base64.b64encode(buf.getvalue()).decode()
            faces.append(f"@font-face{{font-family:'{family}';font-weight:{weight};"
                         f"src:url(data:font/ttf;base64,{data}) format('truetype');}}")
        head = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {self.w} {self.h}" role="img" '
                f'aria-labelledby="t d"><title id="t">{self.title}</title><desc id="d">{self.desc}</desc>'
                f'<style>{"".join(faces)}</style>')
        (OUT / name).write_text("\n".join([head] + self.body + ["</svg>"]) + "\n")


def cycles(s, x0, y, n, cw):
    s.text(x0 - 12, y, "cycle", 12, MUTED, 400, "end", MONO)
    for c in range(n):
        s.text(x0 + c * cw + cw / 2, y, str(c + 1), 12, MUTED, 400, "middle", MONO)


def stage_cell(s, x, y, w, h, st):
    s.rect(x, y, w, h, TINT[st], rx=3)
    s.text(x + w / 2, y + h / 2 + 5, STAGES[st], 12, TINT_TEXT[st], 700, "middle", MONO)


def pipelining():
    cw, rh, x0 = 40, 30, 140
    s = Svg(820, 430, "Pipelining", "Four operations through a four-stage unit, one at a time and pipelined.")
    for p, (title, sub, step, n) in enumerate((("One at a time", "a new op every 4 cycles", 4, 16),
                                               ("Pipelined", "a new op every cycle, each still 4 cycles", 1, 7))):
        top = 34 + p * 206
        s.text(30, top, title, 20, INK, 700)
        s.text(30, top + 22, sub, 15, MUTED)
        cycles(s, x0, top + 48, n, cw)
        for i, op in enumerate("ABCD"):
            y = top + 58 + i * rh
            s.text(x0 - 12, y + 18, f"op {op}", 14, INK, 700, "end")
            for st in range(4):
                stage_cell(s, x0 + (i * step + st) * cw + 2, y + 1, cw - 4, rh - 6, st)
    s.save("cpu-pipelining.svg")


def superscalar():
    s = Svg(820, 300, "Superscalar", "One execution unit starts one operation per cycle; four units start four.")
    for p, (title, units) in enumerate((("One unit", 1), ("Four units side by side", 4))):
        x = 40 + p * 400
        s.text(x, 40, title, 20, INK, 700)
        s.text(x, 62, f"{units} op{'s' if units > 1 else ''} start per cycle", 15, MUTED)
        cycles(s, x + 82, 94, 5, 52)
        for u in range(4):
            y = 104 + u * 44
            on = u < units
            s.rect(x, y, 70, 32, PAPER, INK if on else RULE, 4, None if on else "4,3", 1.2)
            s.text(x + 35, y + 21, f"unit {u + 1}", 13, INK if on else MUTED, 700 if on else 400, "middle")
            if on:
                for c in range(5):
                    s.rect(x + 86 + c * 52, y + 3, 44, 26, TINT[1], rx=3)
                    s.text(x + 108 + c * 52, y + 21, f"#{c * units + u + 1}", 13, INK, 700, "middle", MONO)
    s.save("cpu-superscalar.svg")


def out_of_order():
    s = Svg(820, 300, "Out-of-order", "A dependent instruction stalls an in-order core; an out-of-order core "
                                      "issues the independent ones meanwhile.")
    acc_fill = [(TINT[3], "#ffffff"), (TINT[1], INK), (TINT[0], INK)]
    prog = [("fmla v0, ...", 0, None), ("fmla v0, ...", 0, "waits for line 1"),
            ("fmla v1, ...", 1, None), ("fmla v2, ...", 2, None)]
    s.text(30, 40, "Program order", 20, INK, 700)
    for i, (ins, acc, note) in enumerate(prog):
        y = 60 + i * 34
        s.text(30, y + 19, str(i + 1), 13, MUTED, 400, family=MONO)
        fill, col = acc_fill[acc]
        s.rect(50, y, 160, 26, fill, ORANGE if note else "none", 3, sw=1.8)
        s.text(62, y + 18, ins, 14, col, 700, family=MONO)
        if note:
            s.text(222, y + 18, note, 14, ORANGE, 700)
    s.text(30, 230, "One unit, 4-cycle latency.", 14, MUTED)
    s.text(30, 250, "Shade = accumulator register.", 14, MUTED)
    cw, x0 = 46, 430
    for p, (title, order, note) in enumerate((
            ("In order: stall", [0, None, None, None, 1, 2, 3], "2 waits 4 cycles for 1, and 3, 4 wait behind it"),
            ("Out of order: fill the gap", [0, 2, 3, None, 1], "3 and 4 run while 2 waits"))):
        top = 40 + p * 140
        s.text(x0, top, title, 17, INK, 700)
        cycles(s, x0, top + 24, 7, cw)
        y = top + 34
        for c, k in enumerate(order):
            x = x0 + c * cw + 2
            if k is None:
                s.rect(x, y, cw - 4, 38, PAPER, RULE, 3, "4,3")
                s.text(x + (cw - 4) / 2, y + 24, "idle", 12, MUTED, 400, "middle", MONO)
            else:
                fill, col = acc_fill[prog[k][1]]
                s.rect(x, y, cw - 4, 38, fill, ORANGE if k == 1 else "none", 3, sw=1.8)
                s.text(x + (cw - 4) / 2, y + 25, str(k + 1), 15, col, 700, "middle", MONO)
        s.text(x0, y + 62, note, 14, MUTED)
    s.save("cpu-out-of-order.svg")


def sixteen_in_flight():
    s = Svg(820, 330, "Sixteen in flight", "Four units with four stages hold sixteen independent fmla; with eight "
                                           "accumulators half of the slots are empty.")
    for p, (title, n, sub) in enumerate((("16 accumulators", 16, "every slot busy: the peak"),
                                         ("8 accumulators", 8, "half the slots idle: 50% of the peak"))):
        x = 40 + p * 400
        s.text(x, 40, title, 20, INK, 700)
        s.text(x, 62, sub, 15, MUTED)
        for st in range(4):
            s.text(x + 96 + st * 66, 92, STAGES[st], 12, MUTED, 400, "middle", MONO)
        for u in range(4):
            y = 102 + u * 46
            s.text(x + 52, y + 24, f"unit {u + 1}", 13, INK, 700, "end")
            for st in range(4):
                k = st * 4 + u
                cx = x + 66 + st * 66
                if k < n:
                    s.rect(cx, y, 60, 36, TINT[1], rx=3)
                    s.text(cx + 30, y + 23, f"acc {k}", 13, INK, 700, "middle", MONO)
                else:
                    s.rect(cx, y, 60, 36, PAPER, RULE, 3, "4,3")
                    s.text(cx + 30, y + 23, "idle", 12, MUTED, 400, "middle", MONO)
    s.text(410, 310, "4 units × 4 cycles of latency = 16 independent fmla in flight", 15, ACCENT, 700,
           "middle")
    s.save("cpu-sixteen-in-flight.svg")


if __name__ == "__main__":
    pipelining()
    superscalar()
    out_of_order()
    sixteen_in_flight()
