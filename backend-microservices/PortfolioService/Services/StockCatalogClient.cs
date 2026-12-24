using System.Net;
using System.Text.Json;
using PortfolioService.Models;

namespace PortfolioService.Services;

public sealed class StockCatalogClient : IStockCatalogClient
{
    private readonly HttpClient _httpClient;
    private readonly IHttpContextAccessor _httpContextAccessor;

    public StockCatalogClient(
        HttpClient httpClient,
        IHttpContextAccessor httpContextAccessor)
    {
        _httpClient = httpClient;
        _httpContextAccessor = httpContextAccessor;
    }

    public async Task<StockReference?> GetStockAsync(int stockId)
    {
        using var request = new HttpRequestMessage(
            HttpMethod.Get,
            $"/api/stocks/{stockId}");

        var authorization = _httpContextAccessor.HttpContext?
            .Request.Headers.Authorization.ToString();

        if (!string.IsNullOrWhiteSpace(authorization))
        {
            request.Headers.TryAddWithoutValidation(
                "Authorization",
                authorization);
        }

        using var response = await _httpClient.SendAsync(request);
        if (response.StatusCode == HttpStatusCode.NotFound)
        {
            return null;
        }

        response.EnsureSuccessStatusCode();

        return await response.Content.ReadFromJsonAsync<StockReference>(
            new JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true
            });
    }
}
