import { useMemo, useState } from 'react'
import type { Invoice } from '../types'
import { calculateTotals, money } from '../utils/calculations'

interface Props {
  invoices: Invoice[]
  onOpen: (invoice: Invoice) => void
  onDuplicate: (invoice: Invoice) => void
  onDelete: (invoice: Invoice) => void
  onDownload: (invoice: Invoice) => void
}

export function History({ invoices, onOpen, onDuplicate, onDelete, onDownload }: Props) {
  const [query, setQuery] = useState('')
  const filtered = useMemo(() => {
    const normalized = query.toLowerCase().trim()
    return [...invoices]
      .filter((invoice) =>
        [invoice.number, invoice.customerName, invoice.date].some((value) => value.toLowerCase().includes(normalized)),
      )
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  }, [invoices, query])

  return (
    <section className="history-page">
      <div className="page-heading">
        <div><span>Historique</span><h1>Factures enregistrées</h1><p>Retrouvez, dupliquez ou téléchargez vos factures précédentes.</p></div>
        <label className="search"><span>Rechercher</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="N°, client ou date..." /></label>
      </div>
      {filtered.length === 0 ? (
        <div className="empty-state"><strong>Aucune facture trouvée</strong><p>Les factures créées seront enregistrées automatiquement sur cet appareil.</p></div>
      ) : (
        <div className="history-grid">
          {filtered.map((invoice) => {
            const totals = calculateTotals(invoice)
            return (
              <article className="history-card" key={invoice.id}>
                <div className="history-card-head"><div><span>{invoice.number}</span><strong>{invoice.customerName || 'Client non renseigné'}</strong></div><time>{invoice.date}</time></div>
                <div className="history-total"><span>Montant total</span><strong>{money(totals.total)} FCFA</strong></div>
                <div className="history-actions">
                  <button type="button" onClick={() => onOpen(invoice)}>Ouvrir</button>
                  <button type="button" onClick={() => onDownload(invoice)}>PDF</button>
                  <button type="button" onClick={() => onDuplicate(invoice)}>Dupliquer</button>
                  <button type="button" className="danger-text" onClick={() => onDelete(invoice)}>Supprimer</button>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
