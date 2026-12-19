# NitroUI Vector Icons

Icon packs for [NitroUI](https://github.com/margelo/nitro-ui), modelled on
[react-native-vector-icons](https://github.com/oblador/react-native-vector-icons). Each pack
ships every icon twice:

- as a **font glyph component**, for icons picked by name at runtime, sized with `size` and
  coloured with `color`;
- as an **SVG**, for places NitroUI wants an image, such as `tabBarIcon` and `Image`.

**[Browse the icons →](https://anultravioletaurora.github.io/nitro-ui-vector-icons/)**

| Package                                                                          | Icons                                      | Upstream               |
| -------------------------------------------------------------------------------- | ------------------------------------------ | ---------------------- |
| [`@nitro-ui-vector-icons/material-design-icons`](packages/material-design-icons) | Material Design Icons                      | `@mdi/font`            |
| [`@nitro-ui-vector-icons/bootstrap-icons`](packages/bootstrap-icons)             | Bootstrap Icons                            | `bootstrap-icons`      |
| [`@nitro-ui-vector-icons/heroicons`](packages/heroicons)                         | Heroicons: outline, solid                  | `heroicons`            |
| [`@nitro-ui-vector-icons/iconoir`](packages/iconoir)                             | Iconoir: regular, solid                    | `iconoir`              |
| [`@nitro-ui-vector-icons/ionicons`](packages/ionicons)                           | Ionicons                                   | `ionicons`             |
| [`@nitro-ui-vector-icons/lucide`](packages/lucide)                               | Lucide                                     | `lucide-static`        |
| [`@nitro-ui-vector-icons/phosphor`](packages/phosphor)                           | Phosphor: regular, thin, light, bold, fill | `@phosphor-icons/core` |
| [`@nitro-ui-vector-icons/tabler`](packages/tabler)                               | Tabler Icons: outline, filled              | `@tabler/icons`        |
| [`@nitro-ui-vector-icons/common`](packages/common)                               | `createIconSet` for custom fonts           |                        |

## Usage

```sh
bun add @nitro-ui-vector-icons/iconoir
```

```tsx
import Iconoir from '@nitro-ui-vector-icons/iconoir'
import IconoirSolid from '@nitro-ui-vector-icons/iconoir/solid'
import MaterialDesignIcons from '@nitro-ui-vector-icons/material-design-icons'

<Iconoir name='home' size={24} color='#4F8EF7' />
<IconoirSolid name='play' size={24} />
<MaterialDesignIcons name='jellyfish-outline' size={24} />
```

The component is a NitroUI `Text` drawing one glyph. It takes `name`, `size` (default 12),
`color` (default black) and passes the other `Text` props, such as `layout` and `style`, through.
Names are typed from the glyph map, and every package exports its name type, for example
`IconoirIconName`.

Each component also has `hasIcon(name)`, `getGlyph(name)`, `getRawGlyphMap()`, `font`,
`postScriptName` and `metrics` (the font's units per em, ascent and descent). `IconNameOf<typeof
Iconoir>` gives the name type of any set.

### Theming

The components take plain colours and numbers and know nothing about themes. A theming library
can read `font`, `metrics` and `getRawGlyphMap()` from any set and draw it with its own text
component, so theme colours, size tokens and baseline alignment come from the library.
[Clutch](https://github.com/anultravioletaurora/Clutch), which is in design, is planned to work
this way.

### Images and tab bars

Import the SVG for an icon by name. The NitroUI bundler turns it into an image loader:

```tsx
import home from '@nitro-ui-vector-icons/iconoir/svg/regular/home.svg'
import library from '@nitro-ui-vector-icons/material-design-icons/svg/music-box-multiple-outline.svg'

;<Tab.Screen name='Home' component={Home} options={{ tabBarIcon: home }} />
```

Only the SVGs you import end up in your app.

### Custom icon fonts

```tsx
import { createIconSet } from '@nitro-ui-vector-icons/common'
import font from './assets/MyIcons.ttf'
import glyphMap from './assets/MyIcons.json'

export const MyIcons = createIconSet(glyphMap, { postScriptName: 'MyIcons', font })
```

## Differences from react-native-vector-icons

- **No `getImageSource`.** NitroUI has no API for rendering a glyph to an image. Import the icon's
  SVG instead (see above); it needs no native code and works with `tabBarIcon` directly.
- **No dynamic font loading.** Fonts are bundled at build time by the NitroUI bundler.
- **Font scaling on Android.** react-native-vector-icons sets `allowFontScaling={false}`, so icons
  ignore the system font size. NitroUI 0.6.1's `Text` has no such prop, and Android sizes text in
  sp, so icons there grow with the system font size. If your NitroUI build adds `allowFontScaling`
  to `Text`, pass it to the icon and it is forwarded.
- **MDI `blank` is left out.** `@mdi/font` lists `blank` in its CSS, but the font has no glyph for
  it, so it would draw a missing-glyph box.
- **Every font but MDI's is generated.** The generator starts from upstream's SVGs. It expands each
  stroke into an exact outline with [picosvg](https://github.com/googlefonts/picosvg) and
  [skia-pathops](https://github.com/fonttools/skia-pathops), then builds the font with
  [fontTools](https://github.com/fonttools/fonttools). It does not trace bitmaps, so curves stay
  exact. The fonts use the same metrics as MDI's (ascent ⅞ em, descent ⅛ em, square advance), so
  icons from different packs line up at the same size. The SVGs in `svg/` are the same outlines,
  fill only.

## Development

```sh
bun install
bun run setup:python   # Python venv with fontTools, picosvg and skia-pathops, for generate/verify
bun run generate       # rebuild every pack, or `bun run generate iconoir`
bun run verify         # every glyph map entry is in the font, and has an SVG
bun test
bun run typecheck
bun run format
bun run site:serve     # build and serve the icon browser locally
```

Upstream versions are pinned in the root `package.json`. The Update icons workflow checks for new
ones every Monday, regenerates the packs and opens a pull request. To update a pack by hand, bump its
upstream dependency, run `bun run generate <pack>` and `bun run verify`, and commit the result. Generated
fonts' codepoints are kept stable across updates: an icon keeps the codepoint it shipped with, and new
icons get new codepoints.

### Testing

`bun test` runs the unit tests. Harness tests run inside the example app on a simulator or emulator.
They check that every set's font loads and draws its glyphs at the right size, and that every
package's SVGs decode:

```sh
cd example
bun run test:ios
bun run test:android
bun run ios            # or run the example app, a gallery of every set
```

CI runs every unit and harness test file as its own job, so each shows up as a separate check on a
pull request.

### Releasing

All packages share one version.

```sh
bun run version 0.2.0   # set every package to 0.2.0
git commit -am "Release v0.2.0"
```

Merging that commit to `main` runs the Release workflow. It publishes each package whose version
is not on npm yet (`common` first) with npm trusted publishing and provenance. It then tags
`v0.2.0` and creates a GitHub release. The release notes list the published packages, any commits
pushed straight to `main` since the previous tag (other than release commits), and GitHub's
generated list of merged pull requests and contributors (categories in `.github/release.yml`). Run the workflow by hand from the Actions tab to retry a
release; packages and releases that already exist are skipped.

npm only accepts trusted publishing for a package that exists, so publish a new pack's first version
from your machine, then add this repository's `release.yml` as its trusted publisher on npm.

To publish from your machine instead, run `npm login` and `bun run release --no-tag`. The next run
of the workflow creates the tag and release. `bun run release --dry-run` shows what would happen.

### Adding a pack

Add the upstream package as a dev dependency, then create `packages/<name>/` with a
`package.json` and a `generator.json` like the existing ones:

- `"mode": "font"` redistributes an upstream `.ttf` and reads the glyph map from its CSS, as
  react-native-vector-icons does for most packs.
- `"mode": "svg"` builds a font from a directory of SVGs.

Add the pack's author and license to `scripts/site.ts`, and give the package a `LICENSE` that
says which files the upstream license covers.

## Licenses and attribution

The code in this repository is MIT licensed (see [LICENSE](LICENSE)). Its API, glyph map format
and package layout follow [react-native-vector-icons](https://github.com/oblador/react-native-vector-icons)
by Joel Arvidsson (MIT), whose copyright notice is kept in each package's `LICENSE`.

The icons belong to their authors and keep their own licenses. Each package ships them alongside
the files they cover:

| Pack                                                            | Author                                                                                      | License                                                                                                                                                                 | Shipped as                                                                           |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| [Material Design Icons](https://pictogrammers.com/library/mdi/) | [Pictogrammers](https://pictogrammers.com)                                                  | Font and icons: Apache 2.0. Stylesheet the glyph map is read from: MIT ([Pictogrammers Free License](https://github.com/Templarian/MaterialDesign/blob/master/LICENSE)) | `LICENSE-mdi`, `LICENSE-Apache-2.0`; font and SVGs unmodified                        |
| [Iconoir](https://iconoir.com)                                  | Luca Burgio                                                                                 | [MIT](https://github.com/iconoir-icons/iconoir/blob/main/LICENSE)                                                                                                       | `LICENSE-iconoir`; the font's `name` table carries the copyright and license         |
| [Bootstrap Icons](https://icons.getbootstrap.com)               | [The Bootstrap Authors](https://github.com/twbs/icons/graphs/contributors)                  | [MIT](https://github.com/twbs/icons/blob/main/LICENSE)                                                                                                                  | `LICENSE-bootstrap-icons`; the font's `name` table carries the copyright and license |
| [Heroicons](https://heroicons.com)                              | [Tailwind Labs](https://github.com/tailwindlabs)                                            | [MIT](https://github.com/tailwindlabs/heroicons/blob/master/LICENSE)                                                                                                    | `LICENSE-heroicons`; the font's `name` table carries the copyright and license       |
| [Ionicons](https://ionic.io/ionicons)                           | [Ionic](https://ionic.io)                                                                   | [MIT](https://github.com/ionic-team/ionicons/blob/main/LICENSE)                                                                                                         | `LICENSE-ionicons`; the font's `name` table carries the copyright and license        |
| [Lucide](https://lucide.dev)                                    | [Lucide Icons and Contributors](https://github.com/lucide-icons/lucide/graphs/contributors) | [ISC, and MIT for the icons from Feather](https://github.com/lucide-icons/lucide/blob/main/LICENSE)                                                                     | `LICENSE-lucide`; the font's `name` table carries the copyright and license          |
| [Phosphor](https://phosphoricons.com)                           | [Phosphor Icons](https://github.com/phosphor-icons)                                         | [MIT](https://github.com/phosphor-icons/core/blob/main/LICENSE)                                                                                                         | `LICENSE-phosphor`; the font's `name` table carries the copyright and license        |
| [Tabler Icons](https://tabler.io/icons)                         | [Paweł Kuna](https://github.com/codecalm)                                                   | [MIT](https://github.com/tabler/tabler-icons/blob/main/LICENSE)                                                                                                         | `LICENSE-tabler`; the font's `name` table carries the copyright and license          |

Brand and logo icons show trademarks of their owners. The licenses cover the drawings, not the
trademarks.

This project is not affiliated with the authors of these icons or the react-native-vector-icons
maintainers.
