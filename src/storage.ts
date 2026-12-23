export type Settings = {
  wakeTime: string
  bedTime: string
  dimming: number
  showClock: boolean
}

const KEY = 'lapin-reveil-settings'
const BANNER_KEY = 'lapin-reveil-banner-dismissed'

export const DEFAULTS: Settings = {
  wakeTime: '07:00',
  bedTime: '20:00',
  dimming: 45,
  showClock: true,
}

function isTime(value: unknown): value is string {
  return typeof value === 'string' && /^\d{2}:\d{2}$/.test(value)
}

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return { ...DEFAULTS }
    const parsed = JSON.parse(raw) as Partial<Settings>
    return {
      wakeTime: isTime(parsed.wakeTime) ? parsed.wakeTime : DEFAULTS.wakeTime,
      bedTime: isTime(parsed.bedTime) ? parsed.bedTime : DEFAULTS.bedTime,
      dimming:
        typeof parsed.dimming === 'number' && parsed.dimming >= 0 && parsed.dimming <= 90
          ? parsed.dimming
          : DEFAULTS.dimming,
      showClock: typeof parsed.showClock === 'boolean' ? parsed.showClock : DEFAULTS.showClock,
    }
  } catch {
    return { ...DEFAULTS }
  }
}

export function saveSettings(settings: Settings): void {
  localStorage.setItem(KEY, JSON.stringify(settings))
}

export function isBannerDismissed(): boolean {
  return localStorage.getItem(BANNER_KEY) === '1'
}

export function dismissBanner(): void {
  localStorage.setItem(BANNER_KEY, '1')
}
