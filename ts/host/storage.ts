// Hosts without browser localStorage expose these hooks. Scopes are not supported by the apps.
const SCOPE = "default"

function call(hook: string, args: any[]): any {
  const runtime = $$runtime as any
  if (typeof runtime[hook] !== "function") { return undefined }
  return runtime[hook].apply(runtime, [SCOPE].concat(args))
}

const storage = {
  /**
   * Fetches the key from the storage engine
   * @param index index of the key
   */
  key(index: number): any {
    return call("$$storageKey", [+index])
  },

  /**
   * Fetches the value from the store.
   */
  getItem(key: string): any {
    if (key === null || key === undefined) { return null }
    return call("$$storageGetItem", [key.toString()])
  },

  /**
   * Stores a string value in the local storage for the given key
   * @param key key to store the value as
   * @param value stringified value to store
   */
  setItem(key: string, value: string): any {
    if (key === null || key === undefined) { return null }
    return call("$$storageSetItem", [key.toString(), value !== null && value !== undefined ? value.toString() : null])
  },

  /**
   * Remove the selected key from the store
   * @param key key to remove from the store
   */
  removeItem(key: string): any {
    if (key === null || key === undefined) { return null }
    return call("$$storageRemoveItem", [key.toString()])
  },

  /**
   * Reset the state of the local store.
   */
  clear(): any {
    return call("$$storageClear", [])
  },
}

/**
 * Gets the number of keys stored in the local storage
 */
Object.defineProperty(storage, "length", {
  configurable: false,
  enumerable: false,
  get: () => call("$$storageLength", []),
})

export default storage as typeof storage & { readonly length: number | undefined }
