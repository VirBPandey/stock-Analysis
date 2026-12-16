using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace PortfolioService.Models;

public sealed class SoldShare
{
    [Key]
    public int Id { get; set; }

    public int StockId { get; set; }

    [Range(1, int.MaxValue)]
    public int Quantity { get; set; }

    [Range(0.01, double.MaxValue)]
    public decimal PurchasePrice { get; set; }

    [Range(0.01, double.MaxValue)]
    public decimal SellPrice { get; set; }

    public DateTime PurchaseDate { get; set; }
    public DateTime SellDate { get; set; }
    public decimal ProfitOrLoss { get; set; }

    [NotMapped]
    public StockReference? Stock { get; set; }
}
