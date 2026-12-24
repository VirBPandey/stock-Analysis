namespace PortfolioService.Models;

public sealed class StockReference
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? SectorName { get; set; }
    public decimal? CurrentPrice { get; set; }
}
