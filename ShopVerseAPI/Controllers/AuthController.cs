using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ShopVerseAPI.Data;
using ShopVerseAPI.DTOs;
using ShopVerseAPI.Models;
using ShopVerseAPI.Services;

namespace ShopVerseAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly JwtService _jwt;

    public AuthController(AppDbContext db, JwtService jwt)
    {
        _db = db;
        _jwt = jwt;
    }

    /// <summary>Login with email and password. Returns JWT token.</summary>
    [HttpPost("login")]
    public async Task<ActionResult<AuthResponse>> Login([FromBody] LoginRequest req)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Email == req.Email);
        if (user is null || !BCrypt.Net.BCrypt.Verify(req.Password, user.PasswordHash))
            return Unauthorized(new MessageResponse("Invalid email or password."));

        if (user.Status == "suspended")
            return Unauthorized(new MessageResponse("This account has been suspended."));

        var token = _jwt.GenerateToken(user);
        return Ok(ToResponse(user, token));
    }

    /// <summary>Register a new user account.</summary>
    [HttpPost("register")]
    public async Task<ActionResult<AuthResponse>> Register([FromBody] RegisterRequest req)
    {
        if (await _db.Users.AnyAsync(u => u.Email == req.Email))
            return Conflict(new MessageResponse("An account with this email already exists."));

        var user = new User
        {
            Name = req.Name,
            Email = req.Email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(req.Password),
            Phone = req.Phone,
            CountryCode = req.CountryCode,
            CountryFlag = req.CountryFlag,
            Role = "user",
            Status = "active",
            CreatedAt = DateTime.UtcNow,
        };
        _db.Users.Add(user);
        await _db.SaveChangesAsync();

        var token = _jwt.GenerateToken(user);
        return CreatedAtAction(nameof(Login), ToResponse(user, token));
    }

    private static AuthResponse ToResponse(User u, string token) => new(
        u.Id, u.Name, u.Email, u.Role,
        u.Phone, u.CountryCode, u.CountryFlag, u.Status, token
    );
}
