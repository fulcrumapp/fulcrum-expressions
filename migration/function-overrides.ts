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
import FORMATADDRESS from "../ts/functions/FORMATADDRESS"
import FORMATNUMBER from "../ts/functions/FORMATNUMBER"
import ACOS from "../ts/functions/ACOS"
import ACOSH from "../ts/functions/ACOSH"
import COS from "../ts/functions/COS"
import COSH from "../ts/functions/COSH"
import DEGREES from "../ts/functions/DEGREES"
import EXP from "../ts/functions/EXP"
import LN from "../ts/functions/LN"
import LOG from "../ts/functions/LOG"
import LOG10 from "../ts/functions/LOG10"
import MATH_FUNC from "../ts/functions/MATH_FUNC"
import POWER from "../ts/functions/POWER"
import RADIANS from "../ts/functions/RADIANS"
import SIN from "../ts/functions/SIN"
import SINH from "../ts/functions/SINH"
import SQRT from "../ts/functions/SQRT"
import SQRTPI from "../ts/functions/SQRTPI"
import AVERAGE from "../ts/functions/AVERAGE"
import { createFactorial } from "../ts/util/factorial"
import GCD from "../ts/functions/GCD"
import LCM from "../ts/functions/LCM"
import MAX from "../ts/functions/MAX"
import MEDIAN from "../ts/functions/MEDIAN"
import MIN from "../ts/functions/MIN"
import PRODUCT from "../ts/functions/PRODUCT"
import SUM from "../ts/functions/SUM"
import SUMSQ from "../ts/functions/SUMSQ"
import CONTAINS from "../ts/functions/CONTAINS"
import FIND from "../ts/functions/FIND"
import FORMAT from "../ts/functions/FORMAT"
import INSPECT from "../ts/functions/INSPECT"
import LEFT from "../ts/functions/LEFT"
import LPAD from "../ts/functions/LPAD"
import MID from "../ts/functions/MID"
import REPLACE from "../ts/functions/REPLACE"
import RIGHT from "../ts/functions/RIGHT"
import RPAD from "../ts/functions/RPAD"
import SEARCH from "../ts/functions/SEARCH"
import SUBSTITUTE from "../ts/functions/SUBSTITUTE"
import { collectionsCheckpoint } from "./collections-checkpoint"
import { configurationCheckpoint } from "./configuration-checkpoint"
import { scalarMathCheckpoint } from "./scalar-math-checkpoint"
import { textBasicCheckpoint } from "./text-basic-checkpoint"
import type { ConfigurationBridge } from "../ts/util/configuration-bridge"

// Storage only: never[] accepts implementations with concrete parameter types
// under strict function variance; callers need each function's own signature.
export type ExpressionFunction = (...args: never[]) => unknown

export const initialOverrides = Object.freeze({ FALSE, PI, TRUE })

export function createFunctionOverrides(
  legacy: ConfigurationBridge,
  factCache: () => number[],
  factDoubleCache: () => number[],
) {
  const overrides: Record<string, ExpressionFunction> = {
    ...initialOverrides,
    ...scalarMathCheckpoint,
    ACOS, ACOSH, COS, COSH, DEGREES, EXP, LN, LOG, LOG10, MATH_FUNC, POWER,
    RADIANS, SIN, SINH, SQRT, SQRTPI,
    ...collectionsCheckpoint,
    AVERAGE, GCD, LCM, MAX, MAXA: MAX, MEDIAN, MIN, MINA: MIN, PRODUCT, SUM, SUMSQ,
    FACT: createFactorial(factCache, 1),
    FACTDOUBLE: createFactorial(factDoubleCache, 2),
    ...textBasicCheckpoint,
    CONTAINS, FIND, FORMAT, INSPECT, LEFT, LPAD, MID, REPLACE, RIGHT, RPAD, SEARCH, SUBSTITUTE,
    ...configurationCheckpoint(legacy),
    DATE, DATEADD, DATEVALUE, DAY, MONTH, TIMEADD, TIMEDIFF, TIMESTAMP, YEAR,
    DOLLAR, FIXED, FORMATADDRESS, FORMATNUMBER,
  }
  return Object.freeze(overrides)
}
