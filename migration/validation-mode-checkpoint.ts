import INVALID from "../ts/functions/INVALID"
import SETMODE from "../ts/functions/SETMODE"
import SHOWERRORS from "../ts/functions/SHOWERRORS"

export function validationModeCheckpoint() {
  return Object.freeze({ INVALID, SETMODE, SHOWERRORS })
}
