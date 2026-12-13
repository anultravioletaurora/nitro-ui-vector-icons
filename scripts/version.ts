/**
 * Sets the version of every package. Packages are released together under one version.
 *
 * Usage: bun run version <x.y.z>
 */
import { readFileSync, readdirSync, writeFileSync } from 'fs'
import { join } from 'path'

const version = process.argv[2]
if (!version || !/^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/.test(version)) {
	console.error('Usage: bun run version <x.y.z>')
	process.exit(1)
}

const packages = join(import.meta.dir, '..', 'packages')
for (const name of readdirSync(packages)) {
	const path = join(packages, name, 'package.json')
	const manifest = JSON.parse(readFileSync(path, 'utf8'))
	manifest.version = version
	writeFileSync(path, JSON.stringify(manifest, null, '\t') + '\n')
	console.log(`${manifest.name} → ${version}`)
}
console.log(`\nCommit as "Release v${version}" and merge to main to publish.`)
