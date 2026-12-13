"""Check that a font draws every glyph its glyph map names.

Usage: python verify_font.py <font.ttf> <glyphmap.json>
Prints one JSON object: the codepoints missing from the cmap and the glyphs with no outline.
"""

import json
import sys

from fontTools.pens.boundsPen import BoundsPen
from fontTools.ttLib import TTFont

font_path, glyphmap_path = sys.argv[1:]
font = TTFont(font_path)
cmap = font.getBestCmap()
glyph_set = font.getGlyphSet()
glyph_map = json.load(open(glyphmap_path))

missing, empty = [], []
for name, codepoint in glyph_map.items():
    glyph_name = cmap.get(codepoint)
    if glyph_name is None:
        missing.append(name)
        continue
    pen = BoundsPen(glyph_set)
    glyph_set[glyph_name].draw(pen)
    if pen.bounds is None:
        empty.append(name)

name_table = font["name"]
print(
    json.dumps(
        {
            "missing": missing,
            "empty": empty,
            "copyright": name_table.getDebugName(0),
            "license": name_table.getDebugName(13),
        }
    )
)
