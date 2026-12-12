const AUTH_CONFIG_KEY = 'lamatan-auth-config-v1'
const AUTH_SESSION_KEY = 'lamatan-auth-session-v1'

interface AuthConfig {
  usernameHash: string
  passwordHash: string
}

const sha256 = async (value: string) => {
  const bytes = new TextEncoder().encode(value)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
}

export const hasConfiguredCredentials = () => {
  try {
    const config = JSON.parse(localStorage.getItem(AUTH_CONFIG_KEY) ?? 'null') as AuthConfig | null
    return Boolean(config?.usernameHash && config?.passwordHash)
  } catch {
    return false
  }
}

export const configureCredentials = async (username: string, password: string) => {
  const config: AuthConfig = {
    usernameHash: await sha256(username),
    passwordHash: await sha256(password),
  }
  localStorage.setItem(AUTH_CONFIG_KEY, JSON.stringify(config))
  sessionStorage.setItem(AUTH_SESSION_KEY, 'active')
}

export const authenticate = async (username: string, password: string) => {
  try {
    const config = JSON.parse(localStorage.getItem(AUTH_CONFIG_KEY) ?? 'null') as AuthConfig | null
    if (!config) return false
    return (await sha256(username)) === config.usernameHash && (await sha256(password)) === config.passwordHash
  } catch {
    return false
  }
}

export const isAuthenticated = () => sessionStorage.getItem(AUTH_SESSION_KEY) === 'active'
export const setAuthenticated = () => sessionStorage.setItem(AUTH_SESSION_KEY, 'active')
export const clearAuthentication = () => sessionStorage.removeItem(AUTH_SESSION_KEY)
