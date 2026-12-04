
import { useState } from 'react'
import CadastroLivro from './pages/CadastroLivro'
import DetalhesLivro from './pages/DetalhesLivro'
import Estante from './pages/Estante'

function App() {
  const [tela, setTela] = useState<'estante' | 'cadastro' | 'detalhes'>('estante')
  const [livroSelecionadoId, setLivroSelecionadoId] = useState<string>()

  if (tela === 'cadastro') {
    return (
      <CadastroLivro
        livroId={livroSelecionadoId}
        onCancelar={() => setTela(livroSelecionadoId ? 'detalhes' : 'estante')}
        onSalvo={(livro) => {
          setLivroSelecionadoId(livro.id)
          setTela('detalhes')
        }}
      />
    )
  }

  if (tela === 'detalhes' && livroSelecionadoId) {
    return (
      <DetalhesLivro
        livroId={livroSelecionadoId}
        onVoltar={() => setTela('estante')}
        onEditar={() => setTela('cadastro')}
      />
    )
  }

  return (
    <Estante
      onCadastrar={() => {
        setLivroSelecionadoId(undefined)
        setTela('cadastro')
      }}
      onSelecionarLivro={(id) => {
        setLivroSelecionadoId(id)
        setTela('detalhes')
      }}
    />
  )
}

export default App
