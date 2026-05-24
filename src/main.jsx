// Entry point do React: monta o App no #root e injeta providers globais
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { CartProvider } from './contexts/CartContext.jsx'
import { AuthProvider } from './contexts/AuthContext.jsx'

// Hierarquia dos providers:
// BrowserRouter -> habilita rotas
// AuthProvider  -> sessão do admin (Supabase Auth)
// CartProvider  -> estado do carrinho (persistido em localStorage)
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <App />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
