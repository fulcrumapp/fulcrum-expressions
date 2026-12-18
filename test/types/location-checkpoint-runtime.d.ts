import { CurrentLocation } from "../../ts/types/values"

declare global {
  interface LocationCheckpointRuntime {
    currentLocation?: CurrentLocation | null
  }

  var $$runtime: LocationCheckpointRuntime
}

export {}
