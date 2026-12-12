export interface InvoiceItem {
  id: string
  description: string
  reference: string
  quantity: number
  unitPrice: number
}

export interface Invoice {
  id: string
  number: string
  date: string
  customerName: string
  customerPhone: string
  customerAddress: string
  items: InvoiceItem[]
  discount: number
  amountPaid: number
  notes: string
  warrantyDuration: string
  warrantyConditions: string
  isSaved: boolean
  createdAt: string
  updatedAt: string
}

export interface AppSettings {
  invoicePrefix: string
  nextNumber: number
  defaultNotes: string
  defaultDiscount: number
  warrantyDuration: string
  warrantyConditions: string
}

export interface InvoiceTotals {
  quantity: number
  subtotal: number
  discount: number
  total: number
  amountPaid: number
  balance: number
}
