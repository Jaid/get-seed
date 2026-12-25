import hash from './lib/hash.ts'

export type SeedInput = ArrayBuffer | Uint8Array | bigint | number | string

/** A seed as an unsigned 32-bit integer, rolled uniformly without an input. A number is rounded down and wrapped into that range, a BigInt just wrapped, so one within it stays what it is; text and bytes are hashed. */
export default function getSeed(input?: SeedInput) {
  if (input === undefined) {
    return crypto.getRandomValues(new Uint32Array(1))[0]
  }
  if (typeof input === 'number') {
    if (!Number.isFinite(input)) {
      throw new RangeError(`A number has to be finite to give a seed, got ${input}.`)
    }
    // The shift by nothing is the modulo by 2³², never negative and exact however large the number.
    return Math.floor(input) >>> 0
  }
  if (typeof input === 'bigint') {
    return Number(BigInt.asUintN(32, input))
  }
  if (typeof input === 'string' || input instanceof Uint8Array) {
    return hash(input)
  }
  if (input instanceof ArrayBuffer) {
    return hash(new Uint8Array(input))
  }
  throw new TypeError('A seed input has to be a number, a BigInt, a string, a Uint8Array or an ArrayBuffer.')
}
