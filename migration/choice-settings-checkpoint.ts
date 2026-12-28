import { fieldSettingsCheckpoint } from "./field-settings-checkpoint"
import SETCHOICEFILTER from "../ts/functions/SETCHOICEFILTER"
import SETCHOICES from "../ts/functions/SETCHOICES"
import SETPROJECTHIDDEN from "../ts/functions/SETPROJECTHIDDEN"
import SETPROJECTREADONLY from "../ts/functions/SETPROJECTREADONLY"
import SETSTATUSFILTER from "../ts/functions/SETSTATUSFILTER"
import SETSTATUSHIDDEN from "../ts/functions/SETSTATUSHIDDEN"
import SETSTATUSREADONLY from "../ts/functions/SETSTATUSREADONLY"

export function choiceSettingsCheckpoint() {
  return Object.freeze({
    ...fieldSettingsCheckpoint(),
    SETCHOICEFILTER, SETCHOICES, SETPROJECTHIDDEN, SETPROJECTREADONLY,
    SETSTATUSFILTER, SETSTATUSHIDDEN, SETSTATUSREADONLY,
  })
}
