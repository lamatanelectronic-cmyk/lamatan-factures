import type { Invoice } from '../types'
import { calculateTotals, itemTotal, money } from '../utils/calculations'
import { amountInWords } from '../utils/numberToFrench'
import logoUrl from '../assets/logo-display.webp'
import signatureUrl from '../assets/signature-red.png'

interface Props {
  invoice: Invoice
  showMarks: boolean
}

export function InvoicePreview({ invoice, showMarks }: Props) {
  const totals = calculateTotals(invoice)
  const dateParts = invoice.date ? invoice.date.split('-') : ['', '', '']
  const warrantyDuration = invoice.warrantyDuration || 'UNE SEMAINE'
  const warrantyConditions =
    invoice.warrantyConditions ||
    'Ne pas retirer ou décoller l’étiquette collée (preuve de garantie).\nCasse, fissure et portable éteint exclu.\nPas de remboursement après vente.'
  const rowsPerPage = 20
  const pages = Array.from({ length: Math.max(1, Math.ceil(invoice.items.length / rowsPerPage)) }, (_, pageIndex) =>
    invoice.items.slice(pageIndex * rowsPerPage, (pageIndex + 1) * rowsPerPage),
  )

  return (
    <div className="invoice-pages">
      {pages.map((pageItems, pageIndex) => (
        <article className="invoice-sheet" aria-label={`Aperçu de la facture, page ${pageIndex + 1}`} key={pageIndex}>
          <div className="invoice-watermark" aria-hidden="true">
            {Array.from({ length: 288 }, (_, index) => <span key={index}>LAMATAN ELECTRONIC</span>)}
          </div>
          <header className="invoice-header">
            <div className="invoice-brand">
              <img src={logoUrl} alt="LAMATAN ELECTRONIC" />
            </div>
            <div className="invoice-company-info">
              <strong>LAMATAN ELECTRONIC</strong>
              <span>VENTE DE SMARTPHONES, OUTILS INFORMATIQUES & ACCESSOIRES</span>
              <p>Agbalépédo, Rond-point Œuf, Lomé, Togo</p>
              <p><b>+228 70 75 91 13</b><i>•</i><b>+228 78 28 03 80</b></p>
            </div>
            <div className="invoice-reference">
              <div className="invoice-number"><span>N°</span><strong>{invoice.number || '—'}</strong></div>
              <div className="invoice-date-box">
                <span>DATE</span>
                <div><b>{dateParts[2] || 'J'}</b><b>{dateParts[1] || 'M'}</b><b>{dateParts[0] || 'A'}</b></div>
              </div>
            </div>
          </header>

          <div className="invoice-client-grid">
            <span>NOM ET CLIENT</span>
            <strong>{invoice.customerName || ''}</strong>
            <span>NUMERO DU CLIENT</span>
            <strong>{invoice.customerPhone || ''}</strong>
          </div>

          <table className="invoice-table">
            <thead>
              <tr><th>QTES</th><th>DÉSIGNATIONS</th><th>PU.UNIT.</th><th>MONTANT</th></tr>
            </thead>
            <tbody>
              {Array.from({ length: rowsPerPage }, (_, rowIndex) => {
                const item = pageItems[rowIndex]
                return (
                  <tr key={item?.id ?? `empty-${rowIndex}`}>
                    <td>{item ? item.quantity : ''}</td>
                    <td>{item ? `${item.description}${item.reference ? ` — Réf. ${item.reference}` : ''}` : ''}</td>
                    <td>{item ? `${money(item.unitPrice)} FCFA` : ''}</td>
                    <td>{item ? `${money(itemTotal(item.quantity, item.unitPrice))} FCFA` : ''}</td>
                  </tr>
                )
              })}
              <tr className="invoice-total-row"><td>{totals.quantity}</td><td>TOTAL</td><td></td><td>{money(totals.total)} FCFA</td></tr>
            </tbody>
          </table>
          {showMarks && pageIndex === pages.length - 1 && <span className="paid-stamp">PAYER</span>}

          {pageIndex === pages.length - 1 && (
            <div className="invoice-document-bottom">
              <div className="invoice-amount-words">
                <strong>Arrêté la présente facture à la somme de :</strong>
                <span>{amountInWords(totals.total)}.</span>
              </div>
              <div className="invoice-payment-summary">
                <span>Remise : <strong>{money(totals.discount)} FCFA</strong></span>
                <span>Déjà payé : <strong>{money(totals.amountPaid)} FCFA</strong></span>
                <span>Reste à payer : <strong>{money(totals.balance)} FCFA</strong></span>
              </div>
              <div className="invoice-terms">
                <div>
                  <strong>GARANTIE : {warrantyDuration}</strong>
                  <b>N.B. :</b>
                  {warrantyConditions.split('\n').filter(Boolean).map((condition) => <span key={condition}>* {condition}</span>)}
                </div>
                <div className="invoice-signature">
                  <strong>SIGNATURE</strong>
                  {showMarks && <img src={signatureUrl} alt="Signature LAMATAN ELECTRONIC" />}
                </div>
              </div>
            </div>
          )}
          <footer>Page {pageIndex + 1} / {pages.length} — LAMATAN ELECTRONIC — La qualité au meilleur prix</footer>
        </article>
      ))}
    </div>
  )
}
