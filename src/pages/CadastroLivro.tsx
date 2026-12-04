
import { useEffect, useState, type FormEvent } from 'react'
import {
  bibliotecaPadraoId,
  listarCategorias,
  obterLivro,
  salvarLivro,
} from '../api'
import type {
  Categoria,
  Livro,
  LivroEdicao,
} from '../types/Livro'
import { isStatusLeitura } from '../types/Livro'
import './CadastroLivro.css'

interface CadastroLivroProps {
  livroId?: string
  onCancelar: () => void
  onSalvo: (livro: Livro) => void
}

function CadastroLivro({ livroId, onCancelar, onSalvo }: CadastroLivroProps) {
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [categoriasSelecionadas, setCategoriasSelecionadas] = useState<string[]>([])
  const [livroInicial, setLivroInicial] = useState<Livro>()
  const [carregando, setCarregando] = useState(true)
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState('')

  useEffect(() => {
    let ativo = true

    Promise.all([
      listarCategorias(),
      livroId ? obterLivro(livroId) : Promise.resolve(null),
    ])
      .then(([categoriasCarregadas, livro]) => {
        if (!ativo) return

        setCategorias(categoriasCarregadas)

        if (livro) {
          setLivroInicial(livro)
          setCategoriasSelecionadas(
            livro.categorias.map((categoria) => categoria.id),
          )
        }
      })
      .catch((erroCarregamento: unknown) => {
        if (ativo) {
          setErro(
            erroCarregamento instanceof Error
              ? erroCarregamento.message
              : 'Não foi possível carregar as categorias.',
          )
        }
      })
      .finally(() => {
        if (ativo) setCarregando(false)
      })

    return () => {
      ativo = false
    }
  }, [livroId])

  function alternarCategoria(id: string) {
    setCategoriasSelecionadas((selecionadas) =>
      selecionadas.includes(id)
        ? selecionadas.filter((categoriaId) => categoriaId !== id)
        : [...selecionadas, id],
    )
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErro('')

    const dados = new FormData(event.currentTarget)
    const statusLeitura = dados.get('statusLeitura')?.toString() ?? ''
    if (!isStatusLeitura(statusLeitura)) {
      setErro('Selecione um status de leitura válido.')
      return
    }

    setSalvando(true)
    const valorNumero = (nome: string) => {
      const valor = dados.get(nome)?.toString() ?? ''
      return valor ? Number(valor) : null
    }
    const livro: LivroEdicao = {
      titulo: dados.get('titulo')?.toString().trim() ?? '',
      autor: dados.get('autor')?.toString().trim() ?? '',
      descricao: dados.get('descricao')?.toString().trim() || null,
      capaUrl: dados.get('capaUrl')?.toString().trim() || null,
      anoPublicacao: valorNumero('anoPublicacao'),
      nota: valorNumero('nota'),
      statusLeitura,
      observacoes: dados.get('observacoes')?.toString().trim() || null,
      bibliotecaId: bibliotecaPadraoId,
      categoriasIds: categoriasSelecionadas,
    }

    try {
      onSalvo(await salvarLivro(livro, livroId))
    } catch (erroAoSalvar) {
      setErro(
        erroAoSalvar instanceof Error
          ? erroAoSalvar.message
          : 'Não foi possível salvar o livro.',
      )
    } finally {
      setSalvando(false)
    }
  }

  return (
    <main className="cadastro-livro">
      <header className="cadastro-livro__cabecalho">
        <h1>{livroId ? 'Editar livro' : 'Cadastrar livro'}</h1>
        <p>
          {livroId
            ? 'Atualize os dados e os gêneros literários do livro.'
            : 'Adicione um livro e seus gêneros literários à biblioteca.'}
        </p>
      </header>

      <form
        className="cadastro-livro__formulario"
        key={livroInicial?.id ?? 'novo'}
        onSubmit={handleSubmit}
      >
        <div className="cadastro-livro__campo">
          <label htmlFor="titulo">Título</label>
          <input
            id="titulo"
            name="titulo"
            type="text"
            placeholder="Ex.: O Hobbit"
            required
            defaultValue={livroInicial?.titulo ?? ''}
            disabled={carregando || salvando}
          />
        </div>

        <div className="cadastro-livro__campo">
          <label htmlFor="autor">Autor</label>
          <input
            id="autor"
            name="autor"
            type="text"
            placeholder="Ex.: J. R. R. Tolkien"
            required
            defaultValue={livroInicial?.autor ?? ''}
            disabled={carregando || salvando}
          />
        </div>

        <div className="cadastro-livro__campo">
          <label htmlFor="capa">Capa (URL da imagem)</label>
          <input
            id="capa"
            name="capaUrl"
            type="url"
            placeholder="https://exemplo.com/capa.jpg"
            defaultValue={livroInicial?.capaUrl ?? ''}
            disabled={carregando || salvando}
          />
          <span className="cadastro-livro__ajuda">
            Informe um link para a imagem da capa, se tiver.
          </span>
        </div>

        <div className="cadastro-livro__campo">
          <label htmlFor="nota">Nota</label>
          <input
            id="nota"
            name="nota"
            type="number"
            min="0"
            max="5"
            step="0.5"
            placeholder="De 0 a 5"
            defaultValue={livroInicial?.nota ?? ''}
            disabled={carregando || salvando}
          />
        </div>

        <div className="cadastro-livro__campo">
          <label htmlFor="ano-publicacao">Ano de publicação</label>
          <input
            id="ano-publicacao"
            name="anoPublicacao"
            type="number"
            min="0"
            max="9999"
            step="1"
            defaultValue={livroInicial?.anoPublicacao ?? ''}
            disabled={carregando || salvando}
          />
        </div>

        <div className="cadastro-livro__campo">
          <label htmlFor="status">Status de leitura</label>
          <select
            id="status"
            name="statusLeitura"
            defaultValue={livroInicial?.statusLeitura ?? 'QueroLer'}
            required
            disabled={carregando || salvando}
          >
            <option value="QueroLer">Quero ler</option>
            <option value="Lendo">Lendo</option>
            <option value="Lido">Lido</option>
            <option value="Abandonado">Abandonado</option>
          </select>
        </div>

        <fieldset className="cadastro-livro__categorias">
          <legend>Gêneros literários</legend>
          {carregando ? (
            <p>Carregando gêneros...</p>
          ) : categorias.length ? (
            <div className="cadastro-livro__lista-categorias">
              {categorias.map((categoria) => (
                <label key={categoria.id}>
                  <input
                    type="checkbox"
                    checked={categoriasSelecionadas.includes(categoria.id)}
                    onChange={() => alternarCategoria(categoria.id)}
                    disabled={salvando}
                  />
                  {categoria.nome}
                </label>
              ))}
            </div>
          ) : (
            <p>Nenhum gênero disponível.</p>
          )}
        </fieldset>

        <div className="cadastro-livro__campo">
          <label htmlFor="descricao">Descrição</label>
          <textarea
            id="descricao"
            name="descricao"
            rows={4}
            defaultValue={livroInicial?.descricao ?? ''}
            disabled={carregando || salvando}
          />
        </div>

        <div className="cadastro-livro__campo">
          <label htmlFor="observacoes">Observações</label>
          <textarea
            id="observacoes"
            name="observacoes"
            rows={4}
            placeholder="Anotações pessoais sobre o livro..."
            defaultValue={livroInicial?.observacoes ?? ''}
            disabled={carregando || salvando}
          />
        </div>

        {erro && <p className="cadastro-livro__erro" role="alert">{erro}</p>}

        <div className="cadastro-livro__acoes">
          <button
            className="cadastro-livro__botao cadastro-livro__botao--secundario"
            type="button"
            onClick={onCancelar}
            disabled={salvando}
          >
            Cancelar
          </button>
          <button
            className="cadastro-livro__botao"
            type="submit"
            disabled={carregando || salvando}
          >
            {salvando ? 'Salvando...' : livroId ? 'Salvar alterações' : 'Cadastrar livro'}
          </button>
        </div>
      </form>
    </main>
  )
}

export default CadastroLivro
