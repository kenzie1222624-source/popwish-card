import base64
import math
import pathlib
import random

ROOT = pathlib.Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets"
W, H = 800, 820
random.seed(77)

font_b64 = base64.b64encode((ASSETS / "TitanOne-Regular.ttf").read_bytes()).decode()
parts = []

INK = "#1f3a57"
CREAM = "#fff7e6"
PAPER = "#fbf0d9"
SKY = "#63b6dd"
SKY_L = "#7cc6e7"
SKY_D = "#3d93c4"
TOMATO = "#eb5e43"
MUSTARD = "#ffd45e"
PINK = "#f7a8b8"
TEAL = "#5fc2b0"
GREEN = "#6fae7b"

def rr(x, y, w, h, rx, fill, stroke=None, sw=5, extra=""):
    st = f'stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round"' if stroke else ""
    return f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{rx:.1f}" fill="{fill}" {st} {extra}/>'

def circle(cx, cy, r, fill, stroke=None, sw=5, extra=""):
    st = f'stroke="{stroke}" stroke-width="{sw}"' if stroke else ""
    return f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="{fill}" {st} {extra}/>'

def ellipse(cx, cy, rx, ry, fill, stroke=None, sw=5, extra=""):
    st = f'stroke="{stroke}" stroke-width="{sw}"' if stroke else ""
    return f'<ellipse cx="{cx:.1f}" cy="{cy:.1f}" rx="{rx:.1f}" ry="{ry:.1f}" fill="{fill}" {st} {extra}/>'

def star4(x, y, r, fill, stroke=INK, sw=4, rot=0.0):
    pts = []
    for k in range(8):
        a = rot + k * math.pi / 4
        rad = r if k % 2 == 0 else r * 0.38
        pts.append(f"{x + rad * math.cos(a):.1f},{y + rad * math.sin(a):.1f}")
    return f'<polygon points="{" ".join(pts)}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round"/>'

def plus(x, y, s, col, rot=0):
    return (f'<g transform="rotate({rot} {x} {y})">'
            f'{rr(x - s, y - s * 0.3, s * 2, s * 0.6, s * 0.3, col)}'
            f'{rr(x - s * 0.3, y - s, s * 0.6, s * 2, s * 0.3, col)}</g>')

def squiggle(x, y, w, amp, n, col, sw=5):
    d = f"M {x} {y}"
    step = w / n
    for i in range(n):
        x1 = x + step * i + step * 0.5
        x2 = x + step * (i + 1)
        dy = -amp if i % 2 == 0 else amp
        d += f" Q {x1:.1f} {y + dy:.1f} {x2:.1f} {y}"
    return f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{sw}" stroke-linecap="round"/>'

parts.append(f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}" class="card-art-svg" role="group" aria-label="互動生日賀卡：點蠟燭吹熄許願，點蛋糕重新點燃，點雛菊和氣球有小驚喜">
<defs>
<style>
@font-face {{ font-family: "TitanOne"; src: url("data:font/ttf;base64,{font_b64}") format("truetype"); }}
.chunky {{ font-family: "TitanOne", "Arial Black", sans-serif; }}
</style>
<radialGradient id="dotFade" cx=".5" cy=".5" r=".5">
  <stop offset="0" stop-color="{INK}" stop-opacity=".55"/><stop offset="1" stop-color="{INK}" stop-opacity="0"/>
</radialGradient>
</defs>
''')

# ---------- 天空＋放射光芒 ----------
parts.append(f'<rect width="{W}" height="{H}" fill="{SKY}"/>')
parts.append('<g id="sunburst">')
cx, cy = 400, 415
for k in range(24):
    a0 = 2 * math.pi * k / 24
    a1 = 2 * math.pi * (k + 0.5) / 24
    if k % 2 == 0:
        x0, y0 = cx + 1300 * math.cos(a0), cy + 1300 * math.sin(a0)
        x1, y1 = cx + 1300 * math.cos(a1), cy + 1300 * math.sin(a1)
        parts.append(f'<polygon points="{cx},{cy} {x0:.1f},{y0:.1f} {x1:.1f},{y1:.1f}" fill="{SKY_L}" opacity=".75"/>')
parts.append('</g>')

# 半色調網點（右上）
parts.append('<g id="halftone">')
for i in range(7):
    for j in range(6):
        r = max(1.6, 5.8 - 0.72 * (i + j))
        parts.append(f'<circle cx="{646 + i * 20}" cy="{24 + j * 20}" r="{r:.1f}" fill="{CREAM}" opacity=".8"/>')
parts.append('</g>')

# ---------- 遠處小裝飾 ----------
parts.append('<g id="doodles">')
for (sx, sy, sr, col) in [(62, 286, 13, CREAM), (232, 388, 11, MUSTARD), (566, 392, 12, CREAM), (748, 330, 13, MUSTARD), (128, 384, 8, CREAM)]:
    parts.append(star4(sx, sy, sr, col, INK, 4))
parts.append(plus(738, 738, 11, TOMATO, 12))
parts.append(plus(44, 676, 10, CREAM, -8))
parts.append(plus(760, 270, 9, CREAM, 18))
parts.append(squiggle(30, 320, 60, 9, 4, CREAM, 5))
parts.append(squiggle(712, 620, 56, 8, 4, TOMATO, 5))
parts.append(circle(206, 706, 8, TOMATO, INK, 4))
parts.append(circle(604, 744, 7, MUSTARD, INK, 4))
for (px, py) in [(118, 410), (694, 250), (566, 246), (30, 450), (768, 430), (150, 300), (660, 700)]:
    parts.append(circle(px, py, 5, random.choice([CREAM, MUSTARD, TOMATO]), INK, 3))
# 小雲朵
def cloud(x, y, s):
    return (f'<g transform="translate({x} {y}) scale({s})">'
            f'<path d="M -46 14 A 22 22 0 0 1 -30 -22 A 26 26 0 0 1 14 -24 A 20 20 0 0 1 42 -4 A 18 18 0 0 1 34 16 Z" '
            f'fill="{CREAM}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/></g>')
parts.append(cloud(120, 112, 0.78))
parts.append(cloud(690, 420, 0.7))
parts.append('</g>')

# ---------- 波浪草地與棋盤格 ----------
parts.append(f'<path d="M 0 722 Q 95 694 190 716 T 400 712 T 610 716 T 800 706 L 800 780 L 0 780 Z" fill="{PAPER}" stroke="{INK}" stroke-width="5"/>')
parts.append('<g id="checker">')
sq = 41
for i in range(W // sq + 1):
    for j in range(2):
        col = INK if (i + j) % 2 == 0 else CREAM
        parts.append(f'<rect x="{i * sq}" y="{779 + j * 20.5:.1f}" width="{sq}" height="21" fill="{col}"/>')
parts.append(f'<rect x="0" y="778" width="{W}" height="4" fill="{INK}"/>')
parts.append('</g>')

# ---------- 氣球 ----------
def balloon(cx, cy, rx, ry, fill, dark, rot, sx, sy, ex, ey):
    return f'''<g class="balloon-egg">
<path d="M {sx:.1f} {sy:.1f} C {sx - 22:.1f} {sy + 48:.1f} {ex + 26:.1f} {ey - 70:.1f} {ex:.1f} {ey:.1f}" fill="none" stroke="{INK}" stroke-width="4.5" stroke-linecap="round"/>
<g transform="rotate({rot} {cx} {cy})">
  <ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="{fill}" stroke="{INK}" stroke-width="6"/>
  <path d="M {cx - rx * 0.52:.1f} {cy - ry * 0.3:.1f} Q {cx - rx * 0.4:.1f} {cy - ry * 0.68:.1f} {cx - rx * 0.05:.1f} {cy - ry * 0.7:.1f}" fill="none" stroke="{CREAM}" stroke-width="6" stroke-linecap="round"/>
  <polygon points="{cx - 9:.1f},{cy + ry - 2:.1f} {cx + 9:.1f},{cy + ry - 2:.1f} {cx:.1f},{cy + ry + 14:.1f}" fill="{dark}" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/>
</g></g>'''

parts.append('<g id="balloons">')
parts.append(balloon(96, 470, 48, 56, TOMATO, "#c9432c", -8, 96, 530, 132, 704))
parts.append(balloon(172, 566, 36, 44, MUSTARD, "#e6ac2e", 10, 168, 612, 152, 714))
parts.append(balloon(58, 580, 32, 40, CREAM, MUSTARD, -14, 62, 622, 96, 716))
parts.append('</g>')

# ---------- 笑臉雛菊 ----------
def daisy(cx, cy, r_petal, r_center, n=8, petal=CREAM, center=MUSTARD, face=True, rot0=0.0, egg=False):
    out = [f'<g transform="rotate({rot0} {cx} {cy})">']
    for k in range(n):
        a = 2 * math.pi * k / n
        px, py = cx + math.cos(a) * r_petal * 0.82, cy + math.sin(a) * r_petal * 0.82
        out.append(f'<ellipse cx="{px:.1f}" cy="{py:.1f}" rx="{r_petal * 0.56:.1f}" ry="{r_petal * 0.36:.1f}" fill="{petal}" stroke="{INK}" stroke-width="6" transform="rotate({math.degrees(a):.1f} {px:.1f} {py:.1f})"/>')
    out.append('</g>')
    out.append(circle(cx, cy, r_center, center, INK, 6))
    if face:
        eye_cls = "daisy-eye" if egg else ""
        out.append(f'<circle class="{eye_cls} daisy-eye-l" cx="{cx - r_center * 0.34:.1f}" cy="{cy - r_center * 0.14:.1f}" r="{r_center * 0.13:.1f}" fill="{INK}"/>')
        out.append(f'<circle class="{eye_cls} daisy-eye-r" cx="{cx + r_center * 0.34:.1f}" cy="{cy - r_center * 0.14:.1f}" r="{r_center * 0.13:.1f}" fill="{INK}"/>')
        out.append(f'<path class="{eye_cls} daisy-smile" d="M {cx - r_center * 0.4:.1f} {cy + r_center * 0.18:.1f} Q {cx:.1f} {cy + r_center * 0.6:.1f} {cx + r_center * 0.4:.1f} {cy + r_center * 0.18:.1f}" fill="none" stroke="{INK}" stroke-width="5.5" stroke-linecap="round"/>')
    return "".join(out)

parts.append('<g id="flowers">')
parts.append(f'<path d="M 668 574 C 680 630 650 670 642 734" fill="none" stroke="{INK}" stroke-width="15" stroke-linecap="round"/>')
parts.append(f'<path d="M 668 574 C 680 630 650 670 642 734" fill="none" stroke="{GREEN}" stroke-width="8" stroke-linecap="round"/>')
parts.append(f'<path d="M 662 640 C 690 618 716 622 726 642 C 704 660 678 658 662 640 Z" fill="{GREEN}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>')
parts.append(f'<path d="M 652 676 C 624 660 604 668 598 688 C 620 702 642 696 652 676 Z" fill="{GREEN}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/>')
parts.append(f'<g class="art-egg daisy-egg" data-egg="daisy">{daisy(674, 512, 64, 44, 8, CREAM, MUSTARD, True, 0.2, True)}</g>')
parts.append(daisy(744, 668, 26, 18, 6, PINK, MUSTARD, False, 0.5))
parts.append(f'<path d="M 744 684 C 748 704 744 716 738 724" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>')
parts.append('</g>')

# ---------- 蛋糕 ----------
parts.append('<g id="cake">')
# 蛋糕盤
parts.append(ellipse(400, 720, 192, 24, MUSTARD, INK, 6))
parts.append(ellipse(400, 716, 160, 14, CREAM, INK, 4.5))
# 底層
parts.append(rr(238, 618, 324, 96, 16, TOMATO, INK, 6))
for (sx, sy, ang, col) in [(286, 676, 28, CREAM), (330, 690, -20, MUSTARD), (456, 682, 34, CREAM), (508, 670, -26, MUSTARD), (392, 694, 12, CREAM), (536, 692, 18, MUSTARD)]:
    parts.append(f'<rect x="{sx - 8}" y="{sy - 3}" width="16" height="6" rx="3" fill="{col}" transform="rotate({ang} {sx} {sy})"/>')
# 底層糖霜
drips = [(264, 30, 42), (316, 26, 28), (368, 32, 48), (424, 28, 32), (478, 30, 46), (530, 26, 28)]
for (dx, dw, dl) in drips:
    parts.append(rr(dx - dw / 2, 618, dw, dl, dw / 2, CREAM, INK, 5.5))
parts.append(rr(232, 602, 336, 34, 16, CREAM, INK, 6))
# 中層
parts.append(rr(286, 542, 228, 88, 14, MUSTARD, INK, 6))
for (sx, sy, ang, col) in [(316, 596, 20, TOMATO), (362, 606, -16, SKY), (440, 600, 24, CREAM), (486, 592, -22, TOMATO), (410, 610, 10, SKY)]:
    parts.append(f'<rect x="{sx - 7}" y="{sy - 3}" width="14" height="6" rx="3" fill="{col}" transform="rotate({ang} {sx} {sy})"/>')
for (dx, dw, dl) in [(312, 26, 26), (360, 24, 38), (412, 26, 24), (462, 24, 36), (502, 22, 24)]:
    parts.append(rr(dx - dw / 2, 538, dw, dl, dw / 2, CREAM, INK, 5.5))
parts.append(rr(280, 524, 240, 32, 14, CREAM, INK, 6))
# 頂層
parts.append(rr(334, 470, 132, 70, 12, CREAM, INK, 6))
for (cx_, cy_) in [(356, 512), (444, 512), (400, 520)]:
    parts.append(circle(cx_, cy_, 6, TOMATO, INK, 3.5))
for (dx, dw, dl) in [(352, 22, 22), (392, 24, 32), (434, 22, 22)]:
    parts.append(rr(dx - dw / 2, 466, dw, dl, dw / 2, SKY, INK, 5.5))
parts.append(rr(328, 452, 144, 30, 13, SKY, INK, 6))

# 蠟燭
parts.append(f'<clipPath id="candleClip"><rect x="-8" y="0" width="16" height="58" rx="8"/></clipPath>')
candle_cols = [TOMATO, MUSTARD, TOMATO, MUSTARD, TOMATO]
for i, cx_ in enumerate([356, 378, 400, 422, 444]):
    top = 410
    parts.append(f'<line x1="{cx_}" y1="{top}" x2="{cx_}" y2="{top - 8}" stroke="{INK}" stroke-width="5" stroke-linecap="round"/>')
    parts.append(f'<g transform="translate({cx_} {top})"><g clip-path="url(#candleClip)">')
    parts.append(f'<rect x="-8" y="0" width="16" height="58" fill="{CREAM}"/>')
    for j in range(3):
        parts.append(f'<rect x="-18" y="{8 + j * 18}" width="36" height="8" fill="{candle_cols[i]}" transform="rotate(-24 0 {12 + j * 18})"/>')
    parts.append('</g>')
    parts.append(rr(-8, 0, 16, 58, 8, "none", INK, 5))
    parts.append('</g>')
    # 火焰（可互動：吹熄後隱藏）
    parts.append(f'<g class="flame" data-candle="{i}" tabindex="0" role="button" aria-label="吹熄第 {i + 1} 支蠟燭">')
    parts.append(f'<path class="flame-outer" d="M {cx_} {top - 34} C {cx_ + 15} {top - 20} {cx_ + 11} {top - 5} {cx_} {top - 5} C {cx_ - 11} {top - 5} {cx_ - 15} {top - 20} {cx_} {top - 34} Z" fill="{MUSTARD}" stroke="{INK}" stroke-width="4.5" stroke-linejoin="round"/>')
    parts.append(f'<path d="M {cx_} {top - 22} C {cx_ + 6} {top - 15} {cx_ + 5} {top - 9} {cx_} {top - 9} C {cx_ - 5} {top - 9} {cx_ - 6} {top - 15} {cx_} {top - 22} Z" fill="{TOMATO}"/>')
    parts.append('</g>')
parts.append('</g>')

# ---------- 大標題 HAPPY BIRTHDAY ----------
parts.append('<g id="headline">')
parts.append(f'<g transform="rotate(-3 400 150)">')
parts.append(f'<text x="408" y="212" text-anchor="middle" class="chunky" font-size="172" letter-spacing="4" fill="{INK}" stroke="{INK}" stroke-width="14" stroke-linejoin="round" paint-order="stroke">HAPPY</text>')
parts.append(f'<text x="400" y="204" text-anchor="middle" class="chunky" font-size="172" letter-spacing="4" fill="{MUSTARD}" stroke="{INK}" stroke-width="14" stroke-linejoin="round" paint-order="stroke">HAPPY</text>')
parts.append('</g>')
parts.append(f'<g transform="rotate(1.6 400 300)">')
parts.append(f'<text x="407" y="338" text-anchor="middle" class="chunky" font-size="132" letter-spacing="2" fill="{INK}" stroke="{INK}" stroke-width="13" stroke-linejoin="round" paint-order="stroke">BIRTHDAY</text>')
parts.append(f'<text x="400" y="331" text-anchor="middle" class="chunky" font-size="132" letter-spacing="2" fill="{CREAM}" stroke="{INK}" stroke-width="13" stroke-linejoin="round" paint-order="stroke">BIRTHDAY</text>')
parts.append('</g>')
parts.append('</g>')

# ---------- 左上角貼紙 ----------
parts.append('<g id="sticker" transform="translate(34 26) rotate(-4)">')
parts.append(rr(5, 5, 204, 44, 22, INK))
parts.append(rr(0, 0, 204, 44, 22, CREAM, INK, 4.5))
parts.append(f'<text x="102" y="31" text-anchor="middle" class="chunky" font-size="23" letter-spacing="1" fill="{INK}">MAKE A WISH!</text>')
parts.append('</g>')

parts.append('</svg>')

svg = "\n".join(parts)
(ASSETS / "card-art.svg").write_text(svg, encoding="utf-8")
print("wrote", ASSETS / "card-art.svg", len(svg), "chars")
