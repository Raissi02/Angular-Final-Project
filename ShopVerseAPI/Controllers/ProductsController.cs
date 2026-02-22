using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ShopVerseAPI.Data;
using ShopVerseAPI.DTOs;
using ShopVerseAPI.Models;

namespace ShopVerseAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ProductsController : ControllerBase
{
    private readonly AppDbContext _db;
    public ProductsController(AppDbContext db) => _db = db;

    /// <summary>Get all active products with category info. Supports search, category filter and pagination.</summary>
    [HttpGet]
    [AllowAnonymous]
    public async Task<ActionResult<PaginatedResponse<ProductDto>>> GetAll(
        [FromQuery] string? search,
        [FromQuery] int? categoryId,
        [FromQuery] decimal? minPrice,
        [FromQuery] decimal? maxPrice,
        [FromQuery] string? sortBy,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 50)
    {
        var query = _db.Products
            .Include(p => p.Category)
            .Where(p => p.IsActive)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
            query = query.Where(p => p.Name.Contains(search) || p.Description.Contains(search));

        if (categoryId.HasValue)
            query = query.Where(p => p.CategoryId == categoryId);

        if (minPrice.HasValue)
            query = query.Where(p => p.Price >= minPrice);

        if (maxPrice.HasValue)
            query = query.Where(p => p.Price <= maxPrice);

        query = sortBy switch
        {
            "price-asc"   => query.OrderBy(p => p.Price),
            "price-desc"  => query.OrderByDescending(p => p.Price),
            "alpha-asc"   => query.OrderBy(p => p.Name),
            "alpha-desc"  => query.OrderByDescending(p => p.Name),
            _             => query.OrderBy(p => p.Id),
        };

        var total = await query.CountAsync();
        var items = await query.Skip((page - 1) * pageSize).Take(pageSize)
            .Select(p => ToDto(p)).ToListAsync();

        return Ok(new PaginatedResponse<ProductDto>(items, total, page, pageSize));
    }

    /// <summary>Get a single product by ID.</summary>
    [HttpGet("{id:int}")]
    [AllowAnonymous]
    public async Task<ActionResult<ProductDto>> GetById(int id)
    {
        var p = await _db.Products.Include(p => p.Category).FirstOrDefaultAsync(p => p.Id == id);
        return p is null ? NotFound(new MessageResponse($"Product {id} not found.")) : Ok(ToDto(p));
    }

    /// <summary>Create a new product. Admin only.</summary>
    [HttpPost]
    [Authorize(Roles = "admin")]
    public async Task<ActionResult<ProductDto>> Create([FromBody] CreateProductRequest req)
    {
        if (!await _db.Categories.AnyAsync(c => c.Id == req.CategoryId))
            return BadRequest(new MessageResponse("Invalid category ID."));

        var product = new Product
        {
            Name = req.Name, Description = req.Description,
            UrlImg = req.UrlImg, Price = req.Price,
            PreviousPrice = req.PreviousPrice, Reviews = req.Reviews,
            CategoryId = req.CategoryId, IsActive = true,
        };
        _db.Products.Add(product);
        await _db.SaveChangesAsync();
        await _db.Entry(product).Reference(p => p.Category).LoadAsync();

        return CreatedAtAction(nameof(GetById), new { id = product.Id }, ToDto(product));
    }

    /// <summary>Update an existing product. Admin only.</summary>
    [HttpPut("{id:int}")]
    [Authorize(Roles = "admin")]
    public async Task<ActionResult<ProductDto>> Update(int id, [FromBody] UpdateProductRequest req)
    {
        var product = await _db.Products.Include(p => p.Category).FirstOrDefaultAsync(p => p.Id == id);
        if (product is null) return NotFound(new MessageResponse($"Product {id} not found."));

        if (!await _db.Categories.AnyAsync(c => c.Id == req.CategoryId))
            return BadRequest(new MessageResponse("Invalid category ID."));

        product.Name = req.Name;
        product.Description = req.Description;
        product.UrlImg = req.UrlImg;
        product.Price = req.Price;
        product.PreviousPrice = req.PreviousPrice;
        product.Reviews = req.Reviews;
        product.CategoryId = req.CategoryId;
        product.IsActive = req.IsActive;

        await _db.SaveChangesAsync();
        await _db.Entry(product).Reference(p => p.Category).LoadAsync();
        return Ok(ToDto(product));
    }

    /// <summary>Soft-delete a product (sets IsActive = false). Admin only.</summary>
    [HttpDelete("{id:int}")]
    [Authorize(Roles = "admin")]
    public async Task<ActionResult> Delete(int id)
    {
        var product = await _db.Products.FindAsync(id);
        if (product is null) return NotFound(new MessageResponse($"Product {id} not found."));

        product.IsActive = false; // soft delete — preserves order history
        await _db.SaveChangesAsync();
        return Ok(new MessageResponse($"Product {id} deleted."));
    }

    private static ProductDto ToDto(Product p) => new(
        p.Id, p.Name, p.Description, p.UrlImg,
        p.Price, p.PreviousPrice, p.Reviews, p.IsActive,
        p.CategoryId, p.Category?.Name ?? "", p.Category?.Icon ?? ""
    );
}
