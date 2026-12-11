import { createFactorial } from "../util/factorial"
import MEMOIZED_FACTDOUBLE from "./MEMOIZED_FACTDOUBLE"

/**
 * Returns double factorial of a number, n (n!!)
 * 
 * View Documentation - https://learn.fulcrumapp.com/dev/expressions/reference/factdouble/
 * @param value (Number, required): postive integer
 * @returns factorial of value
 * @example
 * FACT(5) // returns 15
 */

export default function FACTDOUBLE(value: unknown): number {
  return factorial(value)
}

const factorial = createFactorial(MEMOIZED_FACTDOUBLE, 2)
