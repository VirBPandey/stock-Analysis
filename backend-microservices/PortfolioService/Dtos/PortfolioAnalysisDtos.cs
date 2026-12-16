using PortfolioService.Models;

namespace PortfolioService.Dtos;

public sealed class PortfolioAnalysisResponse
{
    public decimal TotalInvested { get; init; }
    public decimal TotalCurrentValue { get; init; }
    public decimal TotalPL { get; init; }
    public decimal TotalPLPercentage { get; init; }
    public decimal RealizedPL { get; init; }
    public IReadOnlyList<PortfolioPositionAnalysis> Positions { get; init; }
        = Array.Empty<PortfolioPositionAnalysis>();
}

public sealed class PortfolioPositionAnalysis
{
    public int StockId { get; init; }
    public string PortfolioType { get; init; } = "long_term";
    public StockReference? Stock { get; init; }
    public int TotalQuantity { get; init; }
    public decimal AveragePrice { get; init; }
    public decimal TotalInvestment { get; init; }
    public decimal? CurrentPrice { get; init; }
    public decimal CurrentValue { get; init; }
    public decimal UnrealizedPL { get; init; }
    public decimal RealizedPL { get; init; }
    public decimal TargetPrice { get; init; }
    public DateTime? TargetDate { get; init; }
    public decimal ExpectedReturnPercentage { get; init; }
}
