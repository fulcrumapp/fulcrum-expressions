declare global {
  var $$runtime: {
    $$setTimeout?: Function
    invokeAsync: (func: Function, args: unknown[], callback: Function) => void
  }
}

export {}
