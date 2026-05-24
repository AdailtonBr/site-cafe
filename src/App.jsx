// Componente raiz — define todas as rotas do site
import { Routes, Route } from 'react-router-dom'
import Nav from './components/Nav'
import Home from './pages/Home'
import Checkout from './pages/Checkout'
import OrderConfirmed from './pages/OrderConfirmed'
import AdminLogin from './pages/AdminLogin'
import Admin from './pages/Admin'
import ProtectedRoute from './components/ProtectedRoute'
import './App.css'

function App() {
  return (
    <>
      {/* Nav fixo no topo, presente em todas as páginas */}
      <Nav />
      <main className="app-main">
        <Routes>
          {/* Home: lista de cafés */}
          <Route path="/" element={<Home />} />
          {/* Checkout: endereço, pagamento e resumo */}
          <Route path="/checkout" element={<Checkout />} />
          {/* Confirmação após "Confirmar Pedido" */}
          <Route path="/pedido-confirmado" element={<OrderConfirmed />} />
          {/* Login do admin */}
          <Route path="/admin/login" element={<AdminLogin />} />
          {/* Área admin protegida: redireciona pro login se não autenticado */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <Admin />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>
    </>
  )
}

export default App
