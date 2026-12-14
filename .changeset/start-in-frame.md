---
"@wbe/interpol": minor
---

Start tweens in the current frame and make the `Ticker` stable when handlers are added or removed during a tick.

- `Interpol`: without delay (or when played from a progress > 0), `play()` adds the tween to the ticker synchronously instead of waiting for a `setTimeout`. A tween stopped and recreated on each `wheel` or `scroll` event now ticks on every frame.
- `Interpol`: `onStart` is now called on the first tick, just before the first `onUpdate`, instead of in the `setTimeout`. With a delay, it is called on the first tick after the delay. It is no longer called if the tween is stopped before its first tick.
- `Ticker`: a handler removed during a tick no longer makes the next handler skip the frame. A handler added during a tick is called from the next tick.
