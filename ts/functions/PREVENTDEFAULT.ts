/**
 * Cancels the default behavior of the current event, such as saving the record.
 *
 * @example
 * ON('validate-record', function () { PREVENTDEFAULT(); });
 */
export default function PREVENTDEFAULT(): number {
  return $$runtime.results.push({ type: "prevent-default" })
}
