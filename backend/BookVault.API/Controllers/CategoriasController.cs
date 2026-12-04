using BookVault.API.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace BookVault.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CategoriasController : ControllerBase
{
    private readonly AppDbContext _context;

    public CategoriasController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<IActionResult> Listar([FromQuery] Guid? bibliotecaId)
    {
        var idBusca = bibliotecaId is null || bibliotecaId == Guid.Empty
            ? DbInitializer.BibliotecaPadraoId
            : bibliotecaId.Value;

        var categorias = await _context.Categorias
            .Where(c => c.BibliotecaId == idBusca)
            .OrderBy(c => c.Nome)
            .Select(c => new
            {
                c.Id,
                c.Nome
            })
            .ToListAsync();

        return Ok(categorias);
    }
}