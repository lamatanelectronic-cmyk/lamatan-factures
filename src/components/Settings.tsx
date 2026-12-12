import type { AppSettings } from '../types'
import logoUrl from '../assets/logo-display.webp'

interface Props {
  settings: AppSettings
  onChange: (settings: AppSettings) => void
}

export function Settings({ settings, onChange }: Props) {
  const update = <K extends keyof AppSettings>(key: K, value: AppSettings[K]) =>
    onChange({ ...settings, [key]: value })

  return (
    <section className="settings-page">
      <div className="page-heading"><div><span>Paramètres</span><h1>Configuration de l’application</h1><p>Ces paramètres sont enregistrés uniquement sur cet appareil.</p></div></div>
      <div className="panel settings-panel">
        <div className="settings-company">
          <img src={logoUrl} alt="LAMATAN ELECTRONIC" />
          <div><strong>LAMATAN ELECTRONIC</strong><p>Agbalépédo, Rond-point Œuf, Lomé, Togo</p><p>+228 70 75 91 13 · +228 78 28 03 80</p></div>
        </div>
        <div className="form-grid">
          <label>Préfixe des factures<input value={settings.invoicePrefix} onChange={(event) => update('invoicePrefix', event.target.value)} /></label>
          <label>Prochain numéro<input type="number" min="1" value={settings.nextNumber} onChange={(event) => update('nextNumber', Math.max(1, Number(event.target.value)))} /></label>
          <label>Remise par défaut (FCFA)<input type="number" min="0" value={settings.defaultDiscount} onChange={(event) => update('defaultDiscount', Math.max(0, Number(event.target.value)))} /></label>
          <label className="full">Notes par défaut<input value={settings.defaultNotes} onChange={(event) => update('defaultNotes', event.target.value)} /></label>
          <label>Durée de garantie<input value={settings.warrantyDuration} onChange={(event) => update('warrantyDuration', event.target.value)} /></label>
          <label className="full">Conditions de garantie<textarea rows={4} value={settings.warrantyConditions} onChange={(event) => update('warrantyConditions', event.target.value)} /></label>
        </div>
        <div className="storage-note"><strong>Important — stockage local</strong><p>Les factures sont conservées dans le navigateur de cet appareil. Elles ne sont pas synchronisées automatiquement avec votre iPhone, votre ordinateur ou un autre appareil. Une synchronisation sécurisée pourra être ajoutée ultérieurement avec un backend authentifié.</p></div>
      </div>
    </section>
  )
}
