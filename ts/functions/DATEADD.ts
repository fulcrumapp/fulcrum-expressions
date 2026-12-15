import { isNull, isUndefined } from "lodash"
import DATEVALUE from "./DATEVALUE"
import INT from "./INT"
import ISNAN from "./ISNAN"
import { MaybeString } from "../types/primitives"

/**
 * Adds a given number of days to a date.
 *
 * View Documentation - https://learn.fulcrumapp.com/dev/expressions/reference/dateadd/
 * @param date (Date|String, required): Date object or string in XXXX-XX-XX format
 * @param number (Number, required): number of days to be added as an integer
 * @param type (String, optional): only "day" is supported
 * @returns Date object
 */

export default function DATEADD(date: Date|MaybeString, number: number, type: MaybeString = "day"): Date|undefined {
  if (type === null) { type = "day" }
  date = DATEVALUE(date)
  number = INT(number)

  if (isNull(date) || isUndefined(date)) { return }
  if (ISNAN(number)) { return }
  if (type !== "day") { return }

  return new Date(date.getTime() + number * 24 * 60 * 60 * 1000)
}