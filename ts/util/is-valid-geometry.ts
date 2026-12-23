import { isArray } from "lodash"

export interface ValidGeometry {
  type: "Point"
  coordinates: number[]
}

const VALID_TYPES = ["Point", "LineString", "Polygon", "MultiPoint", "MultiLineString", "MultiPolygon"]

export default function isValidGeometry(geometry?: any): boolean {
  if (geometry == null) { return true }
  return VALID_TYPES.indexOf(geometry.type) !== -1 &&
    isArray(geometry.coordinates) && geometry.coordinates.length > 0
}
