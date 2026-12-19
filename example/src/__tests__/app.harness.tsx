import { describe, expect, it, render, spyOn, waitFor } from 'nitro-ui-harness'
import { View, type ViewRef } from 'nitro-ui-renderer'
import { App } from '../App'

describe('example app', () => {
	it('renders every icon set and SVG without errors', async () => {
		const errors = spyOn(console, 'error')
		let root: ViewRef | null = null
		await render(
			<View
				ref={(node) => {
					root = node
				}}
				layout={{ flex: 1 }}>
				<App />
			</View>,
		)
		await waitFor(() => expect(root!.getFrame().height).toBeGreaterThan(0))
		expect(errors.mock.calls).toEqual([])
	})
})
