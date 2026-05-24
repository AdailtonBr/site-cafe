// Seletor de quantidade reutilizável (botões − / + com número no meio)
// Usado no card de café da Home e no resumo do checkout
import './style.css'

export default function QuantitySelector({ value, onChange, min = 1, max = 99 }) {
  return (
    <div className="qty">
      <button
        type="button"
        aria-label="Diminuir"
        // Math.max impede ir abaixo do mínimo
        onClick={() => onChange(Math.max(min, value - 1))}
      >
        −
      </button>
      <span>{value}</span>
      <button
        type="button"
        aria-label="Aumentar"
        // Math.min impede ultrapassar o máximo
        onClick={() => onChange(Math.min(max, value + 1))}
      >
        +
      </button>
    </div>
  )
}
