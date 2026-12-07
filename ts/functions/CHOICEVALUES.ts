import { compact } from "underscore"
import { ChoiceFieldValue } from "../types/values"
import ISBLANK from "./ISBLANK"

/**
 * Converts a choicefield object to an array with null values and blank strings removed
 * 
 * View Documentation - https://learn.fulcrumapp.com/dev/expressions/reference/choicevalues/
 * @param field (ChoiceFieldValue, required)
 * @returns array of choice values
 * @example
 * CHOICEVALUES($choice_field) // returns [ 'a', 'b', 'c', 'd' ]
 */
export default function CHOICEVALUES(value: ChoiceFieldValue): string[] | undefined
export default function CHOICEVALUES(value: any): any[] | undefined
export default function CHOICEVALUES(): undefined
export default function CHOICEVALUES(value?: ChoiceFieldValue | any): string[] | undefined {
  if (value == null || (value.choice_values == null && value.other_values == null)) { return undefined }
  if (ISBLANK(value)) { return [] }

  const values: any[] = []
  return compact(values.concat(value.choice_values).concat(value.other_values))
}
