import { filter, isArray } from "underscore"

/**
 * Returns a compacted array without null or undefined values.
 * 
 * View Documentation - https://learn.fulcrumapp.com/dev/expressions/reference/compact/
 * @param value (Array, required): array to compact
 * @returns a compacted array with null and undefined values removed
 * @example
 * COMPACT(['a', 'b', null, 'c']) // returns ['a', 'b', 'c']
 */

export default function COMPACT<T>(value: T[]): T[]
export default function COMPACT(value?: unknown): unknown[]|undefined
export default function COMPACT(value?: unknown): unknown[]|undefined {
  if (!isArray(value)) { return undefined }
  return filter(value, (item) => item != null)
}
