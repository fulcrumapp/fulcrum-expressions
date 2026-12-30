import LOADFILE from "../ts/functions/LOADFILE"
import LOADFORM from "../ts/functions/LOADFORM"
import LOADRECORDS from "../ts/functions/LOADRECORDS"
import REQUEST from "../ts/functions/REQUEST"

export function hostLoadersCheckpoint() {
  return Object.freeze({ REQUEST, LOADFILE, LOADFORM, LOADRECORDS })
}
