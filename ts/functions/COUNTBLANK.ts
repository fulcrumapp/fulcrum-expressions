import { filter, isArray, isString } from "underscore"
import isBlank = require("underscore.string/isBlank")
import ARRAY from "./ARRAY"

/**
 * Returns a count of the number of blank items.
 * Counts null, undefined and whitespace-only strings after recursive flattening.
 * 
 * View Documentation - https://learn.fulcrumapp.com/dev/expressions/reference/countblank/
 * @param args (Any|Array, required): items to be counted
 * @returns number
 * @example
 * COUNTBLANK([1, 2, null, 3]) // returns 1
 */

export default function COUNTBLANK(...args: unknown[]): number {
  const results = filter(ARRAY(args), (item) => {
    if (item == null) {
      return true
    } else if (isArray(item)) {
      return item.length === 0
    } else if (isString(item)) {
      return isBlank(item)
    } else {
      return false
    }
  })

  return results.length
}
