using Microsoft.AspNetCore.Mvc;
using System;
using System.Collections.Generic;
using System.Linq;

namespace RizzologyBackend.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ExtrasController : ControllerBase
    {
        [HttpGet("vibe/{name}")]
        public IActionResult GetDailyVibe(string name)
        {
            if (string.IsNullOrEmpty(name))
            {
                return BadRequest("Name is required.");
            }

            var today = DateTime.UtcNow.ToString("yyyyMMdd");
            int seed = name.ToLower().Sum(c => (int)c) + int.Parse(today);
            Random rand = new Random(seed);

            var vibes = new[] {
                new { Title = "100% Unhinged Energy 🌪️", Description = "You are currently running on 3 cups of coffee and pure audacity. Approach with caution." },
                new { Title = "Certified Loverboy/Girl Vibe 💕", Description = "Your heart is open, your standards are high, but your texting speed is dangerous. Lower the shield." },
                new { Title = "Emotionally Unavailable Detective 🕵️‍♂️", Description = "You are viewing Instagram stories on an anonymous account. You are online but replying in 5 hours." },
                new { Title = "Hopeless Romantic but Make it Chaotic 🥀", Description = "You are currently designing a life with someone who made eye contact with you in a coffee shop." },
                new { Title = "Green Flag but Slightly Delulu 💚", Description = "Your vibes are immaculate. You're supportive, sweet, but you definitely overthink an exclamation mark." }
            };

            var selected = vibes[rand.Next(vibes.Length)];
            int score = rand.Next(70, 100);

            // Seed color palettes
            var gradients = new[] {
                new[] { "#FF007F", "#8B5CF6" }, // Neon Pink to Violet
                new[] { "#06B6D4", "#8B5CF6" }, // Electric Blue to Purple
                new[] { "#F59E0B", "#EF4444" }, // Golden Amber to Red
                new[] { "#10B981", "#059669" }, // Emerald Green
                new[] { "#EC4899", "#F43F5E" }  // Hot Pink Rose
            };
            
            var selectedGradient = gradients[rand.Next(gradients.Length)];

            return Ok(new {
                Name = name,
                Score = score,
                Title = selected.Title,
                Description = selected.Description,
                Colors = selectedGradient
            });
        }

        [HttpGet("survival/nodes")]
        public IActionResult GetSurvivalSimulator()
        {
            var nodes = new List<object>
            {
                new {
                    Id = "start",
                    Text = "Your crush sends you a text: 'Hey, I think we need to talk...' at 11:45 PM. What do you do?",
                    Choices = new[] {
                        new { Text = "Reply instantly: 'Omg what happened?! 🥺'", NextNode = "instant_anxious" },
                        new { Text = "Wait 15 minutes, then reply: 'what's up?'", NextNode = "chill_avoidant" },
                        new { Text = "Ignore it and post a sad Spotify lyrics screenshot on Close Friends.", NextNode = "toxic_lyrics" }
                    }
                },
                new {
                    Id = "instant_anxious",
                    Text = "They see your instant reply and type... then say: 'Nothing bad! I just wanted to ask if you're free tomorrow?' Your heart is pounding. What's your move?",
                    Choices = new[] {
                        new { Text = "Yes! I have zero plans. Count me in! 🎉", NextNode = "too_eager" },
                        new { Text = "Let me check my calendar (you are free as a bird).", NextNode = "fake_busy" }
                    }
                },
                new {
                    Id = "chill_avoidant",
                    Text = "They type for 10 minutes, then reply: 'Are you free for coffee tomorrow?' You want to go but don't want to look too available. How do you respond?",
                    Choices = new[] {
                        new { Text = "Sure, I can fit you in at 4 PM.", NextNode = "power_move" },
                        new { Text = "I'm busy but we can call?", NextNode = "call_trap" }
                    }
                },
                new {
                    Id = "toxic_lyrics",
                    Text = "They view your Close Friends story within 2 minutes but don't reply. You wake up to a dry text: 'Okay, nevermind.' You have successfully fumbled the bag! Vibe rating: 100% Toxic. 🥀💀",
                    Choices = new[] {
                        new { Text = "Restart Simulation", NextNode = "start" }
                    }
                },
                new {
                    Id = "too_eager",
                    Text = "You show up 15 minutes early. They show up wearing a matching color hoodie! They laugh and say 'Great minds think alike!' You survived the test! Vibe rating: 95% Certified Green Flag. 💖👑",
                    Choices = new[] {
                        new { Text = "Play Again", NextNode = "start" }
                    }
                },
                new {
                    Id = "fake_busy",
                    Text = "You took too long to reply 'checking calendar' and they reply: 'Actually, something came up, let's do next week.' You played too hard to get! Vibe rating: Friendzone adjacent. 💀🤦‍♂️",
                    Choices = new[] {
                        new { Text = "Play Again", NextNode = "start" }
                    }
                },
                new {
                    Id = "power_move",
                    Text = "They smile when you arrive and appreciate your busy schedule. You order the same iced Americano. It's a match made in heaven! You survived the simulator! 🧪⚡",
                    Choices = new[] {
                        new { Text = "Play Again", NextNode = "start" }
                    }
                },
                new {
                    Id = "call_trap",
                    Text = "You get on the call but it's super awkward because their roommate is vacuuming in the background. Vibe check failed. Vibe rating: 40% Awkward talking stage. 🌪️",
                    Choices = new[] {
                        new { Text = "Play Again", NextNode = "start" }
                    }
                }
            };

            return Ok(nodes);
        }
    }
}
