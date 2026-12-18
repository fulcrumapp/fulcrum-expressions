/**
 * Calculates the distance between two points in degrees, radians, miles, or kilometers. This uses the Haversine formula to account for global curvature.
 * 
 * View Documentation - https://learn.fulcrumapp.com/dev/expressions/reference/geometrydistance/
 */

import distance from "@turf/distance"
import type { Coord, Units } from "../types/geometry"

export default function GEOMETRYDISTANCE(
  from: Coord,
  to: Coord,
  options?: { units?: Units }
): number {
  return distance(from, to, options)
}