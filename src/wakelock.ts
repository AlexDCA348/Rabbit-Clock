export type WakeLockState = {
  active: boolean
  method: 'api' | 'video' | 'none'
}

type Listener = (state: WakeLockState) => void

export class ScreenKeeper {
  private sentinel: WakeLockSentinel | null = null
  private video: HTMLVideoElement
  private usingVideo = false
  private listeners = new Set<Listener>()
  private started = false

  constructor(video: HTMLVideoElement) {
    this.video = video
    this.video.muted = true
    this.video.defaultMuted = true
    this.video.loop = true
    this.video.playsInline = true
    this.video.setAttribute('playsinline', '')
    this.video.setAttribute('webkit-playsinline', '')
    this.video.setAttribute('muted', '')
  }

  onChange(listener: Listener): void {
    this.listeners.add(listener)
    listener(this.state())
  }

  state(): WakeLockState {
    if (this.sentinel && !this.sentinel.released) {
      return { active: true, method: 'api' }
    }
    if (this.usingVideo && !this.video.paused) {
      return { active: true, method: 'video' }
    }
    return { active: false, method: 'none' }
  }

  async start(): Promise<void> {
    this.started = true
    await this.acquire()
  }

  async acquire(): Promise<void> {
    if (!this.started) return

    if (navigator.wakeLock?.request) {
      try {
        this.sentinel = await navigator.wakeLock.request('screen')
        this.sentinel.addEventListener('release', () => {
          this.sentinel = null
          this.emit()
          if (document.visibilityState === 'visible') {
            void this.acquire()
          }
        })
        this.stopVideo()
        this.emit()
        return
      } catch {
        this.sentinel = null
      }
    }

    await this.startVideo()
    this.emit()
  }

  async onUserGesture(): Promise<void> {
    await this.acquire()
  }

  private async startVideo(): Promise<void> {
    try {
      this.video.src = './silent.mp4'
      await this.video.play()
      this.usingVideo = true
    } catch {
      this.usingVideo = false
    }
  }

  private stopVideo(): void {
    this.usingVideo = false
    this.video.pause()
  }

  private emit(): void {
    const state = this.state()
    for (const listener of this.listeners) listener(state)
  }
}
