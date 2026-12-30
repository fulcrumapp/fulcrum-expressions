import { isArray, isFunction, isString } from "underscore"
import messageBox from "../host/message-box"
import { MaybeString } from "../types/primitives"
import COMPACT from "./COMPACT"
import ERROR from "./ERROR"

export interface MessageBoxPayload {
  title?: MaybeString
  message?: MaybeString
  buttons?: any[]|null|undefined
  validate?: Function|undefined|null
  input?: boolean|undefined|null
  placeholder?: MaybeString
  default?: any[]|null
}

type MaybeFunction = Function | undefined

/**
 * MESSAGEBOX displays a message to the user. You can provide both the title and message of the alert box.
 * 
 * View Documentation - https://learn.fulcrumapp.com/dev/data-events/reference/messagebox/
 * @param options (MessageBoxPayload, required): options for the message box
 * @param callback (Function, required): invoked when message box is dismissed
 * @returns invokes callback or returns an options Object
 */

export default function MESSAGEBOX(options: MessageBoxPayload, callback: Function): void
export default function MESSAGEBOX(options: MessageBoxPayload): void
export default function MESSAGEBOX(options: MessageBoxPayload, callback: Function): void
export default function MESSAGEBOX(options: MessageBoxPayload, callback?: MaybeFunction): any {
  if (options === undefined || options === null) { ERROR("options must be provided") }
  if (options.buttons && !isArray(options.buttons)) { ERROR("options.buttons must be an array") }
  if (options.validate && !isFunction(options.validate)) { ERROR("options.validate must be a function") }
  if (callback && !isFunction(callback)) { ERROR("callback must be a function") }

  if (options.buttons) {
    options.buttons = COMPACT(options.buttons)!.map((item: any) => item.toString())
  }

  if (options.buttons === undefined || options.buttons === null) {
    options.buttons = ["Okay"]
  }

  if (options.input !== undefined && options.input !== null) {
    options.input = !!options.input
  }

  const done: Function = callback === undefined || callback === null ? () => undefined : callback

  const payload = {
    title: options.title != null ? options.title.toString() : null,
    message: options.message != null ? options.message.toString() : null,
    buttons: options.buttons != null ? options.buttons : null,
    input: options.input != null ? options.input : null,
    placeholder: options.placeholder != null ? options.placeholder.toString() : null,
    default: options.default != null ? options.default.toString() : null,
  }

  const validationWrapper = (result: any) => {
    if (options.validate != null) {
      const errorMessage = options.validate(result)

      if (isString(errorMessage)) {
        const newOptions = Object.assign({}, options, { default: result.input })

        MESSAGEBOX({ title: errorMessage as string }, () => MESSAGEBOX(newOptions, done))
        return
      }
    }

    return done(result)
  }

  return messageBox(JSON.stringify(payload), validationWrapper)
}
