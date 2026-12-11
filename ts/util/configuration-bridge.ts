import type { Config } from "../functions/CONFIG"

export interface ConfigurationBridge {
  read(): Config
  configure(config: any, merge: boolean): Config
  reset(): Config
}

let bridge: ConfigurationBridge | undefined

export function setConfigurationBridge(value: ConfigurationBridge): void {
  bridge = value
}

export function getConfigurationBridge(): ConfigurationBridge | undefined {
  return bridge
}
