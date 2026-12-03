import { filter } from "underscore"
import ARRAY from "./ARRAY"
import EXISTS from "./EXISTS"

/**
 * Returns a count of the items in a list that are not null, undefined, or blank
 * 
 * View Documentation - https://learn.fulcrumapp.com/dev/expressions/reference/counta/
 * @param value (Any|Array, required): items to be counted
 * @returns number
 * @example
 * COUNTA(["orange", "lemon", null, "grape"]) // returns 3
 */

export default function COUNTA(...args: unknown[]): number {
  const values = filter(ARRAY(args), EXISTS)
  return values.length
}
