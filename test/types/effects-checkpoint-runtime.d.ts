declare global {
  var $$runtime: {
    elementsByDataName: Record<string, unknown>
    addHook: (name: string, param: unknown, callback: unknown) => unknown
    removeHook: (name: string, param: unknown, callback: unknown) => unknown
    results: Array<{ type: "prevent-default" }>
  }
}

export {}
