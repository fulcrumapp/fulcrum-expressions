import MATH_FUNC from "./MATH_FUNC"

/**
 * Returns the square root of a number.
 * 
 * View Documentation - https://learn.fulcrumapp.com/dev/expressions/reference/sqrt/
 * @param num (Number, required): number to be evaluated
 * @returns square root of original value
 */

export default function SQRT(num: number): number
export default function SQRT(num: string): number
export default function SQRT(num: any): number
export default function SQRT(...values: unknown[]): number {
  return sqrt(...values)
}

const sqrt = MATH_FUNC(Math.sqrt)