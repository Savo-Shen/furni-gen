type AbortListener = (event?: { type: 'abort' }) => void

class MiniAbortSignal {
  aborted = false
  onabort: AbortListener | null = null
  private listeners = new Set<AbortListener>()

  addEventListener(type: string, listener: AbortListener) {
    if (type !== 'abort') return
    this.listeners.add(listener)
  }

  removeEventListener(type: string, listener: AbortListener) {
    if (type !== 'abort') return
    this.listeners.delete(listener)
  }

  dispatchAbort() {
    const event = { type: 'abort' as const }
    this.onabort?.(event)
    this.listeners.forEach(listener => listener(event))
  }
}

class MiniAbortController {
  signal = new MiniAbortSignal()

  abort() {
    if (this.signal.aborted) return
    this.signal.aborted = true
    this.signal.dispatchAbort()
  }
}

const globalScope = globalThis as unknown as {
  AbortController?: typeof MiniAbortController
  AbortSignal?: typeof MiniAbortSignal
}

if (typeof globalScope.AbortController === 'undefined') {
  globalScope.AbortController = MiniAbortController
}

if (typeof globalScope.AbortSignal === 'undefined') {
  globalScope.AbortSignal = MiniAbortSignal
}
