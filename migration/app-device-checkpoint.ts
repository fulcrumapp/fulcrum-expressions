import ALTITUDE from "../ts/functions/ALTITUDE"
import APPLICATION from "../ts/functions/APPLICATION"
import APPLICATIONBUILD from "../ts/functions/APPLICATIONBUILD"
import APPLICATIONINFO from "../ts/functions/APPLICATIONINFO"
import APPLICATIONVERSION from "../ts/functions/APPLICATIONVERSION"
import DEVICEINFO from "../ts/functions/DEVICEINFO"
import DEVICEMANUFACTURER from "../ts/functions/DEVICEMANUFACTURER"
import DEVICEMODEL from "../ts/functions/DEVICEMODEL"
import ISMOBILE from "../ts/functions/ISMOBILE"
import PLATFORM from "../ts/functions/PLATFORM"
import PLATFORMINFO from "../ts/functions/PLATFORMINFO"
import PLATFORMVERSION from "../ts/functions/PLATFORMVERSION"
import VERSIONINFO from "../ts/functions/VERSIONINFO"
import { configurationCheckpoint } from "./configuration-checkpoint"
import type { ConfigurationBridge } from "../ts/util/configuration-bridge"

export function appDeviceCheckpoint(legacy: ConfigurationBridge) {
  configurationCheckpoint(legacy)
  return Object.freeze({
    ALTITUDE, APPLICATION, APPLICATIONBUILD, APPLICATIONINFO, APPLICATIONVERSION,
    DEVICEINFO, DEVICEMANUFACTURER, DEVICEMODEL, ISMOBILE, PLATFORM, PLATFORMINFO,
    PLATFORMVERSION, VERSIONINFO,
  })
}
