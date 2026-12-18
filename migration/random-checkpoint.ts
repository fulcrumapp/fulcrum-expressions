import RAND from "../ts/functions/RAND"
import RANDBETWEEN from "../ts/functions/RANDBETWEEN"

export function randomCheckpoint() {
  return Object.freeze({ RAND, RANDBETWEEN })
}
