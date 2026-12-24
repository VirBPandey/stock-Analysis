using PortfolioService.Models;

namespace PortfolioService.Services;

public interface IStockCatalogClient
{
    Task<StockReference?> GetStockAsync(int stockId);
}
