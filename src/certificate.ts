import { certificateFace } from './lesson'

export interface Credential {
  id: string
  issuer: string
  issuerKey: string
  holder: string
  premises: string
  activity: string
  validFrom: string
  validUntil: string
  simulatedSignature: string
}

export const issuedCredential: Credential = {
  id: certificateFace.credentialId,
  issuer: 'Orchard Demo Registry',
  issuerKey: 'DEMO-ISSUER-01',
  holder: 'Orchard Demo Poultry',
  premises: 'SLH-001',
  activity: certificateFace.activity,
  validFrom: '2026-01-01T00:00:00Z',
  validUntil: '2027-01-01T00:00:00Z',
  simulatedSignature: 'demo-issued-001',
}
export const credentialRegistry = {issued: issuedCredential, revoked: false}
export const sampleEvent = {premises:'SLH-001', activity:certificateFace.activity, time:'2026-11-27T04:00:00Z'}
export type CredentialExample = 'registered' | 'unauthenticated'

export function credentialFor(example: CredentialExample): Credential {
  return example === 'registered' ? issuedCredential : {...issuedCredential, simulatedSignature:'demo-copied-001'}
}

const signedFields: (keyof Credential)[] = [
  'id', 'issuer', 'issuerKey', 'holder', 'premises', 'activity', 'validFrom', 'validUntil',
]

export function checkCredential(
  presented: Credential,
  record: typeof credentialRegistry | null = credentialRegistry,
  event = sampleEvent,
) {
  if (!record || record.issued.id !== presented.id) {
    return {passed:false, result:'Cannot verify', reason:'No matching entry in the fictional registry.', checks:[]}
  }
  const reference = record.issued
  const eventTime = Date.parse(event.time)
  const checks = [
    {name:'Trusted issuer', pass:presented.issuer === reference.issuer && presented.issuerKey === reference.issuerKey,
      reason:'Issuer absent from the trusted demo registry.'},
    {name:'Simulated signature', pass:presented.simulatedSignature === reference.simulatedSignature &&
      signedFields.every(field => presented[field] === reference[field]),
      reason:'The simulated signature does not match the issuer’s record.'},
    {name:'Activity and premises', pass:presented.activity === event.activity && presented.premises === event.premises,
      reason:'The certificate does not cover this activity at this premises.'},
    {name:'Valid at event time', pass:Date.parse(presented.validFrom) <= eventTime && eventTime < Date.parse(presented.validUntil),
      reason:'The event falls outside the certificate’s validity period.'},
    {name:'Active registry entry', pass:!record.revoked, reason:'The registry lists this credential as revoked.'},
  ]
  const failed = checks.find(check => !check.pass)
  return {passed:!failed, result:failed ? 'Cannot accept' : 'Matches demo registry',
    reason:failed?.reason ?? 'The issuer, signature, scope and dates match the fictional registry at the example event time.', checks}
}
