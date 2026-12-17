/**
 * Takes a Feature or a FeatureCollection and returns a convex hull Polygon.
 * 
 * View Documentation - https://learn.fulcrumapp.com/dev/expressions/reference/geometryconvex/
 */

import convex from "@turf/convex"
import type { AllGeoJSON } from "@turf/helpers"
import type { Feature, GeoJsonProperties, GeoJSON, Polygon } from "../types/geojson"

export default function GEOMETRYCONVEX<P extends GeoJsonProperties = GeoJsonProperties>(
  geojson: GeoJSON,
  options?: {
    concavity?: number
    properties?: P
  }
): Feature<Polygon, P> | null {
  // Turf's coordinate iterator also accepts nested collections, unlike its types.
  return convex(geojson as AllGeoJSON, options)
}