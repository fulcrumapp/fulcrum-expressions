import { ProgressResult } from "../types/results"

/**
 * Displays a non-dismissible message that can be used to provide feedback when performing an asynchronous function.
 * 
 * View Documentation - https://learn.fulcrumapp.com/dev/data-events/reference/progress/
 * @param title (String, required): A short title for the progress message
 * @param message (String, required): The message content for the progress alert
 */

export default function PROGRESS(title?: null|string, message?: null|string): void
export default function PROGRESS(): any {
  // A single argument is the message, not the title.
  let title = null
  let message = arguments[0]

  if (arguments.length > 1) {
    title = arguments[0]
    message = arguments[1]
  }

  const result: ProgressResult = {
    type: "progress",
    title: title != null ? title.toString() : null,
    message: message != null ? message.toString() : null,
  }

  return $$runtime.results.push(result)
}
