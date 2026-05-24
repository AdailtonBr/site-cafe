// Formata um número como moeda BR (sem o "R$" — o símbolo é adicionado no JSX)
// Ex: 9.9 -> "9,90"
export function formatBRL(value) {
  return value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}
