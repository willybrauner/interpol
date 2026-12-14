import { describe, expect, it, vi } from "vitest"
import { Interpol, engine, Ticker } from "../src"
import { wait } from "./utils/wait"
import "./_setup"

describe.concurrent("Ticker", () => {
  it("should be disable from options ", () => {
    // disable ticker
    engine.ticker.disable()

    const mock = vi.fn()
    return new Promise(async (resolve: any) => {
      new Interpol({
        props: { v: [-100, 100] },
        duration: 100,
        onComplete: mock,
      })
      await wait(110)
      // onComplete should not be called after itp is completed
      expect(mock).toHaveBeenCalledTimes(0)
      resolve()
    })
  })
})

describe("Ticker handlers mutation during a tick", () => {
  const createTicker = (): Ticker => {
    const ticker = new Ticker()
    ticker.disable()
    return ticker
  }

  it("should call each handler once when a handler removes itself", () => {
    const ticker = createTicker()
    const b = vi.fn()
    const c = vi.fn()
    const a = vi.fn(() => ticker.remove(a))
    ticker.add(a)
    ticker.add(b)
    ticker.add(c)
    ticker.raf(16)
    expect(a).toHaveBeenCalledTimes(1)
    expect(b).toHaveBeenCalledTimes(1)
    expect(c).toHaveBeenCalledTimes(1)
    ticker.raf(32)
    expect(a).toHaveBeenCalledTimes(1)
    expect(b).toHaveBeenCalledTimes(2)
    expect(c).toHaveBeenCalledTimes(2)
  })

  it("should not call a handler removed before its turn", () => {
    const ticker = createTicker()
    const b = vi.fn()
    const c = vi.fn()
    const a = vi.fn(() => ticker.remove(c))
    ticker.add(a)
    ticker.add(b)
    ticker.add(c)
    ticker.raf(16)
    ticker.raf(32)
    expect(a).toHaveBeenCalledTimes(2)
    expect(b).toHaveBeenCalledTimes(2)
    expect(c).toHaveBeenCalledTimes(0)
  })

  it("should call a handler added during a tick on the next tick", () => {
    const ticker = createTicker()
    const b = vi.fn()
    const d = vi.fn()
    let added = false
    const a = vi.fn(() => {
      if (added) return
      added = true
      // lower rank: sorted before a
      ticker.add(d, -1)
    })
    ticker.add(a)
    ticker.add(b)
    ticker.raf(16)
    expect(a).toHaveBeenCalledTimes(1)
    expect(b).toHaveBeenCalledTimes(1)
    expect(d).toHaveBeenCalledTimes(0)
    ticker.raf(32)
    expect(d).toHaveBeenCalledTimes(1)
    expect(a).toHaveBeenCalledTimes(2)
    expect(b).toHaveBeenCalledTimes(2)
  })
})
