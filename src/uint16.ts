import type {SeedInput} from './main.ts'

import getSeed from './main.ts'

/** The lower half of the seed `get-seed` gives for the same input, an unsigned 16-bit integer, or a rolled one without an input. */
export default function getUint16Seed(input?: SeedInput) {
  return getSeed(input) & 0xFF_FF
}
