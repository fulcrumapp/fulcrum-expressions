/**
 * Calculates a buffer for input features for a given radius. Units supported are miles, kilometers, and degrees.
 * 
 * View Documentation - https://learn.fulcrumapp.com/dev/expressions/reference/geometrybuffer/
 */

import buffer from "@turf/buffer"
import type { Feature, FeatureCollection, GeoJSON, GeometryCollection, MultiPolygon, Polygon } from "../types/geojson"
import type { GeoJSONGeometry, Units } from "../types/geometry"

interface Options {
  units?: Units
  steps?: number
}

export default function GEOMETRYBUFFER(
  feature: Feature<GeoJSONGeometry> | GeoJSONGeometry,
  radius?: number,
  options?: Options
): Feature<Polygon | MultiPolygon> | undefined

export default function GEOMETRYBUFFER(
  feature: FeatureCollection | GeometryCollection | Feature<GeometryCollection>,
  radius?: number,
  options?: Options
): FeatureCollection<Polygon | MultiPolygon>

export default function GEOMETRYBUFFER(
  feature: GeoJSON,
  radius?: number,
  options?: Options
): Feature<Polygon | MultiPolygon> | FeatureCollection<Polygon | MultiPolygon> | undefined {
  // Turf 6.5's separate overloads omit undefined for an eroded single feature.
  const bufferGeometry = buffer as (
    geojson: GeoJSON, radius?: number, options?: Options
  ) => Feature<Polygon | MultiPolygon> | FeatureCollection<Polygon | MultiPolygon> | undefined
  return bufferGeometry(feature, radius, options)
}