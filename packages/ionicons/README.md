# @nitro-ui-vector-icons/ionicons

[Ionicons](https://ionic.io/ionicons) for NitroUI, as an icon font component and as SVGs.
[Browse the icons](https://anultravioletaurora.github.io/nitro-ui-vector-icons/#set=ionicons).

```tsx
import Ionicons from '@nitro-ui-vector-icons/ionicons'

;<Ionicons name='heart-outline' size={24} color='#4F8EF7' />
```

For tab bars, menus and other image slots, import the SVG:

```tsx
import heartOutline from '@nitro-ui-vector-icons/ionicons/svg/heart-outline.svg'
```

The font and SVGs are generated from upstream's SVGs: strokes become outlines, and each icon is saved
as a fill-only SVG and as a TrueType glyph.

## License

Ionicons: Copyright (c) 2015-present Ionic (http://ionic.io/). The fonts and SVGs in this package are
derived from it and distributed under its MIT license ([LICENSE-ionicons](LICENSE-ionicons)). The rest of the package is
MIT licensed ([LICENSE](LICENSE)). Not affiliated with Ionic.

The logo icons show trademarks of their owners. The license covers the drawings, not the
trademarks.
