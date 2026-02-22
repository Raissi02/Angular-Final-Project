using System.Security.Claims;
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
public class OrdersController : ControllerBase
{
    private readonly AppDbContext _db;
    public OrdersController(AppDbContext db) => _db = db;

    private int CurrentUserId =>
        int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
    private bool IsAdmin =>
        User.IsInRole("admin");

    /// <summary>Get orders. Admins see all; users see their own.</summary>
    [HttpGet]
    public async Task<ActionResult<List<OrderDto>>> GetAll()
    {
        var query = _db.Orders
            .Include(o => o.User)
            .Include(o => o.Items).ThenInclude(i => i.Product)
            .AsQueryable();

        if (!IsAdmin)
            query = query.Where(o => o.UserId == CurrentUserId);

        var orders = await query.OrderByDescending(o => o.CreatedAt).ToListAsync();
        return Ok(orders.Select(ToDto).ToList());
    }

    /// <summary>Get a single order by ID.</summary>
    [HttpGet("{id:int}")]
    public async Task<ActionResult<OrderDto>> GetById(int id)
    {
        var order = await _db.Orders
            .Include(o => o.User)
            .Include(o => o.Items).ThenInclude(i => i.Product)
            .FirstOrDefaultAsync(o => o.Id == id);

        if (order is null) return NotFound(new MessageResponse($"Order {id} not found."));
        if (!IsAdmin && order.UserId != CurrentUserId)
            return Forbid();

        return Ok(ToDto(order));
    }

    /// <summary>Create a new order for the current user.</summary>
    [HttpPost]
    public async Task<ActionResult<OrderDto>> Create([FromBody] CreateOrderRequest req)
    {
        if (!req.Items.Any())
            return BadRequest(new MessageResponse("Order must contain at least one item."));

        var order = new Order
        {
            UserId = CurrentUserId,
            Status = "pending",
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow,
        };

        foreach (var item in req.Items)
        {
            if (!await _db.Products.AnyAsync(p => p.Id == item.ProductId && p.IsActive))
                return BadRequest(new MessageResponse($"Product {item.ProductId} not found or inactive."));

            order.Items.Add(new OrderItem
            {
                ProductId = item.ProductId,
                Quantity = item.Quantity,
                Price = item.Price,
            });
        }

        order.Total = order.Items.Sum(i => i.Price * i.Quantity);

        _db.Orders.Add(order);
        await _db.SaveChangesAsync();

        // Reload with navigation
        var saved = await _db.Orders
            .Include(o => o.User)
            .Include(o => o.Items).ThenInclude(i => i.Product)
            .FirstAsync(o => o.Id == order.Id);

        return CreatedAtAction(nameof(GetById), new { id = saved.Id }, ToDto(saved));
    }

    /// <summary>Update order status. Admin updates any order; user can only cancel their own pending order.</summary>
    [HttpPatch("{id:int}/status")]
    public async Task<ActionResult<OrderDto>> UpdateStatus(int id, [FromBody] UpdateOrderStatusRequest req)
    {
        var validStatuses = new[] { "pending", "proceeding", "delivered", "cancelled" };
        if (!validStatuses.Contains(req.Status))
            return BadRequest(new MessageResponse($"Invalid status. Must be one of: {string.Join(", ", validStatuses)}"));

        var order = await _db.Orders
            .Include(o => o.User)
            .Include(o => o.Items).ThenInclude(i => i.Product)
            .FirstOrDefaultAsync(o => o.Id == id);

        if (order is null) return NotFound(new MessageResponse($"Order {id} not found."));

        if (!IsAdmin)
        {
            if (order.UserId != CurrentUserId) return Forbid();
            // Regular users can only cancel their own pending orders
            if (req.Status != "cancelled")
                return Forbid();
            if (order.Status != "pending")
                return BadRequest(new MessageResponse("Only pending orders can be cancelled."));
        }

        order.Status = req.Status;
        order.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        return Ok(ToDto(order));
    }

    /// <summary>Delete an order. Admin only.</summary>
    [HttpDelete("{id:int}")]
    [Authorize(Roles = "admin")]
    public async Task<ActionResult> Delete(int id)
    {
        var order = await _db.Orders.FindAsync(id);
        if (order is null) return NotFound(new MessageResponse($"Order {id} not found."));

        _db.Orders.Remove(order);
        await _db.SaveChangesAsync();
        return Ok(new MessageResponse($"Order {id} deleted."));
    }

    private static OrderDto ToDto(Order o) => new(
        o.Id, o.UserId, o.User?.Name ?? "", o.User?.Email ?? "",
        o.Status, o.Total, o.CreatedAt, o.UpdatedAt,
        o.Items.Select(i => new OrderItemDto(
            i.Id, i.ProductId,
            i.Product?.Name ?? "", i.Product?.UrlImg ?? "",
            i.Quantity, i.Price
        )).ToList()
    );
}
