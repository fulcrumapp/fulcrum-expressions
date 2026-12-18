import CURRENTLOCATION from "../ts/functions/CURRENTLOCATION"
import GEOMETRY from "../ts/functions/GEOMETRY"
import LATITUDE from "../ts/functions/LATITUDE"
import LONGITUDE from "../ts/functions/LONGITUDE"
import type { ConfigurationBridge } from "../ts/util/configuration-bridge"
import { configurationCheckpoint } from "./configuration-checkpoint"

export function locationCheckpoint(legacy: ConfigurationBridge) {
  configurationCheckpoint(legacy)
  return Object.freeze({
    CURRENTLOCATION,
    GEOMETRY,
    LATITUDE,
    LONGITUDE,
  })
}
