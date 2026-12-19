import { BootstrapIcons } from '@nitro-ui-vector-icons/bootstrap-icons'
import { Heroicons } from '@nitro-ui-vector-icons/heroicons'
import { HeroiconsSolid } from '@nitro-ui-vector-icons/heroicons/solid'
import { Iconoir } from '@nitro-ui-vector-icons/iconoir'
import { IconoirSolid } from '@nitro-ui-vector-icons/iconoir/solid'
import { Ionicons } from '@nitro-ui-vector-icons/ionicons'
import { Lucide } from '@nitro-ui-vector-icons/lucide'
import { MaterialDesignIcons } from '@nitro-ui-vector-icons/material-design-icons'
import { Phosphor } from '@nitro-ui-vector-icons/phosphor'
import { PhosphorBold } from '@nitro-ui-vector-icons/phosphor/bold'
import { PhosphorFill } from '@nitro-ui-vector-icons/phosphor/fill'
import { PhosphorLight } from '@nitro-ui-vector-icons/phosphor/light'
import { PhosphorThin } from '@nitro-ui-vector-icons/phosphor/thin'
import { Tabler } from '@nitro-ui-vector-icons/tabler'
import { TablerFilled } from '@nitro-ui-vector-icons/tabler/filled'

/** Every icon set the packages ship. Each has a `heart`, which the gallery and the tests draw. */
export const iconSets = {
	BootstrapIcons,
	Heroicons,
	HeroiconsSolid,
	Iconoir,
	IconoirSolid,
	Ionicons,
	Lucide,
	MaterialDesignIcons,
	Phosphor,
	PhosphorBold,
	PhosphorFill,
	PhosphorLight,
	PhosphorThin,
	Tabler,
	TablerFilled,
}

export type IconSetName = keyof typeof iconSets
