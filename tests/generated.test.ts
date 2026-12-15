import { describe, expect, test } from 'bun:test'
import { existsSync, readdirSync, readFileSync } from 'fs'
import { join } from 'path'
import { packageDirectories, readGeneratorConfig } from '../scripts/lib/config'
import { readFontMetrics } from '../scripts/lib/font-metrics'

const root = join(import.meta.dir, '..')

/** JavaScript lists keys that are integers first, such as the icon `123`. */
const inKeyOrder = (names: string[]) => Object.keys(Object.fromEntries(names.map((n) => [n, 0])))

for (const packageDir of packageDirectories(root)) {
	const config = readGeneratorConfig(packageDir)
	const manifest = JSON.parse(readFileSync(join(packageDir, 'package.json'), 'utf8'))

	describe(manifest.name, () => {
		test('redistributes the upstream license', () => {
			expect(existsSync(join(packageDir, 'LICENSE'))).toBe(true)
			expect(existsSync(join(packageDir, config.upstream.licenseFile))).toBe(true)
			expect(manifest.files).toContain(config.upstream.licenseFile)
			if (config.upstream.apacheLicense) {
				expect(manifest.files).toContain('LICENSE-Apache-2.0')
				expect(manifest.license).toContain('Apache-2.0')
			}
		})

		for (const set of config.iconSets) {
			describe(set.componentName, () => {
				const glyphMap: Record<string, number> = JSON.parse(
					readFileSync(join(packageDir, set.glyphMap), 'utf8'),
				)
				const names = Object.keys(glyphMap)

				test('has a sorted glyph map with unique codepoints', () => {
					expect(names.length).toBeGreaterThan(0)
					expect(names).toEqual(inKeyOrder([...names].sort()))
					expect(new Set(Object.values(glyphMap)).size).toBe(names.length)
				})

				test('ships one SVG per icon', () => {
					const svgs = readdirSync(join(packageDir, set.svgOutput))
						.filter((f) => f.endsWith('.svg'))
						.map((f) => f.slice(0, -4))
						.sort()
					expect(inKeyOrder(svgs)).toEqual(names)
				})

				test('exports its entry point', () => {
					const entry = set.entry === 'index' ? '.' : `./${set.entry}`
					expect(manifest.exports[entry]).toBe(`./src/${set.entry}.ts`)
					const source = readFileSync(join(packageDir, 'src', `${set.entry}.ts`), 'utf8')
					expect(source).toContain(`export const ${set.componentName} = createIconSet(`)
				})

				test("passes the font's vertical metrics", () => {
					const { unitsPerEm, ascent, descent } = readFontMetrics(
						join(packageDir, set.font),
					)
					const source = readFileSync(join(packageDir, 'src', `${set.entry}.ts`), 'utf8')
					expect(source).toContain(
						`metrics: { unitsPerEm: ${unitsPerEm}, ascent: ${ascent}, descent: ${descent} },`,
					)
					expect(ascent - descent).toBe(unitsPerEm)
				})

				if (set.mode === 'svg') {
					test('uses Private Use Area codepoints', () => {
						for (const codepoint of Object.values(glyphMap)) {
							expect(codepoint).toBeGreaterThanOrEqual(0xe000)
							expect(codepoint).toBeLessThanOrEqual(0xf8ff)
						}
					})

					test('outlines every SVG into fill-only paths', () => {
						const dir = join(packageDir, set.svgOutput)
						for (const file of readdirSync(dir)) {
							const svg = readFileSync(join(dir, file), 'utf8')
							expect(svg).not.toContain('stroke')
							expect(svg).toMatch(
								/^<svg [^>]*width="24" height="24" viewBox="0 0 (\d+) \1"><path d="M[^"]+"\/><\/svg>\n$/,
							)
						}
					})
				}
			})
		}
	})
}
