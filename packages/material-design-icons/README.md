# @nitro-ui-vector-icons/material-design-icons

[Material Design Icons](https://pictogrammers.com/library/mdi/) by Pictogrammers for NitroUI:
7,447 icons as an icon font component and as SVGs.
[Browse them](https://anultravioletaurora.github.io/nitro-ui-vector-icons/#set=material-design-icons).

```tsx
import MaterialDesignIcons from '@nitro-ui-vector-icons/material-design-icons'

;<MaterialDesignIcons name='jellyfish-outline' size={24} color='#4F8EF7' />
```

For tab bars and other image slots, import the SVG:

```tsx
import jellyfish from '@nitro-ui-vector-icons/material-design-icons/svg/jellyfish-outline.svg'
```

The font is `@mdi/font`'s and the SVGs are `@mdi/svg`'s, both unmodified. `blank` is left out
of the glyph map because the font has no glyph for it.

## License

The font and SVGs are Material Design Icons by [Pictogrammers](https://pictogrammers.com),
redistributed under the Apache License 2.0 ([LICENSE-Apache-2.0](LICENSE-Apache-2.0)) as set
out in the Pictogrammers Free License ([LICENSE-mdi](LICENSE-mdi)). The glyph map is read from
the `@mdi/font` stylesheet (MIT, Pictogrammers). The rest of the package is MIT licensed
([LICENSE](LICENSE)). Not affiliated with Pictogrammers.
