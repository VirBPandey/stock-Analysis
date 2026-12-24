using PortfolioService.Models;

namespace PortfolioService.Dtos;

public sealed class PortfolioTriggerResponse
{
    public int StockId { get; init; }
    public string PortfolioType { get; init; } = "short_term";
    public StockReference? Stock { get; init; }
    public int TotalQuantity { get; init; }
    public decimal AveragePurchasePrice { get; init; }
    public decimal ExpectedReturnPercentage { get; init; }
    public decimal TriggerPrice { get; init; }
    public decimal? CurrentPrice { get; init; }
    public decimal CurrentReturnPercentage { get; init; }
    public bool TriggerReached { get; init; }
}
