import { describe, expect, it } from 'nitro-ui-harness'
import { Text } from 'nitro-ui-renderer'
import type { GlyphMap, IconComponent } from '@nitro-ui-vector-icons/common'
import { measure } from './measure'

const SIZE = 48

/**
 * Checks that a set's font loads and draws its heart at the right size. Each set gets its own test file: test bundles
 * inline every font they import, and all fifteen together are too much for an emulator to load in one go.
 */
export function testIconSet<GM extends GlyphMap & { heart: number }>(
	name: string,
	Icon: IconComponent<GM>,
) {
	const heart = 'heart' as Extract<keyof GM, string>

	describe(name, () => {
		it('draws a glyph as a square em box', async () => {
			const { width, height } = await measure(<Icon name={heart} size={SIZE} />)
			expect(height).toBeCloseTo(SIZE, 0)
			// Android adds a glyph's overhang to the text's width, rounded up to whole pixels, and some
			// glyphs reach a few font units past their advance (Bootstrap's heart spans -10 to 2410 of 2400).
			expect(width).toBeGreaterThanOrEqual(SIZE - 0.5)
			expect(width).toBeLessThanOrEqual(SIZE + 1.5)
		})

		it('draws the glyph from its own font, not a fallback', async () => {
			const glyph = Icon.getGlyph(heart)
			const icon = await measure(<Icon name={heart} size={SIZE} />)
			const fallback = await measure(
				<Text fontSize={SIZE} numberOfLines={1}>
					{glyph}
				</Text>,
			)
			expect(
				Math.abs(icon.width - fallback.width) + Math.abs(icon.height - fallback.height),
			).toBeGreaterThan(1)
		})

		it('scales with size', async () => {
			const small = await measure(<Icon name={heart} size={16} />)
			const large = await measure(<Icon name={heart} size={64} />)
			expect(small.height).toBeCloseTo(16, 0)
			expect(large.height).toBeCloseTo(64, 0)
		})

		it('draws ? for an unknown name', async () => {
			expect(Icon.hasIcon('not-an-icon')).toBe(false)
			const { width } = await measure(<Icon name={'not-an-icon' as never} size={SIZE} />)
			expect(width).toBeGreaterThan(0)
		})
	})
}
