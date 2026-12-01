import { isArray, isBoolean, isDate, isNaN, isNumber, isRegExp, isString } from "underscore"
import isBlank = require("underscore.string/isBlank")

import { ChoiceFieldValue } from "../types/values"

/**
 * Returns a boolean value indiciating whether the object is blank/empty.
 * Values of null, undefined, and NaN are considered blank and the function will return true.
 *
 * View Documentation - https://learn.fulcrumapp.com/dev/expressions/reference/isblank/
 * @param value (ChoiceFieldValue|Any, required) item to be checked for blankness or emptiness;
 * @returns boolean value
 * @example
 * ISBLANK('') // returns true
 */

export default function ISBLANK(value: ChoiceFieldValue): boolean
export default function ISBLANK(value: any): boolean
export default function ISBLANK(): boolean
export default function ISBLANK(value?: any): boolean {
  // checking for a singular, non-object value
  if (value == null || isNaN(value)) { return true }
  if (isBoolean(value) || isNumber(value) || isDate(value) || isRegExp(value)) { return false }
  if (isString(value)) { return isBlank(value) }
  if (isArray(value)) { return value.length === 0 }

  // checking for value as an object, assuming the appropriate keys
  if (value && (value.choice_values ||
                value.choice_values === null ||
                value.other_values ||
                value.other_values === null)) {
                  const choice: any[]|null|undefined = value.choice_values
                  const others: any[]|null|undefined = value.other_values

                  const hasChoice: boolean = isArray(choice) && choice.length > 0
                  const hasOthers: boolean = isArray(others) && others.length > 0

                  return !(hasChoice || hasOthers)
                }
  // return true if an empty object (no keys) is passed, otherwise false
  return Object.keys(value).length < 1
}
