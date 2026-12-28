import { ConfigurationResult } from "../../ts/types/results"

declare global {
  var $$runtime: {
    results: ConfigurationResult[]
  }
}

export {}
