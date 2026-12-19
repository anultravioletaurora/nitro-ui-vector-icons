export {}

// Lists the test files CI fans out into one job each, as JSON matrices for GITHUB_OUTPUT:
//   unit=[{"name":"common/create-icon-set","file":"packages/common/__tests__/create-icon-set.test.tsx"}, …]
//   ios=[{"name":"fonts","file":"src/__tests__/fonts.harness.tsx","pattern":"…"}, …]  relative to example
//   android=[…]
// Files named *.ios.harness.ts or *.android.harness.ts only run on that platform, as the harness itself decides.

type Entry = { name: string; file: string; pattern?: string }

async function scan(glob: string, cwd: string): Promise<string[]> {
	const files: string[] = []
	for await (const file of new Bun.Glob(glob).scan({ cwd })) {
		if (!file.split('/').some((part) => part === 'node_modules' || part.startsWith('.')))
			files.push(file)
	}
	return files.sort()
}

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const unitFiles = [
	...(await scan('packages/*/__tests__/**/*.test.{ts,tsx}', '.')),
	...(await scan('scripts/__tests__/**/*.test.{ts,tsx}', '.')),
	...(await scan('tests/**/*.test.{ts,tsx}', '.')),
]
const unit: Entry[] = unitFiles.map((file) => ({
	name: file
		.replace(/^packages\/([^/]+)\/__tests__\//, '$1/')
		.replace(/^scripts\/__tests__\//, 'scripts/')
		.replace(/^tests\//, '')
		.replace(/\.test\.tsx?$/, ''),
	file,
}))

const harnessFiles = await scan('src/**/*.harness.{ts,tsx}', 'example')
function harness(platform: 'ios' | 'android'): Entry[] {
	return harnessFiles
		.filter((file) => {
			const only = /\.(ios|android)\.harness\.tsx?$/.exec(file)?.[1]
			return only === undefined || only === platform
		})
		.map((file) => ({
			name: file
				.replace(/^src\/(__tests__\/)?/, '')
				.replace(/(\.(ios|android))?\.harness\.tsx?$/, ''),
			file,
			pattern: `^${escape(file)}$`,
		}))
}

const output = [
	`unit=${JSON.stringify(unit)}`,
	`ios=${JSON.stringify(harness('ios'))}`,
	`android=${JSON.stringify(harness('android'))}`,
]
const target = process.env.GITHUB_OUTPUT
if (target)
	await Bun.write(
		target,
		`${await Bun.file(target)
			.text()
			.catch(() => '')}${output.join('\n')}\n`,
	)
else console.log(output.join('\n'))
