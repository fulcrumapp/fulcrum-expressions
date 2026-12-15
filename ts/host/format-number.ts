import { NumberFormatOptions } from "../types/number-format-options"
export { NumberFormatOptions } from "../types/number-format-options"

declare const $$runtime: {
  $$formatNumber?: (value: number, locale: string, options: NumberFormatOptions) => string
}

/**
 * Sends value, locale, and options hash to host for formatting.
 * @param value number value to be formatted
 * @param locale string with a BCP 47 language tag
 * @param options hash of formatting options
 * @returns formatted string value
 */
export default function formatNumber(value: number, locale: string, options: NumberFormatOptions): string {
  if (typeof $$runtime.$$formatNumber === "function") {
    return $$runtime.$$formatNumber(value, locale, options)
  } else if (typeof(Intl) !== "undefined") {
    // Let Intl reject invalid legacy options rather than silently changing them.
    const nf = new Intl.NumberFormat(locale, options as Intl.NumberFormatOptions)
    return nf.format(value)
  } else {
    return "" + value
  }
}
