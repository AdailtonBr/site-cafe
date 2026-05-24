import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../../contexts/CartContext'
import QuantitySelector from '../../components/QuantitySelector'
import TrashIcon from '../../components/icons/TrashIcon'
import Modal from '../../components/Modal'
import { getCoffeeImage } from '../../utils/images'
import { formatBRL } from '../../utils/format'
// Ícones do header de cada bloco e dos botões de pagamento
import mapPinIcon from '../../assets/icons/map-pin.svg'
import dollarIcon from '../../assets/icons/dollar.svg'
import creditCardIcon from '../../assets/icons/credit-card.svg'
import bankIcon from '../../assets/icons/bank.svg'
import moneyIcon from '../../assets/icons/money.svg'
import './style.css'

// Lista de formas de pagamento disponíveis (apenas seleção visual, sem integração)
const PAYMENT_METHODS = [
  { id: 'credito', label: 'Cartão de crédito', icon: creditCardIcon },
  { id: 'debito', label: 'Cartão de débito', icon: bankIcon },
  { id: 'dinheiro', label: 'Dinheiro', icon: moneyIcon },
]

// Campos do endereço que são obrigatórios
const REQUIRED_FIELDS = ['cep', 'rua', 'numero', 'bairro', 'cidade', 'uf']

export default function Checkout() {
  const navigate = useNavigate()
  // Dados do carrinho vindos do CartContext
  const { items, updateQty, removeItem, subtotal, entrega, total, clear } = useCart()

  // Estado do formulário de endereço
  const [address, setAddress] = useState({
    cep: '', rua: '', numero: '', complemento: '', bairro: '', cidade: '', uf: '',
  })
  // Pagamento selecionado (id de PAYMENT_METHODS)
  const [payment, setPayment] = useState('')
  // Mapa de erros por campo (highlight visual)
  const [errors, setErrors] = useState({})
  // Modal de aviso (carrinho vazio com formulário preenchido)
  const [alertModal, setAlertModal] = useState({ open: false, title: '', message: '' })

  // Atualiza o objeto address quando o usuário digita
  function handleChange(e) {
    const { name, value } = e.target
    setAddress(a => ({ ...a, [name]: value }))
    // Tira o highlight de erro assim que o usuário começa a corrigir
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: false }))
  }

  // Verifica se todos os campos obrigatórios + pagamento estão preenchidos
  function isFormComplete() {
    const allFilled = REQUIRED_FIELDS.every(f => address[f].trim())
    return allFilled && payment
  }

  function handleConfirm() {
    // Calcula erros de campo
    const newErrors = {}
    REQUIRED_FIELDS.forEach(f => {
      if (!address[f].trim()) newErrors[f] = true
    })
    if (!payment) newErrors.payment = true
    setErrors(newErrors)

    // Caso especial: formulário completo MAS carrinho vazio -> abre modal
    if (Object.keys(newErrors).length === 0 && items.length === 0) {
      setAlertModal({
        open: true,
        title: 'Carrinho vazio',
        message: 'Você preencheu o formulário, mas ainda não adicionou nenhum café ao carrinho. Volte à loja e escolha pelo menos um item antes de confirmar o pedido.',
      })
      return
    }

    // Se houver qualquer outro erro, interrompe
    if (Object.keys(newErrors).length > 0 || items.length === 0) return

    // Tudo certo: monta o pedido e navega para a tela de confirmação
    const order = {
      address,
      payment: PAYMENT_METHODS.find(p => p.id === payment)?.label,
      items,
      total,
    }
    clear()
    navigate('/pedido-confirmado', { state: order })
  }

  return (
    <div className="checkout">
      {/* Coluna esquerda: formulário de endereço + pagamento */}
      <div className="checkout__col">
        <h2 className="checkout__title">Complete seu pedido</h2>

        <section className="card">
          <header className="card__header">
            <img className="card__icon-img" src={mapPinIcon} alt="" />
            <div>
              <h3>Endereço de Entrega</h3>
              <p>Informe o endereço onde deseja receber seu pedido</p>
            </div>
          </header>

          {/* Grid com proporção do Figma: CEP curto, Rua full, Número+Complemento, Bairro+Cidade+UF */}
          <div className="address">
            <input
              name="cep"
              placeholder="CEP"
              value={address.cep}
              onChange={handleChange}
              className={`input input--cep ${errors.cep ? 'input--error' : ''}`}
            />
            <input
              name="rua"
              placeholder="Rua"
              value={address.rua}
              onChange={handleChange}
              className={`input input--rua ${errors.rua ? 'input--error' : ''}`}
            />
            <input
              name="numero"
              placeholder="Número"
              value={address.numero}
              onChange={handleChange}
              className={`input input--numero ${errors.numero ? 'input--error' : ''}`}
            />
            {/* Complemento é opcional — input com o label "Opcional" embutido */}
            <div className="input input--complemento-wrap">
              <input
                name="complemento"
                placeholder="Complemento"
                value={address.complemento}
                onChange={handleChange}
              />
              <span>Opcional</span>
            </div>
            <input
              name="bairro"
              placeholder="Bairro"
              value={address.bairro}
              onChange={handleChange}
              className={`input input--bairro ${errors.bairro ? 'input--error' : ''}`}
            />
            <input
              name="cidade"
              placeholder="Cidade"
              value={address.cidade}
              onChange={handleChange}
              className={`input input--cidade ${errors.cidade ? 'input--error' : ''}`}
            />
            <input
              name="uf"
              placeholder="UF"
              value={address.uf}
              onChange={handleChange}
              maxLength={2}
              className={`input input--uf ${errors.uf ? 'input--error' : ''}`}
            />
          </div>
        </section>

        <section className="card">
          <header className="card__header">
            <img className="card__icon-img" src={dollarIcon} alt="" />
            <div>
              <h3>Pagamento</h3>
              <p>O pagamento é feito na entrega. Escolha a forma que deseja pagar</p>
            </div>
          </header>

          {/* Botões de pagamento — só um pode ficar ativo por vez */}
          <div className={`payment ${errors.payment ? 'payment--error' : ''}`}>
            {PAYMENT_METHODS.map(p => (
              <button
                key={p.id}
                type="button"
                className={`payment__btn ${payment === p.id ? 'payment__btn--active' : ''}`}
                onClick={() => {
                  setPayment(p.id)
                  setErrors(prev => ({ ...prev, payment: false }))
                }}
              >
                <img src={p.icon} alt="" />
                <span>{p.label.toUpperCase()}</span>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Coluna direita: resumo do pedido (cafés selecionados + totais + confirmar) */}
      <div className="checkout__col">
        <h2 className="checkout__title">Cafés selecionados</h2>

        <section className="summary">
          {items.length === 0 ? (
            <p className="summary__empty">Seu carrinho está vazio. Volte à home e adicione cafés.</p>
          ) : (
            items.map(item => (
              <div key={item.id} className="summary__item">
                <img src={getCoffeeImage(item.imagem)} alt={item.nome} />
                <div className="summary__item-info">
                  <div className="summary__item-row">
                    <span>{item.nome}</span>
                    {/* Valor exibido = preço unitário × quantidade do item */}
                    <strong>R$ {formatBRL(item.preco * item.qty)}</strong>
                  </div>
                  <div className="summary__item-actions">
                    <QuantitySelector value={item.qty} onChange={q => updateQty(item.id, q)} />
                    <button className="summary__remove" onClick={() => removeItem(item.id)}>
                      <TrashIcon /> REMOVER
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}

          {/* Bloco de totais */}
          <div className="summary__totals">
            <div><span>Total de itens</span><span>R$ {formatBRL(subtotal)}</span></div>
            <div><span>Entrega</span><span>R$ {formatBRL(entrega)}</span></div>
            <div className="summary__totals-final"><span>Total</span><span>R$ {formatBRL(total)}</span></div>
          </div>

          <button className="summary__confirm" onClick={handleConfirm}>
            CONFIRMAR PEDIDO
          </button>
        </section>
      </div>

      {/* Modal de aviso — controlado pelo estado alertModal */}
      <Modal
        open={alertModal.open}
        title={alertModal.title}
        message={alertModal.message}
        onClose={() => setAlertModal({ ...alertModal, open: false })}
      />
    </div>
  )
}
