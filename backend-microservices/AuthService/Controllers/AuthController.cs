using System.Text.Json.Serialization;
using AuthService.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Shared.Authentication;

namespace AuthService.Controllers;

[ApiController]
[Route("api/auth")]
public sealed class AuthController : ControllerBase
{
    private readonly AuthDbContext _db;
    private readonly JwtSettings _jwtSettings;

    public AuthController(AuthDbContext db, JwtSettings jwtSettings)
    {
        _db = db;
        _jwtSettings = jwtSettings;
    }

    [HttpPost("login")]
    public Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        return LoginCore(request);
    }

    [HttpPost("mock-entra/token")]
    public Task<IActionResult> MockEntraToken([FromBody] LoginRequest request)
    {
        return LoginCore(request);
    }

    private async Task<IActionResult> LoginCore(LoginRequest request)
    {
        var user = await _db.Users
            .SingleOrDefaultAsync(candidate =>
                candidate.Username == request.Username);

        if (user is null ||
            !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
        {
            return Unauthorized(new
            {
                error = "invalid_grant",
                error_description = "Invalid username or password"
            });
        }

        var accessToken = JwtTokenFactory.CreateAccessToken(
            _jwtSettings,
            user.Id.ToString(),
            user.Username,
            user.Role);

        return Ok(new LoginResponse
        {
            AccessToken = accessToken,
            TokenType = "Bearer",
            ExpiresIn = 3600,
            User = new AuthUserResponse
            {
                Id = user.Id,
                Username = user.Username,
                Role = user.Role
            }
        });
    }
}

public sealed class LoginRequest
{
    public string Username { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
}

public sealed class LoginResponse
{
    [JsonPropertyName("access_token")]
    public string AccessToken { get; init; } = string.Empty;

    [JsonPropertyName("token_type")]
    public string TokenType { get; init; } = string.Empty;

    [JsonPropertyName("expires_in")]
    public int ExpiresIn { get; init; }

    [JsonPropertyName("user")]
    public AuthUserResponse User { get; init; } = new();
}

public sealed class AuthUserResponse
{
    [JsonPropertyName("id")]
    public int Id { get; init; }

    [JsonPropertyName("username")]
    public string Username { get; init; } = string.Empty;

    [JsonPropertyName("role")]
    public string Role { get; init; } = string.Empty;
}
