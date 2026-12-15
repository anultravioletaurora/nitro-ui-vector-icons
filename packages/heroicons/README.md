# @nitro-ui-vector-icons/heroicons

[Heroicons](https://heroicons.com) for NitroUI, as icon font components and as SVGs.
[Browse the icons](https://anultravioletaurora.github.io/nitro-ui-vector-icons/#set=heroicons).

```tsx
import Heroicons from '@nitro-ui-vector-icons/heroicons'
import HeroiconsSolid from '@nitro-ui-vector-icons/heroicons/solid'

;<Heroicons name='queue-list' size={24} color='#4F8EF7' />
```

For tab bars, menus and other image slots, import the SVG:

```tsx
import queueList from '@nitro-ui-vector-icons/heroicons/svg/outline/queue-list.svg'
import queueListSolid from '@nitro-ui-vector-icons/heroicons/svg/solid/queue-list.svg'
```

These are the 24px outline and solid sets.

The font and SVGs are generated from upstream's SVGs: strokes become outlines, and each icon is saved
as a fill-only SVG and as a TrueType glyph.

## License

Heroicons: Copyright (c) Tailwind Labs, Inc.. The fonts and SVGs in this package are
derived from it and distributed under its MIT license ([LICENSE-heroicons](LICENSE-heroicons)). The rest of the package is
MIT licensed ([LICENSE](LICENSE)). Not affiliated with Tailwind Labs.
