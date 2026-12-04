import { useEffect, useState } from 'react'
import { listarCategorias, listarLivros } from '../api'
import LivroCard from '../components/LivroCard'
import type { Categoria, Livro, StatusLeitura } from '../types/Livro'
import { isStatusLeitura, statusLeituraLabels } from '../types/Livro'
import './Estante.css'

type FiltroStatus = 'Todos' | StatusLeitura

interface EstanteProps {
  onCadastrar: () => void
  onSelecionarLivro: (id: string) => void
}

function Estante({ onCadastrar, onSelecionarLivro }: EstanteProps) {
  const [livros, setLivros] = useState<Livro[]>([])
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [termoPesquisa, setTermoPesquisa] = useState('')
  const [filtroStatus, setFiltroStatus] = useState<FiltroStatus>('Todos')
  const [filtroCategoria, setFiltroCategoria] = useState('')
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')

  useEffect(() => {
    let ativo = true

    listarCategorias()
      .then((resultado) => {
        if (ativo) setCategorias(resultado)
      })
      .catch((erroCarregamento: unknown) => {
        if (ativo) {
          setErro(
            erroCarregamento instanceof Error
              ? erroCarregamento.message
              : 'Não foi possível carregar os gêneros.',
          )
        }
      })

    return () => {
      ativo = false
    }
  }, [])

  useEffect(() => {
    let ativo = true

    listarLivros(filtroCategoria || undefined)
      .then((resultado) => {
        if (ativo) setLivros(resultado)
      })
      .catch((erroCarregamento: unknown) => {
        if (ativo) {
          setErro(
            erroCarregamento instanceof Error
              ? erroCarregamento.message
              : 'Não foi possível carregar os livros.',
          )
        }
      })
      .finally(() => {
        if (ativo) setCarregando(false)
      })

    return () => {
      ativo = false
    }
  }, [filtroCategoria])

  const estatisticas = {
    total: livros.length,
    lidos: livros.filter((livro) => livro.statusLeitura === 'Lido').length,
    lendo: livros.filter((livro) => livro.statusLeitura === 'Lendo').length,
    desejados: livros.filter((livro) => livro.statusLeitura === 'QueroLer').length,
  }

  const termo = termoPesquisa.trim().toLocaleLowerCase()
  const livrosFiltrados = livros.filter((livro) => {
    const correspondeAPesquisa =
      livro.titulo.toLocaleLowerCase().includes(termo) ||
      livro.autor.toLocaleLowerCase().includes(termo)
    const correspondeAoStatus =
      filtroStatus === 'Todos' || livro.statusLeitura === filtroStatus

    return correspondeAPesquisa && correspondeAoStatus
  })

  return (
    <main className="estante">
      <header className="estante__cabecalho">
        <div>
          <span className="estante__marca">Book Vault</span>
          <h1>Minha estante</h1>
          <p>Sua biblioteca pessoal, organizada do seu jeito.</p>
        </div>
        <button
          className="estante__botao-cadastrar"
          type="button"
          onClick={onCadastrar}
        >
          Cadastrar livro
        </button>
      </header>

      <section
        className="estante__estatisticas"
        aria-label="Estatísticas da biblioteca"
      >
        <article className="estatistica">
          <h2>Total de livros</h2>
          <p>{estatisticas.total}</p>
        </article>
        <article className="estatistica">
          <h2>Livros lidos</h2>
          <p>{estatisticas.lidos}</p>
        </article>
        <article className="estatistica">
          <h2>Lendo</h2>
          <p>{estatisticas.lendo}</p>
        </article>
        <article className="estatistica">
          <h2>Quero ler</h2>
          <p>{estatisticas.desejados}</p>
        </article>
      </section>

      <div className="estante__controles">
        <div className="estante__pesquisa">
          <label htmlFor="pesquisa-livros">Pesquisar livros</label>
          <input
            id="pesquisa-livros"
            type="search"
            placeholder="Buscar por título ou autor..."
            value={termoPesquisa}
            onChange={(event) => setTermoPesquisa(event.target.value)}
          />
        </div>

        <div className="estante__filtros">
          <label htmlFor="filtro-status">Filtrar por status</label>
          <select
            id="filtro-status"
            value={filtroStatus}
            onChange={(event) => {
              const status = event.target.value
              setFiltroStatus(
                status === 'Todos' || isStatusLeitura(status)
                  ? status
                  : 'Todos',
              )
            }}
          >
            <option value="Todos">Todos os livros</option>
            {Object.entries(statusLeituraLabels).map(([status, nome]) => (
              <option key={status} value={status}>
                {nome}
              </option>
            ))}
          </select>
        </div>

        <div className="estante__filtros">
          <label htmlFor="filtro-genero">Filtrar por gênero</label>
          <select
            id="filtro-genero"
            value={filtroCategoria}
            onChange={(event) => {
              setErro('')
              setCarregando(true)
              setFiltroCategoria(event.target.value)
            }}
          >
            <option value="">Todos os gêneros</option>
            {categorias.map((categoria) => (
              <option key={categoria.id} value={categoria.id}>
                {categoria.nome}
              </option>
            ))}
          </select>
        </div>
      </div>

      {erro && <p className="estante__erro" role="alert">{erro}</p>}

      <section className="estante__grade" aria-label="Lista de livros">
        {carregando ? (
          <p className="estante__sem-resultados" role="status">
            Carregando livros...
          </p>
        ) : livrosFiltrados.length > 0 ? (
          livrosFiltrados.map((livro) => (
            <LivroCard
              key={livro.id}
              livro={livro}
              onSelecionar={onSelecionarLivro}
            />
          ))
        ) : (
          <p className="estante__sem-resultados" role="status">
            Nenhum livro encontrado. Tente outro título, autor ou gênero.
          </p>
        )}
      </section>
    </main>
  )
}

export default Estante
