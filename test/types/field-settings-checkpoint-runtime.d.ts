import { FormFields } from "../../ts/types/fields"
import { UpdateFormAttributesResult } from "../../ts/types/results"

declare global {
  var $$runtime: {
    elementsByDataName: Record<string, FormFields>
    results: UpdateFormAttributesResult[]
  }
}

export {}
