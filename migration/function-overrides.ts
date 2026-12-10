import FALSE from "../ts/functions/FALSE"
import PI from "../ts/functions/PI"
import TRUE from "../ts/functions/TRUE"
import DATE from "../ts/functions/DATE"
import DATEADD from "../ts/functions/DATEADD"
import DATEVALUE from "../ts/functions/DATEVALUE"
import DAY from "../ts/functions/DAY"
import MONTH from "../ts/functions/MONTH"
import TIMEADD from "../ts/functions/TIMEADD"
import TIMEDIFF from "../ts/functions/TIMEDIFF"
import TIMESTAMP from "../ts/functions/TIMESTAMP"
import YEAR from "../ts/functions/YEAR"
import DOLLAR from "../ts/functions/DOLLAR"
import FIXED from "../ts/functions/FIXED"
import FORMATADDRESS from "./format-address-override"
import FORMATNUMBER from "../ts/functions/FORMATNUMBER"

// Storage only: never[] accepts implementations with concrete parameter types
// under strict function variance; callers need each function's own signature.
export type ExpressionFunction = (...args: never[]) => unknown

type FunctionOverrideName = "FALSE" | "PI" | "TRUE" | "DATE" | "DATEADD" | "DATEVALUE" | "DAY"
  | "MONTH" | "TIMEADD" | "TIMEDIFF" | "TIMESTAMP" | "YEAR"
  | "DOLLAR" | "FIXED" | "FORMATADDRESS" | "FORMATNUMBER"

export const functionOverrides: Readonly<Record<FunctionOverrideName, ExpressionFunction>> =
  Object.freeze({
    FALSE,
    PI,
    TRUE,
    DATE,
    DATEADD,
    DATEVALUE,
    DAY,
    MONTH,
    TIMEADD,
    TIMEDIFF,
    TIMESTAMP,
    YEAR,
    DOLLAR,
    FIXED,
    FORMATADDRESS,
    FORMATNUMBER,
  })
