import { createHash } from 'node:crypto'
import { expect, test } from '@playwright/test'
import { participantNames } from '../src/kit'
import { collectEvidence, draftProduction, prepareCandidate, serializeRecord, signProduction, validateProduction } from '../src/production'

test('both production methods hash real evidence and yield an uncommitted candidate',async ()=>{
  for (const method of ['traditional','modern'] as const) {
    const evidence=await collectEvidence(method,'complete')
    const signed=await signProduction(draftProduction(participantNames.slaughterHouse,evidence))
    const validation=await validateProduction(signed,evidence)
    const candidate=await prepareCandidate(signed,validation)
    expect(evidence.digest).toBe(createHash('sha256').update(serializeRecord(evidence.record)).digest('hex'))
    expect(validation.outcome).toBe('Eligible')
    expect(validation.business.at(-1)?.label).toContain(method==='modern' ? 'Modern' : 'Traditional')
    expect(candidate?.body.index).toBe(4)
    expect(candidate?.digest).toBe(createHash('sha256').update(serializeRecord(candidate?.body)).digest('hex'))
    expect(candidate?.protocol.slice(7).map(result=>result.status)).toEqual(['Pass','Pass','Later'])
  }
})

test('missing, changed and unavailable records cannot become candidates',async ()=>{
  for (const [example,outcome] of [['missing','Rejected'],['changed','Rejected'],['unavailable','Held for review']] as const) {
    const evidence=await collectEvidence('modern',example)
    const signed=await signProduction(draftProduction(participantNames.slaughterHouse,evidence))
    const validation=await validateProduction(signed,evidence)
    expect(validation.outcome).toBe(outcome)
    expect(await prepareCandidate(signed,validation)).toBeNull()
    if(example==='changed') expect(validation.business.find(check=>check.label==='Evidence fingerprint')?.status).toBe('Fail')
  }
  const evidence=await collectEvidence('traditional','complete')
  const signed=await signProduction(draftProduction(participantNames.slaughterHouse,evidence))
  const validation=await validateProduction(signed,evidence)
  const inconsistent={...signed,signature:{...signed.signature,payloadDigest:'0'.repeat(64)}}
  expect((await validateProduction(inconsistent,evidence)).outcome).toBe('Rejected')
  expect(await prepareCandidate(inconsistent,validation)).toBeNull()
})
