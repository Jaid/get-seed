import type {SeedInput} from './main.ts'

import getSeed from './main.ts'

/** The seed `get-seed` gives for the same input as its 4 bytes, the lowest first on every machine, or rolled ones without an input. */
export default function getSeedBytes(input?: SeedInput) {
  const bytes = new Uint8Array(4)
  const view = new DataView(bytes.buffer)
  view.setUint32(0, getSeed(input), true)
  return bytes
}
