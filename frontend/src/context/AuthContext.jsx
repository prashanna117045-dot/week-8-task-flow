import { createContext, useCallback, useContext, useState } from 'react'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  // Kept in memory only, so a page refresh logs you out
  const [session, setSession] = useState(null)
  const token = session?.token

  const logout = useCallback(() => setSession(null), [])

  // Every request goes through here and gets the Bearer token
  const api = useCallback(async (path, method = 'GET', body) => {
    const headers = { 'Content-Type': 'application/json' }
    if (token) headers.Authorization = `Bearer ${token}`
    let res
    try {
      res = await fetch(import.meta.env.VITE_API_URL + path, {
        method, headers, body: body && JSON.stringify(body),
      })
    } catch {
      throw new Error('Cannot reach the server. Check that the backend is running.')
    }
    const data = await res.json().catch(() => ({}))
    if (!res.ok) {
      if (res.status === 401 && token) logout()
      throw new Error(data.message || `Request failed (${res.status})`)
    }
    return data
  }, [token, logout])

  // mode is "login" or "signup"
  const authenticate = async (mode, form) => setSession(await api(`/auth/${mode}`, 'POST', form))

  return (
    <AuthContext.Provider value={{ token, email: session?.email, api, authenticate, logout }}>
      {children}
    </AuthContext.Provider>
  )
}
