import { includes } from "lodash"

interface Configuration {
  /** When creating a new form, ensure that the location is set. */
  auto_populate_location?: boolean
  /** Wait for a minimum accuracy before auto populating the location */
  auto_populate_minimum_accuracy?: number
  /** Force a specific photo quality to be used when capturing */
  photo_quality?: string
  /** Force a specific video quality to be used when capturing */
  video_quality?: string
  /** Allow using the photo gallery to attach a photo to a PhotoField */
  allow_photo_gallery?: boolean
  /** Allow using the photo gallery to attach a video to a VideoField */
  allow_video_gallery?: boolean
  /** Enable putting the record in a draft state which cannot be synced. */
  allow_draft_records?: boolean
  /** Enable setting the manual location of a record. */
  allow_manual_location?: boolean
  /** Enable a warning if the accuracy of the GPS is too low */
  warn_on_location_accuracy?: boolean
  // TODO: Document
  title?: string
}

const CONFIGURATION_ATTRIBUTES = [
  "auto_populate_location",
  "auto_populate_minimum_accuracy",
  "photo_quality",
  "video_quality",
  "allow_photo_gallery",
  "allow_video_gallery",
  "allow_draft_records",
  "allow_manual_location",
  "warn_on_location_accuracy",
  "title",
]

/**
 * Set form level configuration sttings
 * @param settings (Object, required): key value pair of settings to configure
 */
export default function SETCONFIGURATION(settings: Configuration): void
export default function SETCONFIGURATION(settings: Configuration): number[] {
  const results: number[] = []
  for (const attribute in settings) {
    if (!includes(CONFIGURATION_ATTRIBUTES, attribute)) { continue }

    const value = settings[attribute as keyof Configuration]
    const result = value != null ? JSON.stringify(value) : null

    results.push($$runtime.results.push({
      attribute: attribute.toString(),
      type: "configure",
      value: result,
    }))
  }
  return results
}
