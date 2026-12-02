import ABS from "../ts/functions/ABS"
import CEILING from "../ts/functions/CEILING"
import EVEN from "../ts/functions/EVEN"
import FLOOR from "../ts/functions/FLOOR"
import ISEVEN from "../ts/functions/ISEVEN"
import ISODD from "../ts/functions/ISODD"
import MOD from "../ts/functions/MOD"
import ODD from "../ts/functions/ODD"
import PRECISION from "../ts/functions/PRECISION"
import QUOTIENT from "../ts/functions/QUOTIENT"
import ROUND from "../ts/functions/ROUND"
import ROUNDDOWN from "../ts/functions/ROUNDDOWN"
import ROUNDUP from "../ts/functions/ROUNDUP"
import SIGN from "../ts/functions/SIGN"

// INT is a legacy alias of FLOOR, not a separate implementation.
export const scalarMathCheckpoint = Object.freeze({
  ABS,
  CEILING,
  EVEN,
  FLOOR,
  INT: FLOOR,
  ISEVEN,
  ISODD,
  MOD,
  ODD,
  PRECISION,
  QUOTIENT,
  ROUND,
  ROUNDDOWN,
  ROUNDUP,
  SIGN,
})
