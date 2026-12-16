using Microsoft.EntityFrameworkCore;
using PortfolioService.Models;

namespace PortfolioService.Data;

public sealed class PortfolioDbContext : DbContext
{
    public PortfolioDbContext(DbContextOptions<PortfolioDbContext> options)
        : base(options)
    {
    }

    public DbSet<PortfolioEntry> PortfolioEntries => Set<PortfolioEntry>();
    public DbSet<SoldShare> SoldShares => Set<SoldShare>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<PortfolioEntry>()
            .HasIndex(entry => entry.StockId);

        modelBuilder.Entity<SoldShare>()
            .HasIndex(share => share.StockId);
    }
}
