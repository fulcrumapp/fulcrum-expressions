import { last } from "underscore"

/**
 * Returns the last n items of an array or string.
 * 
 * View Documentation - https://learn.fulcrumapp.com/dev/expressions/reference/last/
 * @param item (Array|String, required): array or string to extract items from
 * @param n (Number, optional): number of items to be extracted
 * @returns items extracted; if more than one item is extracted an array is returned
 * @example
 * LAST([1 ,2 ,3], 2) // return [2, 3]
 */

export default function LAST<T>(item: ArrayLike<T>, n: number): T[]
export default function LAST<T>(item: ArrayLike<T>, n?: null): T|undefined
export default function LAST(item?: unknown, n?: unknown): unknown
export default function LAST(item?: unknown, n?: unknown): unknown {
  return last(item, n)
}
