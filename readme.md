<center><a href="https://npmjs.com/package/get-seed"><img src="https://shieldcn.dev/npm/v/get-seed.svg?variant=secondary&amp;logo=npm&amp;label=latest+version" alt="Latest version on npm"/></a> <a href="https://github.com/Jaid/get-seed/raw/HEAD/license.txt"><img src="https://shieldcn.dev/github/license/Jaid/get-seed.svg?variant=secondary" alt="License"/></a></center>

# get-seed

Deterministically coerces any input to a random number

## minimal example

```TypeScript
import getSeed from 'get-seed'

getSeed('hi') // 1295592524
```

## installation

<a href="https://bun.sh"><picture><source media="(prefers-color-scheme: dark)" srcset="https://shieldcn.dev/badge/Bun-fbf0df.svg?variant=outline&amp;logo=bun&amp;logoColor=fbf0df&amp;mode=dark"><img src="https://shieldcn.dev/badge/Bun-fbf0df.svg?variant=outline&amp;logo=bun&amp;logoColor=fbf0df&amp;mode=light" alt="Bun"/></picture></a>

```sh
bun add get-seed
```

<a href="https://npmjs.com/package/get-seed"><img src="https://shieldcn.dev/badge/npm-get--seed-C23039.svg?variant=secondary&amp;logo=npm" alt="get-seed on npm"/></a>

```sh
npm install get-seed
```

## usage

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

### forms

The same seed comes in three forms:

| Import | Seed | For `'hi'` |
| --- | --- | --- |
| `get-seed` | an unsigned 32-bit integer, 0–4 294 967 295 | `1295592524` |
| `get-seed/uint16` | its lower half, 0–65 535 | `11340` |
| `get-seed/bytes` | its 4 bytes as a `Uint8Array`, the lowest first | `4c 2c 39 4d` |

0 is a seed like any other, so check for a missing one with `??` or `=== undefined`. Where 0 means something else, map it to a number of your own, like `getSeed(input) || 65_536` with `get-seed/uint16`.

### inputs

| Input | Seed |
| --- | --- |
| none or `undefined` | random |
| a number | rounded down and wrapped into the range: `42` and `42.9` give 42, `-1` gives 4 294 967 295 |
| a BigInt | wrapped into the range |
| text | its hash as UTF-8 |
| a `Uint8Array` or an `ArrayBuffer` | the hash of its bytes, for a view only of those it covers |

Pass a number or a BigInt for a seed that resembles the input. Text is always hashed, so `'42'` doesn’t give 42: convert it with `Number()` or `BigInt()` first where it should. The fraction of a number doesn’t count, so `getSeed(Math.random())` is always 0.

`NaN` and infinite numbers throw a `RangeError`, any other input a `TypeError`. Text and bytes are hashed apart, so text doesn’t give the seed of its own UTF-8 bytes.

## architecture

### hash

The hash is [MurmurHash3](https://github.com/aappleby/smhasher) in its x86 32-bit variant.

## development

By trying every sequence, the tests hold the hash to two requirements:

- All sequences of 16 bits give at least 32 768 different uint16 seeds.
- All sequences of 24 bits give every uint16 seed at least 128 times.

They also pin seeds, as saved ones rely on them, so an update that changes the seed of an input is a breaking one.

### setting up

```sh
git clone git@github.com:Jaid/get-seed.git
cd get-seed
bun install
```

### linting

```sh
bun run lint
```

### type checking

```sh
bun run typecheck
```

### testing

```sh
bun run test
```

## license

[MIT License](https://github.com/Jaid/get-seed/raw/HEAD/license.txt)<br>
Copyright © 2026, Jaid \<jaid.jsx@gmail.com> (https://github.com/jaid)

<!--
readme generated with tldw v10.0.0 from ./docs/tldw
github.com/Jaid/tldw
-->
