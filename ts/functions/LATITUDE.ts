/**
 * Returns the latitude of the record if it exists.
 * 
 * View Documentation - https://learn.fulcrumapp.com/dev/expressions/reference/latitude/
 * @returns numeric value
 */

import { CONFIG } from "./CONFIG"
import NUM from "./NUM"

export default function LATITUDE(): number | null {
  const geometry = CONFIG().featureGeometry
  const coordinates = geometry && "coordinates" in geometry ? geometry.coordinates : undefined
  return NUM(coordinates?.[1])
}
