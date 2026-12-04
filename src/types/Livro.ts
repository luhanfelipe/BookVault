export type StatusLeitura =
  | 'QueroLer'
  | 'Lendo'
  | 'Lido'
  | 'Abandonado'

export interface CategoriaLivro {
  id: string
  nome: string
  principal: boolean
}

export interface Categoria {
  id: string
  nome: string
}

export interface Livro {
  id: string
  titulo: string
  autor: string
  descricao: string | null
  capaUrl: string | null
  anoPublicacao: number | null
  nota: number | null
  statusLeitura: StatusLeitura
  observacoes: string | null
  categorias: CategoriaLivro[]
}

export interface LivroEdicao {
  titulo: string
  autor: string
  descricao: string | null
  capaUrl: string | null
  anoPublicacao: number | null
  nota: number | null
  statusLeitura: StatusLeitura
  observacoes: string | null
  bibliotecaId: string
  categoriasIds: string[]
}

export const statusLeituraLabels: Record<StatusLeitura, string> = {
  QueroLer: 'Quero ler',
  Lendo: 'Lendo',
  Lido: 'Lido',
  Abandonado: 'Abandonado',
}

export function isStatusLeitura(value: string): value is StatusLeitura {
  return Object.hasOwn(statusLeituraLabels, value)
}
