import { isBoolean, isNull, isNumber, isUndefined } from "lodash"
import assignOption = require("lodash/_baseAssignValue")
import formatNumber, { NumberFormatOptions } from "../host/format-number"
import { MaybeString } from "../types/primitives"
import CURRENCYCODE from "./CURRENCYCODE"
import LANGUAGE from "./LANGUAGE"
import MAX from "./MAX"
import MIN from "./MIN"
import NUM from "./NUM"

/**
 * Returns a number formatted based on the current language and the styling options passed in.
 *
 * View Documentation - https://learn.fulcrumapp.com/dev/expressions/reference/formatnumber/
 * @param value (Number, required): number to be formatted
 * @param langauge (String, optional): languange- and country-specific string, e.g. "en-US"
 * @param options (NumberFormatOptions, optional): formatting options hash
 * @returns formatted number string
 */

export default function FORMATNUMBER(value: number, language: MaybeString, options: NumberFormatOptions): string
export default function FORMATNUMBER(value: number, language: MaybeString): string
export default function FORMATNUMBER(value: number): string
export default function FORMATNUMBER(value: number, language?: MaybeString, options?: NumberFormatOptions): string {
  if (isNull(value) || isUndefined(value)) { value = NUM(value) }
  if (isNull(language) || isUndefined(language)) { language = LANGUAGE() }
  if (isNull(options) || isUndefined(options)) { options = {} }
  const resolvedOptions = options
  // Match CoffeeScript's non-strict writes to primitive and read-only options.
  const setOption = <K extends keyof NumberFormatOptions>(key: K, option: NumberFormatOptions[K]): void => {
    assignOption(resolvedOptions, key, option)
  }

  let style: string
  if (options.style === "currency") {
    style = "currency"
  } else if (options.style === "percent") {
    style = "percent"
  } else {
    style = "decimal"
  }

  setOption("style", style)

  if (options.style === "currency" && (isNull(options.currency) || isUndefined(options.currency))) {
    setOption("currency", CURRENCYCODE())
  }

  const hasSignificantDigitsOption: boolean = isNumber(options.minimumSignificantDigits) ||
                                              isNumber(options.maximumSignificantDigits)

  if (hasSignificantDigitsOption) {
    if (isNull(options.minimumSignificantDigits) || isUndefined(options.minimumSignificantDigits)) {
      setOption("minimumSignificantDigits", 1)
    }
    setOption("minimumSignificantDigits", NUM(options.minimumSignificantDigits))
    // minimumSignificantDigits cannot fall outside the range 1 - 21
    setOption("minimumSignificantDigits", MIN(MAX(options.minimumSignificantDigits, 1), 21))

    if (isNull(options.maximumSignificantDigits) || isUndefined(options.maximumSignificantDigits)) {
      setOption("maximumSignificantDigits", options.minimumSignificantDigits)
    }
    setOption("maximumSignificantDigits", NUM(options.maximumSignificantDigits))
    // maximumSignificantDigits cannot fall outside the range 1 - 21
    setOption("maximumSignificantDigits", MIN(MAX(options.maximumSignificantDigits, 1), 21))
  } else {
    if (isNull(options.minimumIntegerDigits) || isUndefined(options.minimumIntegerDigits)) {
      setOption("minimumIntegerDigits", 1)
    }
    setOption("minimumIntegerDigits", NUM(options.minimumIntegerDigits))
    // minimumIntegerDigits cannot fall outside the range 1 - 21
    setOption("minimumIntegerDigits", MIN(MAX(options.minimumIntegerDigits, 1), 21))

    if (isNull(options.minimumFractionDigits) || isUndefined(options.minimumFractionDigits)) {
      if (options.style === "currency") {
        setOption("minimumFractionDigits", 2)
      } else {
        setOption("minimumFractionDigits", 0)
      }
    }
    setOption("minimumFractionDigits", NUM(options.minimumFractionDigits))
    // minimumFractionDigits cannot fall outside the range 0 - 20
    setOption("minimumFractionDigits", MIN(MAX(options.minimumFractionDigits, 0), 20))

    if (options.style === "currency") {
      if (isNull(options.maximumFractionDigits) || isUndefined(options.maximumFractionDigits)) {
        setOption("maximumFractionDigits", 2)
      }
    } else if (options.style === "percent") {
      if (isNull(options.maximumFractionDigits) || isUndefined(options.maximumFractionDigits)) {
        setOption("maximumFractionDigits", MAX(options.minimumFractionDigits, 0))
      }
    } else {
      if (isNull(options.maximumFractionDigits) || isUndefined(options.maximumFractionDigits)) {
        setOption("maximumFractionDigits", MAX(options.minimumFractionDigits, 3))
      }
    }

    setOption("maximumFractionDigits", NUM(options.maximumFractionDigits))
    // maximumFractionDigits cannot fall outside the range 0 - 20
    setOption("maximumFractionDigits", MIN(MAX(options.maximumFractionDigits, 0), 20))
  }

  if (!isBoolean(options.useGrouping)) {
    setOption("useGrouping", true)
  }

  return formatNumber(value, language, options)
}
