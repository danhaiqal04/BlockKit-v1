import { expect, test } from '@playwright/test'
import { checkCredential, credentialFor, credentialRegistry, issuedCredential, sampleEvent } from '../src/certificate'

test('certificate review separates trust, simulated signature, scope, registry and time', () => {
  const check = (changes: Partial<typeof sampleEvent>) =>
    checkCredential(issuedCredential, credentialRegistry, {...sampleEvent, ...changes})
  expect(checkCredential(issuedCredential).passed).toBe(true)
  expect(checkCredential(credentialFor('unauthenticated')).result).toBe('Cannot accept')
  expect(checkCredential({...issuedCredential, issuerKey:'UNKNOWN'}).reason).toMatch(/Issuer absent/)
  expect(checkCredential({...issuedCredential, holder:'Changed holder'}).passed).toBe(false)
  expect(checkCredential(issuedCredential, null).result).toBe('Cannot verify')
  expect(checkCredential({...issuedCredential, id:'UNKNOWN'}).result).toBe('Cannot verify')
  expect(checkCredential(issuedCredential, {...credentialRegistry, revoked:true}).passed).toBe(false)
  expect(check({activity:'Packaging'}).passed).toBe(false)
  expect(check({premises:'OTHER'}).passed).toBe(false)
  expect(check({time:'2025-12-31T23:59:59Z'}).passed).toBe(false)
  expect(check({time:issuedCredential.validFrom}).passed).toBe(true)
  expect(check({time:issuedCredential.validUntil}).passed).toBe(false)
})
