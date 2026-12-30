/**
 * Load records into Data Events
 * 
 * View Documentation - https://learn.fulcrumapp.com/dev/expressions/reference/loadrecords/
 */

import { isArray, isFunction, isNumber, isObject, isString } from "underscore"
import invokeHook from "../host/invoke-hook"
import { GeoJSONGeometry } from "../types/geometry";
import ERROR from "./ERROR"

interface LoadRecordsOptions {
  /**
   * The record IDs to load
   */
  ids?: string[];
  /**
   * The form ID that contains the records. If no form_id or form_name is passed, the current form_id is used.
   */
  form_id?: string;
  /**
   * The form name that contains the records. If no form_id or form_name is passed, the current form_id is used.
   */
  form_name?: string;
  /**
   * The maximum number of records to return.
   */
  limit?: number;
  /**
   * The offset of the records to return.
   */
  offset?: number;
    /**
   * The sort order. Either a string or an array like "order: [['data_name_1', 'asc'], ['data_name_2', 'desc']]"
   */
  order?: string | string[][];
  /**
  * The where clauses to filter the records. Either a string or an object like
  * "where: {
  *   operator: 'and',
  *   predicates: [
  *    { field_name: 'data_name_1', operator: 'contains', value: 'value' }
  *    { field_name: 'data_name_2', operator: 'contains', value: 'value' }
  *    { operator: 'or',
  *      predicates: [
  *        { field_name: 'data_name_3', operator: 'contains', value: 'value' }
  *      ]
  *    }
  *  ]
  * }
  */
  where?: string | { operator: string, predicates: any[]};
}

interface RecordAttributes {
  id: string;
  form_id: string;
  created_at: string;
  updated_at: string;
  client_created_at: string;
  client_updated_at: string;
  latitude: number | null;
  longitude: number | null;
  altitude: number | null;
  assigned_to_id: string | null;
  horizontal_accuracy: number | null;
  vertical_accuracy: number | null;
  version: number;
  status: string | null;
  project_id: string | null;
  geometry: GeoJSONGeometry | null;
  form_values: {
    [key: string]: any;
  };
}

interface LoadRecordsResult {
  records: RecordAttributes[];
}

export default function LOADRECORDS(
  options: LoadRecordsOptions,
  callback: (error: Error, result: LoadRecordsResult) => void
): void
export default function LOADRECORDS(options: any, callback?: any): any {
  if (options === null || options === undefined) { ERROR("options must be provided") }
  if (options.ids && !isArray(options.ids)) { ERROR("options.ids must be an array") }
  if (options.form_id && !isString(options.form_id)) { ERROR("options.form_id must be a string") }
  if (options.form_name && !isString(options.form_name)) { ERROR("options.form_name must be a string") }
  if (options.limit && !isNumber(options.limit)) { ERROR("options.limit must be a number") }
  if (options.offset && !isNumber(options.offset)) { ERROR("options.offset must be a number") }
  if (options.order && !(isString(options.order) || isArray(options.order))) {
    ERROR("options.order must be a string or array")
  }
  if (options.where && !(isString(options.where) || isObject(options.where))) {
    ERROR("options.where must be a string or object")
  }
  if (callback && !isFunction(callback)) { ERROR("callback must be a function") }

  const done = callback === null || callback === undefined ? () => undefined : callback

  const args = {
    ids: options.ids != null ? options.ids : [],
    form_id: options.form_id != null ? options.form_id.toString() : null,
    form_name: options.form_name != null ? options.form_name.toString() : null,
    limit: options.limit != null ? options.limit : null,
    offset: options.offset != null ? options.offset : null,
    order: options.order != null ? options.order : null,
    where: options.where != null ? options.where : null,
  }

  const completion = (error: any, result: any) => done(error, result)

  return invokeHook($$runtime.$$loadRecords, JSON.stringify(args), completion)
}