import {expect, spyOn, test} from 'bun:test'

import getSeed from 'get-seed'
import getSeedBytes from 'get-seed/bytes'
import getUint16Seed from 'get-seed/uint16'

import murmur3 from '../src/lib/murmur3.ts'

const textEncoder = new TextEncoder
const encode = (text: string) => textEncoder.encode(text)
/** How often each uint16 seed is drawn by hashing every sequence of `length` bytes. */
const countDraws = (length: number) => {
  const counts = new Uint32Array(2 ** 16)
  const bytes = new Uint8Array(length)
  for (let sequence = 0; sequence < 256 ** length; sequence++) {
    for (let index = 0; index < length; index++) {
      bytes[index] = sequence >>> index * 8
    }
    counts[getUint16Seed(bytes)]++
  }
  return counts
}
test('the lowest and highest random draws give the first and last seeds', () => {
  let byte = 0
  using random = spyOn(crypto, 'getRandomValues').mockImplementation(<T extends ArrayBufferView | null>(array: T) => {
    if (array) {
      const bytes = new Uint8Array(array.buffer, array.byteOffset, array.byteLength)
      bytes.fill(byte)
    }
    return array
  })
  expect(getSeed()).toBe(0)
  expect(getUint16Seed()).toBe(0)
  expect(getSeedBytes()).toEqual(Uint8Array.of(0, 0, 0, 0))
  byte = 255
  expect(getSeed()).toBe(4_294_967_295)
  expect(getUint16Seed()).toBe(65_535)
  expect(getSeedBytes()).toEqual(Uint8Array.of(255, 255, 255, 255))
  expect(random).toHaveBeenCalledTimes(6)
})
test('the uint16 is the lower half of the uint32 and the bytes are all of it, the lowest first', () => {
  for (const input of [0, 42.5, -1, 0x12_34_56_78, 2n ** 53n + 1n, 'Hanover', '', Uint8Array.of(1, 2, 3)]) {
    const seed = getSeed(input)
    const bytes = getSeedBytes(input)
    expect(getUint16Seed(input)).toBe(seed % 2 ** 16)
    expect(bytes).toHaveLength(4)
    expect(bytes.reduceRight((sum, byte) => sum * 256 + byte, 0)).toBe(seed)
  }
  expect(getUint16Seed(0x12_34_56_78)).toBe(0x56_78)
  expect(getSeedBytes(0x12_34_56_78)).toEqual(Uint8Array.of(0x78, 0x56, 0x34, 0x12))
})
test('numbers are rounded down and wrapped into the range, exactly at any size', () => {
  for (const [input, seed] of [
    [0, 0],
    [-0, 0],
    [42, 42],
    [42.9, 42],
    [0.999, 0],
    [-0.5, 4_294_967_295],
    [-1, 4_294_967_295],
    [-1.5, 4_294_967_294],
    [4_294_967_295, 4_294_967_295],
    [4_294_967_295.5, 4_294_967_295],
    [4_294_967_296, 0],
    [4_294_967_297, 1],
    [-4_294_967_297, 4_294_967_295],
    [2 ** 53 + 2, 2],
    [1e20, 1_661_992_960],
    [-1e20, 2_632_974_336],
    [Number.MAX_VALUE, 0],
  ] as const) {
    expect(getSeed(input)).toBe(seed)
  }
})
test('BigInts are wrapped into the range, exactly at any size', () => {
  for (const [input, seed] of [
    [0n, 0],
    [42n, 42],
    [-1n, 4_294_967_295],
    [2n ** 32n, 0],
    [2n ** 53n + 1n, 1],
    [2n ** 64n + 5n, 5],
    [-(2n ** 64n) - 5n, 4_294_967_291],
    [10n ** 400n - 1n, 4_294_967_295],
  ] as const) {
    expect(getSeed(input)).toBe(seed)
  }
})
test('every uint16 stays what it is, as a number and as a BigInt', () => {
  for (let seed = 0; seed < 2 ** 16; seed++) {
    expect(getUint16Seed(seed)).toBe(seed)
    expect(getUint16Seed(BigInt(seed))).toBe(seed)
  }
})
test('text is hashed even where it spells a number', () => {
  const seeds = ['42', '042', '+42', ' 42', '42.0', '42n'].map(text => getSeed(text))
  const different = new Set([...seeds, 42])
  expect(different.size).toBe(7)
})
test('numbers that aren’t finite are refused in every form', () => {
  for (const input of [Number.NaN, Infinity, -Infinity]) {
    for (const make of [getSeed, getUint16Seed, getSeedBytes]) {
      expect(() => make(input)).toThrow(RangeError)
    }
  }
})
test('text and byte views give repeatable seeds without drawing entropy', () => {
  using random = spyOn(crypto, 'getRandomValues')
  const bytes = Uint8Array.of(9, 1, 2, 3, 8)
  const seed = getSeed(bytes.subarray(1, 4))
  expect(getSeed(Uint8Array.of(1, 2, 3).buffer)).toBe(seed)
  for (const input of ['Hanover', '🎨', '', new Uint8Array(0)]) {
    const value = getSeed(input)
    expect(value).toBeInteger()
    expect(value).toBeWithin(0, 2 ** 32)
    expect(getSeed(input)).toBe(value)
  }
  expect(getSeed('Hanover')).not.toBe(getSeed('Salon'))
  expect(getSeed('abc')).not.toBe(getSeed(encode('abc')))
  expect(random).not.toHaveBeenCalled()
})
test('the hash agrees with the reference MurmurHash3 x86 32-bit', () => {
  for (const [bytes, seed, hash] of [
    [encode(''), 0, 0],
    [encode(''), 1, 0x51_4E_28_B7],
    [encode(''), 0xFF_FF_FF_FF, 0x81_F1_6F_39],
    [Uint8Array.of(0x21), 0, 0x72_66_1C_F4],
    [Uint8Array.of(0x21, 0x43, 0x65), 0, 0x7E_4A_86_34],
    [Uint8Array.of(0x21, 0x43, 0x65, 0x87), 0, 0xF5_5B_51_6B],
    [Uint8Array.of(0xFF, 0xFF, 0xFF, 0xFF), 0, 0x76_29_3B_50],
    [encode('ab'), 0x97_47_B2_8C, 0x74_87_55_92],
    [encode('abcd'), 0x97_47_B2_8C, 0xF0_47_86_27],
    [encode('Hello, world!'), 1234, 0xFA_F6_CD_B3],
    [encode('The quick brown fox jumps over the lazy dog'), 0, 0x2E_4F_F7_23],
  ] as const) {
    expect(murmur3(bytes, seed)).toBe(hash)
  }
})
test('hashing every 16-bit sequence draws at least 32 768 different uint16 seeds', () => {
  const drawn = countDraws(2).filter(count => count > 0)
  expect(drawn.length).toBeGreaterThanOrEqual(32_768)
})
test('hashing every 24-bit sequence draws every uint16 seed at least 128 times', () => {
  const [least] = countDraws(3).toSorted()
  expect(least).toBeGreaterThanOrEqual(128)
})
test('hashed seeds stay what they were, as whatever was built from them relies on them', () => {
  expect({
    text: getSeed('Hanover'),
    empty: getSeed(''),
    bytes: getSeed(Uint8Array.of(1, 2, 3)),
    emptyBytes: getSeed(new Uint8Array(0)),
    digits: getSeed('42'),
  }).toEqual({
    text: 1_733_875_327,
    empty: 3_996_886_329,
    bytes: 364_109_528,
    emptyBytes: 1_901_546_505,
    digits: 3_496_082_407,
  })
})
test('anything but numbers, BigInts, text and bytes is refused', () => {
  for (const input of [null, true, {}, [1, 2], Uint16Array.of(1)]) {
    expect(() => getSeed(input as unknown as string)).toThrow(TypeError)
  }
})
