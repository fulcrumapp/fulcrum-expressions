import { MessageBoxPayload } from "./MESSAGEBOX"

// The runtime global keeps the calculation restriction that legacy PROMPT inherits.
declare function MESSAGEBOX(options: MessageBoxPayload, callback?: Function): any

/**
 * Display a text field to get input from the user and a callback to respond to the result.
 * 
 * View Documentation - https://learn.fulcrumapp.com/dev/data-events/reference/prompt/
 * @param title (String|Null, required): A short title for the alert; pass in `null` for no title
 * @param message (String, required): The message content for the alert
 * @param callback (Function, required): callback
 */

export default function PROMPT(title: string|null, message: string, callback: Function): void
export default function PROMPT(...args: any[]): any {
  let title = null
  let message = args[0]
  let callback = args[1]

  if (args.length > 2) {
    [ title, message, callback ] = args
  }

  return MESSAGEBOX({ title, message, buttons: ["Cancel", "Okay"], input: true }, callback)
}
