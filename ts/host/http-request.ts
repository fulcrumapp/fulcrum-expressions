import { HTTPRequestCallback } from "../types/host"
import invokeHook from "./invoke-hook"

/**
 * Dispatch a HTTP request on the host if it exists
 * @param body the JSON body to send
 * @param callback the callback after the HTTP request has completed
 */
const httpRequest = (body: string, callback: HTTPRequestCallback): any =>
  invokeHook($$runtime.$$httpRequest, body, callback)

export default httpRequest
