using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PortfolioService.Data;
using PortfolioService.Dtos;
using PortfolioService.Services;

namespace PortfolioService.Controllers;

[ApiController]
[Route("api/portfolio")]
[Authorize(Roles = "admin")]
public sealed class PortfolioTriggersController : ControllerBase
{
    private readonly PortfolioDbContext _db;
    private readonly IStockCatalogClient _stocks;

    public PortfolioTriggersController(
        PortfolioDbContext db,
        IStockCatalogClient stocks)
    {
        _db = db;
        _stocks = stocks;
    }

    [HttpGet("triggers")]
    public async Task<ActionResult<IEnumerable<PortfolioTriggerResponse>>> GetTriggers(
        [FromQuery] string portfolioType = "short_term")
    {
        var normalized = portfolioType.Trim().ToLowerInvariant() == "long_term"
            ? "long_term"
            : "short_term";

        var entries = await _db.PortfolioEntries
            .AsNoTracking()
            .Where(entry => entry.PortfolioType == normalized)
            .ToListAsync();

        var responses = new List<PortfolioTriggerResponse>();

        foreach (var group in entries.GroupBy(entry => entry.StockId))
        {
            var buyEntries = group
                .Where(entry => entry.Type == "buy")
                .ToList();

            if (buyEntries.Count == 0)
            {
                continue;
            }

            var buyQuantity = buyEntries.Sum(entry => entry.Quantity);
            var buyValue = buyEntries.Sum(entry =>
                entry.Quantity * entry.PurchasePrice);
            var sellQuantity = group
                .Where(entry => entry.Type == "sell")
                .Sum(entry => entry.Quantity);
            var quantity = buyQuantity - sellQuantity;

            if (quantity <= 0)
            {
                continue;
            }

            var averagePurchasePrice = buyValue / buyQuantity;
            var expectedReturn = buyEntries
                .OrderByDescending(entry => entry.PurchaseDate)
                .Select(entry => entry.ExpectedReturnPercentage)
                .FirstOrDefault();
            var triggerPrice = averagePurchasePrice *
                (1 + expectedReturn / 100);
            var stock = await _stocks.GetStockAsync(group.Key);
            var currentPrice = stock?.CurrentPrice;
            var currentReturn = currentPrice.HasValue && averagePurchasePrice > 0
                ? (currentPrice.Value / averagePurchasePrice - 1) * 100
                : 0;

            responses.Add(new PortfolioTriggerResponse
            {
                StockId = group.Key,
                PortfolioType = normalized,
                Stock = stock,
                TotalQuantity = quantity,
                AveragePurchasePrice = averagePurchasePrice,
                ExpectedReturnPercentage = expectedReturn,
                TriggerPrice = triggerPrice,
                CurrentPrice = currentPrice,
                CurrentReturnPercentage = currentReturn,
                TriggerReached = currentPrice.HasValue &&
                    currentPrice.Value >= triggerPrice
            });
        }

        return Ok(responses
            .OrderByDescending(response => response.TriggerReached)
            .ThenBy(response => response.Stock?.Name));
    }
}
