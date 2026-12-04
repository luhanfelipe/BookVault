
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

        if (!ProgressoValido(dto.PaginaAtual, dto.TotalPaginas))
        {
            return BadRequest("A página atual deve estar entre zero e o total de páginas.");
        }

        if (!NotaValida(dto.Nota))
        {
            return BadRequest("A nota deve estar entre 1 e 5 estrelas.");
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
            Resenha = dto.Resenha,
            StatusLeitura = dto.StatusLeitura,
            PaginaAtual = dto.PaginaAtual,
            TotalPaginas = dto.TotalPaginas,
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

        if (!ProgressoValido(dto.PaginaAtual, dto.TotalPaginas))
        {
            return BadRequest("A página atual deve estar entre zero e o total de páginas.");
        }

        if (!NotaValida(dto.Nota))
        {
            return BadRequest("A nota deve estar entre 1 e 5 estrelas.");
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
        livro.Resenha = dto.Resenha;
        livro.StatusLeitura = dto.StatusLeitura;
        livro.PaginaAtual = dto.PaginaAtual;
        livro.TotalPaginas = dto.TotalPaginas;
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

    [HttpPatch("{id:guid}/progresso")]
    public async Task<IActionResult> AtualizarProgresso(
        Guid id,
        AtualizarProgressoDto dto)
    {
        var livro = await _context.Livros
            .FirstOrDefaultAsync(l => l.Id == id);

        if (livro is null)
        {
            return NotFound("Livro não encontrado.");
        }

        if (!ProgressoValido(dto.PaginaAtual, livro.TotalPaginas))
        {
            return BadRequest("A página atual deve estar entre zero e o total de páginas.");
        }

        livro.PaginaAtual = dto.PaginaAtual;
        await _context.SaveChangesAsync();

        var livroAtualizado = await _context.Livros
            .Include(l => l.Categorias)
                .ThenInclude(lc => lc.Categoria)
            .FirstAsync(l => l.Id == livro.Id);

        return Ok(ParaResposta(livroAtualizado));
    }

    [HttpPatch("{id:guid}/avaliacao")]
    public async Task<IActionResult> AtualizarAvaliacao(
        Guid id,
        AtualizarAvaliacaoDto dto)
    {
        if (!NotaValida(dto.Nota))
        {
            return BadRequest("A nota deve estar entre 1 e 5 estrelas.");
        }

        var livro = await _context.Livros
            .Include(l => l.Categorias)
                .ThenInclude(lc => lc.Categoria)
            .FirstOrDefaultAsync(l => l.Id == id);

        if (livro is null)
        {
            return NotFound("Livro não encontrado.");
        }

        livro.Nota = dto.Nota;
        livro.Resenha = string.IsNullOrWhiteSpace(dto.Resenha)
            ? null
            : dto.Resenha.Trim();

        await _context.SaveChangesAsync();

        return Ok(ParaResposta(livro));
    }

    [HttpDelete("{id:guid}/avaliacao")]
    public async Task<IActionResult> RemoverAvaliacao(Guid id)
    {
        var livro = await _context.Livros
            .FirstOrDefaultAsync(l => l.Id == id);

        if (livro is null)
        {
            return NotFound("Livro não encontrado.");
        }

        livro.Nota = null;
        livro.Resenha = null;
        await _context.SaveChangesAsync();

        return NoContent();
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
            Resenha = livro.Resenha,
            StatusLeitura = livro.StatusLeitura.ToString(),
            PaginaAtual = livro.PaginaAtual,
            TotalPaginas = livro.TotalPaginas,
            ProgressoPercentual = livro.TotalPaginas is > 0
                ? Math.Round(livro.PaginaAtual * 100m / livro.TotalPaginas.Value, 1)
                : null,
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

    private static bool ProgressoValido(int paginaAtual, int? totalPaginas)
    {
        return paginaAtual >= 0 &&
               (totalPaginas is null ||
                totalPaginas > 0 && paginaAtual <= totalPaginas);
    }

    private static bool NotaValida(decimal? nota)
    {
        return nota is null ||
               nota >= 1 && nota <= 5 &&
               decimal.Truncate(nota.Value * 2) == nota.Value * 2;
    }
}
