import { ORACLE_FIELDS } from '@/constants/fields'

export const TOAST_DURATION = 10000

export const TOOLTIP_CONTENT_CLASS =
  'h-auto max-w-76 px-2.5 py-1.5 text-xs leading-relaxed select-none bg-default text-highlighted shadow-sm rounded-sm ring ring-default data-[state=delayed-open]:animate-[scale-in_100ms_ease-out] data-[state=closed]:animate-[scale-out_100ms_ease-in] origin-(--reka-tooltip-content-transform-origin)'

export const TOOLTIP_UI = {
  content: () => `${TOOLTIP_CONTENT_CLASS} pointer-events-auto`,
}

export const CURSOR_TOOLTIP_CONTENT_CLASS =
  'h-auto max-w-76 px-2.5 py-1.5 text-xs leading-relaxed select-none bg-default text-highlighted shadow-sm rounded-sm ring ring-default data-[state=delayed-open]:animate-[scale-in_100ms_ease-out] origin-(--reka-tooltip-content-transform-origin)'

export const CURSOR_TOOLTIP_UI = {
  content: () => `${CURSOR_TOOLTIP_CONTENT_CLASS} pointer-events-none`,
}

export const PROVISION_ICONS: Record<string, string> = {
  hpot: 'game-icons:health-potion',
  cs: 'game-icons:claw-slashes',
  gas: 'game-icons:small-fire',
  wax: 'game-icons:lightning-shield',
  tricks: 'game-icons:black-book',
  wingpot: 'game-icons:round-potion',
  ch: 'game-icons:claw-string',
  rf: 'game-icons:rocket-thruster',
  iron: 'game-icons:magic-shield',
  mtrix: 'game-icons:evil-book',
  wingpotmax: 'game-icons:magic-potion',
}

export const PROVISION_ICON_FALLBACK = 'i-lucide-question'

export function provisionIcon(id: string): string {
  return PROVISION_ICONS[id.toLowerCase()] ?? PROVISION_ICON_FALLBACK
}

export function isOracleKey(key: string | null): key is keyof typeof ORACLE_FIELDS {
  return key !== null && key in ORACLE_FIELDS
}
