import type { Invoice, InvoiceTotals } from '../types'

export const money = (value: number) =>
  new Intl.NumberFormat('fr-FR', {
    maximumFractionDigits: 0,
  }).format(Math.round(value))

export const calculateTotals = (invoice: Pick<Invoice, 'items' | 'discount' | 'amountPaid'>): InvoiceTotals => {
  const quantity = invoice.items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0)
  const subtotal = invoice.items.reduce(
    (sum, item) => sum + Math.round((Number(item.quantity) || 0) * (Number(item.unitPrice) || 0)),
    0,
  )
  const discount = Math.max(0, Math.round(Number(invoice.discount) || 0))
  const total = Math.max(0, subtotal - discount)
  const amountPaid = Math.max(0, Math.round(Number(invoice.amountPaid) || 0))

  return {
    quantity,
    subtotal,
    discount,
    total,
    amountPaid,
    balance: Math.max(0, total - amountPaid),
  }
}

export const itemTotal = (quantity: number, unitPrice: number) =>
  Math.round((Number(quantity) || 0) * (Number(unitPrice) || 0))
