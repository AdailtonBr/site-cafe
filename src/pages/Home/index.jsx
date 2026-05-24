// Página Home — hero (SVG do Figma) + grid de cafés vindos do Supabase
import { useEffect, useState } from 'react'
import CoffeeCard from '../../components/CoffeeCard'
import { listCoffees } from '../../services/coffees'
// SVG completo do Figma: já contém título, descrição, ícones e copo
import heroIntro from '../../assets/hero-intro.svg'
import './style.css'

export default function Home() {
  // Cafés vindos do Supabase
  const [coffees, setCoffees] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Busca os cafés uma vez na montagem do componente
  useEffect(() => {
    listCoffees()
      .then(setCoffees)
      .catch(err => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="home">
      {/* Hero — usa o SVG do Figma como conteúdo completo (texto + copo já embutidos) */}
      <section className="hero" aria-label="Encontre o café perfeito para qualquer hora do dia">
        <img
          src={heroIntro}
          alt="Encontre o café perfeito para qualquer hora do dia. Com o Coffee Delivery você recebe seu café onde estiver, a qualquer hora."
          className="hero__img"
        />
      </section>

      {/* Grid de cafés — vem do banco */}
      <section className="catalog">
        <h2>Nossos cafés</h2>

        {loading && <p className="catalog__status">Carregando cafés…</p>}
        {error && <p className="catalog__status catalog__status--error">Erro: {error}</p>}
        {!loading && !error && coffees.length === 0 && (
          <p className="catalog__status">Nenhum café cadastrado ainda.</p>
        )}

        <div className="catalog__grid">
          {coffees.map(c => (
            <CoffeeCard key={c.id} coffee={c} />
          ))}
        </div>
      </section>
    </div>
  )
}
