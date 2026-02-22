namespace ShopVerseAPI.Models;

public class Order
{
    public int Id { get; set; }
    public string Status { get; set; } = "pending"; // pending | proceeding | delivered | cancelled
    public decimal Total { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // FK → User
    public int UserId { get; set; }
    public User User { get; set; } = null!;

    // Navigation
    public ICollection<OrderItem> Items { get; set; } = new List<OrderItem>();
}

public class OrderItem
{
    public int Id { get; set; }
    public int Quantity { get; set; }
    public decimal Price { get; set; }

    // FK → Order
    public int OrderId { get; set; }
    public Order Order { get; set; } = null!;

    // FK → Product
    public int ProductId { get; set; }
    public Product Product { get; set; } = null!;
}
