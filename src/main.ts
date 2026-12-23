import './style.css'
import { currentPeriod, formatClock, type Period } from './schedule.ts'
import {
  dismissBanner,
  isBannerDismissed,
  loadSettings,
  saveSettings,
  type Settings,
} from './storage.ts'
import { ScreenKeeper, type WakeLockState } from './wakelock.ts'

const LONG_PRESS_MS = 3000
const MOVE_CANCEL_PX = 14

type Preview = Period | null

const app = document.querySelector<HTMLDivElement>('#app')!

app.innerHTML = `
  <div class="stage" id="stage">
    <img class="scene scene-day is-visible" id="scene-day" src="./images/day.jpg" alt="Lapin éveillé, il fait jour" />
    <img class="scene scene-night" id="scene-night" src="./images/night.jpg" alt="Lapin endormi, il fait nuit" />
    <div class="veil" id="veil" aria-hidden="true"></div>
    <time class="clock" id="clock" datetime="">08:00</time>
    <div class="press-zone" id="press-zone" aria-hidden="true">
      <svg class="press-ring" viewBox="0 0 44 44">
        <circle class="press-ring-bg" cx="22" cy="22" r="18"></circle>
        <circle class="press-ring-fg" id="press-ring-fg" cx="22" cy="22" r="18"></circle>
      </svg>
    </div>
    <video class="nosleep" id="nosleep" muted loop playsinline preload="auto" aria-hidden="true"></video>
  </div>

  <aside class="banner" id="banner" hidden>
    <p>Pour le plein écran : touchez <strong>Partager</strong>, puis <strong>Sur l’écran d’accueil</strong>.</p>
    <button type="button" class="banner-close" id="banner-close">Compris</button>
  </aside>

  <div class="overlay" id="lock" hidden>
    <form class="sheet sheet-lock" id="lock-form">
      <p class="eyebrow">Espace parents</p>
      <h1>Petit verrou</h1>
      <p class="lead" id="lock-question">Combien font 3 + 4&nbsp;?</p>
      <input class="lock-input" id="lock-answer" inputmode="numeric" pattern="[0-9]*" autocomplete="off" aria-label="Réponse" />
      <p class="error" id="lock-error" hidden>Ce n’est pas ça. Essayez encore.</p>
      <div class="row">
        <button type="button" class="btn ghost" id="lock-cancel">Annuler</button>
        <button type="submit" class="btn">Ouvrir</button>
      </div>
    </form>
  </div>

  <div class="overlay" id="settings" hidden>
    <form class="sheet" id="settings-form">
      <div class="sheet-head">
        <div>
          <p class="eyebrow">Espace parents</p>
          <h1>Réglages</h1>
        </div>
        <button type="button" class="btn ghost" id="settings-close">Fermer</button>
      </div>

      <label class="field">
        <span>Heure de réveil <small>nuit → jour</small></span>
        <input type="time" id="wake-time" required />
      </label>

      <label class="field">
        <span>Heure du coucher <small>jour → nuit</small></span>
        <input type="time" id="bed-time" required />
      </label>

      <label class="field">
        <span>Assombrissement la nuit <small id="dim-value">45&nbsp;%</small></span>
        <input type="range" id="dimming" min="0" max="90" step="1" />
      </label>

      <label class="toggle">
        <input type="checkbox" id="show-clock" />
        <span>Afficher l’horloge</span>
      </label>

      <div class="preview">
        <p>Aperçu rapide</p>
        <div class="row">
          <button type="button" class="btn" data-preview="day">Jour</button>
          <button type="button" class="btn" data-preview="night">Nuit</button>
          <button type="button" class="btn ghost" data-preview="live">Heure réelle</button>
        </div>
      </div>

      <p class="status" id="wake-status">Écran maintenu allumé : inactif</p>
      <p class="hint">Branchez l’iPad sur secteur et activez Accès guidé (Réglages → Accessibilité → Accès guidé) pour que l’enfant ne quitte pas l’application pendant la nuit.</p>
    </form>
  </div>
`

const stage = document.querySelector<HTMLDivElement>('#stage')!
const sceneDay = document.querySelector<HTMLImageElement>('#scene-day')!
const sceneNight = document.querySelector<HTMLImageElement>('#scene-night')!
const veil = document.querySelector<HTMLDivElement>('#veil')!
const clockEl = document.querySelector<HTMLTimeElement>('#clock')!
const pressZone = document.querySelector<HTMLDivElement>('#press-zone')!
const pressRing = document.querySelector<SVGCircleElement>('#press-ring-fg')!
const banner = document.querySelector<HTMLElement>('#banner')!
const bannerClose = document.querySelector<HTMLButtonElement>('#banner-close')!
const lock = document.querySelector<HTMLDivElement>('#lock')!
const lockForm = document.querySelector<HTMLFormElement>('#lock-form')!
const lockQuestion = document.querySelector<HTMLParagraphElement>('#lock-question')!
const lockAnswer = document.querySelector<HTMLInputElement>('#lock-answer')!
const lockError = document.querySelector<HTMLParagraphElement>('#lock-error')!
const lockCancel = document.querySelector<HTMLButtonElement>('#lock-cancel')!
const settingsEl = document.querySelector<HTMLDivElement>('#settings')!
const settingsClose = document.querySelector<HTMLButtonElement>('#settings-close')!
const wakeInput = document.querySelector<HTMLInputElement>('#wake-time')!
const bedInput = document.querySelector<HTMLInputElement>('#bed-time')!
const dimInput = document.querySelector<HTMLInputElement>('#dimming')!
const dimValue = document.querySelector<HTMLElement>('#dim-value')!
const showClockInput = document.querySelector<HTMLInputElement>('#show-clock')!
const wakeStatus = document.querySelector<HTMLParagraphElement>('#wake-status')!
const nosleep = document.querySelector<HTMLVideoElement>('#nosleep')!

const keeper = new ScreenKeeper(nosleep)
let settings: Settings = loadSettings()
let preview: Preview = null
let lockA = 0
let lockB = 0
let pressTimer = 0
let pressStart = 0
let pressX = 0
let pressY = 0
let pressRaf = 0
const RING = 2 * Math.PI * 18

pressRing.style.strokeDasharray = `${RING}`
pressRing.style.strokeDashoffset = `${RING}`

function displayedPeriod(now = new Date()): Period {
  if (preview) return preview
  return currentPeriod(now, settings.wakeTime, settings.bedTime)
}

function applyScene(now = new Date()): void {
  const period = displayedPeriod(now)
  const night = period === 'night'
  sceneDay.classList.toggle('is-visible', !night)
  sceneNight.classList.toggle('is-visible', night)
  stage.dataset.period = period
  document.documentElement.dataset.period = period
  const theme = document.querySelector('meta[name="theme-color"]')
  if (theme) theme.setAttribute('content', night ? '#0b1d4a' : '#7ecfc4')

  const dim = night ? settings.dimming / 100 : 0
  veil.style.opacity = String(dim)

  clockEl.hidden = !settings.showClock
  clockEl.textContent = formatClock(now)
  clockEl.dateTime = now.toISOString()
}

function fillSettingsForm(): void {
  wakeInput.value = settings.wakeTime
  bedInput.value = settings.bedTime
  dimInput.value = String(settings.dimming)
  dimValue.textContent = `${settings.dimming} %`
  showClockInput.checked = settings.showClock
}

function persistFromForm(): void {
  settings = {
    wakeTime: wakeInput.value || settings.wakeTime,
    bedTime: bedInput.value || settings.bedTime,
    dimming: Number(dimInput.value),
    showClock: showClockInput.checked,
  }
  saveSettings(settings)
  applyScene()
}

function updateWakeStatus(state: WakeLockState): void {
  wakeStatus.textContent = state.active
    ? 'Écran maintenu allumé : actif'
    : 'Écran maintenu allumé : inactif'
}

function isStandalone(): boolean {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: fullscreen)').matches ||
    navigator.standalone === true
  )
}

function isSafari(): boolean {
  const ua = navigator.userAgent
  const iOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  const webkit = /WebKit/.test(ua)
  const chrome = /CriOS|Chrome|EdgiOS|FxiOS|OPiOS/.test(ua)
  return (iOS || (/Safari/.test(ua) && !chrome)) && webkit && !chrome
}

function maybeShowBanner(): void {
  if (isStandalone() || isBannerDismissed() || !isSafari()) {
    banner.hidden = true
    return
  }
  banner.hidden = false
}

function newLockChallenge(): void {
  lockA = 3 + Math.floor(Math.random() * 7)
  lockB = 2 + Math.floor(Math.random() * 8)
  lockQuestion.innerHTML = `Combien font ${lockA} + ${lockB}&nbsp;?`
  lockAnswer.value = ''
  lockError.hidden = true
}

function openLock(): void {
  newLockChallenge()
  lock.hidden = false
  settingsEl.hidden = true
  window.setTimeout(() => lockAnswer.focus(), 50)
}

function closeLock(): void {
  lock.hidden = true
}

function openSettings(): void {
  fillSettingsForm()
  closeLock()
  settingsEl.hidden = false
}

function closeSettings(): void {
  settingsEl.hidden = true
  preview = null
  applyScene()
}

function setPressProgress(ratio: number): void {
  const clamped = Math.max(0, Math.min(1, ratio))
  pressRing.style.strokeDashoffset = `${RING * (1 - clamped)}`
  pressZone.classList.toggle('is-pressing', clamped > 0)
}

function cancelPress(): void {
  window.clearTimeout(pressTimer)
  window.cancelAnimationFrame(pressRaf)
  pressTimer = 0
  pressStart = 0
  setPressProgress(0)
}

function tickPress(): void {
  if (!pressStart) return
  const elapsed = performance.now() - pressStart
  setPressProgress(elapsed / LONG_PRESS_MS)
  if (elapsed < LONG_PRESS_MS) {
    pressRaf = window.requestAnimationFrame(tickPress)
  }
}

function onPressStart(event: PointerEvent): void {
  if (!lock.hidden || !settingsEl.hidden) return
  pressX = event.clientX
  pressY = event.clientY
  pressStart = performance.now()
  pressZone.setPointerCapture(event.pointerId)
  tickPress()
  pressTimer = window.setTimeout(() => {
    cancelPress()
    openLock()
  }, LONG_PRESS_MS)
}

function onPressMove(event: PointerEvent): void {
  if (!pressStart) return
  const dx = event.clientX - pressX
  const dy = event.clientY - pressY
  if (Math.hypot(dx, dy) > MOVE_CANCEL_PX) cancelPress()
}

pressZone.addEventListener('pointerdown', onPressStart)
pressZone.addEventListener('pointermove', onPressMove)
pressZone.addEventListener('pointerup', cancelPress)
pressZone.addEventListener('pointercancel', cancelPress)
pressZone.addEventListener('contextmenu', (event) => event.preventDefault())

lockForm.addEventListener('submit', (event) => {
  event.preventDefault()
  const value = Number(lockAnswer.value)
  if (value === lockA + lockB) {
    openSettings()
    return
  }
  lockError.hidden = false
  newLockChallenge()
  lockError.hidden = false
})

lockCancel.addEventListener('click', closeLock)
settingsClose.addEventListener('click', closeSettings)

wakeInput.addEventListener('change', persistFromForm)
bedInput.addEventListener('change', persistFromForm)
dimInput.addEventListener('input', () => {
  dimValue.textContent = `${dimInput.value} %`
  persistFromForm()
})
showClockInput.addEventListener('change', persistFromForm)

document.querySelectorAll<HTMLButtonElement>('[data-preview]').forEach((button) => {
  button.addEventListener('click', () => {
    const value = button.dataset.preview
    preview = value === 'day' || value === 'night' ? value : null
    applyScene()
  })
})

bannerClose.addEventListener('click', () => {
  dismissBanner()
  banner.hidden = true
})

document.addEventListener(
  'pointerdown',
  () => {
    void keeper.onUserGesture()
  },
  { passive: true },
)

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    void keeper.acquire()
    applyScene()
  }
})

window.addEventListener('pageshow', () => {
  void keeper.acquire()
})

document.addEventListener('gesturestart', (event) => event.preventDefault())

keeper.onChange(updateWakeStatus)
void keeper.start()

maybeShowBanner()
applyScene()
window.setInterval(() => applyScene(), 1000)

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('./sw.js')
  })
}
