using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ShopVerseAPI.Data;
using ShopVerseAPI.DTOs;
using ShopVerseAPI.Models;

namespace ShopVerseAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CategoriesController : ControllerBase
{
    private readonly AppDbContext _db;
    public CategoriesController(AppDbContext db) => _db = db;

    /// <summary>Get all categories.</summary>
    [HttpGet]
    [AllowAnonymous]
    public async Task<ActionResult<List<CategoryDto>>> GetAll()
    {
        var cats = await _db.Categories
            .Select(c => new CategoryDto(c.Id, c.Name, c.Description, c.Icon))
            .ToListAsync();
        return Ok(cats);
    }

    /// <summary>Get category by ID.</summary>
    [HttpGet("{id:int}")]
    [AllowAnonymous]
    public async Task<ActionResult<CategoryDto>> GetById(int id)
    {
        var c = await _db.Categories.FindAsync(id);
        return c is null
            ? NotFound(new MessageResponse($"Category {id} not found."))
            : Ok(new CategoryDto(c.Id, c.Name, c.Description, c.Icon));
    }

    /// <summary>Create a new category.</summary>
    [HttpPost]
    [Authorize(Roles = "admin")] // Only admins can create categories
    public async Task<ActionResult<CategoryDto>> Create(CreateCategoryDto dto)
    {
        // Check if category with same name already exists
        var existing = await _db.Categories
            .FirstOrDefaultAsync(c => c.Name.ToLower() == dto.Name.ToLower());
        
        if (existing != null)
        {
            return BadRequest(new MessageResponse("A category with this name already exists."));
        }

        var category = new Category
        {
            Name = dto.Name,
            Description = dto.Description,
            Icon = dto.Icon ?? "📦" // Default icon if not provided
        };

        _db.Categories.Add(category);
        await _db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), 
            new { id = category.Id }, 
            new CategoryDto(category.Id, category.Name, category.Description, category.Icon));
    }

    /// <summary>Update an existing category.</summary>
    [HttpPut("{id:int}")]
    [Authorize(Roles = "admin")] // Only admins can update categories
    public async Task<IActionResult> Update(int id, UpdateCategoryDto dto)
    {
        var category = await _db.Categories.FindAsync(id);
        if (category == null)
        {
            return NotFound(new MessageResponse($"Category {id} not found."));
        }

        // Check if another category with the same name exists (excluding current one)
        var existing = await _db.Categories
            .FirstOrDefaultAsync(c => c.Name.ToLower() == dto.Name.ToLower() && c.Id != id);
        
        if (existing != null)
        {
            return BadRequest(new MessageResponse("A category with this name already exists."));
        }

        category.Name = dto.Name;
        category.Description = dto.Description;
        category.Icon = dto.Icon ?? category.Icon;

        await _db.SaveChangesAsync();

        return Ok(new CategoryDto(category.Id, category.Name, category.Description, category.Icon));
    }

    /// <summary>Delete a category.</summary>
    [HttpDelete("{id:int}")]
    [Authorize(Roles = "admin")] // Only admins can delete categories
    public async Task<IActionResult> Delete(int id)
    {
        var category = await _db.Categories
            .Include(c => c.Products)
            .FirstOrDefaultAsync(c => c.Id == id);

        if (category == null)
        {
            return NotFound(new MessageResponse($"Category {id} not found."));
        }

        // Check if category has products
        if (category.Products.Any())
        {
            return BadRequest(new MessageResponse(
                "Cannot delete category that has products. Please reassign or delete the products first."));
        }

        _db.Categories.Remove(category);
        await _db.SaveChangesAsync();

        return Ok(new MessageResponse($"Category {id} deleted successfully."));
    }
}