using Microsoft.AspNetCore.Mvc;
using RizzologyBackend.Data;
using RizzologyBackend.Models;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;

namespace RizzologyBackend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class QuizController : ControllerBase
    {
        private readonly RizzologyDbContext _context;

        public QuizController(RizzologyDbContext context)
        {
            _context = context;
        }

        public class SubmitResponsesRequest
        {
            public Guid UserId { get; set; }
            public List<QuizResponseDto> Answers { get; set; } = new();
        }

        public class QuizResponseDto
        {
            public string Question { get; set; } = string.Empty;
            public string Answer { get; set; } = string.Empty;
        }

        [HttpPost("submit")]
        public async Task<IActionResult> SubmitResponses([FromBody] SubmitResponsesRequest request)
        {
            var user = await _context.Users.FindAsync(request.UserId);
            if (user == null)
            {
                return NotFound("User not found.");
            }

            // Clear previous answers for a fresh restart
            var oldAnswers = _context.QuizResponses.Where(r => r.UserId == request.UserId);
            _context.QuizResponses.RemoveRange(oldAnswers);

            var newResponses = request.Answers.Select(a => new QuizResponse
            {
                UserId = request.UserId,
                Question = a.Question,
                Answer = a.Answer,
                CreatedAt = DateTime.UtcNow
            }).ToList();

            _context.QuizResponses.AddRange(newResponses);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Quiz answers saved successfully.", count = newResponses.Count });
        }
    }
}
