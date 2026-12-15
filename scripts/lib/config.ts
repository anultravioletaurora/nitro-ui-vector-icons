import { existsSync, readdirSync, readFileSync } from 'fs'
import { join } from 'path'

export interface IconSetConfig {
	/** `svg` builds a font from SVG icons, `font` redistributes an upstream font as is. */
	mode: 'svg' | 'font'
	componentName: string
	/** Entry point file name in src/, without extension. `index` is the package root. */
	entry: string
	familyName?: string
	postScriptName?: string
	svgSource: string
	fontSource?: string
	css?: string
	cssPrefix?: string
	font: string
	glyphMap: string
	svgOutput: string
	/** Part of each SVG's file name to leave out of the icon name, such as Phosphor's `-bold`. */
	nameSuffix?: string
	/** Names the upstream CSS lists that the font cannot draw, such as MDI's `blank`. */
	exclude?: string[]
}

export interface GeneratorConfig {
	upstream: {
		package: string
		license: string
		licenseFile: string
		apacheLicense?: boolean
	}
	iconSets: IconSetConfig[]
	fontMetadata?: Record<string, string>
}

export function readGeneratorConfig(packageDir: string): GeneratorConfig {
	return JSON.parse(readFileSync(join(packageDir, 'generator.json'), 'utf8'))
}

export function packageDirectories(root: string): string[] {
	const packages = join(root, 'packages')
	return readdirSync(packages)
		.map((name) => join(packages, name))
		.filter((dir) => existsSync(join(dir, 'generator.json')))
		.sort()
}
