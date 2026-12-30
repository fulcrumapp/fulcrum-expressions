type HostHook = (...args: any[]) => any

declare global {
  var $$runtime: {
    results: any[]
    global: Record<string, any>
    $$messageBox?: HostHook
    $$httpRequest?: HostHook
    $$loadFile?: HostHook
    $$loadForm?: HostHook
    $$loadRecords?: HostHook
    $$storageLength?: HostHook
    $$storageKey?: HostHook
    $$storageGetItem?: HostHook
    $$storageSetItem?: HostHook
    $$storageRemoveItem?: HostHook
    $$storageClear?: HostHook
    invokeAsync(func: HostHook, args: unknown[], callback: Function): any
  }
}

export {}
