// Tela de login do admin — valida contra Supabase Auth
import { useState } from 'react'
import { useNavigate, Navigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import './style.css'

export default function AdminLogin() {
  const navigate = useNavigate()
  const { login, isAuthenticated } = useAuth()

  // Estados controlados pelo formulário
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  // Se já estiver logado, pula direto para o painel
  if (isAuthenticated) return <Navigate to="/admin" replace />

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      await login(email, password)
      navigate('/admin')
    } catch (err) {
      // Exibe mensagem amigável caso credenciais inválidas
      setError(err.message ?? 'Falha ao entrar')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="login">
      <form className="login__card" onSubmit={handleSubmit}>
        <h1>Área administrativa</h1>
        <p>Entre para gerenciar os cafés disponíveis</p>

        <label>
          <span>Email</span>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="admin@cafedelivery.com"
            required
            autoFocus
          />
        </label>

        <label>
          <span>Senha</span>
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="••••••••"
            required
          />
        </label>

        {error && <p className="login__error">{error}</p>}

        {/* Botão desabilita durante a requisição pra evitar duplo submit */}
        <button type="submit" disabled={submitting}>
          {submitting ? 'Entrando…' : 'ENTRAR'}
        </button>
      </form>
    </div>
  )
}
