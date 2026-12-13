import { describe, expect, test } from 'bun:test'
import { MISSING_GLYPH, resolveGlyph } from '../src/resolve-glyph'

describe('resolveGlyph', () => {
	const glyphMap = { home: 0xf02dc, star: 0xe000, literal: 'A', empty: '' }

	test('turns a codepoint into its character', () => {
		expect(resolveGlyph(glyphMap, 'home')).toBe('\u{F02DC}')
		expect(resolveGlyph(glyphMap, 'star')).toBe('')
	})

	test('draws string glyphs as they are', () => {
		expect(resolveGlyph(glyphMap, 'literal')).toBe('A')
	})

	test('falls back to ? for unknown or empty glyphs', () => {
		expect(resolveGlyph(glyphMap, 'missing')).toBe(MISSING_GLYPH)
		expect(resolveGlyph(glyphMap, 'empty')).toBe(MISSING_GLYPH)
	})

	test('ignores names inherited from Object.prototype', () => {
		expect(resolveGlyph(glyphMap, 'toString')).toBe(MISSING_GLYPH)
		expect(resolveGlyph(glyphMap, 'constructor')).toBe(MISSING_GLYPH)
	})
})
