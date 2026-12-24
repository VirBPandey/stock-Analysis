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
public sealed class PortfolioAnalysisController : ControllerBase
{
    private readonly PortfolioDbContext _db;
    private readonly IStockCatalogClient _stocks;

    public PortfolioAnalysisController(
        PortfolioDbContext db,
        IStockCatalogClient stocks)
    {
        _db = db;
        _stocks = stocks;
    }

    [HttpGet("analysis")]
    public async Task<ActionResult<PortfolioAnalysisResponse>> GetAnalysis(
        [FromQuery] string? portfolioType)
    {
        var query = _db.PortfolioEntries.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(portfolioType))
        {
            var normalized = NormalizePortfolioType(portfolioType);
            query = query.Where(entry => entry.PortfolioType == normalized);
        }

        var entries = await query.ToListAsync();

        var positions = new List<PortfolioPositionAnalysis>();

        foreach (var stockGroup in entries.GroupBy(entry =>
                     new
                     {
                         entry.PortfolioType,
                         entry.StockId
                     }))
        {
            var stockEntries = stockGroup.ToList();
            var buyEntries = stockGroup.Where(entry => entry.Type == "buy").ToList();
            var sellEntries = stockGroup.Where(entry => entry.Type == "sell").ToList();

            var buyQuantity = buyEntries.Sum(entry => entry.Quantity);
            var buyValue = buyEntries.Sum(entry =>
                entry.Quantity * entry.PurchasePrice);
            var sellQuantity = sellEntries.Sum(entry => entry.Quantity);
            var sellValue = sellEntries.Sum(entry =>
                entry.Quantity * entry.PurchasePrice);
            var averagePrice = buyQuantity > 0
                ? buyValue / buyQuantity
                : 0;
            var totalQuantity = buyQuantity - sellQuantity;
            var totalInvestment = buyValue - (averagePrice * sellQuantity);
            var realizedPL = sellValue - (averagePrice * sellQuantity);

            var stock = await _stocks.GetStockAsync(stockGroup.Key.StockId);
            var currentPrice = stock?.CurrentPrice;
            var currentValue = currentPrice.HasValue
                ? currentPrice.Value * totalQuantity
                : totalInvestment;
            var target = stockEntries
                .Where(entry => entry.TargetPrice > 0)
                .OrderByDescending(entry => entry.PurchaseDate)
                .FirstOrDefault();

            positions.Add(new PortfolioPositionAnalysis
            {
                StockId = stockGroup.Key.StockId,
                PortfolioType = stockGroup.Key.PortfolioType,
                Stock = stock,
                TotalQuantity = totalQuantity,
                AveragePrice = averagePrice,
                TotalInvestment = totalInvestment,
                CurrentPrice = currentPrice,
                CurrentValue = currentValue,
                UnrealizedPL = currentValue - totalInvestment,
                RealizedPL = realizedPL,
                TargetPrice = target?.TargetPrice ?? 0,
                TargetDate = target?.TargetDate,
                ExpectedReturnPercentage = stockEntries
                    .Where(entry => entry.Type == "buy")
                    .OrderByDescending(entry => entry.PurchaseDate)
                    .Select(entry => entry.ExpectedReturnPercentage)
                    .FirstOrDefault()
            });
        }

        var totalInvested = positions.Sum(position => position.TotalInvestment);
        var totalCurrentValue = positions.Sum(position => position.CurrentValue);
        var totalPL = totalCurrentValue - totalInvested;

        return Ok(new PortfolioAnalysisResponse
        {
            TotalInvested = totalInvested,
            TotalCurrentValue = totalCurrentValue,
            TotalPL = totalPL,
            TotalPLPercentage = totalInvested > 0
                ? totalPL / totalInvested * 100
                : 0,
            RealizedPL = positions.Sum(position => position.RealizedPL),
            Positions = positions
        });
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
