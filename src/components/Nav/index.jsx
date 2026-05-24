// Barra de navegação fixa no topo da página
import { Link } from 'react-router-dom'
import IconeCarrinho from '../../assets/cart.svg'
import IconeAdd from '../../assets/add.svg'
import Location from '../../assets/location.svg'
import Logo from '../../assets/Logo.svg'
import { useCart } from '../../contexts/CartContext'
import './style.css'

function Nav() {
  // Quantidade total de itens — usada para exibir o badge sobre o carrinho
  const { count } = useCart()

  return (
    <header>
      <nav className="navegacao">
        {/* Logo clicável que volta para a home */}
        <Link to="/" className="logo">
          <img src={Logo} alt="Coffee Delivery" />
        </Link>
        <div className="actions">
          {/* Localização decorativa (fixa em Porto Alegre, RS) */}
          <div className="location">
            <img className="loc" src={Location} alt="" />
            <p>Porto Alegre, RS</p>
          </div>
          {/* Botão do carrinho — leva ao checkout, com badge se houver itens */}
          <Link to="/checkout" className="cart" aria-label="Carrinho">
            <img className="square" src={IconeCarrinho} alt="" />
            {count > 0 && <span className="cart-badge">{count}</span>}
          </Link>
          {/* Botão de admin — ProtectedRoute em /admin redireciona pro login se preciso */}
          <Link to="/admin" className="cart cart--admin" aria-label="Área administrativa" title="Administração">
            <img className="square" src={IconeAdd} alt="" />
          </Link>
        </div>
      </nav>
    </header>
  )
}

export default Nav
