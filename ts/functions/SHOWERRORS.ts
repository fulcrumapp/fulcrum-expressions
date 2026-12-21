declare const $$runtime: { showErrors: any }

/**
 * Can toggle between settings to either show errors or not.
 * 
 * View Documentation - https://learn.fulcrumapp.com/dev/expressions/reference/showerrors/
 * @param showErrors value controlling error display; null or undefined enables it
 */

export default function SHOWERRORS(showErrors?: any): any {
  return ($$runtime.showErrors = showErrors == null ? true : showErrors)
}