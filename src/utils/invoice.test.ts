import { describe, expect, it } from 'vitest'
import { createInvoice, duplicateInvoice, generateInvoiceNumber, getNextAvailableNumber } from './invoice'
import type { AppSettings } from '../types'

const settings: AppSettings = {
  invoicePrefix: 'LE',
  nextNumber: 42,
  defaultNotes: 'Merci',
  defaultDiscount: 100,
  warrantyDuration: 'UNE SEMAINE',
  warrantyConditions: 'Condition test.',
}

describe('invoice numbering', () => {
  it('generates a three-digit year and padded number', () => {
    expect(generateInvoiceNumber(settings)).toBe(`LE-${String(new Date().getFullYear()).slice(-3)}-0042`)
  })

  it('creates a draft with one editable item and defaults', () => {
    const invoice = createInvoice(settings)
    expect(invoice.number).toBe(`LE-${String(new Date().getFullYear()).slice(-3)}-0042`)
    expect(invoice.items).toHaveLength(1)
    expect(invoice.discount).toBe(100)
    expect(invoice.notes).toBe('Merci')
  })

  it('duplicates with a new id and fresh item ids', () => {
    const original = createInvoice(settings)
    const copy = duplicateInvoice(original, settings)
    expect(copy.id).not.toBe(original.id)
    expect(copy.items[0].id).not.toBe(original.items[0].id)
    expect(copy.number).toBe(generateInvoiceNumber(settings))
  })

  it('uses the next configured number for a later invoice', () => {
    const nextSettings = { ...settings, nextNumber: settings.nextNumber + 1 }
    expect(createInvoice(nextSettings).number).toBe(`LE-${String(new Date().getFullYear()).slice(-3)}-0043`)
  })

  it('reuses the first missing invoice number', () => {
    const invoices = [
      { ...createInvoice(settings), number: 'LE-026-0501' },
      { ...createInvoice(settings), number: 'LE-026-0503' },
    ]
    expect(getNextAvailableNumber(invoices, { ...settings, nextNumber: 504 })).toBe(502)
  })
})
