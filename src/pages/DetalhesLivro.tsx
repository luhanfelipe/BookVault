import { useEffect, useState } from 'react'
import { obterLivro } from '../api'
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
  const [erro, setErro] = useState('')

  useEffect(() => {
    let ativo = true

    obterLivro(livroId)
      .then((resultado) => {
        if (ativo) setLivro(resultado)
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

      {erro ? (
        <p className="detalhes-livro__erro" role="alert">{erro}</p>
      ) : livro ? (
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

            {livro.anoPublicacao && (
              <section className="detalhes-livro__secao">
                <h2>Ano de publicação</h2>
                <p>{livro.anoPublicacao}</p>
              </section>
            )}

            <section className="detalhes-livro__secao">
              <h2>Minha avaliação</h2>
              <p>
                {livro.nota !== null
                  ? `${livro.nota.toLocaleString('pt-BR')} / 5`
                  : 'Ainda não avaliado'}
              </p>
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
      ) : (
        <p role="status">Carregando detalhes do livro...</p>
      )}
    </main>
  )
}

export default DetalhesLivro
