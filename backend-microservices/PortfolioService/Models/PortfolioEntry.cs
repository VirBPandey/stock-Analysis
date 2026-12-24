using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace PortfolioService.Models;

public sealed class PortfolioEntry
{
    [Key]
    public int Id { get; set; }

    public int StockId { get; set; }

    [Range(1, int.MaxValue)]
    public int Quantity { get; set; }

    [Range(0.01, double.MaxValue)]
    public decimal PurchasePrice { get; set; }

    public decimal TargetPrice { get; set; }
    public DateTime? TargetDate { get; set; }
    public DateTime PurchaseDate { get; set; }

    [Required]
    [MaxLength(10)]
    public string Type { get; set; } = "buy";

    [Required]
    [MaxLength(20)]
    public string PortfolioType { get; set; } = "long_term";

    [Range(0, 1000)]
    public decimal ExpectedReturnPercentage { get; set; }

    [NotMapped]
    public decimal Price
    {
        get => PurchasePrice;
        set => PurchasePrice = value;
    }

    [NotMapped]
    public DateTime Date
    {
        get => PurchaseDate;
        set => PurchaseDate = value;
    }

    [NotMapped]
    public StockReference? Stock { get; set; }
}
