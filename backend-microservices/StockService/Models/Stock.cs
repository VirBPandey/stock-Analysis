using System.ComponentModel.DataAnnotations;

namespace StockService.Models;

public sealed class Stock
{
    [Key]
    public int Id { get; set; }

    [Required]
    [MaxLength(200)]
    public string Name { get; set; } = string.Empty;

    [MaxLength(100)]
    public string? SectorName { get; set; }

    public decimal? CurrentPrice { get; set; }
    public decimal? CurrentRatio { get; set; }
    public decimal DebtEquityRatio { get; set; }
    public decimal PriceBookRatio { get; set; }
    public decimal Beta { get; set; }

    public string ShareholdingPattern { get; set; } = string.Empty;
    public decimal TargetPrice { get; set; }
    public DateTime? TargetDate { get; set; }

    public string PositiveAnalysis { get; set; } = string.Empty;
    public string NegativeAnalysis { get; set; } = string.Empty;

    [MaxLength(30)]
    public string? AnalystRating { get; set; }

    public decimal? PeRatio { get; set; }
    public decimal? Roe { get; set; }
    public decimal? Roce { get; set; }
    public decimal? RevenueGrowth { get; set; }
    public decimal? ProfitGrowth { get; set; }
    public decimal? DividendYield { get; set; }
    public decimal? MarketCap { get; set; }
    public string? BookValue { get; set; }
    public decimal? Eps { get; set; }
    public decimal? IndustryPe { get; set; }

    [MaxLength(30)]
    public string? PriceTrend { get; set; }

    public string? Volume { get; set; }
    public decimal? FundamentalScore { get; set; }
    public decimal? TechnicalScore { get; set; }

    [MaxLength(30)]
    public string? RiskLevel { get; set; }

    [MaxLength(30)]
    public string? InvestmentHorizon { get; set; }

    public DateTime? LastUpdated { get; set; }
    public string? KeyStrengths { get; set; }
    public string? KeyConcerns { get; set; }
    public string? Catalysts { get; set; }
    public string? CompanyDescription { get; set; }
}
