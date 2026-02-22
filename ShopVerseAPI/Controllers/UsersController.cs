using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ShopVerseAPI.Data;
using ShopVerseAPI.DTOs;
using ShopVerseAPI.Models;
using BCrypt.Net;

namespace ShopVerseAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "admin")]
public class UsersController : ControllerBase
{
    private readonly AppDbContext _db;
    public UsersController(AppDbContext db) => _db = db;

    /// <summary>Get all users. Admin only.</summary>
    [HttpGet]
    public async Task<ActionResult<List<UserDto>>> GetAll()
    {
        var users = await _db.Users
            .Select(u => new UserDto(u.Id, u.Name, u.Email, u.Role,
                u.Phone, u.CountryCode, u.CountryFlag, u.Status, u.CreatedAt))
            .ToListAsync();
        return Ok(users);
    }

    /// <summary>Get user by ID. Admin only.</summary>
    [HttpGet("{id:int}")]
    public async Task<ActionResult<UserDto>> GetById(int id)
    {
        var u = await _db.Users.FindAsync(id);
        return u is null
            ? NotFound(new MessageResponse($"User {id} not found."))
            : Ok(new UserDto(u.Id, u.Name, u.Email, u.Role,
                u.Phone, u.CountryCode, u.CountryFlag, u.Status, u.CreatedAt));
    }

    /// <summary>Create a new user. Admin only.</summary>
    [HttpPost]
    public async Task<ActionResult<UserDto>> Create([FromBody] CreateUserDto dto)
    {
        // Check if email already exists
        var existing = await _db.Users
            .FirstOrDefaultAsync(u => u.Email.ToLower() == dto.Email.ToLower());
        
        if (existing != null)
        {
            return BadRequest(new MessageResponse("A user with this email already exists."));
        }

        var user = new User
        {
            Name = dto.Name,
            Email = dto.Email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
            Role = dto.Role ?? "user",
            Status = "active",
            Phone = dto.Phone,
            CountryCode = dto.CountryCode ?? "+1",
            CountryFlag = dto.CountryFlag ?? "🇺🇸",
            CreatedAt = DateTime.UtcNow
        };

        _db.Users.Add(user);
        await _db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById), 
            new { id = user.Id }, 
            new UserDto(user.Id, user.Name, user.Email, user.Role,
                user.Phone, user.CountryCode, user.CountryFlag, user.Status, user.CreatedAt));
    }

    /// <summary>Update an existing user. Admin only.</summary>
    [HttpPut("{id:int}")]
    public async Task<ActionResult<UserDto>> Update(int id, [FromBody] UpdateUserDto dto)
    {
        var user = await _db.Users.FindAsync(id);
        if (user == null)
        {
            return NotFound(new MessageResponse($"User {id} not found."));
        }

        // Check if email is being changed and if it already exists
        if (user.Email.ToLower() != dto.Email.ToLower())
        {
            var existing = await _db.Users
                .FirstOrDefaultAsync(u => u.Email.ToLower() == dto.Email.ToLower() && u.Id != id);
            
            if (existing != null)
            {
                return BadRequest(new MessageResponse("A user with this email already exists."));
            }
        }

        user.Name = dto.Name;
        user.Email = dto.Email;
        user.Role = dto.Role;
        user.Phone = dto.Phone;
        user.CountryCode = dto.CountryCode;
        user.CountryFlag = dto.CountryFlag;

        // Only update password if provided
        if (!string.IsNullOrWhiteSpace(dto.Password))
        {
            user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password);
        }

        await _db.SaveChangesAsync();

        return Ok(new UserDto(user.Id, user.Name, user.Email, user.Role,
            user.Phone, user.CountryCode, user.CountryFlag, user.Status, user.CreatedAt));
    }

    /// <summary>Update user status (active / suspended). Admin only.</summary>
    [HttpPatch("{id:int}/status")]
    public async Task<ActionResult<UserDto>> UpdateStatus(int id, [FromBody] UpdateUserStatusRequest req)
    {
        var u = await _db.Users.FindAsync(id);
        if (u is null) return NotFound(new MessageResponse($"User {id} not found."));

        u.Status = req.Status;
        await _db.SaveChangesAsync();

        return Ok(new UserDto(u.Id, u.Name, u.Email, u.Role,
            u.Phone, u.CountryCode, u.CountryFlag, u.Status, u.CreatedAt));
    }

    /// <summary>Update user role. Admin only.</summary>
    [HttpPatch("{id:int}/role")]
    public async Task<ActionResult<UserDto>> UpdateRole(int id, [FromBody] UpdateUserRoleRequest req)
    {
        var u = await _db.Users.FindAsync(id);
        if (u is null) return NotFound(new MessageResponse($"User {id} not found."));

        // Prevent removing the last admin
        if (u.Role == "admin" && req.Role != "admin")
        {
            var adminCount = await _db.Users.CountAsync(u => u.Role == "admin");
            if (adminCount <= 1)
            {
                return BadRequest(new MessageResponse("Cannot remove the last admin user."));
            }
        }

        u.Role = req.Role;
        await _db.SaveChangesAsync();

        return Ok(new UserDto(u.Id, u.Name, u.Email, u.Role,
            u.Phone, u.CountryCode, u.CountryFlag, u.Status, u.CreatedAt));
    }

    /// <summary>Delete user account. Admin only.</summary>
    [HttpDelete("{id:int}")]
    public async Task<ActionResult> Delete(int id)
    {
        var u = await _db.Users
            .Include(u => u.Orders)
            .FirstOrDefaultAsync(u => u.Id == id);
            
        if (u is null) return NotFound(new MessageResponse($"User {id} not found."));

        // Prevent deleting the last admin
        if (u.Role == "admin")
        {
            var adminCount = await _db.Users.CountAsync(u => u.Role == "admin");
            if (adminCount <= 1)
            {
                return BadRequest(new MessageResponse("Cannot delete the last admin user."));
            }
        }

        // Check if user has orders - you might want to handle this differently
        if (u.Orders.Any())
        {
            // Option 1: Prevent deletion
            return BadRequest(new MessageResponse("Cannot delete user with existing orders. Consider suspending instead."));
            
            // Option 2: Allow deletion and cascade (already set in OnModelCreating)
            // Just proceed with deletion
        }

        _db.Users.Remove(u);
        await _db.SaveChangesAsync();
        return Ok(new MessageResponse($"User {id} deleted successfully."));
    }
}

// Request/Response DTOs
public record CreateUserDto(
    string Name,
    string Email,
    string Password,
    string? Role,
    string? Phone,
    string? CountryCode,
    string? CountryFlag
);

public record UpdateUserDto(
    string Name,
    string Email,
    string? Password,
    string Role,
    string? Phone,
    string CountryCode,
    string CountryFlag
);

public record UpdateUserRoleRequest(
    string Role
);