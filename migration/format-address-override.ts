import FORMATADDRESS, { FormatAddressOptions } from "../ts/functions/FORMATADDRESS"
import { AddressFieldValue } from "../ts/types/values"

export default function formatAddressOverride(address: AddressFieldValue | null | undefined,
                                              options?: FormatAddressOptions | string | null): string | undefined {
  return FORMATADDRESS(address, typeof options === "string" ? undefined : options)
}
