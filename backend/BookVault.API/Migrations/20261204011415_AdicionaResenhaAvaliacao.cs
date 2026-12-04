using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace BookVault.API.Migrations
{
    /// <inheritdoc />
    public partial class AdicionaResenhaAvaliacao : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Resenha",
                table: "Livros",
                type: "longtext",
                nullable: true)
                .Annotation("MySql:CharSet", "utf8mb4");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Resenha",
                table: "Livros");
        }
    }
}
