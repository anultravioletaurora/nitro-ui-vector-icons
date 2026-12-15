# @nitro-ui-vector-icons/tabler

[Tabler Icons](https://tabler.io/icons) for NitroUI, as icon font components and as SVGs.
[Browse the icons](https://anultravioletaurora.github.io/nitro-ui-vector-icons/#set=tabler).

```tsx
import Tabler from '@nitro-ui-vector-icons/tabler'
import TablerFilled from '@nitro-ui-vector-icons/tabler/filled'

;<Tabler name='heart' size={24} color='#4F8EF7' />
```

For tab bars, menus and other image slots, import the SVG:

```tsx
import heart from '@nitro-ui-vector-icons/tabler/svg/outline/heart.svg'
import heartFilled from '@nitro-ui-vector-icons/tabler/svg/filled/heart.svg'
```

The font and SVGs are generated from upstream's SVGs: strokes become outlines, and each icon is saved
as a fill-only SVG and as a TrueType glyph.

## License

Tabler Icons: Copyright (c) 2020-2026 Paweł Kuna. The fonts and SVGs in this package are
derived from it and distributed under its MIT license ([LICENSE-tabler](LICENSE-tabler)). The rest of the package is
MIT licensed ([LICENSE](LICENSE)). Not affiliated with Paweł Kuna.

The brand icons show trademarks of their owners. The license covers the drawings, not the
trademarks.
