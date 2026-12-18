/**
 * Returns the geometry of the current record or repeatable.
 * 
 * View Documentation - https://learn.fulcrumapp.com/dev/expressions/reference/geometry/
 * @returns Geometry value
 */

import { CONFIG } from "./CONFIG"
import type { GeoJSONGeometry } from "../types/geometry"

export default function GEOMETRY(): GeoJSONGeometry | null | undefined {
  return CONFIG().featureGeometry
}
