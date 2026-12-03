import { first } from "underscore"

/**
 * Returns the first n items of an array or string.
 * 
 * View Documentation - https://learn.fulcrumapp.com/dev/expressions/reference/first/
 * @param item (Array, required): array to evaluate
 * @param n (Number, optional): number of items; omission returns a single value
 * @returns a single value or an array of values
 */

export default function FIRST<T>(item: ArrayLike<T>, n: number): T[]
export default function FIRST<T>(item: ArrayLike<T>, n?: null): T|undefined
export default function FIRST(item?: unknown, n?: unknown): unknown
export default function FIRST(item?: unknown, n?: unknown): unknown {
  return first(item, n)
}
