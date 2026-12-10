import { isObject } from "lodash"
import FLOOR from "./FLOOR"
import ISNAN from "./ISNAN"

/**
 * Replaces characters starting at a one-based position.
 */
export default function REPLACE(value?: any, startPosition?: any, numberOfCharacters?: any, replacement?: any): string | undefined {
  const start = FLOOR(startPosition)
  const count = FLOOR(numberOfCharacters)
  if (value == null || arguments.length < 4 || isObject(value) ||
      start < 1 || ISNAN(start) || count < 0 || ISNAN(count)) return undefined

  const text = value.toString()
  return text.substr(0, start - 1) + replacement + text.substr(start - 1 + count)
}
