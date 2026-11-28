import { expect, test } from '@playwright/test'
import { receiptFor, receiptDigest, transaction } from '../src/receipt'

test('original evidence matches the fixed reference and an edited count changes the real digest', async () => {
  expect(await receiptDigest('original')).toBe(transaction.evidenceHash)
  expect(await receiptDigest('altered')).not.toBe(transaction.evidenceHash)
  expect(receiptFor('altered').receivedBirds).toBe(90)
  expect(receiptFor('original').receivedBirds).toBe(100)
  expect(transaction.id).not.toBe(transaction.evidenceId)
})
