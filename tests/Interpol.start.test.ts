import { it, expect, describe, vi } from "vitest"
import { Interpol, Ticker } from "../src"
import { wait } from "./utils/wait"
import "./_setup"

// Isolated ticker, driven manually with raf()
const createTicker = (): Ticker => {
  const ticker = new Ticker()
  ticker.disable()
  return ticker
}

describe.concurrent("Interpol start", () => {
  it("should tick in the same frame when played without delay", () => {
    const ticker = createTicker()
    const calls: string[] = []
    const itp = new Interpol({
      v: [0, 100],
      paused: true,
      onStart: (props, time, progress) => {
        calls.push("start")
        expect(time).toBe(0)
        expect(progress).toBe(0)
      },
      onUpdate: () => calls.push("update"),
    })
    itp.ticker = ticker
    itp.play()
    // onStart is called on the first tick, not synchronously
    expect(calls).toEqual([])
    ticker.raf(16)
    expect(calls).toEqual(["start", "update"])
    ticker.raf(32)
    expect(calls).toEqual(["start", "update", "update"])
  })

  it("should not call onStart if stopped before the first tick", () => {
    const ticker = createTicker()
    const onStart = vi.fn()
    const onUpdate = vi.fn()
    const itp = new Interpol({ v: [0, 100], paused: true, onStart, onUpdate })
    itp.ticker = ticker
    itp.play()
    itp.stop()
    itp.reverse()
    ticker.raf(16)
    expect(onStart).toHaveBeenCalledTimes(0)
    expect(onUpdate).toHaveBeenCalledTimes(1)
  })

  it("should not call onStart when played from a progress > 0", () => {
    const ticker = createTicker()
    const onStart = vi.fn()
    const onUpdate = vi.fn()
    const itp = new Interpol({ v: [0, 100], paused: true, onStart, onUpdate })
    itp.ticker = ticker
    itp.play(0.5)
    ticker.raf(16)
    expect(onStart).toHaveBeenCalledTimes(0)
    expect(onUpdate).toHaveBeenCalledTimes(1)
  })

  it("should progress when a tween is stopped and recreated on each frame", () => {
    const ticker = createTicker()
    let tween: Interpol
    let value = 0
    let t = 0
    for (let i = 0; i < 10; i++) {
      // ex: wheel handler, called before the rAF callbacks of the same frame
      tween?.stop()
      tween = new Interpol({
        v: [value, 100],
        duration: 100,
        paused: true,
        onUpdate: ({ v }) => (value = v),
      })
      tween.ticker = ticker
      tween.play()
      ticker.raf((t += 16))
    }
    expect(value).toBeGreaterThan(50)
  })

  it("should wait the delay before ticking, and stop() should cancel it", async () => {
    const ticker = createTicker()
    const onStart = vi.fn()
    const onUpdate = vi.fn()
    const itp = new Interpol({ v: [0, 100], delay: 50, paused: true, onStart, onUpdate })
    itp.ticker = ticker
    itp.play()
    ticker.raf(performance.now())
    expect(onStart).toHaveBeenCalledTimes(0)
    await wait(80)
    ticker.raf(performance.now())
    expect(onStart).toHaveBeenCalledTimes(1)
    expect(onUpdate).toHaveBeenCalledTimes(1)

    // stop during the delay
    const onStart2 = vi.fn()
    const itp2 = new Interpol({ v: [0, 100], delay: 50, paused: true, onStart: onStart2 })
    itp2.ticker = ticker
    itp2.play()
    itp2.stop()
    await wait(80)
    ticker.raf(performance.now())
    expect(onStart2).toHaveBeenCalledTimes(0)
  })
})
