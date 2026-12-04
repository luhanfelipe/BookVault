using BookVault.API.Models;
using Microsoft.EntityFrameworkCore;

namespace BookVault.API.Data;

public static class DbInitializer
{
    // ID fixo para a biblioteca padrão enquanto não há autenticação de usuários
    public static readonly Guid BibliotecaPadraoId =
        Guid.Parse("11111111-1111-1111-1111-111111111111");

    public static readonly Guid UsuarioPadraoId =
        Guid.Parse("22222222-2222-2222-2222-222222222222");

    public static async Task InicializarAsync(AppDbContext context)
    {
        // Garante que a biblioteca padrão exista
        var biblioteca = await context.Bibliotecas
            .FirstOrDefaultAsync(b => b.Id == BibliotecaPadraoId);

        if (biblioteca is null)
        {
            biblioteca = new Biblioteca
            {
                Id = BibliotecaPadraoId,
                Nome = "Minha Biblioteca",
                UsuarioId = UsuarioPadraoId
            };

            context.Bibliotecas.Add(biblioteca);
            await context.SaveChangesAsync();
        }

        var nomesCategorias = new[]
        {
            "Fantasia",
            "Romance",
            "Ficção científica",
            "Terror",
            "Mistério",
            "Suspense",
            "Aventura",
            "Drama",
            "Biografia",
            "História",
            "Poesia",
            "Não ficção"
        };

        var nomesExistentes = await context.Categorias
            .Where(c => c.BibliotecaId == BibliotecaPadraoId)
            .Select(c => c.Nome)
            .ToListAsync();
        var nomesExistentesNormalizados = nomesExistentes
            .ToHashSet(StringComparer.OrdinalIgnoreCase);

        var categoriasNovas = nomesCategorias
            .Where(nome => !nomesExistentesNormalizados.Contains(nome))
            .Select(nome => new Categoria
            {
                Id = Guid.NewGuid(),
                Nome = nome,
                BibliotecaId = BibliotecaPadraoId
            });

        if (categoriasNovas.Any())
        {
            context.Categorias.AddRange(categoriasNovas);
            await context.SaveChangesAsync();
        }
    }
}