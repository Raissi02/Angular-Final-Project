namespace ShopVerseAPI.DTOs;

// ── Auth ─────────────────────────────────────────────────────────────────────
public record LoginRequest(string Email, string Password);

public record RegisterRequest(
    string Name,
    string Email,
    string Password,
    string? Phone,
    string? CountryCode,
    string? CountryFlag
);

public record AuthResponse(
    int Id,
    string Name,
    string Email,
    string Role,
    string? Phone,
    string? CountryCode,
    string? CountryFlag,
    string Status,
    string Token
);

// ── Category ─────────────────────────────────────────────────────────────────
public record CategoryDto(
    int Id,
    string Name,
    string Description,
    string Icon
);

public record CreateCategoryDto(
    string Name,
    string Description,
    string? Icon
);

public record UpdateCategoryDto(
    string Name,
    string Description,
    string? Icon
);


// ── Product ──────────────────────────────────────────────────────────────────
public record ProductDto(
    int Id,
    string Name,
    string Description,
    string UrlImg,
    decimal Price,
    decimal? PreviousPrice,
    int Reviews,
    bool IsActive,
    int CategoryId,
    string CategoryName,
    string CategoryIcon
);

public record CreateProductRequest(
    string Name,
    string Description,
    string UrlImg,
    decimal Price,
    decimal? PreviousPrice,
    int Reviews,
    int CategoryId
);

public record UpdateProductRequest(
    string Name,
    string Description,
    string UrlImg,
    decimal Price,
    decimal? PreviousPrice,
    int Reviews,
    int CategoryId,
    bool IsActive
);

// ── Order ────────────────────────────────────────────────────────────────────
public record OrderItemDto(
    int Id,
    int ProductId,
    string ProductName,
    string ProductImg,
    int Quantity,
    decimal Price
);

public record OrderDto(
    int Id,
    int UserId,
    string UserName,
    string UserEmail,
    string Status,
    decimal Total,
    DateTime CreatedAt,
    DateTime UpdatedAt,
    List<OrderItemDto> Items
);

public record CreateOrderItemRequest(int ProductId, int Quantity, decimal Price);
public record CreateOrderRequest(List<CreateOrderItemRequest> Items);
public record UpdateOrderStatusRequest(string Status);

// ── User (admin) ─────────────────────────────────────────────────────────────
public record UserDto(
    int Id,
    string Name,
    string Email,
    string Role,
    string? Phone,
    string? CountryCode,
    string? CountryFlag,
    string Status,
    DateTime CreatedAt
);

public record UpdateUserStatusRequest(string Status);

// ── Dashboard analytics ───────────────────────────────────────────────────────
public record DashboardStats(
    int TotalProducts,
    int TotalUsers,
    int TotalOrders,
    int PendingOrders,
    int ProceedingOrders,
    int DeliveredOrders,
    decimal TotalRevenue,
    decimal AvgOrderValue,
    List<CategoryStat> ProductsByCategory
);

public record CategoryStat(string Category, int Count, decimal Revenue);

// ── Generic ──────────────────────────────────────────────────────────────────
public record MessageResponse(string Message);
public record PaginatedResponse<T>(List<T> Data, int Total, int Page, int PageSize);
