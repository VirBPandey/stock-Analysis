using Microsoft.EntityFrameworkCore;
using PortfolioService.Data;
using PortfolioService.Services;
using Shared.Authentication;
using Shared.Json;

var builder = WebApplication.CreateBuilder(args);

var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")
    ?? throw new InvalidOperationException("DefaultConnection is required.");
var stockServiceUrl = builder.Configuration["StockService:BaseUrl"]
    ?? throw new InvalidOperationException("StockService:BaseUrl is required.");

builder.Services.AddDbContext<PortfolioDbContext>(options =>
    options.UseSqlite(connectionString));

builder.Services.AddStockAnalysisJwtAuthentication(builder.Configuration);
builder.Services.AddHttpContextAccessor();
builder.Services.AddHttpClient<IStockCatalogClient, StockCatalogClient>(client =>
    client.BaseAddress = new Uri(stockServiceUrl));

builder.Services.AddControllers()
    .AddJsonOptions(options =>
        options.JsonSerializerOptions.Converters.Add(
            new NullableDateTimeJsonConverter()));

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<PortfolioDbContext>();
    await PortfolioSchemaInitializer.EnsureSchemaAsync(db);
}

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();
app.MapGet("/health", () => Results.Ok(new { service = "portfolio", status = "healthy" }));

app.Run();
