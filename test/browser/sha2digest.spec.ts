import { test, expect } from '@playwright/test'

test('browser sha2digest variant matches known vectors', async ({ page }) => {
  await page.goto('/test/index.html')
  const result = await page.evaluate(async () => {
    const mod = await import('/src/sha2digest-browser.ts')
    const hex = (b: Uint8Array) =>
      [...b].map(x => x.toString(16).padStart(2, '0')).join('')
    return {
      sha256: hex(await mod.sha256digest({ string: 'abc' })),
      sha384Length: (await mod.sha384digest({ string: 'abc' })).length,
      sha512Length: (await mod.sha512digest({ string: 'abc' })).length
    }
  })
  expect(result.sha256).toBe(
    'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'
  )
  expect(result.sha384Length).toBe(48)
  expect(result.sha512Length).toBe(64)
})
