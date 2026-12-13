import { describe, expect, test } from 'bun:test'
import { parseCssGlyphMap } from '../lib/css-glyphmap'

describe('parseCssGlyphMap', () => {
	test('reads ::before content codepoints and sorts by name', () => {
		const css = `
.mdi-home::before {
  content: "\\F02DC";
}
.mdi-abacus::before {
  content: "\\F16E0";
}
.mdi-blank::before {
  content: "\\F68C";
  visibility: hidden;
}
.mdi-spin:before { animation: spin 2s infinite; }
`
		expect(parseCssGlyphMap(css, '.mdi-')).toEqual({
			abacus: 0xf16e0,
			blank: 0xf68c,
			home: 0xf02dc,
		})
	})

	test('ignores rules with another prefix', () => {
		expect(parseCssGlyphMap('.fa-home:before { content: "\\f015"; }', '.mdi-')).toEqual({})
	})
})
