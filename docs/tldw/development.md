By trying every sequence, the tests hold the hash to two requirements:

- All sequences of 16 bits give at least 32 768 different uint16 seeds.
- All sequences of 24 bits give every uint16 seed at least 128 times.

They also pin seeds, as saved ones rely on them, so an update that changes the seed of an input is a breaking one.
