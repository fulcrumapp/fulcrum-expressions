import { isNull, isUndefined } from "lodash"
import { AddressFieldValue } from "../types/values"
import EXISTS from "./EXISTS"

export interface FormatAddressOptions {
  lineSeparator?: string | null
  partSeparator?: string | null
}

/**
 * Returns a formatted address
 * 
 * View Documentation - https://learn.fulcrumapp.com/dev/expressions/reference/formataddress/
 * @param address (AddressFieldValue, required) must be valid AddressFieldValue
 * @param options (Object|String, optional): separator options or a positional line separator
 * @param positionalPartSeparator (String, optional): part separator in the positional form
 * @returns string, formatted address
 */

export default function FORMATADDRESS(address: AddressFieldValue,
                                      lineSeparator?: string, partSeparator?: string): string|undefined
export default function FORMATADDRESS(address: AddressFieldValue | null | undefined,
                                      options?: FormatAddressOptions | null): string|undefined
export default function FORMATADDRESS(address: AddressFieldValue | null | undefined,
                                      options?: FormatAddressOptions | string | null,
                                      positionalPartSeparator?: string): string|undefined {
  const { partSeparator: partOption, lineSeparator: lineOption } = typeof options === "string" || options === undefined
    ? { partSeparator: positionalPartSeparator, lineSeparator: options }
    : options || {}
  const partSeparator = partOption == null ? " " : partOption
  const lineSeparator = lineOption == null ? "\n" : lineOption
  if (isNull(address) || isUndefined(address)) { return undefined }

  const formatLine = (...parts: any[]): string => {
    const components = []

    for (const part of parts) {
      if (EXISTS(part)) {
        components.push(part)
      }
    }
    return components.join(partSeparator)
  }
  const suite = address.suite && "#" + address.suite
  const line1: string = formatLine(address.sub_thoroughfare, address.thoroughfare, suite)
  const line2: string = formatLine(address.locality, address.admin_area, address.postal_code)
  const line3: string = formatLine(address.country)

  const lines: string[] = []
  if (EXISTS(line1)) { lines.push(line1) }
  if (EXISTS(line2)) { lines.push(line2) }
  if (EXISTS(line3)) { lines.push(line3) }

  return lines.join(lineSeparator)
}
