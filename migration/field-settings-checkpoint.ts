import SETDESCRIPTION from "../ts/functions/SETDESCRIPTION"
import SETDISABLED from "../ts/functions/SETDISABLED"
import SETFORMATTRIBUTES from "../ts/functions/SETFORMATTRIBUTES"
import SETHIDDEN from "../ts/functions/SETHIDDEN"
import SETLABEL from "../ts/functions/SETLABEL"
import SETMAXLENGTH from "../ts/functions/SETMAXLENGTH"
import SETMINLENGTH from "../ts/functions/SETMINLENGTH"
import SETREADONLY from "../ts/functions/SETREADONLY"
import SETREQUIRED from "../ts/functions/SETREQUIRED"

export function fieldSettingsCheckpoint() {
  return Object.freeze({
    SETDESCRIPTION, SETDISABLED, SETFORMATTRIBUTES, SETHIDDEN, SETLABEL,
    SETMAXLENGTH, SETMINLENGTH, SETREADONLY, SETREQUIRED,
  })
}
