using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ShopVerseAPI.Migrations
{
    /// <inheritdoc />
    public partial class Init : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: 1,
                column: "PasswordHash",
                value: "$2a$11$hhy.MxsXuWST64MNkqvhe.zs2y6cHJvTt8XNseJ2eXnxDUMnnnO52");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: 2,
                column: "PasswordHash",
                value: "$2a$11$rXJZ3yYm5vfsFl2D/VqA8uzxLq7LxtynnL4vd5esfN8jonSO3ZSZO");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: 3,
                column: "PasswordHash",
                value: "$2a$11$WzIwAFbrCUm.33md.EfXmOQMH3XJFJAIe/Uir6MYk5.vqjZMQP4dm");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: 1,
                column: "PasswordHash",
                value: "$2a$11$EzaKm8efD2uylil94aCxQOqImfGiLfUzhUFrvK2lbXhvxu9AYRgoa");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: 2,
                column: "PasswordHash",
                value: "$2a$11$f9o5eODEAjkw6HrV0kQO/e4tRbxc57qPTsq9b1MOiOYB5pf0JAQJS");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: 3,
                column: "PasswordHash",
                value: "$2a$11$CkHq9AhkOf9FCxvEF8OKce.JU66i4R9dj3vqQJAge9Jzu50U9nNcO");
        }
    }
}
