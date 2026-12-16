import { FormFields } from "../../ts/types/fields"

declare global {
  interface FormFieldCheckpointRuntime {
    elements: Array<{ type: string, data_name: string }>
    elementsByDataName: Record<string, FormFields>
    form: Record<string, unknown>
    variables: Record<string, unknown>
  }

  var $$runtime: FormFieldCheckpointRuntime
}

export {}
