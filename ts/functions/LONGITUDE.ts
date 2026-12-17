/**
 * Returns a record's longitude if it exists.
 * 
 * View Documentation - https://learn.fulcrumapp.com/dev/expressions/reference/longitude/
 * @returns number
 */

import { CONFIG } from "./CONFIG"
import NUM from "./NUM"

export default function LONGITUDE(): number | null {
  const geometry = CONFIG().featureGeometry
  const coordinates = geometry && "coordinates" in geometry ? geometry.coordinates : undefined
  return NUM(coordinates?.[0])
}
