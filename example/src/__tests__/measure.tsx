import { render, waitFor, expect } from 'nitro-ui-harness'
import { View, type ViewRef } from 'nitro-ui-renderer'
import type { ReactNode } from 'react'

/** Renders `children` in a view that hugs them and returns that view's laid-out size. */
export async function measure(children: ReactNode): Promise<{ width: number; height: number }> {
	let box: ViewRef | null = null
	await render(
		<View layout={{ flex: 1, alignItems: 'flex-start', justifyContent: 'flex-start' }}>
			<View
				ref={(node) => {
					box = node
				}}>
				{children}
			</View>
		</View>,
	)
	await waitFor(() => expect(box!.getFrame().width).toBeGreaterThan(0))
	const { width, height } = box!.getFrame()
	return { width, height }
}
