import { isNumber } from "lodash"
import { MaybeString } from "../types/primitives"
import CURRENCYCODE from "./CURRENCYCODE"
import FORMATNUMBER from "./FORMATNUMBER"
import ISNAN from "./ISNAN"
import LANGUAGE from "./LANGUAGE"
import NUM from "./NUM"

/**
 * Formats a value as currency using the configured or supplied locale.
 *
 * View Documentation - https://learn.fulcrumapp.com/dev/expressions/reference/dollar/
 * @param value value to format
 * @param decimals optional number of fraction digits, defaulting to 2
 * @param currency optional currency code
 * @param language optional locale
 */
export default function DOLLAR(value?: unknown, decimals?: unknown,
                               currency?: MaybeString, language?: MaybeString): string | undefined {
  let digits = NUM(decimals === null || decimals === undefined ? 2 : decimals)
  if (ISNAN(digits)) { digits = 2 }
  const number = NUM(value)
  if (!isNumber(number)) { return undefined }

  if (currency === null || currency === undefined) { currency = CURRENCYCODE() }
  if (language === null || language === undefined) { language = LANGUAGE() }

  return FORMATNUMBER(number, language, {
    style: "currency",
    currency,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })
}
