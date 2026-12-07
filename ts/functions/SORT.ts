import { isFunction, last, sortBy } from "underscore"
import ARRAY from "./ARRAY"
import FIRST from "./FIRST"

/**
 * Sorts parameters passed in according to an optional callback.
 * Defaults to basic alphabetic/numeric sort sans callback.
 * 
 * View Documentation - https://learn.fulcrumapp.com/dev/expressions/reference/sort/
 * @param args (Array|Any...Function, required): values to be sorted, optional callback must be passed in last
 * @returns sorted list of values
 */

export default function SORT(...args: unknown[]): unknown[]|undefined {
  const values = ARRAY(args)
  if (values.length === 0) { return undefined }
  const callback = last(values)
  if (isFunction(callback)) {
    return sortBy(FIRST(values, values.length - 1), callback)
  }
  return sortBy(values)
}
