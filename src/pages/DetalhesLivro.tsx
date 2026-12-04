import { useEffect, useState, type FormEvent } from 'react'
import {
  atualizarProgresso,
  obterLivro,
  removerAvaliacao,
  salvarAvaliacao,
} from '../api'
import { statusLeituraLabels, type Livro } from '../types/Livro'
import './DetalhesLivro.css'

interface DetalhesLivroProps {
  livroId: string
  onVoltar: () => void
  onEditar: () => void
}

function DetalhesLivro({
  livroId,
  onVoltar,
  onEditar,
}: DetalhesLivroProps) {
  const [livro, setLivro] = useState<Livro>()
  const [paginaAtual, setPaginaAtual] = useState('0')
  const [salvandoProgresso, setSalvandoProgresso] = useState(false)
  const [editandoAvaliacao, setEditandoAvaliacao] = useState(false)
  const [notaAvaliacao, setNotaAvaliacao] = useState<number | null>(null)
  const [resenhaAvaliacao, setResenhaAvaliacao] = useState('')
  const [salvandoAvaliacao, setSalvandoAvaliacao] = useState(false)
  const [erro, setErro] = useState('')

  useEffect(() => {
    let ativo = true

    obterLivro(livroId)
      .then((resultado) => {
        if (ativo) {
          setLivro(resultado)
          setPaginaAtual(resultado.paginaAtual.toString())
        }
      })
      .catch((erroCarregamento: unknown) => {
        if (ativo) {
          setErro(
            erroCarregamento instanceof Error
              ? erroCarregamento.message
              : 'Não foi possível carregar os detalhes do livro.',
          )
        }
      })

    return () => {
      ativo = false
    }
  }, [livroId])

  async function salvarProgresso(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErro('')

    const pagina = Number(paginaAtual)
    if (
      !Number.isInteger(pagina) ||
      pagina < 0 ||
      (livro?.totalPaginas !== null &&
        livro?.totalPaginas !== undefined &&
        pagina > livro.totalPaginas)
    ) {
      setErro('Informe uma página entre zero e o total de páginas.')
      return
    }

    setSalvandoProgresso(true)
    try {
      const livroAtualizado = await atualizarProgresso(livroId, pagina)
      setLivro(livroAtualizado)
      setPaginaAtual(livroAtualizado.paginaAtual.toString())
    } catch (erroAoSalvar) {
      setErro(
        erroAoSalvar instanceof Error
          ? erroAoSalvar.message
          : 'Não foi possível atualizar o progresso.',
      )
    } finally {
      setSalvandoProgresso(false)
    }
  }

  function iniciarEdicaoAvaliacao() {
    if (!livro) return

    setNotaAvaliacao(
      livro.nota === null ? null : Math.round(livro.nota),
    )
    setResenhaAvaliacao(livro.resenha ?? '')
    setEditandoAvaliacao(true)
  }

  async function salvarAvaliacaoDoLivro(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErro('')
    setSalvandoAvaliacao(true)

    try {
      const livroAtualizado = await salvarAvaliacao(
        livroId,
        notaAvaliacao,
        resenhaAvaliacao.trim() || null,
      )
      setLivro(livroAtualizado)
      setEditandoAvaliacao(false)
    } catch (erroAoSalvar) {
      setErro(
        erroAoSalvar instanceof Error
          ? erroAoSalvar.message
          : 'Não foi possível salvar a avaliação.',
      )
    } finally {
      setSalvandoAvaliacao(false)
    }
  }

  async function excluirAvaliacao() {
    if (!livro || !window.confirm('Deseja remover a avaliação deste livro?')) {
      return
    }

    setErro('')
    setSalvandoAvaliacao(true)
    try {
      await removerAvaliacao(livroId)
      setLivro({ ...livro, nota: null, resenha: null })
      setNotaAvaliacao(null)
      setResenhaAvaliacao('')
      setEditandoAvaliacao(false)
    } catch (erroAoRemover) {
      setErro(
        erroAoRemover instanceof Error
          ? erroAoRemover.message
          : 'Não foi possível remover a avaliação.',
      )
    } finally {
      setSalvandoAvaliacao(false)
    }
  }

  const generoPrincipal =
    livro?.categorias.find((categoria) => categoria.principal) ??
    livro?.categorias[0]
  const outrosGeneros = livro?.categorias.filter(
    (categoria) => categoria.id !== generoPrincipal?.id,
  )

  return (
    <main className="detalhes-livro">
      <div className="detalhes-livro__acoes">
        <button
          className="detalhes-livro__voltar"
          type="button"
          onClick={onVoltar}
        >
          Voltar à estante
        </button>
        {livro && (
          <button
            className="detalhes-livro__editar"
            type="button"
            onClick={onEditar}
          >
            Editar livro
          </button>
        )}
      </div>

      {erro && <p className="detalhes-livro__erro" role="alert">{erro}</p>}
      {livro ? (
        <article className="detalhes-livro__conteudo">
          {livro.capaUrl ? (
            <img
              className="detalhes-livro__capa"
              src={livro.capaUrl}
              alt={`Capa do livro ${livro.titulo}`}
            />
          ) : (
            <div className="detalhes-livro__capa detalhes-livro__capa--vazia">
              Sem capa
            </div>
          )}

          <div className="detalhes-livro__informacoes">
            <span className="detalhes-livro__status">
              {statusLeituraLabels[livro.statusLeitura]}
            </span>
            <h1>{livro.titulo}</h1>
            <p className="detalhes-livro__autor">{livro.autor}</p>

            <section className="detalhes-livro__secao">
              <h2>Gênero principal</h2>
              <p>{generoPrincipal?.nome ?? 'Nenhum gênero adicionado.'}</p>
            </section>

            <section className="detalhes-livro__secao">
              <h2>Outros gêneros</h2>
              <p>
                {outrosGeneros?.length
                  ? outrosGeneros.map((categoria) => categoria.nome).join(', ')
                  : 'Nenhum outro gênero adicionado.'}
              </p>
            </section>

            <section className="detalhes-livro__secao">
              <h2>Progresso de leitura</h2>
              {livro.totalPaginas !== null ? (
                <>
                  <progress
                    className="detalhes-livro__barra-progresso"
                    value={livro.progressoPercentual ?? 0}
                    max="100"
                    aria-label={`Progresso de leitura: ${livro.progressoPercentual ?? 0}%`}
                  />
                  <p>
                    Página {livro.paginaAtual} de {livro.totalPaginas}
                    {' '}({livro.progressoPercentual?.toLocaleString('pt-BR')}%)
                  </p>
                </>
              ) : (
                <p>
                  {livro.paginaAtual} páginas lidas. Total de páginas não informado.
                </p>
              )}
              <form
                className="detalhes-livro__form-progresso"
                onSubmit={salvarProgresso}
              >
                <label htmlFor="pagina-atual-detalhes">
                  Atualizar página atual
                </label>
                <div>
                  <input
                    id="pagina-atual-detalhes"
                    type="number"
                    min="0"
                    max={livro.totalPaginas ?? undefined}
                    step="1"
                    value={paginaAtual}
                    onChange={(event) => setPaginaAtual(event.target.value)}
                    disabled={salvandoProgresso}
                  />
                  <button type="submit" disabled={salvandoProgresso}>
                    {salvandoProgresso ? 'Salvando...' : 'Salvar progresso'}
                  </button>
                </div>
              </form>
            </section>

            {livro.anoPublicacao && (
              <section className="detalhes-livro__secao">
                <h2>Ano de publicação</h2>
                <p>{livro.anoPublicacao}</p>
              </section>
            )}

            <section className="detalhes-livro__secao">
              <h2>Minha avaliação</h2>
              {livro.nota !== null ? (
                <p className="detalhes-livro__nota">
                  <span aria-label={`${livro.nota} de 5 estrelas`}>
                    {'★'.repeat(Math.round(livro.nota))}
                    {'☆'.repeat(5 - Math.round(livro.nota))}
                  </span>
                  {' '}{livro.nota.toLocaleString('pt-BR')} / 5
                </p>
              ) : (
                <p>Ainda não avaliado</p>
              )}
              {livro.resenha && (
                <blockquote className="detalhes-livro__resenha">
                  {livro.resenha}
                </blockquote>
              )}

              {editandoAvaliacao ? (
                <form
                  className="detalhes-livro__form-avaliacao"
                  onSubmit={salvarAvaliacaoDoLivro}
                >
                  <fieldset>
                    <legend>Nota de 1 a 5 estrelas</legend>
                    <label className="detalhes-livro__sem-nota">
                      <input
                        type="radio"
                        name="nota-avaliacao"
                        checked={notaAvaliacao === null}
                        onChange={() => setNotaAvaliacao(null)}
                      />
                      Sem nota
                    </label>
                    <div className="detalhes-livro__estrelas">
                      {[1, 2, 3, 4, 5].map((nota) => (
                        <label key={nota}>
                          <input
                            type="radio"
                            name="nota-avaliacao"
                            value={nota}
                            checked={notaAvaliacao === nota}
                            onChange={() => setNotaAvaliacao(nota)}
                          />
                          <span aria-hidden="true">★</span>
                          <span className="sr-only">{nota} estrelas</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                  <label htmlFor="resenha-avaliacao">
                    Resenha ou comentário pessoal
                  </label>
                  <textarea
                    id="resenha-avaliacao"
                    rows={5}
                    value={resenhaAvaliacao}
                    onChange={(event) => setResenhaAvaliacao(event.target.value)}
                    disabled={salvandoAvaliacao}
                  />
                  <div className="detalhes-livro__botoes-avaliacao">
                    <button
                      className="detalhes-livro__botao-avaliacao--secundario"
                      type="button"
                      onClick={() => setEditandoAvaliacao(false)}
                      disabled={salvandoAvaliacao}
                    >
                      Cancelar
                    </button>
                    <button
                      className="detalhes-livro__botao-avaliacao--primario"
                      type="submit"
                      disabled={salvandoAvaliacao}
                    >
                      {salvandoAvaliacao ? 'Salvando...' : 'Salvar avaliação'}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="detalhes-livro__botoes-avaliacao">
                  <button
                    className="detalhes-livro__botao-avaliacao--primario"
                    type="button"
                    onClick={iniciarEdicaoAvaliacao}
                    disabled={salvandoAvaliacao}
                  >
                    {livro.nota !== null || livro.resenha
                      ? 'Editar avaliação'
                      : 'Adicionar avaliação'}
                  </button>
                  {(livro.nota !== null || livro.resenha) && (
                    <button
                      className="detalhes-livro__botao-avaliacao--secundario"
                      type="button"
                      onClick={excluirAvaliacao}
                      disabled={salvandoAvaliacao}
                    >
                      Remover avaliação
                    </button>
                  )}
                </div>
              )}
            </section>

            {livro.descricao && (
              <section className="detalhes-livro__secao">
                <h2>Descrição</h2>
                <p>{livro.descricao}</p>
              </section>
            )}

            <section className="detalhes-livro__secao">
              <h2>Observações</h2>
              <p>{livro.observacoes || 'Nenhuma observação adicionada.'}</p>
            </section>
          </div>
        </article>
      ) : !erro ? (
        <p role="status">Carregando detalhes do livro...</p>
      ) : null}
    </main>
  )
}

export default DetalhesLivro
