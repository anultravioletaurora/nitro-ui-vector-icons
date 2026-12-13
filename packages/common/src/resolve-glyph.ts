/** Icon names mapped to a codepoint, or to the string to draw. */
export type GlyphMap = Record<string, number | string>

export const MISSING_GLYPH = '?'

export function resolveGlyph(glyphMap: GlyphMap, name: string): string {
	const glyph = Object.hasOwn(glyphMap, name) ? glyphMap[name] : undefined
	if (glyph === undefined || glyph === '') return MISSING_GLYPH
	return typeof glyph === 'number' ? String.fromCodePoint(glyph) : glyph
}
