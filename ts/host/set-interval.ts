import { state } from "./state"
import setTimeout from "./set-timeout"

/**
 * The SETINTERVAL function can be used to repeatedly call a function at a specified interval. 
 * It’s nearly identical to the web platform standard setInterval.
 * @param callback required; function to be called
 * @param interval required; numeric value indicating number of milliseconds between subsequent calls
 * @returns numeric id interval on host
 */

export default function setInterval(callback: Function, interval: number): number|undefined {
  if (typeof $$runtime.$$setTimeout === "function") {
    const id = ++state().nextIntervalID

    const wrapper = () => {
      if (state().intervals[id] != null) {
        state().intervals[id] = setTimeout(wrapper, interval) as number
        callback()
      }
    }

    state().intervals[id] = setTimeout(wrapper, interval) as number

    return id
  }
}
