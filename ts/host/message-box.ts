import invokeHook from "./invoke-hook"

export default function messageBox(json: string, wrapper: Function): any {
  return invokeHook($$runtime.$$messageBox, json, wrapper)
}
