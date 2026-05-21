using Microsoft.AspNetCore.Mvc;
using RizzologyBackend.Data;
using RizzologyBackend.Models;
using RizzologyBackend.Services;
using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;

namespace RizzologyBackend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AnalysisController : ControllerBase
    {
        private readonly RizzologyDbContext _context;
        private readonly IOpenAiService _openAiService;

        public AnalysisController(RizzologyDbContext context, IOpenAiService openAiService)
        {
            _context = context;
            _openAiService = openAiService;
        }

        public class GenerateAnalysisRequest
        {
            public Guid UserId { get; set; }
            public string Name1 { get; set; } = string.Empty;
            public DateTime DOB1 { get; set; }
            public string? Gender1 { get; set; }
            public string? Name2 { get; set; }
            public DateTime? DOB2 { get; set; }
        }

        [HttpPost("generate")]
        public async Task<IActionResult> GenerateAnalysis([FromBody] GenerateAnalysisRequest request)
        {
            var user = await _context.Users.FindAsync(request.UserId);
            if (user == null)
            {
                return NotFound("User not found.");
            }

            // Sync/update user details from analysis submission
            user.Name = request.Name1;
            user.DOB = request.DOB1;
            user.Gender = request.Gender1;
            _context.Entry(user).State = EntityState.Modified;

            // Fetch quiz responses
            var responses = await _context.QuizResponses
                .Where(r => r.UserId == request.UserId)
                .ToListAsync();

            // Run analysis (OpenAI or mock fallback)
            var result = await _openAiService.AnalyzeRelationshipAsync(
                request.Name1,
                request.DOB1,
                request.Gender1,
                responses,
                request.Name2,
                request.DOB2
            );

            // Populate linkages
            result.User1Id = request.UserId;
            
            if (!string.IsNullOrEmpty(request.Name2) && request.DOB2.HasValue)
            {
                // Look for existing partner in database, if any
                var partner = await _context.Users.FirstOrDefaultAsync(u => u.Name.ToLower() == request.Name2.ToLower() && u.DOB.Date == request.DOB2.Value.Date);
                if (partner != null)
                {
                    result.User2Id = partner.Id;
                }
            }

            _context.CompatibilityResults.Add(result);
            await _context.SaveChangesAsync();

            return Ok(result);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetResult(Guid id)
        {
            var result = await _context.CompatibilityResults.FindAsync(id);
            if (result == null)
            {
                return NotFound("Result not found.");
            }

            // Include user names for display convenience
            var user1Name = await _context.Users.Where(u => u.Id == result.User1Id).Select(u => u.Name).FirstOrDefaultAsync() ?? "User 1";
            var user2Name = "";
            if (result.User2Id.HasValue)
            {
                user2Name = await _context.Users.Where(u => u.Id == result.User2Id.Value).Select(u => u.Name).FirstOrDefaultAsync() ?? "Partner";
            }
            else if (!string.IsNullOrEmpty(result.CompatibilityMetricsJson) && result.CompatibilityMetricsJson != "{}")
            {
                // If partner user object doesn't exist but it was compatibility test, return secondary name
                user2Name = "Crush";
            }

            return Ok(new {
                Id = result.Id,
                User1Id = result.User1Id,
                User1Name = user1Name,
                User2Id = result.User2Id,
                User2Name = user2Name,
                PersonalityType = result.PersonalityType,
                LoyaltyScore = result.LoyaltyScore,
                DramaScore = result.DramaScore,
                CommunicationScore = result.CommunicationScore,
                EmotionalAvailabilityScore = result.EmotionalAvailabilityScore,
                DeluluScore = result.DeluluScore,
                OverthinkingScore = result.OverthinkingScore,
                RoastText = result.RoastText,
                FutureTimelineJson = result.FutureTimelineJson,
                FlagsJson = result.FlagsJson,
                CompatibilityMetricsJson = result.CompatibilityMetricsJson,
                ExtraScoresJson = result.ExtraScoresJson,
                CreatedAt = result.CreatedAt
            });
        }

        [HttpGet("recent")]
        public async Task<IActionResult> GetRecentResults()
        {
            var recent = await _context.CompatibilityResults
                .OrderByDescending(r => r.CreatedAt)
                .Take(6)
                .ToListAsync();

            var detailedRecent = new List<object>();
            foreach (var r in recent)
            {
                var user1Name = await _context.Users.Where(u => u.Id == r.User1Id).Select(u => u.Name).FirstOrDefaultAsync() ?? "User 1";
                var user2Name = "";
                if (r.User2Id.HasValue)
                {
                    user2Name = await _context.Users.Where(u => u.Id == r.User2Id.Value).Select(u => u.Name).FirstOrDefaultAsync() ?? "Partner";
                }
                else if (!string.IsNullOrEmpty(r.CompatibilityMetricsJson) && r.CompatibilityMetricsJson != "{}")
                {
                    user2Name = "Crush";
                }
                
                detailedRecent.Add(new {
                    Id = r.Id,
                    User1Name = user1Name,
                    User2Name = user2Name,
                    PersonalityType = r.PersonalityType,
                    LoyaltyScore = r.LoyaltyScore,
                    DramaScore = r.DramaScore,
                    CreatedAt = r.CreatedAt
                });
            }

            return Ok(detailedRecent);
        }
    }
}
