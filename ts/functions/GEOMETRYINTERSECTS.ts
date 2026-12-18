/**
 * Returns true if two geometries intersect.
 * 
 * View Documentation - https://learn.fulcrumapp.com/dev/expressions/reference/geometryintersects/
 */

import booleanIntersects from "@turf/boolean-intersects"
import type { Feature, Geometry } from "../types/geojson"

export default function GEOMETRYINTERSECTS(
  feature1: Feature<any> | Geometry,
  feature2: Feature<any> | Geometry
): boolean {
  // Turf can flatten geometry collections, though its declaration excludes them.
  return (booleanIntersects as typeof GEOMETRYINTERSECTS)(feature1, feature2)
}