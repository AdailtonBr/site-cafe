// Painel administrativo — cadastrar, editar, listar e excluir cafés
import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { listAvailableImages, getCoffeeImage } from '../../utils/images'
import {
  listCoffees,
  createCoffee,
  updateCoffee,
  deleteCoffee,
  uploadCoffeeImage,
} from '../../services/coffees'
import { formatBRL } from '../../utils/format'
// Ícone de café usado no cabeçalho do formulário
import coffeeIcon from '../../assets/icons/coffee.svg'
import './style.css'

// Estado inicial do formulário — usado também ao limpar/cancelar edição
const EMPTY = { nome: '', estado: '', descricao: '', preco: '', tags: '' }

export default function Admin() {
  const { logout } = useAuth()

  // Imagens locais (vindas de src/assets/coffees/) — sempre disponíveis no carrossel
  const builtIn = listAvailableImages()
  // Imagens uploadadas durante esta sessão — viram URLs do Supabase Storage
  const [uploaded, setUploaded] = useState([])
  // Lista combinada para exibir no carrossel
  const allImages = [...builtIn, ...uploaded]

  // Imagem atualmente selecionada (nome de arquivo ou URL completa)
  const [selectedImg, setSelectedImg] = useState(builtIn[0] ?? '')
  const [uploading, setUploading] = useState(false)

  // Refs para manipular DOM diretamente: scroll do carrossel e input de arquivo
  const carouselRef = useRef(null)
  const fileInputRef = useRef(null)

  // Estado do formulário de café
  const [form, setForm] = useState(EMPTY)
  const [submitting, setSubmitting] = useState(false)
  // Mensagem de feedback (sucesso ou erro)
  const [message, setMessage] = useState(null)
  // Quando preenchido, o form está em modo "edição" desse id; caso null, é cadastro novo
  const [editingId, setEditingId] = useState(null)

  // Lista de cafés exibida na parte inferior
  const [coffees, setCoffees] = useState([])
  const [loadingList, setLoadingList] = useState(true)

  // Recarrega a lista do Supabase
  async function refresh() {
    setLoadingList(true)
    try {
      setCoffees(await listCoffees())
    } finally {
      setLoadingList(false)
    }
  }

  // Carrega a lista ao montar
  useEffect(() => { refresh() }, [])

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  // Botão > rola o carrossel para a direita
  function scrollRight() {
    carouselRef.current?.scrollBy({ left: 200, behavior: 'smooth' })
  }

  // Disparado quando o usuário escolhe um arquivo no botão +
  async function handleFileSelected(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setMessage(null)
    try {
      // Sobe pro Storage e adiciona a URL ao carrossel
      const url = await uploadCoffeeImage(file)
      setUploaded(prev => [...prev, url])
      setSelectedImg(url)
      setMessage({ type: 'ok', text: 'Imagem enviada!' })
    } catch (err) {
      setMessage({ type: 'error', text: `Falha no upload: ${err.message}` })
    } finally {
      setUploading(false)
      // Limpa o input pra permitir re-selecionar o mesmo arquivo se quiser
      e.target.value = ''
    }
  }

  // Carrega um café existente no formulário para edição
  function handleEdit(coffee) {
    setEditingId(coffee.id)
    setSelectedImg(coffee.imagem)
    setForm({
      nome: coffee.nome,
      // "estado" não é persistido separadamente — fica vazio ao editar
      // (todas as tags continuam disponíveis no campo tags abaixo)
      estado: '',
      descricao: coffee.descricao,
      preco: String(coffee.preco).replace('.', ','),
      tags: coffee.tags.join(', '),
    })
    setMessage(null)
    // Rola até o topo para o usuário ver o formulário preenchido
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Sai do modo edição e limpa o formulário
  function handleCancelEdit() {
    setEditingId(null)
    setForm(EMPTY)
    setSelectedImg(builtIn[0] ?? '')
    setMessage(null)
  }

  // Cadastra um novo café OU atualiza o existente (quando editingId está setado)
  async function handleSubmit(e) {
    e.preventDefault()
    setMessage(null)
    if (!selectedImg) return setMessage({ type: 'error', text: 'Selecione uma imagem' })

    // Aceita preço com vírgula (formato BR) e converte pra Number
    const preco = parseFloat(form.preco.replace(',', '.'))
    if (Number.isNaN(preco) || preco < 0) return setMessage({ type: 'error', text: 'Preço inválido' })

    // Converte a string de tags em array, normalizando (lowercase, sem espaços extras)
    const tags = form.tags
      .split(',')
      .map(t => t.trim().toLowerCase())
      .filter(Boolean)

    // O "estado de entrega" também entra como tag (sem duplicar)
    const estado = form.estado.trim().toLowerCase()
    if (estado && !tags.includes(estado)) tags.push(estado)

    const payload = {
      nome: form.nome.trim(),
      descricao: form.descricao.trim(),
      preco,
      tags,
      imagem: selectedImg,
    }

    setSubmitting(true)
    try {
      if (editingId) {
        await updateCoffee(editingId, payload)
        setMessage({ type: 'ok', text: `Café "${payload.nome}" atualizado!` })
        setEditingId(null)
      } else {
        await createCoffee(payload)
        setMessage({ type: 'ok', text: `Café "${payload.nome}" cadastrado!` })
      }
      // Limpa form e atualiza listagem
      setForm(EMPTY)
      setSelectedImg(builtIn[0] ?? '')
      refresh()
    } catch (err) {
      setMessage({ type: 'error', text: err.message })
    } finally {
      setSubmitting(false)
    }
  }

  // Exclui um café (com confirmação)
  async function handleDelete(coffee) {
    if (!confirm(`Excluir "${coffee.nome}"?`)) return
    try {
      await deleteCoffee(coffee.id)
      // Se estava editando esse café, sai do modo edição
      if (editingId === coffee.id) handleCancelEdit()
      refresh()
    } catch (err) {
      alert(err.message)
    }
  }

  // Texto do botão de submit muda conforme estamos cadastrando ou editando
  const submitLabel = editingId
    ? (submitting ? 'Salvando…' : 'Salvar alterações')
    : (submitting ? 'Salvando…' : '+ Adicionar café')

  return (
    <div className="admin">
      {/* Cabeçalho: título + botão de logout */}
      <div className="admin__header">
        <h1>Administração</h1>
        <button className="admin__logout" onClick={logout}>Sair</button>
      </div>

      <p className="admin__hint">Escolha um ícone para seu produto.</p>

      {/* Bloco do carrossel + botão de upload */}
      <div className="admin__carousel-wrap">
        <div className="admin__carousel-track">
          {/* Lista rolável de miniaturas */}
          <div className="admin__carousel" ref={carouselRef}>
            {allImages.map(img => (
              <button
                key={img}
                type="button"
                className={`admin__thumb ${selectedImg === img ? 'admin__thumb--active' : ''}`}
                onClick={() => setSelectedImg(img)}
                title={img}
              >
                <img src={getCoffeeImage(img)} alt="" />
                {/* Seta indica o item selecionado */}
                {selectedImg === img && (
                  <span className="admin__thumb-arrow" aria-hidden="true">›</span>
                )}
              </button>
            ))}
          </div>

          {/* Botão > flutuante para rolar o carrossel */}
          <button
            type="button"
            className="admin__scroll"
            onClick={scrollRight}
            aria-label="Próximas imagens"
            title="Próximas imagens"
          >
            ›
          </button>
        </div>

        {/* Botão + para enviar uma nova imagem */}
        <button
          type="button"
          className="admin__upload"
          onClick={() => fileInputRef.current?.click()}
          aria-label="Enviar nova imagem"
          title="Enviar nova imagem"
          disabled={uploading}
        >
          {uploading ? '…' : '+'}
        </button>
        {/* Input escondido — acionado pelo botão acima */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          hidden
          onChange={handleFileSelected}
        />
      </div>

      {/* Formulário de cadastro / edição */}
      <form className="admin__form" onSubmit={handleSubmit}>
        <header className="admin__form-header">
          <img className="admin__form-icon" src={coffeeIcon} alt="" />
          <div>
            <h2>{editingId ? 'Editar café' : 'Novo tipo de café'}</h2>
            <p>
              {editingId
                ? 'Altere os dados do café selecionado e salve as alterações.'
                : 'Informe as características do novo café que será exibido na loja!'}
            </p>
          </div>
        </header>

        <div className="admin__fields">
          <input
            name="nome"
            placeholder="Nome"
            value={form.nome}
            onChange={handleChange}
            required
            className="admin__input admin__input--nome"
          />
          <input
            name="estado"
            placeholder="Estado de entrega"
            value={form.estado}
            onChange={handleChange}
            className="admin__input admin__input--estado"
          />
          <input
            name="descricao"
            placeholder="Descrição"
            value={form.descricao}
            onChange={handleChange}
            required
            className="admin__input admin__input--desc"
          />
          <input
            name="preco"
            placeholder="Preço (ex: 9,90)"
            value={form.preco}
            onChange={handleChange}
            required
            className="admin__input admin__input--preco"
          />
          <input
            name="tags"
            placeholder="Tags separadas por vírgula (ex: tradicional, com leite)"
            value={form.tags}
            onChange={handleChange}
            className="admin__input admin__input--tags"
          />
        </div>

        {/* Feedback de sucesso/erro do cadastro */}
        {message && (
          <p className={`admin__message admin__message--${message.type}`}>{message.text}</p>
        )}

        {/* Em modo edição mostra também botão de cancelar ao lado do submit */}
        <div className="admin__form-actions">
          <button type="submit" className="admin__submit" disabled={submitting}>
            {submitLabel}
          </button>
          {editingId && (
            <button
              type="button"
              className="admin__cancel"
              onClick={handleCancelEdit}
              disabled={submitting}
            >
              Cancelar edição
            </button>
          )}
        </div>
      </form>

      {/* Lista de cafés já cadastrados — botões editar e excluir */}
      <section className="admin__list">
        <h2>Cafés cadastrados</h2>
        {loadingList ? (
          <p>Carregando…</p>
        ) : (
          <ul>
            {coffees.map(c => (
              <li
                key={c.id}
                className={editingId === c.id ? 'admin__list-item--editing' : ''}
              >
                <img src={getCoffeeImage(c.imagem)} alt={c.nome} />
                <div>
                  <strong>{c.nome}</strong>
                  <span>R$ {formatBRL(c.preco)}</span>
                </div>
                <div className="admin__list-actions">
                  <button
                    type="button"
                    className="admin__edit"
                    onClick={() => handleEdit(c)}
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    className="admin__delete"
                    onClick={() => handleDelete(c)}
                  >
                    Excluir
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
