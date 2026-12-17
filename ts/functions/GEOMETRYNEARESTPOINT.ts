/**
 * Takes a reference point and a FeatureCollection of Features with Point geometries and returns the point from the FeatureCollection closest to the reference. This calculation is geodesic.
 * 
 * View Documentation - https://learn.fulcrumapp.com/dev/expressions/reference/geometrynearestpoint/
 */

import nearestPoint from "@turf/nearest-point"
import type { Feature, Point, FeatureCollection } from "../types/geojson"
import type { Coord, Units } from "../types/geometry"

export interface NearestPoint extends Feature<Point> {
  properties: {
    featureIndex: number;
    distanceToPoint: number;
    [key: string]: any;
  };
}

export default function GEOMETRYNEARESTPOINT(
  targetPoint: Coord,
  points: FeatureCollection<Point>,
  options?: { units?: Units }
): NearestPoint {
  // Legacy never forwards the optional units argument.
  return nearestPoint(targetPoint, points)
}