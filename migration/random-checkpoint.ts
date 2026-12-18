import RAND from "../ts/functions/RAND"
import RANDBETWEEN from "../ts/functions/RANDBETWEEN"
import SHUFFLE from "../ts/functions/SHUFFLE"

export function randomCheckpoint() {
  return Object.freeze({ RAND, RANDBETWEEN, SHUFFLE })
}
