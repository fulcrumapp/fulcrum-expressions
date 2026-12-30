import APPLYFIELDEFFECTS from "../ts/functions/APPLYFIELDEFFECTS"
import PREVENTDEFAULT from "../ts/functions/PREVENTDEFAULT"
import { eventsCheckpoint } from "./events-checkpoint"

export function effectsCheckpoint() {
  return Object.freeze({ ...eventsCheckpoint(), APPLYFIELDEFFECTS, PREVENTDEFAULT })
}
