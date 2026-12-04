import type { Categoria, Livro, LivroEdicao } from './types/Livro'

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? ''
export const bibliotecaPadraoId = '11111111-1111-1111-1111-111111111111'

async function requisicao<T>(
  caminho: string,
  opcoes?: RequestInit,
): Promise<T> {
  const resposta = await fetch(`${apiBaseUrl}${caminho}`, {
    ...opcoes,
    headers: {
      'Content-Type': 'application/json',
      ...opcoes?.headers,
    },
  })

  if (!resposta.ok) {
    const mensagem = await resposta.text()
    throw new Error(mensagem || `Falha na requisição (${resposta.status}).`)
  }

  if (resposta.status === 204) {
    return undefined as T
  }

  return resposta.json() as Promise<T>
}

export function listarCategorias(): Promise<Categoria[]> {
  return requisicao(
    `/api/Categorias?bibliotecaId=${encodeURIComponent(bibliotecaPadraoId)}`,
  )
}

export function listarLivros(categoriaId?: string): Promise<Livro[]> {
  const parametros = new URLSearchParams({ bibliotecaId: bibliotecaPadraoId })

  if (categoriaId) {
    parametros.set('categoriaId', categoriaId)
  }

  return requisicao(`/api/Livros?${parametros.toString()}`)
}

export function obterLivro(id: string): Promise<Livro> {
  return requisicao(`/api/Livros/${encodeURIComponent(id)}`)
}

export function salvarLivro(
  livro: LivroEdicao,
  id?: string,
): Promise<Livro> {
  return requisicao(
    id ? `/api/Livros/${encodeURIComponent(id)}` : '/api/Livros',
    {
      method: id ? 'PUT' : 'POST',
      body: JSON.stringify(livro),
    },
  )
}

export function atualizarProgresso(
  id: string,
  paginaAtual: number,
): Promise<Livro> {
  return requisicao(
    `/api/Livros/${encodeURIComponent(id)}/progresso`,
    {
      method: 'PATCH',
      body: JSON.stringify({ paginaAtual }),
    },
  )
}

export function salvarAvaliacao(
  id: string,
  nota: number | null,
  resenha: string | null,
): Promise<Livro> {
  return requisicao(
    `/api/Livros/${encodeURIComponent(id)}/avaliacao`,
    {
      method: 'PATCH',
      body: JSON.stringify({ nota, resenha }),
    },
  )
}

export function removerAvaliacao(id: string): Promise<void> {
  return requisicao(
    `/api/Livros/${encodeURIComponent(id)}/avaliacao`,
    { method: 'DELETE' },
  )
}
