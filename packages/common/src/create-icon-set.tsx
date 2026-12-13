import type { ComponentProps, ReactElement } from 'react'
import { Text, type ColorValue, type FontAsset } from 'nitro-ui-renderer'
import { DEFAULT_ICON_COLOR, DEFAULT_ICON_SIZE } from './defaults'
import { resolveGlyph, type GlyphMap } from './resolve-glyph'

type ManagedTextProps =
	| 'children'
	| 'text'
	| 'font'
	| 'fontSize'
	| 'fontWeight'
	| 'fontVariant'
	| 'color'
	| 'numberOfLines'
	| 'iosRenderer'
	| 'ellipsizeMode'
	| 'lineHeight'
	| 'letterSpacing'

export type IconProps<Name extends string> = Omit<ComponentProps<typeof Text>, ManagedTextProps> & {
	/** Name of the icon in the set's glyph map. Unknown names render `?`. */
	name: Name
	/** Font size of the glyph, which is also the width and height of its square em box. */
	size?: number
	color?: ColorValue
}

export type CreateIconSetOptions = {
	/** PostScript name of the font, used to label the component in React DevTools. */
	postScriptName: string
	/** The set's `.ttf` imported as a NitroUI font asset. */
	font: FontAsset
}

export type IconComponent<GM extends GlyphMap> = ((
	props: IconProps<Extract<keyof GM, string>>,
) => ReactElement) & {
	displayName: string
	font: FontAsset
	/** Whether the set contains an icon with this name. */
	hasIcon: (name: string) => name is Extract<keyof GM, string>
	/** The string drawn for an icon, or `?` when the set has no icon with this name. */
	getGlyph: (name: Extract<keyof GM, string>) => string
	getRawGlyphMap: () => GM
}

export function createIconSet<GM extends GlyphMap>(
	glyphMap: GM,
	{ postScriptName, font }: CreateIconSetOptions,
): IconComponent<GM> {
	type Name = Extract<keyof GM, string>

	function Icon({
		name,
		size = DEFAULT_ICON_SIZE,
		color = DEFAULT_ICON_COLOR,
		...props
	}: IconProps<Name>) {
		return (
			<Text
				{...props}
				font={font}
				fontSize={size}
				color={color}
				numberOfLines={1}
				ellipsizeMode='clip'>
				{resolveGlyph(glyphMap, name)}
			</Text>
		)
	}

	return Object.assign(Icon, {
		displayName: `Icon(${postScriptName})`,
		font,
		hasIcon: (name: string): name is Name => Object.hasOwn(glyphMap, name),
		getGlyph: (name: Name) => resolveGlyph(glyphMap, name),
		getRawGlyphMap: () => glyphMap,
	})
}
