import CLEARINTERVAL from "../ts/functions/CLEARINTERVAL"
import CLEARTIMEOUT from "../ts/functions/CLEARTIMEOUT"
import SETINTERVAL from "../ts/functions/SETINTERVAL"
import SETTIMEOUT from "../ts/functions/SETTIMEOUT"
import { shareState } from "../ts/host/state"

type TimerRegistry = Parameters<typeof shareState>[0]

// The four functions share one registry and must be compared and routed together.
export function timersCheckpoint(legacy: { host: TimerRegistry }) {
  shareState(legacy.host)

  return Object.freeze({ CLEARINTERVAL, CLEARTIMEOUT, SETINTERVAL, SETTIMEOUT })
}
