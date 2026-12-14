// Power1: Quad
export const Power1: Power = {
  in: (t) => t * t,
  out: (t) => t * (2 - t),
  inOut: (t) => (t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t),
}

// Power2: Cubic
export const Power2: Power = {
  in: (t) => t * t * t,
  out: (t) => 1 - (1 - t) ** 3,
  inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
}

// Power3: Quart
export const Power3: Power = {
  in: (t) => t * t * t * t,
  out: (t) => 1 - (1 - t) ** 4,
  inOut: (t) => (t < 0.5 ? 8 * t * t * t * t : 1 - (-2 * t + 2) ** 4 / 2),
}

// Power4: Quint
export const Power4: Power = {
  in: (t) => t * t * t * t * t,
  out: (t) => 1 - (1 - t) ** 5,
  inOut: (t) => (t < 0.5 ? 16 * t * t * t * t * t : 1 - (-2 * t + 2) ** 5 / 2),
}

//  Expo
export const Expo: Power = {
  in: (t) => (t === 0 ? 0 : 2 ** (10 * (t - 1))),
  out: (t) => (t === 1 ? 1 : 1 - 2 ** (-10 * t)),
  inOut: (t) => {
    if (t === 0) return 0
    if (t === 1) return 1
    if ((t /= 0.5) < 1) return 0.5 * 2 ** (10 * (t - 1))
    return 0.5 * (2 - 2 ** (-10 * --t))
  },
}

export const Linear: EaseFn = (t) => t

/**
 * Adaptor for gsap ease functions as string
 */
export type EaseType = "power1" | "power2" | "power3" | "power4" | "expo"
export type EaseDirection = "in" | "out" | "inOut"
export type EaseName = `${EaseType}.${EaseDirection}` | "linear" | "none"
export type EaseFn = (t: number) => number
export type Ease = EaseName | EaseFn
export type Power = Record<string, EaseFn>

// Created once outside of the easeAdapter function
// "linear", "none" and unknown names fallback to Linear
const _EASE_MAP: Record<string, Power> = {
  power1: Power1,
  power2: Power2,
  power3: Power3,
  power4: Power4,
  expo: Expo,
}

export const easeAdapter = (ease: EaseName): EaseFn => {
  const [type, direction] = ease.split(".") as [EaseType, EaseDirection]
  return _EASE_MAP[type]?.[direction] ?? Linear
}
