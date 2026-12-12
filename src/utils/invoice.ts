import type { AppSettings, Invoice } from '../types'
import { createId } from './id'

const localDate = () => {
  const now = new Date()
  const offset = now.getTimezoneOffset() * 60_000
  return new Date(now.getTime() - offset).toISOString().slice(0, 10)
}

export const createInvoice = (settings: AppSettings, number?: string): Invoice => {
  const now = new Date().toISOString()
  return {
    id: createId(),
    number: number ?? generateInvoiceNumber(settings),
    date: localDate(),
    customerName: '',
    customerPhone: '',
    customerAddress: '',
    items: [{ id: createId(), description: '', reference: '', quantity: 1, unitPrice: 0 }],
    discount: settings.defaultDiscount,
    amountPaid: 0,
    notes: settings.defaultNotes,
    warrantyDuration: settings.warrantyDuration,
    warrantyConditions: settings.warrantyConditions,
    isSaved: false,
    createdAt: now,
    updatedAt: now,
  }
}

export const generateInvoiceNumber = (settings: AppSettings) =>
  `${settings.invoicePrefix.trim() || 'LE'}-${String(new Date().getFullYear()).slice(-3)}-${String(settings.nextNumber).padStart(4, '0')}`

export const getNextAvailableNumber = (invoices: Invoice[], settings: AppSettings): number => {
  const prefix = `${settings.invoicePrefix.trim() || 'LE'}-${String(new Date().getFullYear()).slice(-3)}-`
  const used = new Set(
    invoices
      .map((invoice) => invoice.number.match(new RegExp(`^${prefix}(\\d{4})$`))?.[1])
      .filter((value): value is string => Boolean(value))
      .map(Number),
  )
  let candidate = 501
  while (used.has(candidate)) candidate += 1
  return candidate
}

export const duplicateInvoice = (invoice: Invoice, settings: AppSettings): Invoice => {
  const now = new Date().toISOString()
  return {
    ...invoice,
    id: createId(),
    number: generateInvoiceNumber(settings),
    date: localDate(),
    items: invoice.items.map((item) => ({ ...item, id: createId() })),
    isSaved: false,
    createdAt: now,
    updatedAt: now,
  }
}
