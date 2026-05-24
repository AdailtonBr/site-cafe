// Contexto global do carrinho — gerencia itens, totais e persiste em localStorage
import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const CartContext = createContext(null)
// Chave usada no localStorage — prefixo evita conflitos com outros apps
const STORAGE_KEY = 'site-cafe:cart'

export function CartProvider({ children }) {
  // Inicializa com o que estiver salvo no localStorage (se houver)
  const [items, setItems] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      return raw ? JSON.parse(raw) : []
    } catch {
      // Se o JSON estiver corrompido, ignora e começa vazio
      return []
    }
  })

  // Sempre que items muda, persiste no localStorage (para sobreviver a reloads)
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  // Adiciona café ao carrinho — se já existir, soma na quantidade
  function addItem(coffee, qty = 1) {
    setItems(prev => {
      const found = prev.find(i => i.id === coffee.id)
      if (found) {
        return prev.map(i => i.id === coffee.id ? { ...i, qty: i.qty + qty } : i)
      }
      return [...prev, { id: coffee.id, nome: coffee.nome, preco: coffee.preco, imagem: coffee.imagem, qty }]
    })
  }

  // Atualiza a quantidade de um item; se zerar, remove do carrinho
  function updateQty(id, qty) {
    if (qty <= 0) return removeItem(id)
    setItems(prev => prev.map(i => i.id === id ? { ...i, qty } : i))
  }

  function removeItem(id) {
    setItems(prev => prev.filter(i => i.id !== id))
  }

  // Esvazia o carrinho (chamado após o pedido ser confirmado)
  function clear() {
    setItems([])
  }

  // Calcula subtotal, entrega e total — useMemo evita recalcular toda renderização
  const totals = useMemo(() => {
    const subtotal = items.reduce((acc, i) => acc + i.preco * i.qty, 0)
    // Taxa fixa de entrega quando há ao menos 1 item
    const entrega = items.length > 0 ? 3.5 : 0
    return {
      subtotal,
      entrega,
      total: subtotal + entrega,
      // count = soma de todas as quantidades (não é items.length)
      count: items.reduce((acc, i) => acc + i.qty, 0),
    }
  }, [items])

  return (
    <CartContext.Provider value={{ items, addItem, updateQty, removeItem, clear, ...totals }}>
      {children}
    </CartContext.Provider>
  )
}

// Hook helper para consumir o contexto com checagem de provider
export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart precisa estar dentro de <CartProvider>')
  return ctx
}
