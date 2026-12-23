import { isNull, isString, isUndefined } from "lodash"
import ERROR from "./ERROR"
declare function SETVALUE(dataName: string, value: unknown): number

/**
 * Sets record's status.
 * 
 * View Documentation - https://learn.fulcrumapp.com/dev/data-events/reference/setstatus/
 * @param status (String, required): status value
 */

export default function SETSTATUS(status: string): number
export default function SETSTATUS(status?: any): number
export default function SETSTATUS(status?: any): number {
  if (!(isUndefined(status) || isNull(status)) && !isString(status)) {
    ERROR('status must be a string')
  }

  return SETVALUE('@status', status)
}
