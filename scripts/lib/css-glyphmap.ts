/**
 * Reads `.prefix-name::before { content: "\F02DC"; }` rules into a name to codepoint map,
 * the same glyph map format react-native-vector-icons generates.
 */
export function parseCssGlyphMap(css: string, prefix: string): Record<string, number> {
	const escaped = prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
	const rule = new RegExp(
		`${escaped}([\\w-]+)::?before\\s*\\{[^}]*?content:\\s*["']\\\\([0-9a-fA-F]+)["']`,
		'g',
	)
	const glyphs: Record<string, number> = {}
	for (const [, name, hex] of css.matchAll(rule)) {
		glyphs[name!] = parseInt(hex!, 16)
	}
	return Object.fromEntries(Object.entries(glyphs).sort(([a], [b]) => (a < b ? -1 : 1)))
}
