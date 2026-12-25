import {expect, test} from 'bun:test'

const {default: getSeed} = await import('#src/main.ts')

test('Should run', () => {
  const result = getSeed()
  expect(result).toBe('get-seed') // TODO Test actual functionality
})
