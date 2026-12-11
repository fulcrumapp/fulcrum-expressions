import NUM from "./NUM"

/**
 * Wraps a calculation so every argument is converted using NUM and the
 * calculation runs with Math as its receiver.
 */
export default function MATH_FUNC<T>(mathFunction: (this: Math, ...values: number[]) => T): (...values: unknown[]) => T {
  return (...values) => mathFunction.apply(Math, values.map(NUM))
}
