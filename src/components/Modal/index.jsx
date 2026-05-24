import './style.css'

// Modal simples e reutilizável.
// - `open`: controla visibilidade
// - `title`/`message`: textos exibidos
// - `onClose`: callback quando o usuário fecha
export default function Modal({ open, title, message, onClose }) {
  if (!open) return null

  return (
    // Overlay escuro de fundo — clicar fora também fecha
    <div className="modal__overlay" onClick={onClose} role="dialog" aria-modal="true">
      {/* stopPropagation pra clique no card não fechar o modal */}
      <div className="modal__card" onClick={e => e.stopPropagation()}>
        <h2 className="modal__title">{title}</h2>
        <p className="modal__message">{message}</p>
        <button type="button" className="modal__btn" onClick={onClose} autoFocus>
          OK
        </button>
      </div>
    </div>
  )
}
