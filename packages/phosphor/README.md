# @nitro-ui-vector-icons/phosphor

[Phosphor](https://phosphoricons.com) for NitroUI, as icon font components and as SVGs.
[Browse the icons](https://anultravioletaurora.github.io/nitro-ui-vector-icons/#set=phosphor).

```tsx
import Phosphor from '@nitro-ui-vector-icons/phosphor'
import PhosphorThin from '@nitro-ui-vector-icons/phosphor/thin'
import PhosphorLight from '@nitro-ui-vector-icons/phosphor/light'
import PhosphorBold from '@nitro-ui-vector-icons/phosphor/bold'
import PhosphorFill from '@nitro-ui-vector-icons/phosphor/fill'

;<Phosphor name='queue' size={24} color='#4F8EF7' />
```

For tab bars, menus and other image slots, import the SVG:

```tsx
import queue from '@nitro-ui-vector-icons/phosphor/svg/regular/queue.svg'
import queueThin from '@nitro-ui-vector-icons/phosphor/svg/thin/queue.svg'
```

Icon names leave out the weight, so `heart-bold` is `heart` in `PhosphorBold`. The duotone weight is
not included, since an icon font has one color.

The font and SVGs are generated from upstream's SVGs: strokes become outlines, and each icon is saved
as a fill-only SVG and as a TrueType glyph.

## License

Phosphor: Copyright (c) 2023 Phosphor Icons. The fonts and SVGs in this package are
derived from it and distributed under its MIT license ([LICENSE-phosphor](LICENSE-phosphor)). The rest of the package is
MIT licensed ([LICENSE](LICENSE)). Not affiliated with Phosphor Icons.

The logo icons show trademarks of their owners. The license covers the drawings, not the
trademarks.
