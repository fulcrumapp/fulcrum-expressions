import { FieldName } from "../types/fields"
import ERROR from "./ERROR"
import FORMAT from "./FORMAT"
import isSetValueSupported from "../util/is-set-value-supported"
import makeValue from "../util/make-value"

/**
 * Sets or clears the value of a field depending on value passed in.
 *
 * View Documentation - https://learn.fulcrumapp.com/dev/data-events/reference/setvalue/
 * @param dataName (String, required): data_name of field to be set
 * @param value (Any, required): value for field, or `null` to clear the field
 */
export default function SETVALUE(dataName: FieldName, value: unknown): number {
  const element = $$runtime.elementsByDataName[dataName]
  let converted = value
  if (element) {
    const repeatable = $$runtime.repeatable && $$runtime.elementsByKey[$$runtime.repeatable]
    const container = $$runtime.repeatable
      ? repeatable && "elements" in repeatable ? repeatable.elements : undefined
      : $$runtime.form.elements
    if (!isSetValueSupported(container, element, element.type)) {
      ERROR(FORMAT("Setting the value of '%s' is not supported.", dataName))
    }
    converted = value == null ? null : makeValue(element, value)
  }
  return $$runtime.results.push({
    type: "set-value",
    key: (element && element.key) || dataName,
    value: JSON.stringify(converted),
  })
}
