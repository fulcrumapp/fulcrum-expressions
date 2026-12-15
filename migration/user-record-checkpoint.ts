import EMAIL from "../ts/functions/EMAIL"
import ISNEW from "../ts/functions/ISNEW"
import ISROLE from "../ts/functions/ISROLE"
import ISUPDATE from "../ts/functions/ISUPDATE"
import PROJECTID from "../ts/functions/PROJECTID"
import PROJECTNAME from "../ts/functions/PROJECTNAME"
import RECORDID from "../ts/functions/RECORDID"
import REPEATABLEID from "../ts/functions/REPEATABLEID"
import REPEATABLENUMBER from "../ts/functions/REPEATABLENUMBER"
import ROLE from "../ts/functions/ROLE"
import STATUS from "../ts/functions/STATUS"
import STATUSLABEL from "../ts/functions/STATUSLABEL"
import USERFULLNAME from "../ts/functions/USERFULLNAME"
import { configurationCheckpoint } from "./configuration-checkpoint"
import type { ConfigurationBridge } from "../ts/util/configuration-bridge"

declare const $$runtime: { mode: string | null }

function MODE(): string | null {
  return $$runtime.mode
}

export function userRecordCheckpoint(legacy: ConfigurationBridge) {
  configurationCheckpoint(legacy)
  return Object.freeze({
    EMAIL, ISNEW, ISROLE, ISUPDATE, MODE, PROJECTID, PROJECTNAME, RECORDID,
    REPEATABLEID, REPEATABLENUMBER, ROLE, STATUS, STATUSLABEL, USERFULLNAME,
  })
}
