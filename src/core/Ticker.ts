import { isClient } from "../utils/env"

const IS_CLIENT = isClient()

type TickParams = {
  delta: number
  time: number
  elapsed: number
}

type Handler = (e: TickParams) => void

/**
 * Ticker
 */
export class Ticker {
  #isRunning = false
  #handlers: { handler: Handler; rank: number; removed?: boolean }[]
  #onUpdateObj: TickParams
  #start: number
  #time: number
  #elapsed: number
  #keepElapsed: number
  #rafId: number
  #enable: boolean

  constructor() {
    this.#handlers = []
    this.#onUpdateObj = { delta: null, time: null, elapsed: null }
    this.#keepElapsed = 0
    this.#enable = true
    // pause the ticker when the tab is not visible
    if (IS_CLIENT) {
      document.addEventListener("visibilitychange", this.#handleVisibility)
    }
    // wait a microtask in case disable() is called synchronously after construction
    queueMicrotask(() => this.play())
  }

  public disable(): void {
    this.#enable = false
  }

  public add(handler: Handler, rank: number = 0): () => void {
    // new array: the one iterated by the current tick stays untouched
    this.#handlers = [...this.#handlers, { handler, rank }].sort((a, b) => a.rank - b.rank)
    return () => this.remove(handler)
  }

  public remove(handler: Handler): void {
    this.#handlers = this.#handlers.filter((obj) => {
      if (obj.handler !== handler) return true
      // skipped by the current tick if not called yet
      obj.removed = true
      return false
    })
  }

  public play(): void {
    this.#isRunning = true
    this.#start = performance.now()
    this.#time = this.#start
    this.#elapsed = this.#keepElapsed
    if (this.#enable && IS_CLIENT) {
      this.#rafId = requestAnimationFrame(this.#update)
    }
  }

  public pause(): void {
    this.#isRunning = false
    this.#keepElapsed = this.#elapsed
  }

  public stop(): void {
    this.#isRunning = false
    this.#keepElapsed = 0
    this.#elapsed = 0
    if (IS_CLIENT) {
      document.removeEventListener("visibilitychange", this.#handleVisibility)
    }
    if (this.#enable && IS_CLIENT && this.#rafId) {
      cancelAnimationFrame(this.#rafId)
      this.#rafId = null
    }
  }

  public raf(t: number): void {
    this.#onUpdateObj.delta = t - (this.#time || t)
    this.#time = t
    this.#elapsed = this.#keepElapsed + (this.#time - this.#start)
    this.#onUpdateObj.time = this.#time
    this.#onUpdateObj.elapsed = this.#elapsed
    // iterate on the handlers registered at the start of the tick
    const handlers = this.#handlers
    for (let i = 0; i < handlers.length; i++) {
      if (!handlers[i].removed) handlers[i].handler(this.#onUpdateObj)
    }
  }

  #handleVisibility = (): void => {
    document.hidden ? this.pause() : this.play()
  }

  #update = (t = performance.now()): void => {
    if (!this.#isRunning) return
    if (this.#enable && IS_CLIENT) {
      this.#rafId = requestAnimationFrame(this.#update)
    }
    this.raf(t)
  }
}
