import { isNull, isUndefined } from "lodash"
import isValidGeometry, { ValidGeometry } from "../util/is-valid-geometry"
import ERROR from "./ERROR"
import FORMAT from "./FORMAT"
declare function SETVALUE(dataName: string, value: unknown): number

/**
 * Sets location geometry given a latitude and longitude value.
 * 
 * View Documentation - https://learn.fulcrumapp.com/dev/data-events/reference/setlocation/
 * @param latitude (Number, required): latitude coordinate
 * @param longitude (Numner, required): longitude coordinate
 */

export default function SETLOCATION(latitude: number, longitude: number): number
export default function SETLOCATION(latitude: string, longitude: string): number
export default function SETLOCATION(latitude?: any, longitude?: any): number
export default function SETLOCATION(latitude?: any, longitude?: any): number {
  if  (isUndefined(latitude) || isUndefined(longitude)) {
    latitude = null
    longitude = null
  }

  const geometry: ValidGeometry|null = isNull(latitude) || isNull(longitude) ? null : { type: 'Point', coordinates: [ +longitude, +latitude ] }

  if (!isValidGeometry(geometry)) {
    ERROR(FORMAT('Invalid latitude/longitude. SETLOCATION(%s, %s).', latitude, longitude))
  }

  return SETVALUE('@geometry', geometry)
}