import { InvalidResult } from "../types/results"

declare const $$runtime: {
  elementsByDataName: Record<string, { key: string } | undefined>
  results: InvalidResult[]
}

/**
 * Reports a validation error, optionally associated with a field.
 *
 * View Documentation - https://learn.fulcrumapp.com/dev/data-events/reference/invalid/
 * @param args message, or field name followed by message
 */
export default function INVALID(...args: any[]): number {
  let key: string | null = null
  let message: string | null = null

  if (args.length > 1) {
    const element = $$runtime.elementsByDataName[args[0]]
    key = element && element.key || args[0].toString()
    message = args[1].toString()
  } else if (args.length === 1) {
    message = args[0].toString()
  }

  return $$runtime.results.push({ key, message, type: "validation" })
}
