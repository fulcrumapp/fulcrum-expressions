import DATANAMES from "../ts/functions/DATANAMES"
import DESCRIPTION from "../ts/functions/DESCRIPTION"
import FIELD from "../ts/functions/FIELD"
import FIELDNAMES from "../ts/functions/FIELDNAMES"
import FIELDS from "../ts/functions/FIELDS"
import FIELDTYPE from "../ts/functions/FIELDTYPE"
import FORM from "../ts/functions/FORM"
import ISLANDSCAPE from "../ts/functions/ISLANDSCAPE"
import ISPORTRAIT from "../ts/functions/ISPORTRAIT"
import LABEL from "../ts/functions/LABEL"
import VALUE from "../ts/functions/VALUE"

export function formFieldCheckpoint() {
  return Object.freeze({
    DATANAMES, DESCRIPTION, FIELD, FIELDNAMES, FIELDS, FIELDTYPE, FORM,
    ISLANDSCAPE, ISPORTRAIT, LABEL, VALUE,
  })
}
