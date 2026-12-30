import { state } from "./state"

/**
 * Queues up a function to run after the desired interval on the Host
 * @param callback callback to call
 * @param timeout timeout to call
 */
export default function setTimeout(callback: Function, timeout: number): number|undefined {
  const hostSetTimeout = $$runtime.$$setTimeout

  if (typeof hostSetTimeout !== "function") { return }

  const id = ++state().nextTimeoutID

  const wrapper = state().timeouts[id] = () => {
    if (state().timeouts[id] != null) {
      delete state().timeouts[id]
      callback()
    }
  }

  // The host completes the guarded wrapper, so clearing it stops the callback.
  $$runtime.invokeAsync(hostSetTimeout, [timeout], wrapper)

  return id
}
