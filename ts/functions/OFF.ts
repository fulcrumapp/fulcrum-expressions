import { isFunction, isString } from "underscore"
import {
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
} from "../types/events"
import { FieldName, PhotoFieldName, AudioFieldName, VideoFieldName, RepeatableFieldName } from "../types/fields"
import ERROR from "./ERROR"

/**
 * Detaches an event handler set by ON.
 * 
 * View Documentation - https://learn.fulcrumapp.com/dev/data-events/reference/off/
 * @param event (String, required): event name
 * @param field (String, optional): data name of ield the event was bound to
 * @param callback (Function, required): callback to detach
 */
export default function OFF(name: FormEventNames, callback: (event: FormEvent) => void): void
export default function OFF(name: FieldEventNames, field: FieldName, callback: (event: FieldEvent) => void): void
export default function OFF(name: RepeatableEventNames, field: RepeatableFieldName, callback: (event: RepeatableEvent) => void): void
export default function OFF(name: ChangeGeometryEventName, callback: (event: GeometryEvent) => void): void
export default function OFF(name: ChangeGeometryEventName, field: RepeatableFieldName, callback: (event: GeometryEvent) => void): void
export default function OFF(name: AddPhotoEventName, field: PhotoFieldName, callback: (event: AddPhotoEvent) => void): void
export default function OFF(name: ReplacePhotoEventName, field: PhotoFieldName, callback: (event: ReplacePhotoEvent) => void): void
export default function OFF(name: RemovePhotoEventName, field: PhotoFieldName, callback: (event: RemoveMediaEvent) => void): void
export default function OFF(name: AddVideoEventName, field: VideoFieldName, callback: (event: AddVideoEvent) => void): void
export default function OFF(name: RemoveVideoEventName, field: VideoFieldName, callback: (event: RemoveVideoEvent) => void): void
export default function OFF(name: AddAudioEventName, field: AudioFieldName, callback: (event: AddAudioEvent) => void): void
export default function OFF(name: RemoveAudioEventName, field: AudioFieldName, callback: (event: RemoveAudioEvent) => void): void
export default function OFF(name: EventNames, ...args: any[]): any {
  let param: any = null
  let callback: any
  let read = false

  if (args.length === 2) {
    [param, callback] = args
    read = true
  } else if (args.length === 1 && isString(args[0])) {
    param = args[0]
    read = true
  } else if (args.length === 1 && isFunction(args[0])) {
    callback = args[0]
    read = true
  }

  if (!read || !isString(name)) {
    ERROR("name must be a string")
  }

  // As in legacy, a target is required, so removal by form event and callback throws.
  if (!isString(param)) {
    ERROR("param must be a string")
  }

  if (callback != null && !isFunction(callback)) {
    ERROR("callback must be a function")
  }

  return $$runtime.removeHook(name, param, callback)
}
