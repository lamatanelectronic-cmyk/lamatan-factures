import type { Invoice, InvoiceItem } from '../types'
import { createId } from '../utils/id'
import { itemTotal, money } from '../utils/calculations'

interface Props {
  invoice: Invoice
  onChange: (invoice: Invoice) => void
}

export function InvoiceEditor({ invoice, onChange }: Props) {
  const update = <K extends keyof Invoice>(key: K, value: Invoice[K]) =>
    onChange({ ...invoice, [key]: value, updatedAt: new Date().toISOString() })

  const updateItem = (id: string, patch: Partial<InvoiceItem>) =>
    update('items', invoice.items.map((item) => (item.id === id ? { ...item, ...patch } : item)))

  const addItem = () =>
    update('items', [
      ...invoice.items,
      { id: createId(), description: '', reference: '', quantity: 1, unitPrice: 0 },
    ])

  const removeItem = (id: string) => {
    if (invoice.items.length === 1) return
    update('items', invoice.items.filter((item) => item.id !== id))
  }

  return (
    <div className="editor">
      <section className="panel">
        <div className="section-heading">
          <div><span>01</span><h2>Informations de facturation</h2></div>
          <span className="saved-dot">Sauvegarde automatique</span>
        </div>
        <div className="form-grid">
          <label>Numéro de facture<input value={invoice.number} onChange={(event) => update('number', event.target.value)} /></label>
          <label>Date de facturation<input type="date" value={invoice.date} onChange={(event) => update('date', event.target.value)} /></label>
          <label>Nom du client<input value={invoice.customerName} onChange={(event) => update('customerName', event.target.value)} placeholder="Nom ou société" /></label>
          <label>Téléphone du client<input type="tel" value={invoice.customerPhone} onChange={(event) => update('customerPhone', event.target.value)} placeholder="+228 ..." /></label>
          <label className="full">Adresse du client <em>facultatif</em><input value={invoice.customerAddress} onChange={(event) => update('customerAddress', event.target.value)} placeholder="Adresse complète" /></label>
        </div>
      </section>

      <section className="panel">
        <div className="section-heading">
          <div><span>02</span><h2>Articles</h2></div>
          <button className="button secondary compact" type="button" onClick={addItem}>+ Ajouter un article</button>
        </div>
        <div className="items-editor">
          {invoice.items.map((item, index) => (
            <div className="item-row" key={item.id}>
              <span className="item-index">{String(index + 1).padStart(2, '0')}</span>
              <label className="description">Désignation<input value={item.description} onChange={(event) => updateItem(item.id, { description: event.target.value })} placeholder="Produit ou service" /></label>
              <label>Référence<input value={item.reference} onChange={(event) => updateItem(item.id, { reference: event.target.value })} placeholder="Optionnel" /></label>
              <label>Quantité<input type="number" min="0" step="0.01" value={item.quantity} onChange={(event) => updateItem(item.id, { quantity: Number(event.target.value) })} /></label>
              <label>Prix unit. (FCFA)<input type="number" min="0" step="1" value={item.unitPrice} onChange={(event) => updateItem(item.id, { unitPrice: Number(event.target.value) })} /></label>
              <div className="line-total"><span>Montant</span><strong>{money(itemTotal(item.quantity, item.unitPrice))} FCFA</strong></div>
              <button className="icon-button danger" type="button" onClick={() => removeItem(item.id)} disabled={invoice.items.length === 1} aria-label={`Supprimer l’article ${index + 1}`}>×</button>
            </div>
          ))}
        </div>
      </section>

      <section className="panel">
        <div className="section-heading"><div><span>03</span><h2>Règlement et notes</h2></div></div>
        <div className="form-grid">
          <label>Remise (FCFA)<input type="number" min="0" step="1" value={invoice.discount} onChange={(event) => update('discount', Number(event.target.value))} /></label>
          <label>Montant déjà payé (FCFA)<input type="number" min="0" step="1" value={invoice.amountPaid} onChange={(event) => update('amountPaid', Number(event.target.value))} /></label>
          <label className="full">Notes<input value={invoice.notes} onChange={(event) => update('notes', event.target.value)} placeholder="Conditions, remarques..." /></label>
        </div>
      </section>
    </div>
  )
}
