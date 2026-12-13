import { beforeAll, describe, expect, mock, test } from 'bun:test'
import type { FontAsset } from 'nitro-ui-renderer'
import type { createIconSet as CreateIconSet, IconNameOf } from '../src/create-icon-set'

mock.module('nitro-ui-renderer', () => ({ Text: 'Text' }))

let createIconSet: typeof CreateIconSet
beforeAll(async () => {
	;({ createIconSet } = await import('../src/create-icon-set'))
})

const font = 'test-font' as FontAsset
const glyphMap = { home: 0xe000, star: 0xe001 }

describe('createIconSet', () => {
	test('renders the glyph in the set font at the given size and colour', () => {
		const Icon = createIconSet(glyphMap, { postScriptName: 'Test', font })
		const element = Icon({ name: 'home', size: 24, color: 'red', layout: { margin: 4 } })
		expect(element.type).toBe('Text')
		expect(element.props).toMatchObject({
			children: '',
			font,
			fontSize: 24,
			color: 'red',
			numberOfLines: 1,
			ellipsizeMode: 'clip',
			layout: { margin: 4 },
		})
	})

	test('defaults to a 12 point black glyph like react-native-vector-icons', () => {
		const Icon = createIconSet(glyphMap, { postScriptName: 'Test', font })
		expect(Icon({ name: 'star' }).props).toMatchObject({ fontSize: 12, color: 'black' })
	})

	test('exposes the glyph map helpers', () => {
		const Icon = createIconSet(glyphMap, { postScriptName: 'Test', font })
		expect(Icon.displayName).toBe('Icon(Test)')
		expect(Icon.font).toBe(font)
		expect(Icon.hasIcon('home')).toBe(true)
		expect(Icon.hasIcon('nope')).toBe(false)
		expect(Icon.getGlyph('star')).toBe('')
		expect(Icon.getRawGlyphMap()).toBe(glyphMap)
	})

	test('exposes the font name and metrics', () => {
		const metrics = { unitsPerEm: 512, ascent: 448, descent: -64 }
		const Icon = createIconSet(glyphMap, { postScriptName: 'Test', font, metrics })
		expect(Icon.postScriptName).toBe('Test')
		expect(Icon.metrics).toEqual(metrics)
		expect(createIconSet(glyphMap, { postScriptName: 'Test', font }).metrics).toBeUndefined()
	})

	test('infers the icon names of a set', () => {
		const Icon = createIconSet(glyphMap, { postScriptName: 'Test', font })
		const name: IconNameOf<typeof Icon> = 'home'
		// @ts-expect-error not in the glyph map
		const missing: IconNameOf<typeof Icon> = 'nope'
		expect<string[]>([name, missing]).toEqual(['home', 'nope'])
	})
})
