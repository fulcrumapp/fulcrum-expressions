import { shuffle } from "underscore"

/**
 * Returns a shuffled copy of the first array-like value.
 * 
 * View Documentation - https://learn.fulcrumapp.com/dev/expressions/reference/shuffle/
 * @param values (Array|Any, required): first argument contains the values to shuffle
 * @returns a shuffled array
 */

export default function SHUFFLE(...values: any[]): any[] {
  return shuffle(Array.prototype.slice.call(values[0]))
}
