import { MessageBoxPayload } from "./MESSAGEBOX"

// The runtime global keeps the calculation restriction that legacy CONFIRM inherits.
declare function MESSAGEBOX(options: MessageBoxPayload, callback?: Function): any

/**
 * CONFIRM displays a message to the user and allows a callback function
 * that will be invoked to respond to the result of the question.
 * 
 * View Documentation - https://learn.fulcrumapp.com/dev/data-events/reference/confirm/
 * @param title (String, required): short title for popup box
 * @param message (String, required): message to display to the user
 * @param callback (Function, required): to be invoked upon closing the popup box
 */
export default function CONFIRM(title: string, message: string, callback: Function): void
export default function CONFIRM(message: string, callback: Function): void
export default function CONFIRM(...args: any[]): any {
  let title = null
  let message = args[0]
  let callback = args[1]

  if (args.length > 2) {
    [ title, message, callback ] = args
  }

  return MESSAGEBOX({ title, message, buttons: ["Cancel", "Okay"] }, callback)
}
