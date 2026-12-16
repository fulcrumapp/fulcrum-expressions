/**
 * Returns the geometry of the current record or repeatable.
 * 
 * View Documentation - https://learn.fulcrumapp.com/dev/expressions/reference/geometry/
 * @returns Geometry value
 */

import { CONFIG } from "./CONFIG"
import type { Geometry } from "../types/geojson"

export default function GEOMETRY(): Geometry | null | undefined {
  return CONFIG().featureGeometry
}
