import { statusLeituraLabels, type Livro } from '../types/Livro'
import './LivroCard.css'

interface LivroCardProps {
  livro: Livro
  onSelecionar: (id: string) => void
}

function LivroCard({ livro, onSelecionar }: LivroCardProps) {
  const generoPrincipal =
    livro.categorias.find((categoria) => categoria.principal) ??
    livro.categorias[0]

  return (
    <article className="livro-card">
      {livro.capaUrl ? (
        <img
          className="livro-card__capa"
          src={livro.capaUrl}
          alt={`Capa do livro ${livro.titulo}`}
        />
      ) : (
        <div className="livro-card__capa livro-card__capa--vazia">
          Sem capa
        </div>
      )}

      <div className="livro-card__conteudo">
        <span className={`livro-card__status livro-card__status--${livro.statusLeitura
          .replace('QueroLer', 'quero-ler')
          .toLowerCase()}`}
        >
          {statusLeituraLabels[livro.statusLeitura]}
        </span>

        <h2 className="livro-card__titulo">{livro.titulo}</h2>
        <p className="livro-card__autor">{livro.autor}</p>
        {livro.totalPaginas !== null ? (
          <p className="livro-card__progresso">
            {livro.progressoPercentual?.toLocaleString('pt-BR')}% lido
          </p>
        ) : livro.paginaAtual > 0 ? (
          <p className="livro-card__progresso">
            Página {livro.paginaAtual}
          </p>
        ) : null}
      </div>

      <div className="livro-card__generos">
        {generoPrincipal && (
          <span className="livro-card__genero-principal">
            {generoPrincipal.nome}
          </span>
        )}
        {livro.categorias
          .filter((categoria) => categoria.id !== generoPrincipal?.id)
          .map((categoria) => (
            <span className="livro-card__genero-secundario" key={categoria.id}>
              {categoria.nome}
            </span>
          ))}
      </div>

      <button
        className="livro-card__detalhes"
        type="button"
        onClick={() => onSelecionar(livro.id)}
      >
        Ver detalhes
      </button>
    </article>
  )
}

export default LivroCard
