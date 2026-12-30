/**
 * Calls an async host hook, or completes synchronously with an error when the host has none.
 * @param hook host function, if registered
 * @param json serialized options
 * @param callback invoked with the host result
 */
export default function invokeHook(hook: Function | undefined, json: string, callback: Function): any {
  if (typeof hook === "function") {
    return $$runtime.invokeAsync(hook as any, [json], callback)
  }

  return callback(new Error("Not Supported"), null, null)
}
