import type { AppSettings, Invoice } from '../types'

export const INVOICES_KEY = 'lamatan-invoices-v1'
export const SETTINGS_KEY = 'lamatan-settings-v1'
export const DRAFT_KEY = 'lamatan-draft-v1'

export const defaultSettings: AppSettings = {
  invoicePrefix: 'LE',
  nextNumber: 501,
  defaultNotes: 'Merci pour votre confiance.',
  defaultDiscount: 0,
  warrantyDuration: 'UNE SEMAINE',
  warrantyConditions:
    'Ne pas retirer ou décoller l’étiquette collée (preuve de garantie).\nCasse, fissure et portable éteint exclu.\nPas de remboursement après vente.',
}

const read = <T>(key: string, fallback: T): T => {
  try {
    const value = localStorage.getItem(key)
    return value ? (JSON.parse(value) as T) : fallback
  } catch {
    return fallback
  }
}

export const loadInvoices = (): Invoice[] =>
  read<Invoice[]>(INVOICES_KEY, []).map((invoice) => {
    const legacyNumber = invoice.number.match(/^([A-Za-z]+)-(?:2026|26|026)-(\d{4})$/)
    const hasContent = Boolean(invoice.customerName || invoice.customerPhone || invoice.items.some((item) => item.description))
    const normalized = { ...invoice, isSaved: invoice.isSaved ?? hasContent }
    if (!legacyNumber) return normalized
    return {
      ...normalized,
      number: `${legacyNumber[1]}-026-${legacyNumber[2] === '0001' ? '0501' : legacyNumber[2]}`,
    }
  })
export const saveInvoices = (invoices: Invoice[]) => localStorage.setItem(INVOICES_KEY, JSON.stringify(invoices))
export const loadSettings = (): AppSettings => {
  const stored = read<Partial<AppSettings>>(SETTINGS_KEY, {})
  return {
    ...defaultSettings,
    ...stored,
    nextNumber: stored.nextNumber === undefined || stored.nextNumber === 1 ? 501 : stored.nextNumber,
  }
}
export const saveSettings = (settings: AppSettings) => localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
export const loadDraft = (): Invoice | null => {
  const draft = read<Invoice | null>(DRAFT_KEY, null)
  if (!draft) return null

  const legacyNumber = draft.number.match(/^([A-Za-z]+)-(?:2026|26|026)-(\d{4})$/)
  const hasContent = Boolean(draft.customerName || draft.customerPhone || draft.items.some((item) => item.description))
  const normalized = { ...draft, isSaved: draft.isSaved ?? hasContent }
  return legacyNumber
    ? {
        ...normalized,
        number: `${legacyNumber[1]}-026-${legacyNumber[2] === '0001' ? '0501' : legacyNumber[2]}`,
      }
    : normalized
}
export const saveDraft = (invoice: Invoice) => localStorage.setItem(DRAFT_KEY, JSON.stringify(invoice))
