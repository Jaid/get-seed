Without an input, `getSeed()` rolls a uniformly random unsigned 32-bit integer with Web Crypto. With one, it always gives the same seed for the same input.

```typescript
import getSeed from 'get-seed'

getSeed() // a random seed
getSeed(42) // 42
getSeed(4294967297n) // 1
getSeed('correct horse battery staple') // 906294694
getSeed(Uint8Array.of(1, 2, 3)) // 364109528
```

It works in browsers, Bun and Node.js, needs no dependencies and answers synchronously. Seeds only have 32 bits, so don’t use them as keys, tokens or passwords.

## forms

The same seed comes in three forms:

| Import | Seed | For `'hi'` |
| --- | --- | --- |
| `get-seed` | an unsigned 32-bit integer, 0–4 294 967 295 | `1295592524` |
| `get-seed/uint16` | its lower half, 0–65 535 | `11340` |
| `get-seed/bytes` | its 4 bytes as a `Uint8Array`, the lowest first | `4c 2c 39 4d` |

0 is a seed like any other, so check for a missing one with `??` or `=== undefined`. Where 0 means something else, map it to a number of your own, like `getSeed(input) || 65_536` with `get-seed/uint16`.

## inputs

| Input | Seed |
| --- | --- |
| none or `undefined` | random |
| a number | rounded down and wrapped into the range: `42` and `42.9` give 42, `-1` gives 4 294 967 295 |
| a BigInt | wrapped into the range |
| text | its hash as UTF-8 |
| a `Uint8Array` or an `ArrayBuffer` | the hash of its bytes, for a view only of those it covers |

Pass a number or a BigInt for a seed that resembles the input. Text is always hashed, so `'42'` doesn’t give 42: convert it with `Number()` or `BigInt()` first where it should. The fraction of a number doesn’t count, so `getSeed(Math.random())` is always 0.

`NaN` and infinite numbers throw a `RangeError`, any other input a `TypeError`. Text and bytes are hashed apart, so text doesn’t give the seed of its own UTF-8 bytes.
