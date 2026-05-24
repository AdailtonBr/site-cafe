// Card de um café individual exibido na Home
import { useState } from 'react'
import IconeCarrinho from '../../assets/cart.svg'
import QuantitySelector from '../QuantitySelector'
import { useCart } from '../../contexts/CartContext'
import { getCoffeeImage } from '../../utils/images'
import { formatBRL } from '../../utils/format'
import './style.css'

export default function CoffeeCard({ coffee }) {
  // Quantidade local — só é confirmada quando clica em "adicionar ao carrinho"
  const [qty, setQty] = useState(1)
  const { addItem } = useCart()

  // Adiciona o café ao carrinho global e reseta o seletor pra 1
  function handleAdd() {
    addItem(coffee, qty)
    setQty(1)
  }

  return (
    <article className="coffee-card">
      {/* Foto resolvida pelo utilitário (suporta nome de arquivo ou URL do Supabase Storage) */}
      <img className="coffee-card__img" src={getCoffeeImage(coffee.imagem)} alt={coffee.nome} />

      {/* Tags — pílulas amarelas acima do nome */}
      <div className="coffee-card__tags">
        {coffee.tags.map(tag => (
          <span key={tag} className="coffee-card__tag">{tag}</span>
        ))}
      </div>

      <h3 className="coffee-card__name">{coffee.nome}</h3>
      <p className="coffee-card__desc">{coffee.descricao}</p>

      <div className="coffee-card__footer">
        {/* Preço atualiza dinamicamente: preço unitário × quantidade selecionada */}
        <p className="coffee-card__price">
          <span>R$</span> <strong>{formatBRL(coffee.preco * qty)}</strong>
        </p>
        <div className="coffee-card__actions">
          <QuantitySelector value={qty} onChange={setQty} />
          <button
            type="button"
            className="coffee-card__buy"
            aria-label="Adicionar ao carrinho"
            onClick={handleAdd}
          >
            <img src={IconeCarrinho} alt="" />
          </button>
        </div>
      </div>
    </article>
  )
}
