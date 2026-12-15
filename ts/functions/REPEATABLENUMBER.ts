import { CONFIG } from "./CONFIG"

/**
 * Returns human-readable index of current repeatable field. Subtract 1 from returned value for computer index.
 * 
 * View Documentation - https://learn.fulcrumapp.com/dev/expressions/reference/repeatablenumber/
 */

export default function REPEATABLENUMBER(): number|undefined {
  const index = CONFIG().featureIndex
  return index == null ? undefined : index + 1
}
