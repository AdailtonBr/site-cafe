// Tela de "Pedido confirmado" — exibida após Confirmar Pedido no checkout
import { Link, useLocation, Navigate } from 'react-router-dom'
import deliveryImg from '../../assets/delivery.png'
import './style.css'

export default function OrderConfirmed() {
  // useLocation traz o "state" passado no navigate() — contém os dados do pedido
  const { state } = useLocation()

  // Se cair aqui sem ter passado pelo checkout, manda de volta pra home
  if (!state) return <Navigate to="/" replace />

  const { address, payment } = state

  return (
    <div className="confirmed">
      <div className="confirmed__text">
        <header>
          <h1>Uhu! Pedido confirmado</h1>
          <p>Agora é só aguardar que logo o café chegará até você</p>
        </header>

        {/* Card com gradiente nas bordas resumindo o pedido */}
        <div className="confirmed__card">
          {/* Linha do endereço */}
          <div className="confirmed__row">
            <span className="confirmed__icon confirmed__icon--purple">📍</span>
            <p>
              Entrega em <strong>{address.rua}, {address.numero}</strong>
              <br />
              {address.bairro} - {address.cidade}, {address.uf.toUpperCase()}
            </p>
          </div>

          {/* Tempo estimado (fixo, apenas decorativo) */}
          <div className="confirmed__row">
            <span className="confirmed__icon confirmed__icon--yellow">⏱</span>
            <p>
              Previsão de entrega
              <br />
              <strong>20 min - 30 min</strong>
            </p>
          </div>

          {/* Forma de pagamento escolhida no checkout */}
          <div className="confirmed__row">
            <span className="confirmed__icon confirmed__icon--orange">$</span>
            <p>
              Pagamento na entrega
              <br />
              <strong>{payment}</strong>
            </p>
          </div>
        </div>

        <Link to="/" className="confirmed__back">Voltar à loja</Link>
      </div>

      {/* Ilustração do entregador à direita */}
      <div className="confirmed__image">
        <img src={deliveryImg} alt="Entregador a caminho" />
      </div>
    </div>
  )
}
