// Resolve o caminho/URL final da imagem de um café.
// O campo "imagem" do banco pode ser:
//   - Um nome de arquivo presente em src/assets/coffees/ (cafés do seed)
//   - Uma URL completa (imagens uploadadas via /admin para o Supabase Storage)

// import.meta.glob lista todos os PNG/JPG/SVG/WEBP da pasta em build-time
const modules = import.meta.glob('../assets/coffees/*.{png,jpg,jpeg,svg,webp}', {
  eager: true,
  import: 'default',
})

// Mapa { 'arquivo.png': '/path/processado/pelo/vite.png' }
const map = Object.fromEntries(
  Object.entries(modules).map(([path, url]) => {
    const file = path.split('/').pop()
    return [file, url]
  })
)

// Pega a URL final pra exibir no <img>
export function getCoffeeImage(value) {
  if (!value) return ''
  // URLs absolutas (Supabase Storage) são retornadas como estão
  if (value.startsWith('http://') || value.startsWith('https://')) return value
  // Caso contrário, busca no mapa de assets locais
  return map[value] ?? ''
}

// Lista os nomes de arquivo das imagens locais disponíveis (usada no carrossel do admin)
export function listAvailableImages() {
  return Object.keys(map).sort()
}
