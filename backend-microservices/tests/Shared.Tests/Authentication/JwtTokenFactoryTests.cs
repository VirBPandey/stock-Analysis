using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.IdentityModel.Tokens;
using Shared.Authentication;
using Xunit;

namespace Shared.Tests.Authentication;

public sealed class JwtTokenFactoryTests
{
    [Fact]
    public void CreateAccessToken_ProducesSignedTokenWithConfiguredIdentity()
    {
        var settings = new JwtSettings(
            "test-only-signing-key-with-at-least-32-characters",
            "stock-analysis-tests",
            "stock-analysis-api");

        var encodedToken = JwtTokenFactory.CreateAccessToken(
            settings,
            "user-123",
            "test-user",
            "admin");

        var principal = new JwtSecurityTokenHandler().ValidateToken(
            encodedToken,
            new TokenValidationParameters
            {
                ValidateIssuer = true,
                ValidIssuer = settings.Issuer,
                ValidateAudience = true,
                ValidAudience = settings.Audience,
                ValidateIssuerSigningKey = true,
                IssuerSigningKey = new SymmetricSecurityKey(
                    Encoding.UTF8.GetBytes(settings.Key)),
                ValidateLifetime = true,
                ClockSkew = TimeSpan.Zero
            },
            out var validatedToken);

        Assert.IsType<JwtSecurityToken>(validatedToken);
        Assert.Equal("user-123", principal.FindFirst(ClaimTypes.NameIdentifier)?.Value);
        Assert.Equal("test-user", principal.FindFirst(ClaimTypes.Name)?.Value);
        Assert.Equal("admin", principal.FindFirst(ClaimTypes.Role)?.Value);
        Assert.False(string.IsNullOrWhiteSpace(
            principal.FindFirst(JwtRegisteredClaimNames.Jti)?.Value));
    }
}
