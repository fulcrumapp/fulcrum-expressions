import { includes } from "lodash"
import { UpdateFormAttributesResult } from "../types/results"

const FORM_ATTRIBUTES = [
  'label',
  'description',
  'required',
  'hidden',
  'disabled',
  'min_length',
  'max_length',
  'choices',
  'choice_filter',
  'media_gallery_enabled',
  'media_capture_enabled',
  'auto_sync_enabled',
  'auto_location_enabled',
  'auto_location_minimum_accuracy',
  'manual_location_enabled',
  'edit_locations_enabled',
  'edit_durations_enabled',
  'drafts_enabled',
  'photo_quality',
  'video_quality',
  'audio_quality',
]

/**
 * Updates a form's attributes.
 *
 * View Documentation - https://learn.fulcrumapp.com/dev/data-events/reference/setformattributes/
 * @param dataName (String, optional): data name of desired form field to be updated
 * @param attributes (Object, required): object of attributes to be updated and their corresponding values
 */
export default function SETFORMATTRIBUTES(dataName: string, attributes?: any): void
export default function SETFORMATTRIBUTES(dataName: any): void
export default function SETFORMATTRIBUTES(dataName: any, attributes?: any): number[] | undefined {
  if (arguments.length === 1) {
    attributes = dataName
    dataName = '@form'
  }

  const element = $$runtime.elementsByDataName[dataName]

  if (!element && !includes(["@status", "@form", "@project"], dataName)) { return }

  const results: number[] = []
  for (const attributeName in attributes) {
    if (!includes(FORM_ATTRIBUTES, attributeName)) { continue }
    const value = attributes[attributeName] != null ? JSON.stringify(attributes[attributeName]) : null

    const result: UpdateFormAttributesResult = {
      type: "update-element",
      key: (element && element.key) || dataName,
      attribute: attributeName.toString(),
      value: value,
    }

    results.push($$runtime.results.push(result))
  }
  return results
}
