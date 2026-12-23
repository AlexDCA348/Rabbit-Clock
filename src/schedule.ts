export type Period = 'day' | 'night'

function toMinutes(hhmm: string): number {
  const [hours, minutes] = hhmm.split(':').map(Number)
  return hours * 60 + minutes
}

export function currentPeriod(now: Date, wakeTime: string, bedTime: string): Period {
  const current = now.getHours() * 60 + now.getMinutes()
  const wake = toMinutes(wakeTime)
  const bed = toMinutes(bedTime)

  if (wake === bed) return 'day'

  if (wake < bed) {
    return current >= wake && current < bed ? 'day' : 'night'
  }

  return current >= wake || current < bed ? 'day' : 'night'
}

export function formatClock(now: Date): string {
  const hours = String(now.getHours()).padStart(2, '0')
  const minutes = String(now.getMinutes()).padStart(2, '0')
  return `${hours}:${minutes}`
}
