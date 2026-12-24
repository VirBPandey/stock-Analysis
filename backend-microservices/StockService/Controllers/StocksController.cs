using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StockService.Data;
using StockService.Models;

namespace StockService.Controllers;

[ApiController]
[Route("api/stocks")]
[Authorize]
public sealed class StocksController : ControllerBase
{
    private readonly StockDbContext _db;

    public StocksController(StockDbContext db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<Stock>>> GetStocks()
    {
        var stocks = await _db.Stocks
            .AsNoTracking()
            .OrderBy(stock => stock.Name)
            .ToListAsync();

        return Ok(stocks);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<Stock>> GetStock(int id)
    {
        var stock = await _db.Stocks.FindAsync(id);
        return stock is null ? NotFound() : Ok(stock);
    }

    [HttpPost]
    public async Task<ActionResult<Stock>> CreateStock([FromBody] Stock stock)
    {
        stock.Id = 0;
        stock.LastUpdated = DateTime.UtcNow;

        _db.Stocks.Add(stock);
        await _db.SaveChangesAsync();

        return CreatedAtAction(nameof(GetStock), new { id = stock.Id }, stock);
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<Stock>> UpdateStock(
        int id,
        [FromBody] Stock stock)
    {
        if (id != stock.Id)
        {
            return BadRequest("The route id and stock id must match.");
        }

        if (!await _db.Stocks.AnyAsync(candidate => candidate.Id == id))
        {
            return NotFound();
        }

        stock.LastUpdated = DateTime.UtcNow;
        _db.Entry(stock).State = EntityState.Modified;
        await _db.SaveChangesAsync();

        return Ok(stock);
    }

    [HttpPatch("{id:int}/current-price")]
    public async Task<IActionResult> UpdateCurrentPrice(
        int id,
        [FromBody] UpdateCurrentPriceRequest request)
    {
        var stock = await _db.Stocks.FindAsync(id);
        if (stock is null)
        {
            return NotFound();
        }

        if (request.CurrentPrice <= 0)
        {
            return BadRequest("Current price must be greater than zero.");
        }

        stock.CurrentPrice = request.CurrentPrice;
        stock.LastUpdated = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        return NoContent();
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> DeleteStock(int id)
    {
        var stock = await _db.Stocks.FindAsync(id);
        if (stock is null)
        {
            return NotFound();
        }

        _db.Stocks.Remove(stock);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}

public sealed class UpdateCurrentPriceRequest
{
    public decimal CurrentPrice { get; set; }
}
