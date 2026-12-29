import { recordSettersCheckpoint } from "./record-setters-checkpoint"
import SAVE from "../ts/functions/SAVE"

export function recordSaveCheckpoint() {
  return Object.freeze({ ...recordSettersCheckpoint(), SAVE })
}
