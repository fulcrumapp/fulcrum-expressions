import { FormFields, RepeatableField } from "../../ts/types/fields"

declare global {
  var $$runtime: {
    elementsByDataName: Record<string, FormFields>
    elementsByKey: Record<string, RepeatableField>
    repeatable: string | null
    form: { elements: FormFields[] }
    results: Array<{ type: "set-value", key: string, value: string | undefined } | { type: "save" }>
  }
}

export {}
