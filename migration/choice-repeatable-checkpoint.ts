import CHOICEVALUE from "../ts/functions/CHOICEVALUE"
import CHOICEVALUES from "../ts/functions/CHOICEVALUES"
import HASOTHER from "../ts/functions/HASOTHER"
import ISSELECTED from "../ts/functions/ISSELECTED"
import OTHER from "../ts/functions/OTHER"
import REPEATABLESUM from "../ts/functions/REPEATABLESUM"
import REPEATABLEVALUES from "../ts/functions/REPEATABLEVALUES"

export function choiceRepeatableCheckpoint() {
  return Object.freeze({
    CHOICEVALUE, CHOICEVALUES, HASOTHER, ISSELECTED, OTHER, REPEATABLESUM,
    REPEATABLEVALUES,
  })
}
