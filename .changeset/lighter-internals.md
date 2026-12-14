---
"@wbe/interpol": patch
---

Reduce the bundle size (3.53 kB to 3.39 kB brotli) by removing dead code and redundant work. No API change.

- `Interpol`: props are interpolated and assigned to the callback props object in a single loop per frame instead of two.
- `Interpol`, `Timeline`: remove unused internal state, unused parameters and redundant clamps.
- `ease`: use the `**` operator instead of `Math.pow`, returned values are identical.
- `debug` logs now print the same `{ props, time, progress }` shape everywhere.
