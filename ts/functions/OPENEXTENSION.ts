import { isFunction, isNumber, isObject, isString } from "underscore"
import { MaybeString } from "../types/primitives"
import ERROR from "./ERROR"

interface ExtensionSessions {
  nextExtensionSessionID: number
  extensionMessageHandlers: { [id: number]: (message: any) => void }
}

export interface OpenExtensionMessage {
  source: string
  data: any
}

export interface OpenExtensionParams {
  url: string
  title?: MaybeString
  data?: any
  width?: number
  height?: number
  onMessage?: (message: OpenExtensionMessage) => void
}

/**
 * Open an app extension
 *
 * View Documentation - https://learn.fulcrumapp.com/dev/data-events/reference/openextension/
 * @param url (String, required): url to open
 */
export default function OPENEXTENSION(params: OpenExtensionParams): void
export default function OPENEXTENSION(this: ExtensionSessions, options: any): any {
  if (!isObject(options)) { ERROR("options must be provided") }
  if (!isString(options.url)) { ERROR("url must be provided") }
  if (!isFunction(options.onMessage)) { ERROR("onMessage function must be provided") }

  // The runtime dispatches extension-message events from this shared table.
  const sessions = this
  const sessionID = ++sessions.nextExtensionSessionID

  sessions.extensionMessageHandlers[sessionID] = (message: any) => {
    options.onMessage(message)
    if (message.close === true) { delete sessions.extensionMessageHandlers[sessionID] }
  }

  const value = {
    id: sessionID,
    url: options.url,
    title: options.title != null ? options.title.toString() : null,
    data: options.data != null ? options.data : null,
    width: isNumber(options.width) ? options.width : null,
    height: isNumber(options.height) ? options.height : null,
  }

  return $$runtime.results.push({ type: "open-extension", value: JSON.stringify(value) })
}
