using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PortfolioService.Data;
using PortfolioService.Models;
using PortfolioService.Services;

namespace PortfolioService.Controllers;

[ApiController]
[Route("api/portfolio")]
[Authorize(Roles = "admin")]
public sealed class PortfolioController : ControllerBase
{
    private readonly PortfolioDbContext _db;
    private readonly IStockCatalogClient _stocks;

    public PortfolioController(
        PortfolioDbContext db,
        IStockCatalogClient stocks)
    {
        _db = db;
        _stocks = stocks;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<PortfolioEntry>>> GetPortfolio(
        [FromQuery] string? portfolioType)
    {
        var query = _db.PortfolioEntries.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(portfolioType))
        {
            var normalizedPortfolioType = NormalizePortfolioType(portfolioType);
            query = query.Where(entry => entry.PortfolioType == normalizedPortfolioType);
        }

        var entries = await query
            .OrderBy(entry => entry.PurchaseDate)
            .ToListAsync();

        await EnrichEntries(entries);
        return Ok(entries);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<PortfolioEntry>> GetPortfolioEntry(int id)
    {
        var entry = await _db.PortfolioEntries.FindAsync(id);
        if (entry is null)
        {
            return NotFound();
        }

        entry.Stock = await _stocks.GetStockAsync(entry.StockId);
        return Ok(entry);
    }

    [HttpGet("near-target")]
    public async Task<ActionResult<IEnumerable<PortfolioEntry>>> GetNearTarget()
    {
        var threshold = DateTime.UtcNow.AddDays(30);
        var entries = await _db.PortfolioEntries
            .AsNoTracking()
            .Where(entry =>
                entry.TargetDate.HasValue &&
                entry.TargetDate.Value <= threshold)
            .OrderBy(entry => entry.TargetDate)
            .ToListAsync();

        await EnrichEntries(entries);
        return Ok(entries);
    }

    [HttpPost]
    public async Task<ActionResult<PortfolioEntry>> CreatePortfolioEntry(
        [FromBody] PortfolioEntry entry)
    {
        entry.Id = 0;

        if (string.IsNullOrWhiteSpace(entry.Type) ||
            entry.Quantity <= 0 ||
            entry.PurchasePrice <= 0 ||
            entry.PurchaseDate == default)
        {
            return BadRequest(
                "Quantity, purchase price, purchase date, and transaction type are invalid.");
        }

        entry.Type = entry.Type.Trim().ToLowerInvariant();
        if (entry.Type != "buy" && entry.Type != "sell")
        {
            return BadRequest("Transaction type must be 'buy' or 'sell'.");
        }

        entry.PortfolioType = NormalizePortfolioType(entry.PortfolioType);
        entry.ExpectedReturnPercentage = entry.Type == "buy"
            ? entry.ExpectedReturnPercentage
            : 0;

        var stock = await _stocks.GetStockAsync(entry.StockId);
        if (stock is null)
        {
            return NotFound($"Stock {entry.StockId} was not found.");
        }

        if (entry.Type == "sell")
        {
            var ownedQuantity = await GetOwnedQuantity(
                entry.StockId,
                entry.PortfolioType);
            if (ownedQuantity < entry.Quantity)
            {
                return BadRequest(
                    $"Cannot sell {entry.Quantity} shares. Only {ownedQuantity} are owned.");
            }
        }

        entry.Stock = stock;
        _db.PortfolioEntries.Add(entry);
        await _db.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetPortfolioEntry),
            new { id = entry.Id },
            entry);
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<PortfolioEntry>> UpdatePortfolioEntry(
        int id,
        [FromBody] PortfolioEntry entry)
    {
        if (id != entry.Id)
        {
            return BadRequest("The route id and portfolio entry id must match.");
        }

        if (!await _db.PortfolioEntries.AnyAsync(candidate => candidate.Id == id))
        {
            return NotFound();
        }

        if (string.IsNullOrWhiteSpace(entry.Type))
        {
            return BadRequest("Transaction type is required.");
        }

        entry.Type = entry.Type.Trim().ToLowerInvariant();
        if (entry.Type != "buy" && entry.Type != "sell")
        {
            return BadRequest("Transaction type must be 'buy' or 'sell'.");
        }

        entry.PortfolioType = NormalizePortfolioType(entry.PortfolioType);

        var stock = await _stocks.GetStockAsync(entry.StockId);
        if (stock is null)
        {
            return NotFound($"Stock {entry.StockId} was not found.");
        }

        entry.Stock = null;
        _db.Entry(entry).State = EntityState.Modified;
        await _db.SaveChangesAsync();

        entry.Stock = stock;
        return Ok(entry);
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> DeletePortfolioEntry(int id)
    {
        var entry = await _db.PortfolioEntries.FindAsync(id);
        if (entry is null)
        {
            return NotFound();
        }

        _db.PortfolioEntries.Remove(entry);
        await _db.SaveChangesAsync();
        return NoContent();
    }

    [HttpPut("stock/{stockId:int}/target")]
    public async Task<IActionResult> UpdateStockTarget(
        int stockId,
        [FromBody] UpdateStockTargetRequest request)
    {
        var portfolioType = NormalizePortfolioType(request.PortfolioType);
        var entries = await _db.PortfolioEntries
            .Where(entry =>
                entry.StockId == stockId &&
                entry.PortfolioType == portfolioType)
            .ToListAsync();

        if (entries.Count == 0)
        {
            return NotFound();
        }

        foreach (var entry in entries)
        {
            entry.TargetPrice = request.TargetPrice;
            entry.TargetDate = request.TargetDate;
        }

        await _db.SaveChangesAsync();
        return NoContent();
    }

    private async Task<int> GetOwnedQuantity(
        int stockId,
        string portfolioType)
    {
        var entries = await _db.PortfolioEntries
            .AsNoTracking()
            .Where(entry =>
                entry.StockId == stockId &&
                entry.PortfolioType == portfolioType)
            .ToListAsync();

        return entries.Sum(entry =>
            entry.Type == "buy" ? entry.Quantity : -entry.Quantity);
    }

    private async Task EnrichEntries(List<PortfolioEntry> entries)
    {
        await Task.WhenAll(entries.Select(async entry =>
        {
            entry.Stock = await _stocks.GetStockAsync(entry.StockId);
        }));
    }

    private static string NormalizePortfolioType(string? portfolioType)
    {
        var normalized = portfolioType?.Trim().ToLowerInvariant();
        return normalized switch
        {
            "short_term" => "short_term",
            "long_term" => "long_term",
            _ => "long_term"
        };
    }
}

public sealed class UpdateStockTargetRequest
{
    public decimal TargetPrice { get; set; }
    public DateTime TargetDate { get; set; }
    public string PortfolioType { get; set; } = "long_term";
}
