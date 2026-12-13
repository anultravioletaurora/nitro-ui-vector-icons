import { readFileSync } from 'fs'

export interface FontMetrics {
	unitsPerEm: number
	ascent: number
	descent: number
}

/** Reads `head.unitsPerEm` and `hhea` ascender and descender from a TrueType or OpenType font. */
export function readFontMetrics(path: string): FontMetrics {
	const font = new DataView(readFileSync(path).buffer)
	const numTables = font.getUint16(4)
	const tables = new Map<string, number>()
	for (let i = 0; i < numTables; i++) {
		const record = 12 + i * 16
		const tag = String.fromCharCode(...[0, 1, 2, 3].map((j) => font.getUint8(record + j)))
		tables.set(tag, font.getUint32(record + 8))
	}
	const head = tables.get('head')
	const hhea = tables.get('hhea')
	if (head === undefined || hhea === undefined)
		throw new Error(`${path} has no head or hhea table`)
	return {
		unitsPerEm: font.getUint16(head + 18),
		ascent: font.getInt16(hhea + 4),
		descent: font.getInt16(hhea + 6),
	}
}
