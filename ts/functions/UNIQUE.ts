import { isFunction, last, uniq } from "underscore"
import ARRAY from "./ARRAY"
import FIRST from "./FIRST"

/**
 * Evaluates an array of items for uniqueness and returns an array devoid of duplicates.
 * If objects to be compared require an iteratee to extract data, it should be passed in as the last argument.
 * 
 * View Documentation - https://learn.fulcrumapp.com/dev/expressions/reference/unique/
 * @param args (Any, required): items to be evaluated
 * @returns an array of unique items
 */

export default function UNIQUE(...args: unknown[]): unknown[]|undefined {
  const values = ARRAY(args)
  if (values.length === 0) { return undefined }
  const callback = last(values)
  if (isFunction(callback)) {
    return uniq(FIRST(values, values.length - 1), false, callback)
  }
  return uniq(values, false)
}
