import { createContext, useContext, useState } from 'react'

export const AuthContext = createContext()

function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('quizrunner_token'))
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('quizrunner_user')
    return saved ? JSON.parse(saved) : null
  })

  async function login(username, password) {
    const res = await fetch('https://dummyjson.com/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    })

    const body = await res.json()

    if (!res.ok) {
      throw new Error(body.message || 'Invalid username or password')
    }

    const { accessToken, ...loggedInUser } = body

    setToken(accessToken)
    setUser(loggedInUser)
    localStorage.setItem('quizrunner_token', accessToken)
    localStorage.setItem('quizrunner_user', JSON.stringify(loggedInUser))
  }

  function logout() {
    setToken(null)
    setUser(null)
    localStorage.removeItem('quizrunner_token')
    localStorage.removeItem('quizrunner_user')
  }

  return (
    <AuthContext.Provider value={{ token, user, login, logout, isAuthenticated: Boolean(token) }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}

export default AuthProvider
