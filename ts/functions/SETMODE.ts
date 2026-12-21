import { isString } from "underscore"

declare const $$runtime: { mode: string | String | null }

/**
 * Changes the current record mode.
 */
export default function SETMODE(mode: string | String): string | String {
  if (mode == null || !isString(mode)) throw new Error("mode must be a string")
  return ($$runtime.mode = mode)
}
