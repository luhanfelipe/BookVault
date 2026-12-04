using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BookVault.API.Migrations
{
    /// <inheritdoc />
    public partial class AdicionaProgressoLeitura : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "PaginaAtual",
                table: "Livros",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<int>(
                name: "TotalPaginas",
                table: "Livros",
                type: "int",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "PaginaAtual",
                table: "Livros");

            migrationBuilder.DropColumn(
                name: "TotalPaginas",
                table: "Livros");
        }
    }
}
