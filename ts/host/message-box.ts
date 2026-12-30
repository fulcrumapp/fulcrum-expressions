export default function messageBox(json: string, wrapper: Function): any {
  const hostMessageBox = $$runtime.$$messageBox

  if (typeof hostMessageBox === "function") {
    return $$runtime.invokeAsync(hostMessageBox, [json], wrapper)
  }

  return wrapper(new Error("Not Supported"), null, null)
}
