using Microsoft.AspNetCore.Mvc;
using RizzologyBackend.Data;
using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;

namespace RizzologyBackend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AdminController : ControllerBase
    {
        private readonly RizzologyDbContext _context;

        public AdminController(RizzologyDbContext context)
        {
            _context = context;
        }

        [HttpGet("stats")]
        public async Task<IActionResult> GetStats()
        {
            int totalUsers = await _context.Users.CountAsync();
            int guestUsers = await _context.Users.CountAsync(u => u.AuthProvider == "guest");
            int googleUsers = await _context.Users.CountAsync(u => u.AuthProvider == "google");
            int totalTests = await _context.CompatibilityResults.CountAsync();
            int singleTests = await _context.CompatibilityResults.CountAsync(c => c.User2Id == null);
            int coupleTests = await _context.CompatibilityResults.CountAsync(c => c.User2Id != null);

            double avgDelulu = 0;
            double avgOverthinking = 0;
            double avgLoyalty = 0;
            double avgDrama = 0;

            if (totalTests > 0)
            {
                avgDelulu = await _context.CompatibilityResults.AverageAsync(c => c.DeluluScore);
                avgOverthinking = await _context.CompatibilityResults.AverageAsync(c => c.OverthinkingScore);
                avgLoyalty = await _context.CompatibilityResults.AverageAsync(c => c.LoyaltyScore);
                avgDrama = await _context.CompatibilityResults.AverageAsync(c => c.DramaScore);
            }

            var recentRoasts = await _context.CompatibilityResults
                .OrderByDescending(c => c.CreatedAt)
                .Take(5)
                .Select(c => new { c.PersonalityType, c.RoastText, c.CreatedAt })
                .ToListAsync();

            var trendingPersonalities = await _context.CompatibilityResults
                .GroupBy(c => c.PersonalityType)
                .Select(g => new { Type = g.Key, Count = g.Count() })
                .OrderByDescending(g => g.Count)
                .Take(5)
                .ToListAsync();

            return Ok(new {
                TotalUsers = totalUsers,
                GuestUsers = guestUsers,
                GoogleUsers = googleUsers,
                TotalTests = totalTests,
                SingleTests = singleTests,
                CoupleTests = coupleTests,
                AverageDelulu = Math.Round(avgDelulu, 1),
                AverageOverthinking = Math.Round(avgOverthinking, 1),
                AverageLoyalty = Math.Round(avgLoyalty, 1),
                AverageDrama = Math.Round(avgDrama, 1),
                RecentRoasts = recentRoasts,
                TrendingPersonalities = trendingPersonalities
            });
        }
    }
}
