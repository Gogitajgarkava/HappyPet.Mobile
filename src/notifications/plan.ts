import type { Vaccination } from '@/api/types'

/** Days before the due date, each at DUE_HOUR local time. */
const OFFSETS = [7, 1, 0]
const DUE_HOUR = 9
/** iOS keeps at most 64 pending notifications; the soonest ones win. */
const MAX_SCHEDULED = 60

export const ID_PREFIX = 'vaccination-'

export interface PlannedNotification {
  /** One per vaccination and offset, so the same reminder is never scheduled twice. */
  identifier: string
  at: Date
  title: string
  body: string
  /** Changes whenever what the user would see changes. */
  signature: string
}

export function planNotifications(
  due: Vaccination[],
  deceasedPetIds: ReadonlySet<number>,
  now: Date,
  text: (item: Vaccination) => { title: string; body: string },
): PlannedNotification[] {
  const planned: PlannedNotification[] = []
  for (const item of due) {
    const match = item.nextDueAt?.match(/^(\d{4})-(\d{2})-(\d{2})/)
    if (!match || deceasedPetIds.has(item.petId)) continue
    const [year, month, day] = match.slice(1).map(Number)
    const { title, body } = text(item)
    for (const offset of OFFSETS) {
      const at = new Date(year, month - 1, day - offset, DUE_HOUR)
      if (at <= now) continue
      planned.push({
        identifier: `${ID_PREFIX}${item.id}-${offset}`,
        at,
        title,
        body,
        signature: `${at.getTime()}|${title}|${body}`,
      })
    }
  }
  return planned.sort((a, b) => a.at.getTime() - b.at.getTime()).slice(0, MAX_SCHEDULED)
}

/** What must change to turn the notifications already on the phone into the planned ones. */
export function diffNotifications(
  scheduled: { identifier: string; signature?: unknown }[],
  planned: PlannedNotification[],
) {
  const wanted = new Map(planned.map((item) => [item.identifier, item]))
  const kept = new Set<string>()
  const cancel: string[] = []
  for (const { identifier, signature } of scheduled) {
    // Notifications this feature did not create are left alone.
    if (!identifier.startsWith(ID_PREFIX)) continue
    if (wanted.get(identifier)?.signature === signature) kept.add(identifier)
    else cancel.push(identifier)
  }
  return { cancel, schedule: planned.filter((item) => !kept.has(item.identifier)) }
}
