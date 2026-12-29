import { state } from "./state";
import clearTimeout from "./clear-timeout"

/**
 * Clears an interval from event queue.
 * @param id required; id for interval to be cleared
 */

export default function clearInterval(id: number): boolean|undefined {
  if (state().intervals[id] != null) {
    clearTimeout(state().intervals[id])
    return delete state().intervals[id]
  }
}
