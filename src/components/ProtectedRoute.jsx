// Wrapper de rota: só renderiza children se houver sessão ativa,
// caso contrário redireciona para /admin/login
import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()

  // Enquanto checa a sessão no Supabase, não renderiza nada (evita flicker)
  if (loading) return null

  // Sem login -> manda para a tela de login
  if (!isAuthenticated) return <Navigate to="/admin/login" replace />

  // Logado -> mostra a página protegida
  return children
}
