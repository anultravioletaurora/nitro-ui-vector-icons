import { describe, expect, it } from 'nitro-ui-harness'
import { svgs } from '../svgs'

describe('SVG imports', () => {
	for (const [name, svg] of Object.entries(svgs)) {
		it(`decodes the ${name} heart`, async () => {
			const image = await svg.loadImage()
			expect(image.width).toBeGreaterThan(0)
			expect(image.height).toBeGreaterThan(0)
		})
	}
})
