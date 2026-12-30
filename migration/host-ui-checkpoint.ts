import ALERT from "../ts/functions/ALERT"
import CONFIRM from "../ts/functions/CONFIRM"
import MESSAGEBOX from "../ts/functions/MESSAGEBOX"
import OPENURL from "../ts/functions/OPENURL"
import PROGRESS from "../ts/functions/PROGRESS"
import PROMPT from "../ts/functions/PROMPT"

export function hostUiCheckpoint() {
  return Object.freeze({ ALERT, CONFIRM, MESSAGEBOX, OPENURL, PROGRESS, PROMPT })
}
