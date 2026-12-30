import { isString } from "underscore"

/**
 * Open a URL for a website or mobile app.
 * 
 * View Documentation - https://learn.fulcrumapp.com/dev/data-events/reference/openurl/
 * @param url (String, required): url to open
 */
export default function OPENURL(url: string): void
export default function OPENURL(url: string): any {
  if (!isString(url)) { return undefined }

  return $$runtime.results.push({ type: "open", value: JSON.stringify(url) })
}
