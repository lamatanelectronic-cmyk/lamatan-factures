import jsPDF, { GState } from 'jspdf'
import autoTable from 'jspdf-autotable'
import logoUrl from '../assets/logo-display.png'
import signatureUrl from '../assets/signature-red.png'
import type { Invoice } from '../types'
import { calculateTotals, itemTotal, money } from './calculations'
import { amountInWords } from './numberToFrench'

const loadImage = async (url: string, label: string): Promise<string> => {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`Impossible de charger ${label}`)
  const blob = await response.blob()
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error(`Impossible de lire ${label}`))
    reader.readAsDataURL(blob)
  })
}

const splitDate = (date: string) => (date ? date.split('-') : ['', '', ''])

export const createInvoicePdf = async (invoice: Invoice, showMarks = true) => {
  const [logo, signature] = await Promise.all([loadImage(logoUrl, 'le logo'), loadImage(signatureUrl, 'la signature')])
  const totals = calculateTotals(invoice)
  const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait', compress: true })
  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const margin = 14
  const width = pageWidth - margin * 2
  const dark: [number, number, number] = [20, 23, 27]
  const lineColor: [number, number, number] = [30, 33, 37]
  const rowsPerPage = 20
  const pageCount = Math.max(1, Math.ceil(invoice.items.length / rowsPerPage))
  const [year, month, day] = splitDate(invoice.date)
  const warrantyDuration = invoice.warrantyDuration || 'UNE SEMAINE'
  const warrantyConditions =
    invoice.warrantyConditions ||
    'Ne pas retirer ou décoller l’étiquette collée (preuve de garantie).\nCasse, fissure et portable éteint exclu.\nPas de remboursement après vente.'

  const drawWatermark = () => {
    doc.saveGraphicsState()
    doc.setGState(new GState({ opacity: 0.08 }))
    doc.setTextColor(110, 110, 110)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(3.5)
    for (let row = 0; row < 32; row += 1) {
      for (let column = 0; column < 9; column += 1) {
        doc.text('LAMATAN ELECTRONIC', 2 + column * 24, 5 + row * 9.5)
      }
    }
    doc.restoreGraphicsState()
  }

  const drawHeader = (pageNumber: number) => {
    drawWatermark()
    doc.addImage(logo, 'PNG', margin, 5, 36, 20.1)
    doc.setTextColor(...dark)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(13)
    doc.text('LAMATAN ELECTRONIC', 70, 15)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(185, 28, 28)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(7)
    doc.text('VENTE DE SMARTPHONES, OUTILS INFORMATIQUES & ACCESSOIRES', 70, 21)
    doc.setTextColor(...dark)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.text('Agbalépédo, Rond-point Œuf, Lomé, Togo', 106, 28, { align: 'center' })
    doc.setFont('helvetica', 'bold')
    doc.text('+228 70 75 91 13', 84, 34)
    doc.setTextColor(185, 28, 28)
    doc.text('•', 106, 34)
    doc.setTextColor(...dark)
    doc.text('+228 78 28 03 80', 110, 34)

    doc.setDrawColor(217, 220, 223)
    doc.setLineWidth(0.25)
    doc.line(142, 8, 142, 40)

    doc.setDrawColor(...lineColor)
    doc.setLineWidth(0.25)
    doc.rect(145, 8, 51, 13)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(7)
    doc.text('N°', 147, 13)
    doc.setFontSize(8)
    doc.text(invoice.number || '—', 153, 17)

    doc.rect(145, 24, 51, 16)
    doc.setFontSize(7)
    doc.text('DATE', 147, 29)
    const dateBoxes = [147, 160, 177]
    const dateValues = [day || 'J', month || 'M', year || 'A']
    dateBoxes.forEach((x, index) => {
      doc.rect(x, 31, index === 2 ? 17 : 11, 7)
      doc.setFontSize(6.5)
      doc.text(dateValues[index], x + (index === 2 ? 8.5 : 5.5), 36, { align: 'center' })
    })

    doc.rect(margin, 48, width, 21)
    doc.line(margin + 34, 48, margin + 34, 69)
    doc.line(margin, 58.5, margin + width, 58.5)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(7)
    doc.text('NOM ET CLIENT', margin + 2, 54)
    doc.text('NUMERO DU CLIENT', margin + 2, 64)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8)
    doc.text(invoice.customerName || '', margin + 37, 54)
    doc.text(invoice.customerPhone || '', margin + 37, 64)

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(6.5)
    doc.setTextColor(90, 90, 90)
    doc.text(`Page ${pageNumber} / ${pageCount}`, pageWidth - margin, pageHeight - 7, { align: 'right' })
  }

  for (let pageIndex = 0; pageIndex < pageCount; pageIndex += 1) {
    if (pageIndex > 0) doc.addPage()
    drawHeader(pageIndex + 1)

    const pageItems = invoice.items.slice(pageIndex * rowsPerPage, (pageIndex + 1) * rowsPerPage)
    const tableRows = Array.from({ length: rowsPerPage }, (_, rowIndex) => {
      const item = pageItems[rowIndex]
      return item
        ? [
            String(item.quantity),
            item.reference ? `${item.description} — Réf. ${item.reference}` : item.description,
            `${money(item.unitPrice)} FCFA`,
            `${money(itemTotal(item.quantity, item.unitPrice))} FCFA`,
          ]
        : ['', '', '', '']
    })

    if (pageIndex === pageCount - 1) {
      tableRows.push([String(totals.quantity), 'TOTAL', '', `${money(totals.total)} FCFA`])
    }

    autoTable(doc, {
      startY: 73,
      margin: { left: margin, right: margin, top: 73, bottom: 8 },
      head: [['QTES', 'DÉSIGNATIONS', 'PU.UNIT.', 'MONTANT']],
      body: tableRows,
      theme: 'grid',
      styles: {
        font: 'helvetica',
        fontSize: 7.4,
        textColor: dark,
        lineColor,
        lineWidth: 0.25,
        cellPadding: 1.2,
        minCellHeight: 7.2,
        valign: 'middle',
        overflow: 'linebreak',
      },
      headStyles: {
        fillColor: [255, 255, 255],
        textColor: dark,
        fontStyle: 'bold',
        fontSize: 7.5,
        lineWidth: 0.25,
        halign: 'center',
      },
      columnStyles: {
        0: { cellWidth: 19, halign: 'center' },
        1: { cellWidth: 89, halign: 'left' },
        2: { cellWidth: 35, halign: 'right' },
        3: { cellWidth: 39, halign: 'right' },
      },
      didParseCell: (data) => {
        if (data.row.index === rowsPerPage) {
          data.cell.styles.fontStyle = 'bold'
          data.cell.styles.fillColor = [255, 255, 255]
        }
      },
    })

    if (pageIndex === pageCount - 1) {
      const finalY = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY
      if (showMarks) {
        doc.saveGraphicsState()
        doc.setGState(new GState({ opacity: 0.88 }))
        doc.setDrawColor(185, 28, 28)
        doc.setTextColor(185, 28, 28)
        doc.setLineWidth(0.9)
        doc.rect(61, 151, 48, 14)
        doc.setFont('helvetica', 'bold')
        doc.setFontSize(18)
        doc.text('PAYER', 85, 161, { align: 'center' })
        doc.restoreGraphicsState()
      }

      let y = finalY + 5
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(7.5)
      doc.setTextColor(...dark)
      doc.text('Arrêté la présente facture à la somme de :', margin, y)
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(8)
      const amountLines = doc.splitTextToSize(`${amountInWords(totals.total)}.`, width)
      doc.text(amountLines, margin, y + 5)

      y += 13 + amountLines.length * 4
      doc.setFontSize(6.5)
      doc.setFont('helvetica', 'normal')
      doc.text(`Remise : ${money(totals.discount)} FCFA`, margin, y)
      doc.text(`Déjà payé : ${money(totals.amountPaid)} FCFA`, margin + 58, y)
      doc.setFont('helvetica', 'bold')
      doc.text(`Reste à payer : ${money(totals.balance)} FCFA`, margin + 116, y)

      y += 8
      doc.setDrawColor(...lineColor)
      doc.setLineWidth(0.25)
      doc.rect(margin, y, width, 38)
      doc.line(margin + 126, y, margin + 126, y + 38)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(8)
      doc.text(`GARANTIE : ${warrantyDuration}`, margin + 3, y + 6)
      doc.setFontSize(7)
      doc.text('N.B. :', margin + 3, y + 12)
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(6.5)
      warrantyConditions.split('\n').filter(Boolean).forEach((condition, index) => {
        doc.text(`* ${condition}`, margin + 3, y + 17 + index * 5)
      })
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(8)
      doc.text('SIGNATURE', margin + 136, y + 8)
      if (showMarks) {
        doc.addImage(signature, 'PNG', margin + 130, y + 13, 48, 18)
      }

      doc.setFont('helvetica', 'normal')
      doc.setFontSize(6)
      doc.setTextColor(90, 90, 90)
      doc.text('LAMATAN ELECTRONIC — La qualité au meilleur prix', margin, pageHeight - 7)
    }
  }

  return doc
}

const downloadBlob = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.rel = 'noopener'
  link.style.display = 'none'
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

export const downloadInvoice = async (invoice: Invoice, showMarks = true) => {
  const doc = await createInvoicePdf(invoice, showMarks)
  downloadBlob(doc.output('blob'), `Facture-${invoice.number}.pdf`)
}

export const shareInvoice = async (invoice: Invoice, showMarks = true) => {
  const doc = await createInvoicePdf(invoice, showMarks)
  const blob = doc.output('blob')
  const file = new File([blob], `Facture-${invoice.number}.pdf`, { type: 'application/pdf' })
  if (navigator.share && navigator.canShare?.({ files: [file] })) {
    await navigator.share({ title: `Facture ${invoice.number}`, text: `Facture LAMATAN ELECTRONIC`, files: [file] })
  } else {
    downloadBlob(blob, `Facture-${invoice.number}.pdf`)
  }
}
