import SETVALUE from "../ts/functions/SETVALUE"
import SETASSIGNMENT from "../ts/functions/SETASSIGNMENT"
import SETLOCATION from "../ts/functions/SETLOCATION"
import SETPROJECT from "../ts/functions/SETPROJECT"
import SETSTATUS from "../ts/functions/SETSTATUS"
import SETGEOMETRY from "../ts/functions/SETGEOMETRY"

export function recordSettersCheckpoint() {
  return Object.freeze({ SETVALUE, SETASSIGNMENT, SETLOCATION, SETPROJECT, SETSTATUS, SETGEOMETRY })
}
