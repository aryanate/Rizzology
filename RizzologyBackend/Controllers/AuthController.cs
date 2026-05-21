using Microsoft.AspNetCore.Mvc;
using RizzologyBackend.Data;
using RizzologyBackend.Models;
using System;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;

namespace RizzologyBackend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly RizzologyDbContext _context;

        public AuthController(RizzologyDbContext context)
        {
            _context = context;
        }

        public class GuestLoginRequest
        {
            public string Name { get; set; } = string.Empty;
            public DateTime DOB { get; set; }
            public string? Gender { get; set; }
        }

        [HttpPost("guest")]
        public async Task<IActionResult> GuestLogin([FromBody] GuestLoginRequest request)
        {
            if (string.IsNullOrEmpty(request.Name))
            {
                return BadRequest("Name is required");
            }

            var guestUser = new User
            {
                Name = request.Name,
                DOB = request.DOB,
                Gender = request.Gender,
                AuthProvider = "guest",
                AuthProviderId = "guest_" + Guid.NewGuid().ToString("N")
            };

            _context.Users.Add(guestUser);
            await _context.SaveChangesAsync();

            return Ok(guestUser);
        }

        public class GoogleLoginRequest
        {
            public string Name { get; set; } = string.Empty;
            public string Email { get; set; } = string.Empty;
            public string GoogleId { get; set; } = string.Empty;
        }

        [HttpPost("google")]
        public async Task<IActionResult> GoogleLogin([FromBody] GoogleLoginRequest request)
        {
            if (string.IsNullOrEmpty(request.GoogleId) || string.IsNullOrEmpty(request.Name))
            {
                return BadRequest("GoogleId and Name are required.");
            }

            var existingUser = await _context.Users.FirstOrDefaultAsync(u => u.AuthProvider == "google" && u.AuthProviderId == request.GoogleId);
            if (existingUser != null)
            {
                return Ok(existingUser);
            }

            var newUser = new User
            {
                Name = request.Name,
                DOB = new DateTime(2000, 1, 1), // Placeholder birth date to be updated during analysis
                Gender = "Not Specified",
                AuthProvider = "google",
                AuthProviderId = request.GoogleId
            };

            _context.Users.Add(newUser);
            await _context.SaveChangesAsync();

            return Ok(newUser);
        }
    }
}
