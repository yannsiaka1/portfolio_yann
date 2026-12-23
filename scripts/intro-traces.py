"""Contours des lettres de l'intro « Siya » : écrit src/intro/traces.json à partir des polices du site.

    pip install fonttools brotli
    python3 scripts/intro-traces.py        (après npm install)

À relancer seulement si la police, la graisse ou la chasse du nom changent (tokens.css : --fw-name, --stretch-name).
Les positions des lettres dans src/intro/intro.js (PEN, DOT, STOPS) viennent des mêmes réglages.

Le « y » et le « Y » sont découpés aux mêmes endroits (bras, creux, jonction, bout de la queue), puis échantillonnés avec
le même nombre de points : l'intro passe de l'un à l'autre, la queue du « y » se déroule et devient le pied du « Y ».
"""
import json
import math
import pathlib
import re

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = pathlib.Path(__file__).resolve().parent.parent
FONTS = ROOT / 'node_modules' / '@fontsource-variable'


def outlines(file, chars, axes):
    """Contours SVG des caractères, à la graisse et à la chasse voulues (en millièmes de cadratin)."""
    font = instancer.instantiateVariableFont(TTFont(FONTS / file), axes)
    glyphs, cmap = font.getGlyphSet(), font.getBestCmap()
    out = {}
    for char in chars:
        pen = SVGPathPen(glyphs, ntos=lambda v: f'{v:.0f}')
        glyphs[cmap[ord(char)]].draw(pen)
        out[char] = pen.getCommands()
    return out


def flatten(path):
    """Contour fermé -> liste de points ; chaque courbe devient quatre segments."""
    tokens = re.findall(r'[MLHVQZ]|-?\d+', path)
    points, i, command, x, y = [], 0, None, 0, 0
    while i < len(tokens):
        if tokens[i].isalpha():
            command = tokens[i]
            i += 1
            if command == 'Z':
                break
        if command in 'ML':
            x, y = int(tokens[i]), int(tokens[i + 1])
            i += 2
            command = 'L'
            points.append((x, y))
        elif command == 'H':
            x = int(tokens[i])
            i += 1
            points.append((x, y))
        elif command == 'V':
            y = int(tokens[i])
            i += 1
            points.append((x, y))
        elif command == 'Q':
            cx, cy, nx, ny = map(int, tokens[i:i + 4])
            i += 4
            for k in range(1, 5):
                t = k / 4
                points.append(((1 - t) ** 2 * x + 2 * t * (1 - t) * cx + t * t * nx, (1 - t) ** 2 * y + 2 * t * (1 - t) * cy + t * t * ny))
            x, y = nx, ny
    return points


def between(points, start, end):
    """Portion du contour entre deux repères, dans le sens du tracé."""
    nearest = lambda target: min(range(len(points)), key=lambda i: math.dist(points[i], target))
    i, last = nearest(start), nearest(end)
    out = [points[i]]
    while i != last:
        i = (i + 1) % len(points)
        out.append(points[i])
    return out


def sample(line, count):
    """`count` points régulièrement espacés le long d'une ligne brisée, sans le dernier."""
    length = [0]
    for p, q in zip(line, line[1:]):
        length.append(length[-1] + math.dist(p, q))
    out = []
    for k in range(count):
        at = length[-1] * k / count
        j = min(max(i for i in range(len(length)) if length[i] <= at + 1e-9), len(line) - 2)
        u = (at - length[j]) / (length[j + 1] - length[j] or 1)
        (ax, ay), (bx, by) = line[j], line[j + 1]
        out += [round(ax + (bx - ax) * u), round(ay + (by - ay) * u)]
    return out


archivo = outlines('archivo/files/archivo-latin-wdth-normal.woff2', 'SıaynkY', {'wdth': 125, 'wght': 680})
mono = outlines('jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2', '$whoami', {'wght': 500})

# mêmes repères sur les deux lettres : (point du « y », point du « Y », nombre de points jusqu'au repère suivant)
MARKS = [((4, 527), (18, 687), 1), ((171, 527), (219, 687), 6), ((342, 135), (439, 410), 1), ((350, 135), (448, 410), 6), ((505, 527), (670, 687), 1), ((666, 527), (861, 687), 1),
         ((449, 49), (524, 277), 18), ((46, -183), (524, 0), 1), ((46, -87), (355, 0), 12), ((262, 0), (355, 277), 1)]
low, high = [], []
for (a, b, count), (a_next, b_next, _) in zip(MARKS, MARKS[1:] + MARKS[:1]):
    low += sample(between(flatten(archivo['y']), a, a_next), count)
    high += sample(between(flatten(archivo['Y']), b, b_next), count)

traces = {**{c: archivo[c] for c in 'Sıank'}, 'y': low, 'Y': high, 'mono': mono}
target = ROOT / 'src' / 'intro' / 'traces.json'
target.write_text(json.dumps(traces, ensure_ascii=False, separators=(',', ':')) + '\n', 'utf-8')
print(f'{target.relative_to(ROOT)} : {len(low) // 2} points pour le passage du « y » au « Y », {target.stat().st_size} octets')
