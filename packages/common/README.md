# @nitro-ui-vector-icons/common

`createIconSet` for [NitroUI Vector Icons](https://github.com/anultravioletaurora/nitro-ui-vector-icons):
turns a glyph map and a bundled `.ttf` into a typed icon component built on NitroUI's `Text`.

```tsx
import { createIconSet } from '@nitro-ui-vector-icons/common'
import font from './assets/MyIcons.ttf'
import glyphMap from './assets/MyIcons.json'

export const MyIcons = createIconSet(glyphMap, { postScriptName: 'MyIcons', font })

<MyIcons name='star' size={24} color='gold' />
```

A glyph map maps icon names to codepoints (or strings), the format react-native-vector-icons uses.

## License

MIT. The API and glyph map format follow
[react-native-vector-icons](https://github.com/oblador/react-native-vector-icons) by Joel
Arvidsson (MIT); see [LICENSE](LICENSE).
