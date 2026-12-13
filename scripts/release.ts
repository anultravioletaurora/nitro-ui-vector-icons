/**
 * Publishes every package whose version is not on npm yet, then tags the release and creates a
 * GitHub release with generated notes. Packages share one version (see scripts/version.ts).
 *
 * Usage:
 *   bun run release            publish unpublished packages, then tag and release
 *   bun run release --no-tag   publish only (for a manual publish from your machine)
 *   bun run release --dry-run  show what would happen
 *   bun run release --otp=123456  pass a one-time password when npm cannot prompt for one
 *
 * In GitHub Actions npm authenticates with trusted publishing (OIDC) and adds provenance.
 */
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'fs'
import { tmpdir } from 'os'
import { join } from 'path'

const root = join(import.meta.dir, '..')
const args = new Set(process.argv.slice(2))
const otp = process.argv.find((arg) => arg.startsWith('--otp='))?.slice('--otp='.length)
const dryRun = args.has('--dry-run')
const tagRelease = !args.has('--no-tag')
const inActions = process.env.GITHUB_ACTIONS === 'true'

interface Workspace {
	dir: string
	name: string
	version: string
	dependencies: string[]
}

function run(cmd: string[], options: { cwd?: string; allowFailure?: boolean } = {}) {
	const result = Bun.spawnSync(cmd, { cwd: options.cwd ?? root, stderr: 'pipe', stdout: 'pipe' })
	if (result.exitCode !== 0 && !options.allowFailure) {
		throw new Error(`${cmd.join(' ')} failed:\n${result.stderr.toString()}`)
	}
	return { ok: result.exitCode === 0, out: result.stdout.toString().trim() }
}

function workspaces(): Workspace[] {
	const packages = join(root, 'packages')
	return readdirSync(packages).map((name) => {
		const dir = join(packages, name)
		const manifest = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'))
		return {
			dir,
			name: manifest.name,
			version: manifest.version,
			dependencies: Object.keys(manifest.dependencies ?? {}),
		}
	})
}

/** Dependencies first, so a package never points at a version of a sibling not on npm yet. */
function publishOrder(all: Workspace[]): Workspace[] {
	const byName = new Map(all.map((w) => [w.name, w]))
	const ordered: Workspace[] = []
	const visit = (w: Workspace) => {
		if (ordered.includes(w)) return
		for (const dep of w.dependencies) {
			const sibling = byName.get(dep)
			if (sibling) visit(sibling)
		}
		ordered.push(w)
	}
	all.forEach(visit)
	return ordered
}

function isPublished(w: Workspace) {
	return run(['npm', 'view', `${w.name}@${w.version}`, 'version'], { allowFailure: true }).ok
}

function publish(w: Workspace) {
	const out = mkdtempSync(join(tmpdir(), 'nuvi-pack-'))
	try {
		run(['bun', 'pm', 'pack', '--destination', out, '--quiet'], { cwd: w.dir })
		const tarball = join(out, readdirSync(out)[0]!)
		const cmd = ['npm', 'publish', tarball, '--access', 'public']
		if (inActions) cmd.push('--provenance')
		if (otp) cmd.push(`--otp=${otp}`)
		console.log(`Publishing ${w.name}@${w.version}`)
		if (!dryRun) {
			const result = Bun.spawnSync(cmd, { stdio: ['inherit', 'inherit', 'inherit'] })
			if (result.exitCode !== 0) throw new Error(`Publishing ${w.name}@${w.version} failed`)
		}
	} finally {
		rmSync(out, { recursive: true, force: true })
	}
}

function previousTag(tag: string): string | undefined {
	const tags = run(['git', 'tag', '--list', 'v*', '--sort=-v:refname']).out.split('\n')
	return tags.find((t) => t && t !== tag)
}

function releaseNotes(tag: string, target: string, published: Workspace[]): string {
	const previous = previousTag(tag)
	const range = previous ? `${previous}..HEAD` : 'HEAD'
	// Commits pushed straight to main. Merged pull requests are listed by GitHub's notes below.
	const commits = run([
		'git',
		'log',
		'--first-parent',
		'--no-merges',
		'--invert-grep',
		'--grep=^Release v',
		'--format=- %s (%h)',
		range,
		'--',
		'.',
	]).out
	const repo = process.env.GITHUB_REPOSITORY ?? 'anultravioletaurora/nitro-ui-vector-icons'
	const generated = JSON.parse(
		run([
			'gh',
			'api',
			`repos/${repo}/releases/generate-notes`,
			'-f',
			`tag_name=${tag}`,
			'-f',
			`target_commitish=${target}`,
			...(previous ? ['-f', `previous_tag_name=${previous}`] : []),
		]).out,
	).body as string

	const packages = published
		.map(
			(w) =>
				`- [\`${w.name}@${w.version}\`](https://www.npmjs.com/package/${w.name}/v/${w.version})`,
		)
		.join('\n')

	return [
		'## Packages',
		packages,
		...(commits ? ['## Commits', commits] : []),
		generated.trim(),
	].join('\n\n')
}

const all = workspaces()
const versions = new Set(all.map((w) => w.version))
if (versions.size !== 1) {
	throw new Error(
		`Packages must share one version; found ${[...versions].join(', ')}. Run bun run version <x.y.z>.`,
	)
}
const version = [...versions][0]!
const tag = `v${version}`

for (const w of publishOrder(all)) {
	if (isPublished(w)) console.log(`${w.name}@${w.version} is already on npm`)
	else publish(w)
}

if (tagRelease) {
	const exists = run(['gh', 'release', 'view', tag], { allowFailure: true }).ok
	if (exists) {
		console.log(`Release ${tag} already exists`)
	} else {
		const target = process.env.GITHUB_SHA ?? run(['git', 'rev-parse', 'HEAD']).out
		const notes = releaseNotes(tag, target, all)
		console.log(`Creating release ${tag}\n\n${notes}`)
		if (!dryRun) {
			const notesFile = join(mkdtempSync(join(tmpdir(), 'nuvi-notes-')), 'notes.md')
			await Bun.write(notesFile, notes)
			run([
				'gh',
				'release',
				'create',
				tag,
				'--target',
				target,
				'--title',
				tag,
				'--notes-file',
				notesFile,
				...(version.includes('-') ? ['--prerelease'] : []),
			])
		}
	}
}
