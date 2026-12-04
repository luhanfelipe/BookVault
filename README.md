# BookVault

Uma biblioteca pessoal para organizar livros, acompanhar leituras e registrar avaliações.

O projeto está em desenvolvimento e combina uma interface React com uma API ASP.NET Core e persistência em MySQL.

## Funcionalidades

- Cadastro e edição de livros.
- Organização e filtro por gêneros literários.
- Acompanhamento de leitura por status, página atual e total de páginas, com progresso percentual.
- Notas de 1 a 5 estrelas e resenhas pessoais, que podem ser editadas ou removidas.
- Exibição das informações, do progresso e das avaliações nos detalhes do livro.

## Tecnologias

### Frontend

- React
- TypeScript
- Vite

### Backend

- C# e ASP.NET Core (.NET 10)
- Entity Framework Core
- MySQL com Pomelo

## Executar localmente

### Pré-requisitos

- Node.js e npm
- .NET SDK 10
- MySQL em execução, com um banco disponível para a aplicação

### Configurar o banco

Configure a conexão usando User Secrets para manter credenciais fora do repositório:

```bash
dotnet user-secrets set "ConnectionStrings:DefaultConnection" "Server=localhost;Port=3306;Database=bookvault;User=SEU_USUARIO;Password=SUA_SENHA" --project backend/BookVault.API/BookVault.API.csproj
```

Instale a ferramenta do Entity Framework, se ainda não estiver instalada:

```bash
dotnet tool install --global dotnet-ef --version 9.0.0
```

Com o MySQL acessível e a conexão configurada, aplique as migrations:

```bash
dotnet ef database update --project backend/BookVault.API/BookVault.API.csproj --startup-project backend/BookVault.API/BookVault.API.csproj
```

O backend popula a biblioteca padrão e os gêneros iniciais ao iniciar. As migrations precisam ser aplicadas antes de executar a API em um banco novo ou atualizado.

### Iniciar a API

```bash
dotnet run --project backend/BookVault.API/BookVault.API.csproj --launch-profile http
```

A API ficará disponível em `http://localhost:5002`.

### Iniciar o frontend

Em outro terminal, na raiz do repositório:

```bash
npm ci
npm run dev
```

O Vite inicia o frontend em `http://localhost:5173` e encaminha as chamadas `/api` para a API em `http://localhost:5002`. Para apontar o frontend para outra URL de API, configure `VITE_API_BASE_URL`.

## Verificações

```bash
npm run lint
npm run build
dotnet build backend/BookVault.API/BookVault.API.csproj
```

Ainda não há autenticação; a aplicação usa uma biblioteca padrão de desenvolvimento.

---

Feito com livros, código e uma quantidade provavelmente desnecessária de commits.
