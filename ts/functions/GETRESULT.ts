declare const $$runtime: { $$result: any }

/** 
 * Returns the current result value for the current expression
 * 
 * View Documentation - https://learn.fulcrumapp.com/dev/expressions/reference/getresult/
 */
export default function GETRESULT(): any {
  return $$runtime.$$result
}
