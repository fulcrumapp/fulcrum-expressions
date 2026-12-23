import { isNull, isString, isUndefined } from "lodash"
import ERROR from "./ERROR"
declare function SETVALUE(dataName: string, value: unknown): void

/**
 * Sets record's status.
 * 
 * View Documentation - https://learn.fulcrumapp.com/dev/data-events/reference/setstatus/
 * @param status (String, required): status value
 */

export default function SETSTATUS(status: string): void
export default function SETSTATUS(status?: any): void
export default function SETSTATUS(status?: any): void {
  if (!(isUndefined(status) || isNull(status)) && !isString(status)) {
    ERROR('status must be a string')
  }

  SETVALUE('@status', status)
}
