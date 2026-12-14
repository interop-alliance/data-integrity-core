/*!
 * Copyright (c) 2026 Interop Alliance. All rights reserved.
 */
import { readFileSync, existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import * as nodeVariant from '../../src/sha2digest.js'
import * as browserVariant from '../../src/sha2digest-browser.js'
import * as reactNativeVariant from '../../src/sha2digest-reactnative.js'

const vectors = {
  '': {
    sha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    sha384:
      '38b060a751ac96384cd9327eb1b1e36a21fdb71114be07434c0cc7bf63f6e1da' +
      '274edebfe76f65fbd51ad2f14898b95b',
    sha512:
      'cf83e1357eefb8bdf1542850d66d8007d620e4050b5715dc83f4a921d36ce9ce' +
      '47d0d13c5d85f2b0ff8318d2877eec2f63b931bd47417a81a538327af927da3e'
  },
  abc: {
    sha256: 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    sha384:
      'cb00753f45a35e8bb5a03d699ac65007272c32ab0eded1631a8b605a43ff5bed' +
      '8086072ba1e7cc2358baeca134c825a7',
    sha512:
      'ddaf35a193617abacc417349ae20413112e6fa4e89a97ea20a9eeee64b55d39a' +
      '2192992a274fc1a836ba3c23a3feebbd454d4423643ce80e2a9ac94fa54ca49f'
  }
}

const hex = (bytes: Uint8Array) => Buffer.from(bytes).toString('hex')

const variants = {
  'node:crypto': nodeVariant,
  webcrypto: browserVariant,
  'react-native': reactNativeVariant
}

describe.each(Object.entries(variants))('sha2digest (%s)', (_name, mod) => {
  it.each(Object.entries(vectors))(
    'matches known vectors for %j',
    async (string, expected) => {
      expect(hex(await mod.sha256digest({ string }))).toBe(expected.sha256)
      expect(hex(await mod.sha384digest({ string }))).toBe(expected.sha384)
      expect(hex(await mod.sha512digest({ string }))).toBe(expected.sha512)
    }
  )

  it('hashes the UTF-8 encoding of a non-ASCII string', async () => {
    const string = 'héllo 世界 \u{1f600}'
    const reference = await nodeVariant.sha256digest({ string })
    const result = await mod.sha256digest({ string })
    expect(result).toBeInstanceOf(Uint8Array)
    expect(hex(result)).toBe(hex(reference))
    expect(hex(await mod.sha384digest({ string }))).toBe(
      hex(await nodeVariant.sha384digest({ string }))
    )
    expect(hex(await mod.sha512digest({ string }))).toBe(
      hex(await nodeVariant.sha512digest({ string }))
    )
  })
})

describe('sha2digest export map', () => {
  const pkg = JSON.parse(
    readFileSync(new URL('../../package.json', import.meta.url), 'utf8')
  ) as { exports: Record<string, Record<string, string>> }
  const entry = pkg.exports['./sha2digest']

  it('selects the platform variant by condition', () => {
    expect(Object.keys(entry)).toEqual([
      'types',
      'react-native',
      'browser',
      'import',
      'default'
    ])
    expect(entry['react-native']).toBe('./dist/sha2digest-reactnative.js')
    expect(entry.browser).toBe('./dist/sha2digest-browser.js')
    expect(entry.import).toBe('./dist/sha2digest.js')
  })

  it('points each condition at a source file that builds to it', () => {
    for (const target of Object.values(entry)) {
      const source = target
        .replace('./dist/', '../../src/')
        .replace(/\.d\.ts$|\.js$/, '.ts')
      expect(existsSync(new URL(source, import.meta.url))).toBe(true)
    }
  })
})
