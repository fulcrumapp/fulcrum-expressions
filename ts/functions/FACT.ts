import MEMOIZED_FACT from "./MEMOIZED_FACT"
import { createFactorial } from "../util/factorial"

/**
 * Returns factorial of a number, n (n!)
 * 
 * View Documentation - https://learn.fulcrumapp.com/dev/expressions/reference/fact/
 * @param value (Number, required): postive integer
 * @returns factorial of `value`
 * @example
 * FACT(7) // returns 5040
 */

export default function FACT(value: unknown): number {
  return factorial(value)
}

const factorial = createFactorial(MEMOIZED_FACT, 1)
