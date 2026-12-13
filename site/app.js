const PAGE_SIZE = 240

const elements = {
	sets: document.getElementById('sets'),
	search: document.getElementById('search'),
	packInfo: document.getElementById('pack-info'),
	count: document.getElementById('result-count'),
	grid: document.getElementById('grid'),
	sentinel: document.getElementById('sentinel'),
	detail: document.getElementById('detail'),
	detailClose: document.getElementById('detail-close'),
	detailPreview: document.getElementById('detail-preview'),
	detailName: document.getElementById('detail-name'),
	detailMeta: document.getElementById('detail-meta'),
	snippetComponent: document.getElementById('snippet-component'),
	snippetImage: document.getElementById('snippet-image'),
	download: document.getElementById('detail-download'),
	footer: document.getElementById('footer'),
}

const state = { packs: [], sets: [], set: null, matches: [], rendered: 0, selected: null }
const loadedFonts = new Map()

function fontFamily(set) {
	return `nuvi-${set.id}`
}

function loadFont(set) {
	if (!loadedFonts.has(set.id)) {
		const face = new FontFace(fontFamily(set), `url(${set.font})`, { display: 'block' })
		document.fonts.add(face)
		loadedFonts.set(set.id, face.load())
	}
	return loadedFonts.get(set.id)
}

function readHash() {
	const params = new URLSearchParams(location.hash.slice(1))
	return { set: params.get('set'), q: params.get('q') ?? '', icon: params.get('icon') }
}

function writeHash() {
	const params = new URLSearchParams()
	params.set('set', state.set.id)
	if (elements.search.value) params.set('q', elements.search.value)
	if (state.selected) params.set('icon', state.selected[0])
	history.replaceState(null, '', `#${params}`)
}

function codepointLabel(codepoint) {
	return `U+${codepoint.toString(16).toUpperCase().padStart(4, '0')}`
}

function renderSetButtons() {
	elements.sets.replaceChildren(
		...state.sets.map((set) => {
			const button = document.createElement('button')
			button.type = 'button'
			button.setAttribute('aria-pressed', String(set === state.set))
			button.append(set.label)
			const count = document.createElement('span')
			count.className = 'count'
			count.textContent = set.glyphs.length.toLocaleString()
			button.append(count)
			button.addEventListener('click', () => selectSet(set))
			return button
		}),
	)
}

function renderPackInfo() {
	const pack = state.set.pack
	elements.packInfo.innerHTML = ''
	const code = document.createElement('code')
	code.textContent = state.set.importPath
	const link = (text, href) => {
		const a = document.createElement('a')
		a.href = href
		a.textContent = text
		return a
	}
	elements.packInfo.append(
		code,
		` · ${pack.upstream.package} ${pack.upstream.version} · by `,
		link(pack.author, pack.authorUrl),
		' · ',
		link(`${pack.license} license`, pack.licenseUrl),
	)
}

function filter() {
	const terms = elements.search.value.trim().toLowerCase().split(/\s+/).filter(Boolean)
	state.matches = terms.length
		? state.set.glyphs.filter(([name]) => terms.every((term) => name.includes(term)))
		: state.set.glyphs
	state.rendered = 0
	elements.grid.replaceChildren()
	elements.count.textContent =
		state.matches.length === state.set.glyphs.length
			? `${state.matches.length.toLocaleString()} icons`
			: `${state.matches.length.toLocaleString()} of ${state.set.glyphs.length.toLocaleString()} icons`
	if (state.matches.length === 0) {
		const empty = document.createElement('p')
		empty.className = 'empty'
		empty.textContent = 'No icons match that search.'
		elements.grid.append(empty)
		return
	}
	renderMore()
}

function renderMore() {
	const next = state.matches.slice(state.rendered, state.rendered + PAGE_SIZE)
	const family = fontFamily(state.set)
	const fragment = document.createDocumentFragment()
	for (const glyph of next) {
		const [name, codepoint] = glyph
		const cell = document.createElement('button')
		cell.type = 'button'
		cell.className = 'cell'
		cell.setAttribute('role', 'listitem')
		cell.title = name
		cell.dataset.name = name
		if (state.selected?.[0] === name) cell.setAttribute('aria-current', 'true')
		const icon = document.createElement('span')
		icon.className = 'glyph'
		icon.style.fontFamily = family
		icon.setAttribute('aria-hidden', 'true')
		icon.textContent = String.fromCodePoint(codepoint)
		const label = document.createElement('span')
		label.className = 'name'
		label.textContent = name
		cell.append(icon, label)
		cell.addEventListener('click', () => select(glyph))
		fragment.append(cell)
	}
	elements.grid.append(fragment)
	state.rendered += next.length
	requestAnimationFrame(fillViewport)
}

function fillViewport() {
	const nearBottom = elements.sentinel.getBoundingClientRect().top < innerHeight + 800
	if (nearBottom && state.rendered < state.matches.length) renderMore()
}

function select(glyph) {
	state.selected = glyph
	const [name, codepoint] = glyph
	const set = state.set
	for (const cell of elements.grid.querySelectorAll('[aria-current]')) {
		cell.removeAttribute('aria-current')
	}
	elements.grid
		.querySelector(`[data-name="${CSS.escape(name)}"]`)
		?.setAttribute('aria-current', 'true')

	elements.detailPreview.style.fontFamily = fontFamily(set)
	elements.detailPreview.textContent = String.fromCodePoint(codepoint)
	elements.detailName.textContent = name
	elements.detailMeta.textContent = `${set.label} · ${codepointLabel(codepoint)}`
	elements.snippetComponent.textContent = `import ${set.component} from '${set.importPath}'\n\n<${set.component} name="${name}" size={24} color="#000" />`
	const variable = name.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase()).replace(/^(\d)/, '_$1')
	elements.snippetImage.textContent = `import ${variable} from '${set.svgImportPath}/${name}.svg'`
	elements.download.href = `${set.svgDir}/${name}.svg`
	elements.download.setAttribute('download', `${set.id}-${name}.svg`)
	elements.detail.hidden = false
	writeHash()
}

function closeDetail() {
	state.selected = null
	elements.detail.hidden = true
	for (const cell of elements.grid.querySelectorAll('[aria-current]')) {
		cell.removeAttribute('aria-current')
	}
	writeHash()
}

async function selectSet(set, { icon } = {}) {
	state.set = set
	state.selected = null
	elements.detail.hidden = true
	renderSetButtons()
	renderPackInfo()
	await loadFont(set)
	filter()
	const glyph = icon && set.glyphs.find(([name]) => name === icon)
	if (glyph) select(glyph)
	else writeHash()
}

function renderFooter() {
	const lines = state.packs.map((pack) => {
		const p = document.createElement('p')
		const a = document.createElement('a')
		a.href = pack.homepage
		a.textContent = pack.title
		const license = document.createElement('a')
		license.href = pack.licenseUrl
		license.textContent = `${pack.license} license`
		p.append(a, ` icons by ${pack.author}, used under the `, license, '.')
		return p
	})
	const credit = document.createElement('p')
	credit.innerHTML =
		'API and package layout follow <a href="https://github.com/oblador/react-native-vector-icons">react-native-vector-icons</a> by Joel Arvidsson (MIT). This site is not affiliated with the icon authors.'
	elements.footer.replaceChildren(...lines, credit)
}

async function main() {
	state.packs = await (await fetch('packs.json')).json()
	state.sets = state.packs.flatMap((pack) => pack.sets.map((set) => ({ ...set, pack })))
	renderFooter()

	const initial = readHash()
	elements.search.value = initial.q
	const set = state.sets.find((s) => s.id === initial.set) ?? state.sets[0]
	await selectSet(set, { icon: initial.icon })

	let searchTimer
	elements.search.addEventListener('input', () => {
		clearTimeout(searchTimer)
		searchTimer = setTimeout(() => {
			filter()
			writeHash()
		}, 80)
	})
	elements.detailClose.addEventListener('click', closeDetail)
	document.addEventListener('keydown', (event) => {
		if (event.key === 'Escape' && !elements.detail.hidden) closeDetail()
		if (event.key === '/' && document.activeElement !== elements.search) {
			event.preventDefault()
			elements.search.focus()
		}
	})
	for (const button of document.querySelectorAll('[data-copy]')) {
		button.addEventListener('click', async () => {
			const source =
				button.dataset.copy === 'component'
					? elements.snippetComponent
					: elements.snippetImage
			await navigator.clipboard.writeText(source.textContent)
			button.textContent = 'Copied'
			setTimeout(() => (button.textContent = 'Copy'), 1200)
		})
	}

	new IntersectionObserver(
		(entries) => {
			if (entries.some((e) => e.isIntersecting) && state.rendered < state.matches.length) {
				renderMore()
			}
		},
		{ rootMargin: '800px' },
	).observe(elements.sentinel)
}

main()
