/**
 * Load a reference file into Data Events
 * 
 * View Documentation - https://learn.fulcrumapp.com/dev/expressions/reference/loadfile/
 */

import { isFunction, isString } from "underscore"
import invokeHook from "../host/invoke-hook"
import ERROR from "./ERROR"

// The runtime global, as legacy LOADFILE uses for the default form.
declare function FORM(): any

interface LoadFileOptions {
  /**
   * The name of the file to load. e.g. "data.json"
   */
  name?: string;
  /**
   * The ID of the reference file
   */
  id?: string;
  /**
   * The form ID that contains the reference file. If no form_id or form_name is passed, the current form_id is used.
   */
  form_id?: string;
  /**
   * The form name that contains the reference file. If no form_id or form_name is passed, the current form_id is used.
   */
  form_name?: string;
  /**
   * The name of the global variable to initialize with the content of the loaded file.
   */
  variable?: string;
}

export default function LOADFILE(
  options: LoadFileOptions,
  callback: (error: Error, result: any) => void
): void
export default function LOADFILE(options: any, callback?: any): any {
  if (options === null || options === undefined) { ERROR("options must be provided") }
  if (!isString(options.name)) { ERROR("options.name must be a string") }
  if (options.form_id && !isString(options.form_id)) { ERROR("options.form_id must be a string") }
  if (options.form_name && !isString(options.form_name)) { ERROR("options.form_name must be a string") }
  if (options.variable && !isString(options.variable)) { ERROR("options.variable must be a string") }
  if (callback && !isFunction(callback)) { ERROR("callback must be a function") }

  const done = callback === null || callback === undefined ? (error: any, data: any) => data : callback

  if ((options.form_name === null || options.form_name === undefined) &&
      (options.form_id === null || options.form_id === undefined)) {
    options.form_id = FORM().id
  }

  const args = {
    name: options.name != null ? options.name.toString() : null,
    form_id: options.form_id != null ? options.form_id.toString() : null,
    form_name: options.form_name != null ? options.form_name.toString() : null,
  }

  const completion = (error: any, data: any) => {
    if (error) { return done(error, data) }

    const name = options.name

    if (name != null && name.endsWith(".js")) {
      // Indirect eval: the file sees runtime globals but not legacy's module-private bindings.
      data = (0, eval)("const module = { exports: {} };\n(function () {\n  " + data + "\n})(module);\nmodule.exports;")
    } else if (name != null && name.endsWith(".json")) {
      data = JSON.parse(data)
    }

    const result = done(null, data) || data

    if (options.variable) { $$runtime.global[options.variable] = result }
  }

  return invokeHook($$runtime.$$loadFile, JSON.stringify(args), completion)
}