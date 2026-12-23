import { isNull, isString, isUndefined } from "lodash"
import ERROR from "./ERROR"
declare function SETVALUE(dataName: string, value: unknown): number

/**
 * Sets project for a record.
 * 
 * View Documentation - https://learn.fulcrumapp.com/dev/data-events/reference/setproject/
 * @param project (String, required): project name
 */

export default function SETPROJECT(project: string): number
export default function SETPROJECT(project: any): number
export default function SETPROJECT(project: any): number {
  if (!(isUndefined(project) || isNull(project)) && !isString(project)) { 
    ERROR('project must be a string')
  }
  return SETVALUE('@project', project)
}