import NUM from "./NUM"
import ISNAN from "./ISNAN"

/**
 * Returns the one-based position of a case-sensitive match, or undefined.
 */
export default function FIND(needle?: unknown, haystack?: any, position?: unknown): number | undefined {
  const start = NUM(position)
  const offset = (ISNAN(start) ? 0 : start) - 1
  if (!haystack || !haystack.indexOf || Array.isArray(needle)) return undefined

  const index = haystack.indexOf(needle, offset)
  return index < 0 ? undefined : index + 1
}
