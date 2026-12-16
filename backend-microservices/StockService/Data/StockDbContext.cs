using Microsoft.EntityFrameworkCore;
using StockService.Models;

namespace StockService.Data;

public sealed class StockDbContext : DbContext
{
    public StockDbContext(DbContextOptions<StockDbContext> options)
        : base(options)
    {
    }

    public DbSet<Stock> Stocks => Set<Stock>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Stock>()
            .HasIndex(stock => stock.Name);
    }
}
