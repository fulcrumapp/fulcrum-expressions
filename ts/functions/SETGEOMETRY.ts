import type { GeoJSONGeometry } from "../types/geometry"
import isValidGeometry from "../util/is-valid-geometry"
import ERROR from "./ERROR"
declare function SETVALUE(dataName: string, value: unknown): number

/**
 * Sets geometry values
 * @param geometry (GeoJSON, required): object containing geometry `type` and lat-long `coordinates`
 * @example
 * // set geometry to Null Island
 * SETGEOMETRY({ type: "Point", coordinates: [ 0, 0 ]})
 */

export default function SETGEOMETRY(geometry: GeoJSONGeometry | null): number {
  if (!isValidGeometry(geometry)) { ERROR("Geometry must be a valid GeoJSON value.") }
  return SETVALUE("@geometry", geometry)
}