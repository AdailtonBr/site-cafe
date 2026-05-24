// Contexto de autenticação — envolve o Supabase Auth para uso no app
import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../services/supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  // Sessão atual (null se não logado)
  const [session, setSession] = useState(null)
  // Loading evita flicker enquanto checa a sessão salva no Supabase
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // 1) Busca a sessão atual ao montar (ex: user que recarregou a página logado)
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })
    // 2) Escuta mudanças (login/logout) em tempo real
    const { data: sub } = supabase.auth.onAuthStateChange((_evt, s) => setSession(s))
    // Limpa o listener ao desmontar
    return () => sub.subscription.unsubscribe()
  }, [])

  // Faz login com email + senha (lança erro para o componente exibir)
  async function login(email, password) {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
  }

  // Encerra a sessão
  async function logout() {
    await supabase.auth.signOut()
  }

  return (
    <AuthContext.Provider value={{ session, loading, isAuthenticated: !!session, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth precisa estar dentro de <AuthProvider>')
  return ctx
}
