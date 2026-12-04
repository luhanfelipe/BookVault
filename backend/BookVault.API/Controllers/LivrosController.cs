
using BookVault.API.Data;
using BookVault.API.DTOs.Livros;
using BookVault.API.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BookVault.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class LivrosController : ControllerBase
{
    private readonly AppDbContext _context;

    public LivrosController(AppDbContext context)
    {
        _context = context;
    }

    [HttpPost]
    public async Task<IActionResult> Criar(CriarLivroDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Titulo) ||
            string.IsNullOrWhiteSpace(dto.Autor))
        {
            return BadRequest("Título e autor são obrigatórios.");
        }

        var biblioteca = await _context.Bibliotecas
            .FirstOrDefaultAsync(b => b.Id == dto.BibliotecaId);

        if (biblioteca is null)
        {
            return NotFound("Biblioteca não encontrada.");
        }

        var categorias = await ObterCategoriasAsync(
            dto.BibliotecaId,
            dto.CategoriasIds);

        if (categorias.Count != dto.CategoriasIds.Distinct().Count())
        {
            return BadRequest("Uma ou mais categorias não foram encontradas.");
        }

        var categoriasDoLivro = categorias.Select((categoria, indice) =>
            new LivroCategoria
            {
                CategoriaId = categoria.Id,
                Principal = indice == 0
            }).ToList();

        var livro = new Livro
        {
            Id = Guid.NewGuid(),
            Titulo = dto.Titulo,
            Autor = dto.Autor,
            Descricao = dto.Descricao,
            CapaUrl = dto.CapaUrl,
            AnoPublicacao = dto.AnoPublicacao,
            Nota = dto.Nota,
            StatusLeitura = dto.StatusLeitura,
            Observacoes = dto.Observacoes,
            BibliotecaId = dto.BibliotecaId,

            Categorias = categoriasDoLivro
        };

        _context.Livros.Add(livro);
        await _context.SaveChangesAsync();

        var livroSalvo = await _context.Livros
            .Include(l => l.Categorias)
                .ThenInclude(lc => lc.Categoria)
            .FirstAsync(l => l.Id == livro.Id);

        return CreatedAtAction(
            nameof(ObterPorId),
            new { id = livro.Id },
            ParaResposta(livroSalvo)
        );
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Editar(Guid id, CriarLivroDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Titulo) ||
            string.IsNullOrWhiteSpace(dto.Autor))
        {
            return BadRequest("Título e autor são obrigatórios.");
        }

        var livro = await _context.Livros
            .Include(l => l.Categorias)
            .FirstOrDefaultAsync(l => l.Id == id);

        if (livro is null)
        {
            return NotFound("Livro não encontrado.");
        }

        if (dto.BibliotecaId != livro.BibliotecaId)
        {
            return BadRequest("O livro não pertence à biblioteca informada.");
        }

        var categorias = await ObterCategoriasAsync(
            livro.BibliotecaId,
            dto.CategoriasIds);

        if (categorias.Count != dto.CategoriasIds.Distinct().Count())
        {
            return BadRequest("Uma ou mais categorias não foram encontradas.");
        }

        livro.Titulo = dto.Titulo;
        livro.Autor = dto.Autor;
        livro.Descricao = dto.Descricao;
        livro.CapaUrl = dto.CapaUrl;
        livro.AnoPublicacao = dto.AnoPublicacao;
        livro.Nota = dto.Nota;
        livro.StatusLeitura = dto.StatusLeitura;
        livro.Observacoes = dto.Observacoes;

        _context.LivroCategorias.RemoveRange(livro.Categorias);
        livro.Categorias = categorias.Select((categoria, indice) =>
            new LivroCategoria
            {
                LivroId = livro.Id,
                CategoriaId = categoria.Id,
                Principal = indice == 0
            }).ToList();

        await _context.SaveChangesAsync();

        var livroAtualizado = await _context.Livros
            .Include(l => l.Categorias)
                .ThenInclude(lc => lc.Categoria)
            .FirstAsync(l => l.Id == livro.Id);

        return Ok(ParaResposta(livroAtualizado));
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> ObterPorId(Guid id)
    {
        var livro = await _context.Livros
            .Include(l => l.Categorias)
                .ThenInclude(lc => lc.Categoria)
            .FirstOrDefaultAsync(l => l.Id == id);

        if (livro is null)
        {
            return NotFound();
        }

        return Ok(ParaResposta(livro));
    }

    [HttpGet]
    public async Task<IActionResult> Listar(
        [FromQuery] Guid bibliotecaId,
        [FromQuery] Guid? categoriaId)
    {
        if (bibliotecaId == Guid.Empty)
        {
            return BadRequest("O ID da biblioteca é obrigatório.");
        }

        if (categoriaId == Guid.Empty)
        {
            return BadRequest("O ID da categoria não pode ser vazio.");
        }

        var bibliotecaExiste = await _context.Bibliotecas
            .AnyAsync(b => b.Id == bibliotecaId);

        if (!bibliotecaExiste)
        {
            return NotFound("Biblioteca não encontrada.");
        }

        var consulta = _context.Livros
            .Where(l => l.BibliotecaId == bibliotecaId);

        if (categoriaId.HasValue)
        {
            consulta = consulta.Where(l =>
                l.Categorias.Any(lc => lc.CategoriaId == categoriaId.Value));
        }

        var livros = await consulta
            .Include(l => l.Categorias)
                .ThenInclude(lc => lc.Categoria)
            .ToListAsync();

        var resposta = livros.Select(ParaResposta).ToList();

        return Ok(resposta);
    }

    private async Task<List<Categoria>> ObterCategoriasAsync(
        Guid bibliotecaId,
        IEnumerable<Guid> categoriasIds)
    {
        var ids = categoriasIds.Distinct().ToList();

        var categorias = await _context.Categorias
            .Where(c => c.BibliotecaId == bibliotecaId && ids.Contains(c.Id))
            .ToListAsync();
        var categoriasPorId = categorias.ToDictionary(c => c.Id);

        return ids
            .Where(categoriasPorId.ContainsKey)
            .Select(id => categoriasPorId[id])
            .ToList();
    }

    private static LivroRespostaDto ParaResposta(Livro livro)
    {
        return new LivroRespostaDto
        {
            Id = livro.Id,
            Titulo = livro.Titulo,
            Autor = livro.Autor,
            Descricao = livro.Descricao,
            CapaUrl = livro.CapaUrl,
            AnoPublicacao = livro.AnoPublicacao,
            Nota = livro.Nota,
            StatusLeitura = livro.StatusLeitura.ToString(),
            Observacoes = livro.Observacoes,

            Categorias = livro.Categorias
                .OrderByDescending(lc => lc.Principal)
                .Select(lc => new CategoriaLivroDto
            {
                Id = lc.Categoria.Id,
                Nome = lc.Categoria.Nome,
                Principal = lc.Principal
            }).ToList()
        };
    }
}
