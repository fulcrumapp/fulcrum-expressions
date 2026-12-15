import STATUS from "./STATUS"

declare const $$runtime: {
  statusesByValue: Record<string, string | null | undefined>
}

/**
 * Returns the status label of a record.
 * 
 * View Documentation - https://learn.fulcrumapp.com/dev/expressions/reference/statuslabel/
 */

export default function STATUSLABEL(): string|undefined {
  const status = STATUS()
  return status ? $$runtime.statusesByValue[status] ?? undefined : undefined
}
