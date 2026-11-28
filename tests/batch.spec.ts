import { expect, test } from '@playwright/test'
import { batch, historyFor } from '../src/batch'

test('a missing dispatch leaves the receipt visible without confirming custody', () => {
  expect(historyFor('linked').custodian).toBe('SLH-001')
  expect(historyFor('gap').linked).toBe(false)
  expect(historyFor('gap').records.map(r => r.id)).toEqual(['EV-REG-001','EV-DEMO-001'])
  expect(historyFor('linked').records).toHaveLength(3)
  expect(batch.count).toBe(100)
})
