export const PLAYER_FIELDS = {
  turn: { icon: 'i-lucide-clock', color: 'text-info', label: 'Turn' },
  lives: { icon: 'game-icons:hearts', color: 'text-error', label: 'Lives' },
  gold: { icon: 'game-icons:two-coins', color: 'text-warning', label: 'Gold' },
  level: { icon: 'game-icons:upgrade', color: 'text-primary', label: 'Level' },
  score: { icon: 'game-icons:laurel-crown', color: 'text-success', label: 'Score' },
} as const

export const REPUTATION_FIELDS = {
  people: { icon: 'i-lucide-users', color: 'text-muted', label: 'People' },
  state: { icon: 'i-lucide-landmark', color: 'text-muted', label: 'State' },
  underworld: { icon: 'i-lucide-skull', color: 'text-muted', label: 'Underworld' },
} as const

export const TASK_FIELDS = {
  difficulty: { icon: 'game-icons:shield-echoes', color: 'text-muted', label: 'Difficulty' },
  expiresIn: { icon: 'game-icons:empty-hourglass', color: 'text-info', label: 'Expires In' },
  reward: { icon: 'game-icons:two-coins', color: 'text-success', label: 'Reward' },
} as const

export const ORACLE_FIELDS = {
  greedy: {
    icon: 'game-icons:strawberry',
    color: 'text-warning',
    label: 'Hoarding',
    taskLore: 'The Hoarding Aspect craves glory from this task.',
    shopLore: 'The Hoarding Aspect thirsts for this one.',
  },
  safe: {
    icon: 'game-icons:berry-bush',
    color: 'text-info',
    label: 'Guardian',
    taskLore: 'The Guardian Aspect favors this safe undertaking.',
    shopLore: "The Guardian Aspect's calm guides this purchase.",
  },
  smart: {
    icon: 'game-icons:elderberry',
    color: 'text-primary',
    label: 'Ancient',
    taskLore: 'The Ancient Aspect foresees greatness in this task.',
    shopLore: 'The Ancient Aspect reveals this worthy exchange.',
  },
} as const

export type OracleKey = keyof typeof ORACLE_FIELDS
export type PlayerFieldKey = keyof typeof PLAYER_FIELDS
export type ReputationFieldKey = keyof typeof REPUTATION_FIELDS

export interface DescriptionParts {
  prefix: string
  emphasized: string
  suffix: string
}

export const STAT_DESCRIPTIONS: Record<PlayerFieldKey, (value: number) => DescriptionParts> = {
  turn: (value) => ({ prefix: 'You are on turn ', emphasized: String(value), suffix: '.' }),
  lives: (value) => ({
    prefix: 'You have ',
    emphasized: String(value),
    suffix: ' lives remaining.',
  }),
  gold: (value) => ({ prefix: 'You have ', emphasized: String(value), suffix: ' gold coins.' }),
  level: (value) => ({ prefix: 'You are at level ', emphasized: String(value), suffix: '.' }),
  score: (value) => ({ prefix: 'Your score is ', emphasized: String(value), suffix: '.' }),
}

export const REPUTATION_DESCRIPTIONS: Record<
  ReputationFieldKey,
  { known: (value: number) => DescriptionParts; unknown: DescriptionParts }
> = {
  people: {
    known: (value) => ({
      prefix: 'Your reputation with the People is ',
      emphasized: value.toFixed(2),
      suffix: '.',
    }),
    unknown: {
      prefix: 'Your reputation with the People is currently ',
      emphasized: 'unknown',
      suffix: '.',
    },
  },
  state: {
    known: (value) => ({
      prefix: 'Your influence in the State is ',
      emphasized: value.toFixed(2),
      suffix: '.',
    }),
    unknown: {
      prefix: 'Your influence in the State is currently ',
      emphasized: 'unknown',
      suffix: '.',
    },
  },
  underworld: {
    known: (value) => ({
      prefix: 'Your standing with the Underworld is ',
      emphasized: value.toFixed(2),
      suffix: '.',
    }),
    unknown: {
      prefix: 'Your standing with the Underworld is currently ',
      emphasized: 'unknown',
      suffix: '.',
    },
  },
}
