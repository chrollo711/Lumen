import { createContext, useContext, useEffect, useState } from 'react'

const AuthContext = createContext(null)
const KEY = 'lumen.user'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY)
      if (raw) setUser(JSON.parse(raw))
    } catch {}
    setReady(true)
  }, [])

  const login = async (email) => {
    const u = { email, name: email.split('@')[0] }
    localStorage.setItem(KEY, JSON.stringify(u))
    setUser(u)
    return u
  }
  const signup = async (email, name) => {
    const u = { email, name: name || email.split('@')[0] }
    localStorage.setItem(KEY, JSON.stringify(u))
    setUser(u)
    return u
  }
  const logout = () => {
    localStorage.removeItem(KEY)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, ready, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
