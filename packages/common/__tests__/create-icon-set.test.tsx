import { beforeAll, describe, expect, mock, test } from 'bun:test'
import type { FontAsset } from 'nitro-ui-renderer'
import type { createIconSet as CreateIconSet } from '../src/create-icon-set'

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
})
