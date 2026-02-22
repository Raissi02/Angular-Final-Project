using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace ShopVerseAPI.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Categories",
                columns: table => new
                {
                    Id = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    Name = table.Column<string>(type: "TEXT", nullable: false),
                    Description = table.Column<string>(type: "TEXT", nullable: false),
                    Icon = table.Column<string>(type: "TEXT", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Categories", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Users",
                columns: table => new
                {
                    Id = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    Name = table.Column<string>(type: "TEXT", nullable: false),
                    Email = table.Column<string>(type: "TEXT", nullable: false),
                    PasswordHash = table.Column<string>(type: "TEXT", nullable: false),
                    Role = table.Column<string>(type: "TEXT", nullable: false),
                    Phone = table.Column<string>(type: "TEXT", nullable: true),
                    CountryCode = table.Column<string>(type: "TEXT", nullable: true),
                    CountryFlag = table.Column<string>(type: "TEXT", nullable: true),
                    Status = table.Column<string>(type: "TEXT", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "TEXT", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Users", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Products",
                columns: table => new
                {
                    Id = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    Name = table.Column<string>(type: "TEXT", nullable: false),
                    Description = table.Column<string>(type: "TEXT", nullable: false),
                    UrlImg = table.Column<string>(type: "TEXT", nullable: false),
                    Price = table.Column<decimal>(type: "TEXT", precision: 18, scale: 2, nullable: false),
                    PreviousPrice = table.Column<decimal>(type: "TEXT", precision: 18, scale: 2, nullable: true),
                    Reviews = table.Column<int>(type: "INTEGER", nullable: false),
                    IsActive = table.Column<bool>(type: "INTEGER", nullable: false),
                    CategoryId = table.Column<int>(type: "INTEGER", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Products", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Products_Categories_CategoryId",
                        column: x => x.CategoryId,
                        principalTable: "Categories",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "Orders",
                columns: table => new
                {
                    Id = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    Status = table.Column<string>(type: "TEXT", nullable: false),
                    Total = table.Column<decimal>(type: "TEXT", precision: 18, scale: 2, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "TEXT", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "TEXT", nullable: false),
                    UserId = table.Column<int>(type: "INTEGER", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Orders", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Orders_Users_UserId",
                        column: x => x.UserId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "OrderItems",
                columns: table => new
                {
                    Id = table.Column<int>(type: "INTEGER", nullable: false)
                        .Annotation("Sqlite:Autoincrement", true),
                    Quantity = table.Column<int>(type: "INTEGER", nullable: false),
                    Price = table.Column<decimal>(type: "TEXT", precision: 18, scale: 2, nullable: false),
                    OrderId = table.Column<int>(type: "INTEGER", nullable: false),
                    ProductId = table.Column<int>(type: "INTEGER", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_OrderItems", x => x.Id);
                    table.ForeignKey(
                        name: "FK_OrderItems_Orders_OrderId",
                        column: x => x.OrderId,
                        principalTable: "Orders",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_OrderItems_Products_ProductId",
                        column: x => x.ProductId,
                        principalTable: "Products",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.InsertData(
                table: "Categories",
                columns: new[] { "Id", "Description", "Icon", "Name" },
                values: new object[,]
                {
                    { 1, "Gadgets and tech devices", "⚡", "Electronics" },
                    { 2, "Clothing and apparel", "👗", "Fashion" },
                    { 3, "Jewellery and accessories", "💍", "Jewelry" },
                    { 4, "Home and garden items", "🏠", "Home & Living" }
                });

            migrationBuilder.InsertData(
                table: "Users",
                columns: new[] { "Id", "CountryCode", "CountryFlag", "CreatedAt", "Email", "Name", "PasswordHash", "Phone", "Role", "Status" },
                values: new object[,]
                {
                    { 1, "+216", "🇹🇳", new DateTime(2025, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "admin@shopverse.com", "Admin User", "$2a$11$EzaKm8efD2uylil94aCxQOqImfGiLfUzhUFrvK2lbXhvxu9AYRgoa", null, "admin", "active" },
                    { 2, "+216", "🇹🇳", new DateTime(2025, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "rabie@shopverse.com", "Rabie Baccouch", "$2a$11$f9o5eODEAjkw6HrV0kQO/e4tRbxc57qPTsq9b1MOiOYB5pf0JAQJS", "98765432", "user", "active" },
                    { 3, "+216", "🇹🇳", new DateTime(2025, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "ahmed@shopverse.com", "Ahmed Raissi", "$2a$11$CkHq9AhkOf9FCxvEF8OKce.JU66i4R9dj3vqQJAge9Jzu50U9nNcO", "71234567", "user", "active" }
                });

            migrationBuilder.InsertData(
                table: "Products",
                columns: new[] { "Id", "CategoryId", "Description", "IsActive", "Name", "PreviousPrice", "Price", "Reviews", "UrlImg" },
                values: new object[,]
                {
                    { 101, 1, "High-performance ultrabook with 16GB RAM, Intel Core i7, 512GB SSD", true, "Pro Laptop X1 Ultra", 1499.99m, 1299.99m, 214, "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600&q=85" },
                    { 102, 1, "Premium 40-hour battery life, adaptive noise cancellation, Hi-Res audio", true, "Wireless Noise-Cancelling Headphones", 299.99m, 249.99m, 98, "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=85" },
                    { 103, 2, "Italian wool blend, slim-fit cut, single button, notch lapel", true, "Slim-Fit Premium Blazer", 220.00m, 189.99m, 45, "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&q=85" },
                    { 104, 3, "Delicate 18K gold plated chain, minimalist teardrop pendant, hypoallergenic", true, "18K Gold Pendant Necklace", null, 89.99m, 76, "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&q=85" },
                    { 105, 1, "Ultra-wide color gamut, 144Hz refresh rate, USB-C 90W charging", true, "Smart 4K OLED Monitor 27\"", 749.99m, 599.99m, 156, "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=600&q=85" },
                    { 106, 1, "Cherry MX switches, per-key RGB, aluminum frame, USB passthrough", true, "Mechanical Gaming Keyboard", null, 129.99m, 87, "https://images.unsplash.com/photo-1601445638532-1d0de48b47ff?w=600&q=85" },
                    { 107, 1, "Bluetooth 5.0, 90-day battery life, 6 programmable buttons, quiet click", true, "Wireless Ergonomic Mouse", 99.99m, 79.99m, 203, "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=600&q=85" },
                    { 108, 1, "4K HDMI, SD card reader, 100W PD, Gigabit Ethernet, 3x USB 3.0", true, "USB-C Hub 10-in-1", 69.99m, 49.99m, 312, "https://images.unsplash.com/photo-1625842268584-8f3296236761?w=600&q=85" },
                    { 109, 1, "NVMe speeds up to 1050 MB/s, USB-C, shock & water resistant", true, "Portable SSD 1TB", 119.99m, 89.99m, 445, "https://images.unsplash.com/photo-1597138804456-e7dca7f59d54?w=600&q=85" },
                    { 110, 2, "Stone-washed 100% cotton, oversized fit, chest pockets", true, "Classic Denim Jacket", null, 79.99m, 67, "https://images.unsplash.com/photo-1551537482-f2075a1d41f2?w=600&q=85" },
                    { 111, 2, "Premium Pima cotton, crew neck, pre-shrunk, tagless", true, "Essential White T-Shirt 3-Pack", 44.99m, 34.99m, 523, "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=85" },
                    { 112, 2, "Breathable chiffon fabric, adjustable straps, midi length", true, "Women's Floral Summer Dress", 74.99m, 54.99m, 189, "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=600&q=85" },
                    { 113, 2, "Waterproof 3-layer shell, packable, reflective details", true, "Women's Rain Jacket", 129.99m, 99.99m, 92, "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=600&q=85" },
                    { 114, 3, "0.5 carat total weight, SI1 clarity, H color, 14K white gold setting", true, "Diamond Stud Earrings", 449.99m, 349.99m, 134, "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600&q=85" },
                    { 115, 3, "Set of 3, rose gold plated brass, adjustable, stackable design", true, "Rose Gold Bangle Set", 64.99m, 49.99m, 58, "https://images.unsplash.com/photo-1573408301185-9519f94be0b4?w=600&q=85" },
                    { 116, 3, "925 sterling silver, lobster clasp, 7.5 inch length, Italian craftsmanship", true, "Silver Chain Bracelet", null, 69.99m, 203, "https://images.unsplash.com/photo-1611085583191-a3b181a88401?w=600&q=85" },
                    { 117, 4, "3-pack, lavender, vanilla & cedar, 40-hour burn time each, hand-poured", true, "Scented Soy Candle Set", 44.99m, 34.99m, 287, "https://images.unsplash.com/photo-1603006905003-be475563bc59?w=600&q=85" },
                    { 118, 4, "Set of 3 sizes, sustainably sourced bamboo, juice groove, easy-grip handle", true, "Bamboo Cutting Board Set", 39.99m, 29.99m, 412, "https://images.unsplash.com/photo-1584990347449-a2d4ef45c2b7?w=600&q=85" },
                    { 119, 4, "WiFi controlled, 16 million colors, music sync, app & voice compatible", true, "Smart LED Strip Lights 5m", null, 24.99m, 634, "https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=600&q=85" },
                    { 120, 4, "Set of 4 minimalist matte white pots with bamboo saucers, drainage holes", true, "Ceramic Plant Pot Set", 54.99m, 42.99m, 156, "https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=600&q=85" },
                    { 121, 1, "6.7\" Super AMOLED, 200MP camera, 5000mAh battery, 5G ready", true, "Smartphone Pro Max 15", 1199.99m, 999.99m, 892, "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&q=85" },
                    { 122, 1, "ANC, 30hr total battery, IPX5 waterproof, spatial audio", true, "True Wireless Earbuds", 199.99m, 149.99m, 567, "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600&q=85" },
                    { 123, 1, "Health tracking, GPS, AMOLED always-on display, 7-day battery life", true, "Smart Watch Series 9", 379.99m, 299.99m, 743, "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=85" },
                    { 124, 1, "Waterproof 10m, 4K/60fps, HyperSmooth stabilization, voice control", true, "4K Action Camera", null, 349.99m, 328, "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=600&q=85" },
                    { 125, 1, "15W fast charge, Qi compatible, LED indicator, non-slip base", true, "Wireless Charging Pad", 59.99m, 39.99m, 214, "https://images.unsplash.com/photo-1591488320449-011701bb6704?w=600&q=85" },
                    { 126, 2, "Stretch twill fabric, slim-tapered fit, 5-pocket styling, machine washable", true, "Men's Chino Pants", 89.99m, 69.99m, 156, "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=600&q=85" },
                    { 127, 4, "1L borosilicate glass, stainless steel plunger, heat-resistant handle", true, "French Press Coffee Maker", 59.99m, 44.99m, 398, "https://images.unsplash.com/photo-1545665225-b23b99e4d45e?w=600&q=85" },
                    { 128, 4, "Non-slip natural rubber, 6mm thickness, alignment lines, carry strap", true, "Yoga Mat Premium", 99.99m, 79.99m, 521, "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=600&q=85" }
                });

            migrationBuilder.CreateIndex(
                name: "IX_OrderItems_OrderId",
                table: "OrderItems",
                column: "OrderId");

            migrationBuilder.CreateIndex(
                name: "IX_OrderItems_ProductId",
                table: "OrderItems",
                column: "ProductId");

            migrationBuilder.CreateIndex(
                name: "IX_Orders_UserId",
                table: "Orders",
                column: "UserId");

            migrationBuilder.CreateIndex(
                name: "IX_Products_CategoryId",
                table: "Products",
                column: "CategoryId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "OrderItems");

            migrationBuilder.DropTable(
                name: "Orders");

            migrationBuilder.DropTable(
                name: "Products");

            migrationBuilder.DropTable(
                name: "Users");

            migrationBuilder.DropTable(
                name: "Categories");
        }
    }
}
