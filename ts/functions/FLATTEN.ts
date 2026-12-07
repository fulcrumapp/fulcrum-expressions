import { flatten, isArray } from "underscore"

export interface RecursiveArray<T> extends Array<T|RecursiveArray<T>> {}

/**
 * Recursively flattens a nested array; non-array input returns undefined.
 * 
 * View Documentation - https://learn.fulcrumapp.com/dev/expressions/reference/flatten/
 * @param value (Array, required): nested array to be flattened
 * @returns a flattened array
 * @example
 * FLATTEN([1, [2, [3]]]) // returns [1, 2, 3]
 */

export default function FLATTEN(value: RecursiveArray<any>): any[]
export default function FLATTEN(value?: unknown): unknown[]|undefined
export default function FLATTEN(value?: unknown): unknown[]|undefined {
  return isArray(value) ? flatten(value) : undefined
}
