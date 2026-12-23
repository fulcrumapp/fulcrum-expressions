/**
 * Requests that the current record be saved.
 */
export default function SAVE(): number {
  return $$runtime.results.push({ type: "save" })
}
