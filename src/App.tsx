import { useEffect, useMemo, useRef, useState } from 'react'
import { History } from './components/History'
import { InvoiceEditor } from './components/InvoiceEditor'
import { InvoicePreview } from './components/InvoicePreview'
import { Settings } from './components/Settings'
import { AuthGate } from './components/AuthGate'
import type { AppSettings, Invoice } from './types'
import { createInvoice, duplicateInvoice, getNextAvailableNumber } from './utils/invoice'
import { downloadInvoice, shareInvoice } from './utils/pdf'
import { loadDraft, loadInvoices, loadSettings, saveDraft, saveInvoices, saveSettings } from './utils/storage'
import logoUrl from './assets/logo-display.webp'
import { clearAuthentication, isAuthenticated } from './utils/auth'

type View = 'editor' | 'history' | 'settings'

function App() {
  const [authenticated, setAuthenticated] = useState(isAuthenticated)
  const [settings, setSettings] = useState<AppSettings>(loadSettings)
  const [invoices, setInvoices] = useState<Invoice[]>(loadInvoices)
  const initialDraft = useRef(loadDraft()).current
  const [invoice, setInvoice] = useState<Invoice>(() => initialDraft ?? createInvoice(loadSettings()))
  const [isSaved, setIsSaved] = useState(
    Boolean(initialDraft?.isSaved),
  )
  const [view, setView] = useState<View>('editor')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const timer = useRef<number>()

  useEffect(() => {
    saveSettings(settings)
  }, [settings])

  useEffect(() => {
    const clearSession = () => clearAuthentication()
    window.addEventListener('pagehide', clearSession)
    return () => window.removeEventListener('pagehide', clearSession)
  }, [])

  useEffect(() => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      const savedInvoice = { ...invoice, isSaved: true }
      saveDraft(savedInvoice)
      setInvoices((current) => {
        const existing = current.findIndex((entry) => entry.id === invoice.id)
        const next = existing >= 0 ? current.map((entry, index) => (index === existing ? savedInvoice : entry)) : [savedInvoice, ...current]
        saveInvoices(next)
        return next
      })
      setInvoice((current) => (current.id === savedInvoice.id && !current.isSaved ? savedInvoice : current))
      setIsSaved(Boolean(savedInvoice.customerName || savedInvoice.customerPhone || savedInvoice.items.some((item) => item.description)))
    }, 350)
    return () => window.clearTimeout(timer.current)
  }, [invoice])

  useEffect(() => {
    if (!notice) return
    const timeout = window.setTimeout(() => setNotice(''), 3200)
    return () => window.clearTimeout(timeout)
  }, [notice])

  const openInvoice = (selected: Invoice) => {
    setInvoice(selected)
    setIsSaved(true)
    setView('editor')
  }

  const newInvoice = () => {
    const nextNumber = getNextAvailableNumber([...invoices, invoice], settings)
    const next = createInvoice({ ...settings, nextNumber })
    setInvoice(next)
    setIsSaved(false)
    setSettings((current) => ({ ...current, nextNumber: getNextAvailableNumber([...invoices, next], current) }))
    setView('editor')
    setNotice('Nouvelle facture créée')
  }

  const duplicate = (selected: Invoice) => {
    const nextNumber = getNextAvailableNumber([...invoices, invoice], settings)
    const next = duplicateInvoice(selected, { ...settings, nextNumber })
    setInvoice(next)
    setIsSaved(false)
    setSettings((current) => ({ ...current, nextNumber: getNextAvailableNumber([...invoices, next], current) }))
    setView('editor')
    setNotice('Facture dupliquée')
  }

  const remove = (selected: Invoice) => {
    if (!window.confirm(`Supprimer définitivement la facture ${selected.number} ?`)) return
    const next = invoices.filter((entry) => entry.id !== selected.id)
    setInvoices(next)
    saveInvoices(next)
    const nextNumber = getNextAvailableNumber(next, settings)
    setSettings((current) => ({ ...current, nextNumber }))
    if (invoice.id === selected.id) setInvoice(createInvoice({ ...settings, nextNumber }))
    setNotice('Facture supprimée')
  }

  const exportPdf = async (selected = invoice) => {
    setBusy(true)
    try {
      const showMarks = selected.id === invoice.id ? isSaved && hasSavedContent : true
      await downloadInvoice(selected, showMarks)
      setNotice('PDF téléchargé')
    } catch (error) {
      setNotice(error instanceof DOMException && error.name === 'AbortError' ? 'Téléchargement annulé' : 'Erreur lors de la génération du PDF')
    } finally {
      setBusy(false)
    }
  }

  const share = async () => {
    setBusy(true)
    try {
      await shareInvoice(invoice, showMarks)
      setNotice('Partage prêt')
    } catch {
      setNotice('Le partage a échoué. Vous pouvez télécharger le PDF.')
    } finally {
      setBusy(false)
    }
  }

  const printInvoice = () => window.print()
  const hasSavedContent = Boolean(
    invoice.customerName.trim() || invoice.customerPhone.trim() || invoice.items.some((item) => item.description.trim()),
  )
  const showMarks = isSaved && hasSavedContent
  const handleInvoiceChange = (nextInvoice: Invoice) => {
    setIsSaved(false)
    setInvoice(nextInvoice)
  }
  const currentDate = useMemo(() => new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' }).format(new Date()), [])

  if (!authenticated) return <AuthGate onSuccess={() => setAuthenticated(true)} />

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><img src={logoUrl} alt="" /><div><strong>LAMATAN</strong><span>ELECTRONIC</span></div></div>
        <nav>
          <button className={view === 'editor' ? 'active' : ''} onClick={() => setView('editor')}><span>✎</span>Créer une facture</button>
          <button className={view === 'history' ? 'active' : ''} onClick={() => setView('history')}><span>◷</span>Historique <b>{invoices.length}</b></button>
          <button className={view === 'settings' ? 'active' : ''} onClick={() => setView('settings')}><span>⚙</span>Paramètres</button>
        </nav>
        <div className="sidebar-card"><span>Stockage local</span><strong>Vos données restent sur cet appareil</strong><p>Vous pouvez exporter chaque facture en PDF.</p></div>
        <div className="sidebar-footer"><span>Lamatan Electronic</span><small>{currentDate}</small></div>
      </aside>

      <main>
        <header className="topbar">
          <div><span>Gestion de factures</span><strong>{view === 'editor' ? 'Nouvelle facture' : view === 'history' ? 'Historique' : 'Paramètres'}</strong></div>
          <div className="topbar-actions">
            <button className="button primary" onClick={newInvoice}>+ Nouvelle facture</button>
            <button className="button logout" type="button" onClick={() => { clearAuthentication(); setAuthenticated(false) }}>Se déconnecter</button>
          </div>
        </header>

        {view === 'editor' && (
          <div className="workspace">
            <div className="editor-column">
              <div className="workspace-heading"><div><span>Éditeur</span><h1>Créer une facture</h1><p>Complétez les informations, l’aperçu se met à jour instantanément.</p></div></div>
              <InvoiceEditor invoice={invoice} onChange={handleInvoiceChange} />
            </div>
            <div className="preview-column">
              <div className="preview-toolbar">
                <div><span className="live-dot" /> Aperçu en temps réel</div>
                <div className="actions">
                  <button type="button" onClick={() => exportPdf()} disabled={busy}>Télécharger PDF</button>
                  <button type="button" onClick={share} disabled={busy}>Partager</button>
                  <button type="button" onClick={printInvoice}>Imprimer</button>
                </div>
              </div>
              <div className="preview-scroll"><InvoicePreview invoice={invoice} showMarks={showMarks} /></div>
            </div>
          </div>
        )}

        {view === 'history' && <History invoices={invoices} onOpen={openInvoice} onDuplicate={duplicate} onDelete={remove} onDownload={exportPdf} />}
        {view === 'settings' && <Settings settings={settings} onChange={setSettings} />}
      </main>

      {notice && <div className="toast" role="status">{notice}</div>}
      <button className="mobile-new" onClick={newInvoice}>+</button>
    </div>
  )
}

export default App
