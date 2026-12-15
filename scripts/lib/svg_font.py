"""Build a monochrome TrueType icon font from a directory of SVG icons.

Strokes are expanded into exact outlines with picosvg and skia-pathops, so stroked icon sets
such as Iconoir keep their geometry instead of being re-traced from a bitmap. Shapes are painted
in document order: white shapes knock out what is under them, every other colour adds ink.

Usage: python svg_font.py <config.json>
"""

import json
import re
import shutil
import sys
from pathlib import Path

import pathops
from fontTools.fontBuilder import FontBuilder
from fontTools.misc import timeTools
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.recordingPen import RecordingPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from picosvg.svg import SVG
from picosvg.svg_pathops import skia_path

UNITS_PER_EM = 2400
ASCENT = UNITS_PER_EM * 7 // 8
DESCENT = ASCENT - UNITS_PER_EM
FIRST_CODEPOINT = 0xE000
LAST_CODEPOINT = 0xF8FF
KNOCKOUT_COLOURS = {"white", "#fff", "#ffffff"}


def svg_outline(svg_path: Path) -> tuple[pathops.Path, tuple[float, float, float]]:
    # picosvg reads plain numbers only, and Ionicons writes `stroke-width="32px"`.
    source = re.sub(r'(\d)px"', r'\1"', svg_path.read_text())
    svg = SVG.fromstring(source).topicosvg()
    min_x, min_y, width, height = svg.view_box()
    if width != height:
        raise ValueError(f"{svg_path.name}: viewBox must be square, got {width}x{height}")

    outline = pathops.Path()
    for shape in svg.shapes():
        fill = (shape.fill or "").strip().lower()
        if fill in ("", "none"):
            continue
        path = skia_path(shape.as_cmd_seq(), shape.fill_rule)
        operator = (
            pathops.PathOp.DIFFERENCE if fill in KNOCKOUT_COLOURS else pathops.PathOp.UNION
        )
        outline = pathops.op(outline, path, operator, fix_winding=True)

    outline.simplify(fix_winding=True)
    return outline, (min_x, min_y, width)


def draw_glyph(outline: pathops.Path, view_box: tuple[float, float, float]):
    min_x, min_y, size = view_box
    scale = UNITS_PER_EM / size
    transform = (scale, 0, 0, -scale, -min_x * scale, ASCENT + min_y * scale)

    recording = RecordingPen()
    outline.draw(TransformPen(recording, transform))

    pen = TTGlyphPen(None)
    recording.replay(Cu2QuPen(pen, max_err=1))
    return pen.glyph()


def outline_svg(outline: pathops.Path, view_box: tuple[float, float, float]) -> str:
    """A fill-only SVG of the outline, for image slots such as tab bar icons."""
    min_x, min_y, size = view_box
    pen = SVGPathPen(None, ntos=lambda n: f"{round(n, 3):g}")
    outline.draw(pen)
    view = f"{min_x:g} {min_y:g} {size:g} {size:g}"
    # 24 points whatever the upstream grid, since image slots draw an SVG at its own size.
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" '
        f'viewBox="{view}"><path d="{pen.getCommands()}"/></svg>\n'
    )


def assign_codepoints(names: list[str], previous: dict[str, int]) -> dict[str, int]:
    """Keep the codepoint of every icon that already shipped and never reuse a retired one."""
    codepoints = {name: previous[name] for name in names if name in previous}
    next_codepoint = max(previous.values(), default=FIRST_CODEPOINT - 1) + 1
    for name in names:
        if name not in codepoints:
            codepoints[name] = next_codepoint
            next_codepoint += 1
    if next_codepoint - 1 > LAST_CODEPOINT:
        raise ValueError("ran out of Private Use Area codepoints")
    return dict(sorted(codepoints.items()))


def build(config: dict) -> None:
    svg_dir = Path(config["svgDirectory"])
    font_path = Path(config["fontFile"])
    glyphmap_path = Path(config["glyphMap"])

    previous = json.loads(glyphmap_path.read_text()) if glyphmap_path.exists() else {}
    suffix = config.get("nameSuffix", "")
    svgs = {p.stem.removesuffix(suffix): p for p in sorted(svg_dir.glob("*.svg"))}
    codepoints = assign_codepoints(list(svgs), previous)

    svg_output = Path(config["svgOutputDirectory"])
    if svg_output.exists():
        shutil.rmtree(svg_output)
    svg_output.mkdir(parents=True)

    glyphs = {".notdef": TTGlyphPen(None).glyph()}
    for name in codepoints:
        outline, view_box = svg_outline(svgs[name])
        glyph = draw_glyph(outline, view_box)
        if glyph.numberOfContours == 0:
            raise ValueError(f"{name}: produced an empty glyph")
        glyphs[name] = glyph
        (svg_output / f"{name}.svg").write_text(outline_svg(outline, view_box))

    glyph_order = list(glyphs)
    builder = FontBuilder(UNITS_PER_EM, isTTF=True)
    builder.setupGlyphOrder(glyph_order)
    builder.setupCharacterMap({cp: name for name, cp in codepoints.items()})
    builder.setupGlyf(glyphs)
    builder.setupHorizontalMetrics(
        {name: (UNITS_PER_EM, getattr(glyph, "xMin", 0)) for name, glyph in glyphs.items()}
    )
    builder.setupHorizontalHeader(ascent=ASCENT, descent=DESCENT, lineGap=0)
    builder.setupNameTable(
        {
            "familyName": config["familyName"],
            "styleName": "Regular",
            "uniqueFontIdentifier": f"{config['postScriptName']}-{config['version']}",
            "fullName": config["familyName"],
            "psName": config["postScriptName"],
            "version": f"Version {config['version']}",
            "copyright": config["copyright"],
            "licenseDescription": config["licenseDescription"],
            "licenseInfoURL": config["licenseURL"],
            "designer": config["designer"],
            "designerURL": config["designerURL"],
            "description": config["description"],
        }
    )
    builder.setupOS2(
        sTypoAscender=ASCENT,
        sTypoDescender=DESCENT,
        sTypoLineGap=0,
        usWinAscent=ASCENT,
        usWinDescent=-DESCENT,
        fsSelection=0x40,
        achVendID="NUVI",
    )
    builder.setupPost(keepGlyphNames=True)
    builder.setupHead(unitsPerEm=UNITS_PER_EM, fontRevision=float(config["fontRevision"]))
    builder.updateHead(created=-timeTools.epoch_diff, modified=-timeTools.epoch_diff)

    font_path.parent.mkdir(parents=True, exist_ok=True)
    builder.save(str(font_path))
    glyphmap_path.parent.mkdir(parents=True, exist_ok=True)
    glyphmap_path.write_text(json.dumps(codepoints, indent="\t") + "\n")
    print(f"{config['familyName']}: {len(codepoints)} glyphs -> {font_path}")


if __name__ == "__main__":
    build(json.loads(Path(sys.argv[1]).read_text()))
