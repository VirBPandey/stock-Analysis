using System.Data;
using Microsoft.EntityFrameworkCore;

namespace PortfolioService.Data;

public static class PortfolioSchemaInitializer
{
    public static async Task EnsureSchemaAsync(PortfolioDbContext db)
    {
        await db.Database.EnsureCreatedAsync();

        var connection = db.Database.GetDbConnection();
        if (connection.State != ConnectionState.Open)
        {
            await connection.OpenAsync();
        }

        var columns = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        await using var command = connection.CreateCommand();
        command.CommandText = "PRAGMA table_info('PortfolioEntries')";
        await using var reader = await command.ExecuteReaderAsync();

        while (await reader.ReadAsync())
        {
            columns.Add(reader.GetString(1));
        }

        await reader.CloseAsync();

        if (!columns.Contains("PortfolioType"))
        {
            await db.Database.ExecuteSqlRawAsync(
                "ALTER TABLE PortfolioEntries ADD COLUMN PortfolioType TEXT NOT NULL DEFAULT 'long_term'");
        }

        if (!columns.Contains("ExpectedReturnPercentage"))
        {
            await db.Database.ExecuteSqlRawAsync(
                "ALTER TABLE PortfolioEntries ADD COLUMN ExpectedReturnPercentage TEXT NOT NULL DEFAULT 0");
        }
    }
}
