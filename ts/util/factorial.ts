import ISNAN from "../functions/ISNAN"
import NUM from "../functions/NUM"

export function createFactorial(getCache: () => number[], step: 1 | 2): (value: unknown) => number {
  return function factorial(value) {
    const number = NUM(value)
    if (ISNAN(number) || number < 0) return NaN
    const n = Math.floor(number)
    if (n <= 1) return 1
    const cache = getCache()
    if (!(cache[n] > 0)) cache[n] = factorial(n - step) * n
    return cache[n]
  }
}
