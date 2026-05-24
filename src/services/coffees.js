// Funções de acesso ao recurso "coffees" no Supabase (DB + Storage)
import { supabase } from './supabase'

// Bucket público onde ficam as imagens uploadadas pelo admin
const BUCKET = 'coffee-images'

// Envia uma imagem para o Storage e devolve a URL pública gerada
export async function uploadCoffeeImage(file) {
  // Nome único — timestamp + random pra evitar colisão
  const ext = file.name.split('.').pop()
  const name = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
  const { error } = await supabase.storage.from(BUCKET).upload(name, file, {
    cacheControl: '3600',
    upsert: false,
    contentType: file.type,
  })
  if (error) throw error
  // URL pública é o que será salvo no campo "imagem" do café
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(name)
  return data.publicUrl
}

// Busca todos os cafés ordenados pela ordem de criação
export async function listCoffees() {
  const { data, error } = await supabase
    .from('coffees')
    .select('*')
    .order('created_at', { ascending: true })
  if (error) throw error
  return data
}

// Traduz erros do Postgres em mensagens amigáveis em pt-br
function translateError(error, nome) {
  // 23505 = unique_violation
  if (error.code === '23505') {
    return new Error(`Já existe um café cadastrado com o nome "${nome}".`)
  }
  return error
}

// Insere um novo café e retorna a linha criada
export async function createCoffee(coffee) {
  const { data, error } = await supabase
    .from('coffees')
    .insert(coffee)
    .select()
    .single()
  if (error) throw translateError(error, coffee.nome)
  return data
}

// Atualiza um café existente pelo id e retorna a linha atualizada
export async function updateCoffee(id, changes) {
  const { data, error } = await supabase
    .from('coffees')
    .update(changes)
    .eq('id', id)
    .select()
    .single()
  if (error) throw translateError(error, changes.nome)
  return data
}

// Remove um café pelo id
export async function deleteCoffee(id) {
  const { error } = await supabase.from('coffees').delete().eq('id', id)
  if (error) throw error
}
