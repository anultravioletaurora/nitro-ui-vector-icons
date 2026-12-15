/**
 * Builds the icon browser published to GitHub Pages into site/dist.
 *
 * Usage: bun run site:build
 */
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'fs'
import { join } from 'path'
import { packageDirectories, readGeneratorConfig } from './lib/config'

const root = join(import.meta.dir, '..')
const source = join(root, 'site')
const dist = join(source, 'dist')

interface PackInfo {
	title: string
	author: string
	authorUrl: string
	homepage: string
	license: string
	licenseUrl: string
}

const packInfo: Record<string, PackInfo> = {
	iconoir: {
		title: 'Iconoir',
		author: 'Luca Burgio',
		authorUrl: 'https://github.com/lucaburgio',
		homepage: 'https://iconoir.com',
		license: 'MIT',
		licenseUrl: 'https://github.com/iconoir-icons/iconoir/blob/main/LICENSE',
	},
	lucide: {
		title: 'Lucide',
		author: 'Lucide Icons and Contributors',
		authorUrl: 'https://github.com/lucide-icons/lucide/graphs/contributors',
		homepage: 'https://lucide.dev',
		license: 'ISC and MIT',
		licenseUrl: 'https://github.com/lucide-icons/lucide/blob/main/LICENSE',
	},
	tabler: {
		title: 'Tabler Icons',
		author: 'Paweł Kuna',
		authorUrl: 'https://github.com/codecalm',
		homepage: 'https://tabler.io/icons',
		license: 'MIT',
		licenseUrl: 'https://github.com/tabler/tabler-icons/blob/main/LICENSE',
	},
	phosphor: {
		title: 'Phosphor',
		author: 'Phosphor Icons',
		authorUrl: 'https://github.com/phosphor-icons',
		homepage: 'https://phosphoricons.com',
		license: 'MIT',
		licenseUrl: 'https://github.com/phosphor-icons/core/blob/main/LICENSE',
	},
	ionicons: {
		title: 'Ionicons',
		author: 'Ionic',
		authorUrl: 'https://ionic.io',
		homepage: 'https://ionic.io/ionicons',
		license: 'MIT',
		licenseUrl: 'https://github.com/ionic-team/ionicons/blob/main/LICENSE',
	},
	heroicons: {
		title: 'Heroicons',
		author: 'Tailwind Labs',
		authorUrl: 'https://github.com/tailwindlabs',
		homepage: 'https://heroicons.com',
		license: 'MIT',
		licenseUrl: 'https://github.com/tailwindlabs/heroicons/blob/master/LICENSE',
	},
	'bootstrap-icons': {
		title: 'Bootstrap Icons',
		author: 'The Bootstrap Authors',
		authorUrl: 'https://github.com/twbs/icons/graphs/contributors',
		homepage: 'https://icons.getbootstrap.com',
		license: 'MIT',
		licenseUrl: 'https://github.com/twbs/icons/blob/main/LICENSE',
	},
	'material-design-icons': {
		title: 'Material Design Icons',
		author: 'Pictogrammers',
		authorUrl: 'https://pictogrammers.com',
		homepage: 'https://pictogrammers.com/library/mdi/',
		license: 'Apache-2.0',
		licenseUrl: 'https://github.com/Templarian/MaterialDesign/blob/master/LICENSE',
	},
}

rmSync(dist, { recursive: true, force: true })
mkdirSync(dist, { recursive: true })
for (const file of ['index.html', 'app.js', 'styles.css', 'favicon.svg']) {
	cpSync(join(source, file), join(dist, file))
}

const packs = packageDirectories(root).map((packageDir) => {
	const id = packageDir.split('/').pop()!
	const config = readGeneratorConfig(packageDir)
	const manifest = JSON.parse(readFileSync(join(packageDir, 'package.json'), 'utf8'))
	const info = packInfo[id]
	if (!info) throw new Error(`Add site details for ${id} to scripts/site.ts`)

	const sets = config.iconSets.map((set) => {
		const fontFile = `fonts/${id}/${set.font.split('/').pop()}`
		const svgDir = `svg/${id}/${set.svgOutput.replace(/^svg\/?/, '') || '.'}`
		cpSync(join(packageDir, set.font), join(dist, fontFile))
		cpSync(join(packageDir, set.svgOutput), join(dist, svgDir), { recursive: true })
		const glyphMap: Record<string, number> = JSON.parse(
			readFileSync(join(packageDir, set.glyphMap), 'utf8'),
		)
		return {
			id: set.entry === 'index' ? id : `${id}-${set.entry}`,
			component: set.componentName,
			label: set.entry === 'index' ? info.title : `${info.title} ${capitalise(set.entry)}`,
			importPath: set.entry === 'index' ? manifest.name : `${manifest.name}/${set.entry}`,
			svgImportPath: `${manifest.name}/${set.svgOutput}`,
			font: fontFile,
			svgDir: svgDir.replace(/\/\.$/, ''),
			glyphs: Object.entries(glyphMap),
		}
	})

	return {
		id,
		package: manifest.name,
		version: manifest.version,
		upstream: manifest.upstream,
		...info,
		sets,
	}
})

writeFileSync(join(dist, 'packs.json'), JSON.stringify(packs))
writeFileSync(join(dist, '.nojekyll'), '')

const total = packs.flatMap((p) => p.sets).reduce((n, s) => n + s.glyphs.length, 0)
console.log(`Built site/dist with ${packs.length} packs and ${total} icons`)

function capitalise(word: string) {
	return word.charAt(0).toUpperCase() + word.slice(1)
}
