# @nitro-ui-vector-icons/iconoir

[Iconoir](https://iconoir.com) icons for NitroUI: 1,383 regular and 288 solid icons, as icon font
components and as SVGs. [Browse them](https://anultravioletaurora.github.io/nitro-ui-vector-icons/#set=iconoir).

```tsx
import Iconoir from '@nitro-ui-vector-icons/iconoir'
import IconoirSolid from '@nitro-ui-vector-icons/iconoir/solid'

<Iconoir name='home' size={24} color='#4F8EF7' />
<IconoirSolid name='play' size={24} />
```

For tab bars and other image slots, import the SVG:

```tsx
import home from '@nitro-ui-vector-icons/iconoir/svg/regular/home.svg'
import play from '@nitro-ui-vector-icons/iconoir/svg/solid/play.svg'
```

Iconoir ships stroked SVGs and no font. The fonts and SVGs here are generated from them: each
stroke is expanded into an exact outline, white shapes are cut out of the shapes below them, and
the result is saved as a fill-only SVG and as a TrueType glyph.

## License

Iconoir is © 2021 Luca Burgio and MIT licensed; the fonts and SVGs in this package are derived
from it and distributed under that license ([LICENSE-iconoir](LICENSE-iconoir)). The rest of the
package is MIT licensed ([LICENSE](LICENSE)). Not affiliated with Iconoir.
