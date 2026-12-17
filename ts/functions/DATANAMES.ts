import { filter, map } from "lodash"
import { FormFieldTypes, FieldName } from "../types/fields"

/**
 * Returns the data names of the form fields. Also accepts an optional
 * type argument to filter form fields by type.
 * 
 * View Documentation - https://learn.fulcrumapp.com/dev/expressions/reference/datanames/
 * @param type (String, optional): FormFieldType: e.g. "YesNoField"
 * @returns array of datanames
 * @example
 * DATANAMES('Repeatable') // returns [ "items", "child_items" ]
 */

export default function DATANAMES(): FieldName[]
export default function DATANAMES(type: FormFieldTypes): FieldName[]
export default function DATANAMES(type: string): FieldName[]
export default function DATANAMES(type?: FormFieldTypes | string): FieldName[] {
  const elements = type == null
    ? $$runtime.elements
    : filter($$runtime.elements, (e) => e.type === type)
  return map(elements, (e) => e.data_name)
}
