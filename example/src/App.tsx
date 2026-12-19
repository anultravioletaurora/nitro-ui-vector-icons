import { Image, ScrollView, ScrollViewContent, Text, View } from 'nitro-ui-renderer'
import { iconSets } from './sets'
import { svgs } from './svgs'

/** A row per icon set, drawing its heart at a few sizes, then every package's heart SVG. */
export function App() {
	return (
		<ScrollView layout={{ flex: 1 }}>
			<ScrollViewContent layout={{ padding: 24, gap: 16 }}>
				<Text fontSize={28}>NitroUI Vector Icons</Text>
				{Object.entries(iconSets).map(([name, Icon]) => (
					<View
						key={name}
						layout={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
						<Icon name='heart' size={16} color='#e11d48' />
						<Icon name='heart' size={24} color='#e11d48' />
						<Icon name='heart' size={36} color='#e11d48' />
						<Text>{name}</Text>
					</View>
				))}
				<Text fontSize={20}>SVGs</Text>
				{Object.entries(svgs).map(([name, svg]) => (
					<View
						key={name}
						layout={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
						<Image image={svg} layout={{ width: 36, height: 36 }} />
						<Text>{name}</Text>
					</View>
				))}
			</ScrollViewContent>
		</ScrollView>
	)
}
