using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PortfolioService.Data;
using PortfolioService.Models;
using PortfolioService.Services;

namespace PortfolioService.Controllers;

[ApiController]
[Route("api/soldshares")]
[Authorize(Roles = "admin")]
public sealed class SoldSharesController : ControllerBase
{
    private readonly PortfolioDbContext _db;
    private readonly IStockCatalogClient _stocks;

    public SoldSharesController(
        PortfolioDbContext db,
        IStockCatalogClient stocks)
    {
        _db = db;
        _stocks = stocks;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<SoldShare>>> GetSoldShares()
    {
        var shares = await _db.SoldShares
            .AsNoTracking()
            .OrderByDescending(share => share.SellDate)
            .ToListAsync();

        await EnrichShares(shares);
        return Ok(shares);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<SoldShare>> GetSoldShare(int id)
    {
        var share = await _db.SoldShares.FindAsync(id);
        if (share is null)
        {
            return NotFound();
        }

        share.Stock = await _stocks.GetStockAsync(share.StockId);
        return Ok(share);
    }

    [HttpGet("profit-loss")]
    public async Task<ActionResult<ProfitLossReport>> GetProfitLossReport()
    {
        var shares = await _db.SoldShares
            .AsNoTracking()
            .ToListAsync();

        return Ok(new ProfitLossReport
        {
            TotalProfitLoss = shares.Sum(share => share.ProfitOrLoss),
            ProfitableTrades = shares.Count(share => share.ProfitOrLoss > 0),
            LossTrades = shares.Count(share => share.ProfitOrLoss < 0),
            TotalTrades = shares.Count
        });
    }

    [HttpPost]
    public async Task<ActionResult<SoldShare>> CreateSoldShare(
        [FromBody] SoldShare share)
    {
        share.Id = 0;

        if (share.Quantity <= 0 ||
            share.PurchasePrice <= 0 ||
            share.SellPrice <= 0)
        {
            return BadRequest("Quantity and prices must be greater than zero.");
        }

        var stock = await _stocks.GetStockAsync(share.StockId);
        if (stock is null)
        {
            return NotFound($"Stock {share.StockId} was not found.");
        }

        share.ProfitOrLoss =
            (share.SellPrice - share.PurchasePrice) * share.Quantity;
        share.Stock = stock;

        _db.SoldShares.Add(share);
        await _db.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetSoldShare),
            new { id = share.Id },
            share);
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<SoldShare>> UpdateSoldShare(
        int id,
        [FromBody] SoldShare share)
    {
        if (id != share.Id)
        {
            return BadRequest("The route id and sold share id must match.");
        }

        if (!await _db.SoldShares.AnyAsync(candidate => candidate.Id == id))
        {
            return NotFound();
        }

        share.ProfitOrLoss =
            (share.SellPrice - share.PurchasePrice) * share.Quantity;
        share.Stock = null;

        _db.Entry(share).State = EntityState.Modified;
        await _db.SaveChangesAsync();

        share.Stock = await _stocks.GetStockAsync(share.StockId);
        return Ok(share);
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> DeleteSoldShare(int id)
    {
        var share = await _db.SoldShares.FindAsync(id);
        if (share is null)
        {
            return NotFound();
        }

        _db.SoldShares.Remove(share);
        await _db.SaveChangesAsync();
        return NoContent();
    }

    private async Task EnrichShares(List<SoldShare> shares)
    {
        await Task.WhenAll(shares.Select(async share =>
        {
            share.Stock = await _stocks.GetStockAsync(share.StockId);
        }));
    }
}

public sealed class ProfitLossReport
{
    public decimal TotalProfitLoss { get; init; }
    public int ProfitableTrades { get; init; }
    public int LossTrades { get; init; }
    public int TotalTrades { get; init; }
}
