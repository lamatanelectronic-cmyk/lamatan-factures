import { useState } from 'react'
import logoUrl from '../assets/logo-display.webp'
import {
  authenticate,
  configureCredentials,
  hasConfiguredCredentials,
  setAuthenticated,
} from '../utils/auth'

interface Props {
  onSuccess: () => void
}

export function AuthGate({ onSuccess }: Props) {
  const [setup] = useState(() => !hasConfiguredCredentials())
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setBusy(true)
    setError('')

    try {
      if (setup) {
        if (password !== confirmation) {
          setError('Les deux mots de passe doivent être identiques.')
          return
        }
        await configureCredentials(username.trim(), password)
      } else {
        if (!(await authenticate(username.trim(), password))) {
          setError('Identifiants incorrects.')
          return
        }
        setAuthenticated()
      }
      onSuccess()
    } catch {
      setError('Impossible de vérifier les accès.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="login-page">
      <form className="login-card" onSubmit={submit}>
        <img src={logoUrl} alt="LAMATAN ELECTRONIC" />
        <div>
          <span>{setup ? 'Configuration initiale' : 'Accès sécurisé'}</span>
          <h1>Générateur de factures</h1>
          <p>{setup ? 'Définissez vos accès personnels.' : 'Identifiez-vous pour accéder à l’application.'}</p>
        </div>
        <label>Nom d’utilisateur<input autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} required autoFocus /></label>
        <label>Mot de passe<input type="password" autoComplete={setup ? 'new-password' : 'current-password'} value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
        {setup && <label>Confirmer le mot de passe<input type="password" autoComplete="new-password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} required /></label>}
        {error && <p className="login-error" role="alert">{error}</p>}
        <button type="submit" disabled={busy}>{busy ? 'Vérification…' : setup ? 'Enregistrer les accès' : 'Se connecter'}</button>
      </form>
    </main>
  )
}
