import type { StatDelta } from '@/types/stats'

export interface FieldMeta {
  icon: string
  color: string
}

export function computeDeltas(
  oldObj: Record<string, number>,
  newObj: Record<string, number>,
  fields: Record<string, FieldMeta>,
): StatDelta[] {
  const deltas: StatDelta[] = []
  for (const [key, { icon, color }] of Object.entries(fields)) {
    const delta = (newObj[key] ?? 0) - (oldObj[key] ?? 0)
    if (delta !== 0) {
      deltas.push({ key, icon, color, delta })
    }
  }
  return deltas
}
