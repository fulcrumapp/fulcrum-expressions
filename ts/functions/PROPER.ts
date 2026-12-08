import { isArray,
         isNull,
         isObject,
         isUndefined } from "underscore"
import titleize = require("underscore.string/titleize")

/**
 * Capitalizes the first letter in each word of a string.
 * 
 * View Documentation - https://learn.fulcrumapp.com/dev/expressions/reference/proper/
 * @param value (String, required): string to be capitalized
 * @returns string
 * @example
 *
 * PROPER("test test") // returns "Test Test"
 */

export default function PROPER(value: string): string|undefined
export default function PROPER(value: any): string|undefined
export default function PROPER(value: any): string|undefined {
  if (isNull(value) ||
      isUndefined(value) ||
      isArray(value) ||
      isObject(value)
      ) { return }

  return titleize(value.toString())
}
