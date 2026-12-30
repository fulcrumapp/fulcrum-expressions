import { contains, isFunction, isString } from "underscore"
import {
  Event,
  AddAudioEvent,
  AddAudioEventName,
  AddPhotoEvent,
  AddPhotoEventName,
  ReplacePhotoEvent,
  ReplacePhotoEventName,
  AddVideoEvent,
  AddVideoEventName,
  ChangeGeometryEventName,
  EventNames,
  FieldEvent,
  FieldEventNames,
  FormEvent,
  FormEventNames,
  GeometryEvent,
  RemoveAudioEvent,
  RemoveAudioEventName,
  RemoveMediaEvent,
  RemovePhotoEventName,
  RemoveVideoEvent,
  RemoveVideoEventName,
  RepeatableEvent,
  RepeatableEventNames,
  ExtensionMessageEventName,
  ExtensionMessageEventValue,
} from "../types/events"
import { FieldName, PhotoFieldName, AudioFieldName, VideoFieldName, RepeatableFieldName } from "../types/fields"
import ERROR from "./ERROR"
import FORMAT from "./FORMAT"

/**
 * Attaches an event handler that listens for record, repeatable, or field events.
 *
 * View Documentation - https://learn.fulcrumapp.com/dev/data-events/reference/on/
 * @param event (String, required): event name
 * @param target (String, optional): data name of field to bind the event to
 * @param callback (Function, required): callback called when the specified event is triggered
 */

export default function ON(name: FormEventNames, callback: (event: FormEvent) => void): void
export default function ON(name: ExtensionMessageEventName, callback: (event: ExtensionMessageEventValue) => void): void
export default function ON(name: FieldEventNames, field: FieldName, callback: (event: FieldEvent) => void): void
export default function ON(name: RepeatableEventNames, field: RepeatableFieldName, callback: (event: RepeatableEvent) => void): void
export default function ON(name: ChangeGeometryEventName, callback: (event: GeometryEvent) => void): void
export default function ON(name: ChangeGeometryEventName, field: RepeatableFieldName, callback: (event: GeometryEvent) => void): void
export default function ON(name: AddPhotoEventName, field: PhotoFieldName, callback: (event: AddPhotoEvent) => void): void
export default function ON(name: ReplacePhotoEventName, field: PhotoFieldName, callback: (event: ReplacePhotoEvent) => void): void
export default function ON(name: RemovePhotoEventName, field: PhotoFieldName, callback: (event: RemoveMediaEvent) => void): void
export default function ON(name: AddVideoEventName, field: VideoFieldName, callback: (event: AddVideoEvent) => void): void
export default function ON(name: RemoveVideoEventName, field: VideoFieldName, callback: (event: RemoveVideoEvent) => void): void
export default function ON(name: AddAudioEventName, field: AudioFieldName, callback: (event: AddAudioEvent) => void): void
export default function ON(name: RemoveAudioEventName, field: AudioFieldName, callback: (event: RemoveAudioEvent) => void): void
export default function ON(name: EventNames, fieldOrCallback: FieldName|((event: Event) => void), callback?: ((event: Event) => void)): void
export default function ON(name: EventNames, ...args: any[]): any {
  let param: any = null
  let callback: any

  if (args.length === 2) {
    [param, callback] = args
  } else if (args.length === 1) {
    [callback] = args
  }

  if (param === undefined) {
    param = null
  }

  // Legacy only reads arguments from the two and three argument forms.
  if (args.length < 1 || args.length > 2 || !isString(name)) {
    ERROR("name must be a string")
  }

  if (param != null && !isString(param)) {
    ERROR("param must be a string")
  }

  if (!isFunction(callback)) {
    ERROR("callback must be a function")
  }

  // Legacy rejects only unknown "change" targets; other events accept any target.
  if (name === "change"
    && !contains(["@status", "@project", "@geometry", "@assignment"], param)
    && $$runtime.elementsByDataName[param] == null) {
    ERROR(FORMAT("Invalid usage of ON(): \"%s\" is not a valid field for the \"%s\" event", param, name))
  }

  return $$runtime.addHook(name, param, callback)
}
