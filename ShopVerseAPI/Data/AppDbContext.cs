using Microsoft.EntityFrameworkCore;
using ShopVerseAPI.Models;

namespace ShopVerseAPI.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<Product> Products => Set<Product>();
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<OrderItem> OrderItems => Set<OrderItem>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Product → Category (many-to-one)
        modelBuilder.Entity<Product>()
            .HasOne(p => p.Category)
            .WithMany(c => c.Products)
            .HasForeignKey(p => p.CategoryId)
            .OnDelete(DeleteBehavior.Restrict);

        // Order → User (many-to-one)
        modelBuilder.Entity<Order>()
            .HasOne(o => o.User)
            .WithMany(u => u.Orders)
            .HasForeignKey(o => o.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        // OrderItem → Order and Product
        modelBuilder.Entity<OrderItem>()
            .HasOne(i => i.Order)
            .WithMany(o => o.Items)
            .HasForeignKey(i => i.OrderId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<OrderItem>()
            .HasOne(i => i.Product)
            .WithMany(p => p.OrderItems)
            .HasForeignKey(i => i.ProductId)
            .OnDelete(DeleteBehavior.Restrict);

        // Decimal precision
        modelBuilder.Entity<Product>().Property(p => p.Price).HasPrecision(18, 2);
        modelBuilder.Entity<Product>().Property(p => p.PreviousPrice).HasPrecision(18, 2);
        modelBuilder.Entity<Order>().Property(o => o.Total).HasPrecision(18, 2);
        modelBuilder.Entity<OrderItem>().Property(i => i.Price).HasPrecision(18, 2);

        // ─── SEED DATA ──────────────────────────────────────────────────────────

        modelBuilder.Entity<Category>().HasData(
            new Category { Id = 1, Name = "Electronics",     Description = "Gadgets and tech devices", Icon = "⚡" },
            new Category { Id = 2, Name = "Fashion",         Description = "Clothing and apparel",     Icon = "👗" },
            new Category { Id = 3, Name = "Jewelry",         Description = "Jewellery and accessories",Icon = "💍" },
            new Category { Id = 4, Name = "Home & Living",   Description = "Home and garden items",    Icon = "🏠" }
        );

        modelBuilder.Entity<User>().HasData(
            new User
            {
                Id = 1, Name = "Admin User", Email = "admin@shopverse.com",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("admin123"),
                Role = "admin", Status = "active", CountryCode = "+216", CountryFlag = "🇹🇳",
                CreatedAt = new DateTime(2025, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            },
            new User
            {
                Id = 2, Name = "Rabie Baccouch", Email = "rabie@shopverse.com",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("user123"),
                Role = "user", Status = "active", CountryCode = "+216", CountryFlag = "🇹🇳",
                Phone = "98765432", CreatedAt = new DateTime(2025, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            },
            new User
            {
                Id = 3, Name = "Ahmed Raissi", Email = "ahmed@shopverse.com",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("user123"),
                Role = "user", Status = "active", CountryCode = "+216", CountryFlag = "🇹🇳",
                Phone = "71234567", CreatedAt = new DateTime(2025, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            }
        );

        modelBuilder.Entity<Product>().HasData(
            // Electronics
            new Product { Id = 101, Name = "Pro Laptop X1 Ultra",           Description = "High-performance ultrabook with 16GB RAM, Intel Core i7, 512GB SSD",          UrlImg = "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600&q=85",  Price = 1299.99m, PreviousPrice = 1499.99m, Reviews = 214, CategoryId = 1 },
            new Product { Id = 102, Name = "Wireless Noise-Cancelling Headphones", Description = "Premium 40-hour battery life, adaptive noise cancellation, Hi-Res audio", UrlImg = "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=85",  Price = 249.99m,  PreviousPrice = 299.99m,  Reviews = 98,  CategoryId = 1 },
            new Product { Id = 105, Name = "Smart 4K OLED Monitor 27\"",    Description = "Ultra-wide color gamut, 144Hz refresh rate, USB-C 90W charging",              UrlImg = "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=600&q=85",  Price = 599.99m,  PreviousPrice = 749.99m,  Reviews = 156, CategoryId = 1 },
            new Product { Id = 106, Name = "Mechanical Gaming Keyboard",     Description = "Cherry MX switches, per-key RGB, aluminum frame, USB passthrough",            UrlImg = "https://images.unsplash.com/photo-1601445638532-1d0de48b47ff?w=600&q=85",  Price = 129.99m,  PreviousPrice = null,     Reviews = 87,  CategoryId = 1 },
            new Product { Id = 107, Name = "Wireless Ergonomic Mouse",       Description = "Bluetooth 5.0, 90-day battery life, 6 programmable buttons, quiet click",    UrlImg = "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=600&q=85",  Price = 79.99m,   PreviousPrice = 99.99m,   Reviews = 203, CategoryId = 1 },
            new Product { Id = 108, Name = "USB-C Hub 10-in-1",              Description = "4K HDMI, SD card reader, 100W PD, Gigabit Ethernet, 3x USB 3.0",            UrlImg = "https://images.unsplash.com/photo-1625842268584-8f3296236761?w=600&q=85",  Price = 49.99m,   PreviousPrice = 69.99m,   Reviews = 312, CategoryId = 1 },
            new Product { Id = 109, Name = "Portable SSD 1TB",               Description = "NVMe speeds up to 1050 MB/s, USB-C, shock & water resistant",                UrlImg = "https://images.unsplash.com/photo-1597138804456-e7dca7f59d54?w=600&q=85",  Price = 89.99m,   PreviousPrice = 119.99m,  Reviews = 445, CategoryId = 1 },
            new Product { Id = 121, Name = "Smartphone Pro Max 15",          Description = "6.7\" Super AMOLED, 200MP camera, 5000mAh battery, 5G ready",               UrlImg = "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&q=85",  Price = 999.99m,  PreviousPrice = 1199.99m, Reviews = 892, CategoryId = 1 },
            new Product { Id = 122, Name = "True Wireless Earbuds",          Description = "ANC, 30hr total battery, IPX5 waterproof, spatial audio",                    UrlImg = "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600&q=85",  Price = 149.99m,  PreviousPrice = 199.99m,  Reviews = 567, CategoryId = 1 },
            new Product { Id = 123, Name = "Smart Watch Series 9",           Description = "Health tracking, GPS, AMOLED always-on display, 7-day battery life",        UrlImg = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=85",  Price = 299.99m,  PreviousPrice = 379.99m,  Reviews = 743, CategoryId = 1 },
            new Product { Id = 124, Name = "4K Action Camera",               Description = "Waterproof 10m, 4K/60fps, HyperSmooth stabilization, voice control",        UrlImg = "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=600&q=85",  Price = 349.99m,  PreviousPrice = null,     Reviews = 328, CategoryId = 1 },
            new Product { Id = 125, Name = "Wireless Charging Pad",          Description = "15W fast charge, Qi compatible, LED indicator, non-slip base",              UrlImg = "https://images.unsplash.com/photo-1591488320449-011701bb6704?w=600&q=85",  Price = 39.99m,   PreviousPrice = 59.99m,   Reviews = 214, CategoryId = 1 },
            // Fashion
            new Product { Id = 103, Name = "Slim-Fit Premium Blazer",        Description = "Italian wool blend, slim-fit cut, single button, notch lapel",              UrlImg = "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&q=85",  Price = 189.99m,  PreviousPrice = 220.00m,  Reviews = 45,  CategoryId = 2 },
            new Product { Id = 110, Name = "Classic Denim Jacket",           Description = "Stone-washed 100% cotton, oversized fit, chest pockets",                    UrlImg = "https://images.unsplash.com/photo-1551537482-f2075a1d41f2?w=600&q=85",  Price = 79.99m,   PreviousPrice = null,     Reviews = 67,  CategoryId = 2 },
            new Product { Id = 111, Name = "Essential White T-Shirt 3-Pack", Description = "Premium Pima cotton, crew neck, pre-shrunk, tagless",                       UrlImg = "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=85",  Price = 34.99m,   PreviousPrice = 44.99m,   Reviews = 523, CategoryId = 2 },
            new Product { Id = 112, Name = "Women's Floral Summer Dress",    Description = "Breathable chiffon fabric, adjustable straps, midi length",                 UrlImg = "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=600&q=85",  Price = 54.99m,   PreviousPrice = 74.99m,   Reviews = 189, CategoryId = 2 },
            new Product { Id = 113, Name = "Women's Rain Jacket",            Description = "Waterproof 3-layer shell, packable, reflective details",                    UrlImg = "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=600&q=85",  Price = 99.99m,   PreviousPrice = 129.99m,  Reviews = 92,  CategoryId = 2 },
            new Product { Id = 126, Name = "Men's Chino Pants",              Description = "Stretch twill fabric, slim-tapered fit, 5-pocket styling, machine washable",UrlImg = "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=600&q=85",  Price = 69.99m,   PreviousPrice = 89.99m,   Reviews = 156, CategoryId = 2 },
            // Jewelry
            new Product { Id = 104, Name = "18K Gold Pendant Necklace",      Description = "Delicate 18K gold plated chain, minimalist teardrop pendant, hypoallergenic",UrlImg = "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&q=85", Price = 89.99m,   PreviousPrice = null,     Reviews = 76,  CategoryId = 3 },
            new Product { Id = 114, Name = "Diamond Stud Earrings",          Description = "0.5 carat total weight, SI1 clarity, H color, 14K white gold setting",     UrlImg = "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600&q=85",  Price = 349.99m,  PreviousPrice = 449.99m,  Reviews = 134, CategoryId = 3 },
            new Product { Id = 115, Name = "Rose Gold Bangle Set",           Description = "Set of 3, rose gold plated brass, adjustable, stackable design",            UrlImg = "https://images.unsplash.com/photo-1573408301185-9519f94be0b4?w=600&q=85",  Price = 49.99m,   PreviousPrice = 64.99m,   Reviews = 58,  CategoryId = 3 },
            new Product { Id = 116, Name = "Silver Chain Bracelet",          Description = "925 sterling silver, lobster clasp, 7.5 inch length, Italian craftsmanship",UrlImg = "https://images.unsplash.com/photo-1611085583191-a3b181a88401?w=600&q=85",  Price = 69.99m,   PreviousPrice = null,     Reviews = 203, CategoryId = 3 },
            // Home & Living
            new Product { Id = 117, Name = "Scented Soy Candle Set",         Description = "3-pack, lavender, vanilla & cedar, 40-hour burn time each, hand-poured",   UrlImg = "https://images.unsplash.com/photo-1603006905003-be475563bc59?w=600&q=85",  Price = 34.99m,   PreviousPrice = 44.99m,   Reviews = 287, CategoryId = 4 },
            new Product { Id = 118, Name = "Bamboo Cutting Board Set",       Description = "Set of 3 sizes, sustainably sourced bamboo, juice groove, easy-grip handle",UrlImg = "https://images.unsplash.com/photo-1584990347449-a2d4ef45c2b7?w=600&q=85",  Price = 29.99m,   PreviousPrice = 39.99m,   Reviews = 412, CategoryId = 4 },
            new Product { Id = 119, Name = "Smart LED Strip Lights 5m",      Description = "WiFi controlled, 16 million colors, music sync, app & voice compatible",    UrlImg = "https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=600&q=85",  Price = 24.99m,   PreviousPrice = null,     Reviews = 634, CategoryId = 4 },
            new Product { Id = 120, Name = "Ceramic Plant Pot Set",          Description = "Set of 4 minimalist matte white pots with bamboo saucers, drainage holes",  UrlImg = "https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=600&q=85",  Price = 42.99m,   PreviousPrice = 54.99m,   Reviews = 156, CategoryId = 4 },
            new Product { Id = 127, Name = "French Press Coffee Maker",      Description = "1L borosilicate glass, stainless steel plunger, heat-resistant handle",     UrlImg = "https://images.unsplash.com/photo-1545665225-b23b99e4d45e?w=600&q=85",  Price = 44.99m,   PreviousPrice = 59.99m,   Reviews = 398, CategoryId = 4 },
            new Product { Id = 128, Name = "Yoga Mat Premium",               Description = "Non-slip natural rubber, 6mm thickness, alignment lines, carry strap",     UrlImg = "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=600&q=85",  Price = 79.99m,   PreviousPrice = 99.99m,   Reviews = 521, CategoryId = 4 }
        );
    }
}
