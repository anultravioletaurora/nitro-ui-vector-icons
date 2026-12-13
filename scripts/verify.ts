/**
 * Checks every generated icon set: the font draws each glyph in the glyph map, and each icon
 * has a matching SVG. Needs the Python tools from `bun run setup:python`.
 *
 * Usage: bun run verify
 */
import { existsSync, readdirSync, readFileSync } from 'fs'
import { join } from 'path'
import { packageDirectories, readGeneratorConfig } from './lib/config'

const root = join(import.meta.dir, '..')
const python = join(root, '.venv/bin/python')
let failed = false

function fail(message: string) {
	console.error(`✗ ${message}`)
	failed = true
}

for (const packageDir of packageDirectories(root)) {
	const config = readGeneratorConfig(packageDir)
	for (const set of config.iconSets) {
		const label = `${packageDir.split('/').pop()}/${set.componentName}`
		const glyphMapPath = join(packageDir, set.glyphMap)
		const glyphMap: Record<string, number> = JSON.parse(readFileSync(glyphMapPath, 'utf8'))

		const result = Bun.spawnSync([
			python,
			'-I',
			join(root, 'scripts/lib/verify_font.py'),
			join(packageDir, set.font),
			glyphMapPath,
		])
		if (result.exitCode !== 0) {
			fail(`${label}: ${result.stderr.toString()}`)
			continue
		}
		const font = JSON.parse(result.stdout.toString())
		if (font.missing.length) fail(`${label}: not in the font: ${font.missing.join(', ')}`)
		if (font.empty.length) fail(`${label}: empty glyphs: ${font.empty.join(', ')}`)

		const svgDir = join(packageDir, set.svgOutput)
		const svgs = new Set(
			existsSync(svgDir)
				? readdirSync(svgDir)
						.filter((f) => f.endsWith('.svg'))
						.map((f) => f.slice(0, -4))
				: [],
		)
		const noSvg = Object.keys(glyphMap).filter((n) => !svgs.has(n))
		const noGlyph = [...svgs].filter((n) => !(n in glyphMap))
		if (noSvg.length) fail(`${label}: no SVG for ${noSvg.join(', ')}`)
		if (noGlyph.length) fail(`${label}: SVG without a glyph: ${noGlyph.join(', ')}`)

		console.log(
			`✓ ${label}: ${Object.keys(glyphMap).length} glyphs, ${svgs.size} SVGs — ${font.copyright}`,
		)
	}
}

if (failed) process.exit(1)
