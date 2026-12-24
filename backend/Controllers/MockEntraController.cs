using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using StockAnalysisApi.Data;
using StockAnalysisApi.Models;

namespace StockAnalysisApi.Controllers
{
    [Route("api/auth/mock-entra")]
    [ApiController]
    public class MockEntraController : ControllerBase
    {
        private readonly StockAnalysisDbContext _context;
        private readonly IConfiguration _configuration;

        public MockEntraController(
            StockAnalysisDbContext context,
            IConfiguration configuration)
        {
            _context = context;
            _configuration = configuration;
        }

        [HttpPost("token")]
        public async Task<IActionResult> GetToken(
            [FromBody] MockEntraTokenRequest request)
        {
            var user = await _context.Users
                .SingleOrDefaultAsync(u => u.Username == request.Username);

            if (user == null ||
                !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
            {
                return Unauthorized(new
                {
                    error = "invalid_grant",
                    error_description = "Invalid username or password"
                });
            }

            var accessToken = GenerateAccessToken(user);

            return Ok(new
            {
                access_token = accessToken,
                token_type = "Bearer",
                expires_in = 3600,
                user = new
                {
                    user.Id,
                    user.Username,
                    user.Role
                }
            });
        }

        private string GenerateAccessToken(User user)
        {
            var claims = new[]
            {
                new Claim(JwtRegisteredClaimNames.Sub, user.Username),
                new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
                new Claim(ClaimTypes.Name, user.Username),
                new Claim(ClaimTypes.Role, user.Role)
            };

            var key = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(
                    _configuration["Jwt:Key"] ?? "your-super-secret-key-that-is-at-least-32-characters-long"));
            var credentials = new SigningCredentials(
                key,
                SecurityAlgorithms.HmacSha256);

            var token = new JwtSecurityToken(
                issuer: _configuration["Jwt:Issuer"] ?? "your-issuer",
                audience: _configuration["Jwt:Audience"] ?? "http://localhost:5120/api",
                claims: claims,
                expires: DateTime.UtcNow.AddHours(1),
                signingCredentials: credentials);

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }

    public class MockEntraTokenRequest
    {
        public string Username { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
    }
}
