import encodeUrl = require("encodeurl")
import { stringify } from "query-string"
import { isFunction, isObject, isString } from "underscore"
import httpRequest from "../host/http-request"
import { HTTPRequestCallback } from "../types/host"
import ERROR from "./ERROR"

// TODO: This string fallback breaks auto-complete.
type HTTPMethod = "GET" | "POST" | "PUT" | "DELETE" | "PATCH" | "OPTIONS"

interface RequestOptions {
  /** The url for the request */
  url?: string
  /**
   * The HTTP method for the request (POST, PUT, DELETE, etc.)
   * @default "GET"
   */
  method?: HTTPMethod
  /**
   * Should the request follow any redirects
   * @default true
   */
  followRedirect?: boolean
  /**
   * An object containing keys and values for additional header items
   * @default {}
   */
  headers?: { [key: string]: string }
  /** An object containing query string parameters (url parameters) */
  qs?: object,
  /** An object to be passed in the request body, must be `JSON.stringify`able */
  json?: object | string,
  /** The request body */
  body?: string
}

/**
 * Performs an HTTP request and executes the callback on completion.
 * 
 * View Documentation - https://learn.fulcrumapp.com/dev/data-events/reference/request/
 * @param options (String|Object, required): the url or options to pass for the request
 * @param callback (Function, required): callback to invoke when the request is complete - The function is
 * passed `error`, `response`, and `body` parameters
 */

export default function REQUEST(options: RequestOptions, callback: HTTPRequestCallback): void
export default function REQUEST(url: string, callback: HTTPRequestCallback): void
export default function REQUEST(options: any, callback: HTTPRequestCallback): any {
  if (!isFunction(callback)) { ERROR("A callback must be provided to REQUEST") }

  if (isString(options)) {
    options = { url: options }
  } else if (options !== null && options !== undefined) {
    // Legacy silently ignores writes to other primitives instead of throwing.
    options = Object(options)
  }

  if (options.method === null || options.method === undefined) { options.method = "GET" }
  if (options.headers === null || options.headers === undefined) { options.headers = {} }
  if (options.followRedirect === null || options.followRedirect === undefined) { options.followRedirect = true }

  if (!isString(options.url)) { ERROR("A url must be provided to REQUEST") }

  if (isObject(options.qs)) {
    let queryString = stringify(options.qs)
    if (options.url.indexOf("?") < 0) { queryString = "?" + queryString }
    options.url += queryString
    delete options.qs
  }

  if (options.json !== null && options.json !== undefined) {
    if (isObject(options.headers)) { options.headers["Content-Type"] = "application/json" }
    if (!isString(options.json)) { options.body = JSON.stringify(options.json) }
  }

  if (!isString(options.method)) { options.method = "GET" }
  if (!isObject(options.headers)) { options.headers = {} }
  if (!isString(options.body)) { options.body = null }
  options.followRedirect = !!options.followRedirect
  options.url = encodeUrl(options.url)

  return httpRequest(JSON.stringify(options), callback)
}
