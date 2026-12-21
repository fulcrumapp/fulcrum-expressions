import GETRESULT from "../ts/functions/GETRESULT"
import ONCE from "../ts/functions/ONCE"
import SETRESULT from "../ts/functions/SETRESULT"

export function calculationResultCheckpoint() {
  return Object.freeze({ GETRESULT, ONCE, SETRESULT })
}
