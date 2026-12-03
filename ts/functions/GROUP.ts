import { groupBy, isFunction, last } from "underscore"
import ARRAY from "./ARRAY"
import FIRST from "./FIRST"

/**
 * Returns values grouped according to a passed in iteratee or according to identity
 * 
 * View Documentation - https://learn.fulcrumapp.com/dev/expressions/reference/group/
 * @param args (Any...Function): values followed by an optional grouping callback
 * @returns object of grouped values; keys are determined by the return values of `iteratee`
 */

export default function GROUP(...args: unknown[]): Record<string, unknown[]>|undefined {
  const values = ARRAY(args)
  if (values.length === 0) { return undefined }
  const callback = last(values)
  if (isFunction(callback)) {
    return groupBy(FIRST(values, values.length - 1), callback)
  }
  return groupBy(values)
}
