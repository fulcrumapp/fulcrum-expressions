import OFF from "../ts/functions/OFF"
import ON from "../ts/functions/ON"

export function eventsCheckpoint() {
  return Object.freeze({ OFF, ON })
}
