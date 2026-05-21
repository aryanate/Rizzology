using System;
using System.Collections.Generic;
using System.Linq;
using System.Net.Http;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;
using Microsoft.Extensions.Configuration;
using RizzologyBackend.Models;

namespace RizzologyBackend.Services
{
    public class OpenAiService : IOpenAiService
    {
        private readonly IConfiguration _configuration;
        private readonly HttpClient _httpClient;

        public OpenAiService(IConfiguration configuration)
        {
            _configuration = configuration;
            _httpClient = new HttpClient();
        }

        public async Task<CompatibilityResult> AnalyzeRelationshipAsync(
            string name1, 
            DateTime dob1, 
            string? gender1,
            List<QuizResponse> responses,
            string? name2 = null, 
            DateTime? dob2 = null)
        {
            string apiKey = _configuration["OpenAI:ApiKey"] ?? string.Empty;
            
            if (!string.IsNullOrEmpty(apiKey))
            {
                try
                {
                    return await CallOpenAiApiAsync(apiKey, name1, dob1, gender1, responses, name2, dob2);
                }
                catch (Exception)
                {
                    // Fallback to mock engine on API failure
                }
            }

            return GenerateDeterministicMockResult(name1, dob1, gender1, responses, name2, dob2);
        }

        private async Task<CompatibilityResult> CallOpenAiApiAsync(
            string apiKey,
            string name1, 
            DateTime dob1, 
            string? gender1,
            List<QuizResponse> responses,
            string? name2 = null, 
            DateTime? dob2 = null)
        {
            _httpClient.DefaultRequestHeaders.Clear();
            _httpClient.DefaultRequestHeaders.Add("Authorization", $"Bearer {apiKey}");

            var quizSummary = string.Join(", ", responses.Select(r => $"{r.Question}: {r.Answer}"));
            var isCouple = !string.IsNullOrEmpty(name2) && dob2.HasValue;

            var userPrompt = isCouple 
                ? $"User 1: {name1} (DOB: {dob1:yyyy-MM-dd}, Gender: {gender1 ?? "not specified"}). " +
                  $"User 2 (Crush/Partner): {name2} (DOB: {dob2:yyyy-MM-dd}). " +
                  $"Quiz Answers: {quizSummary}. " +
                  $"Generate a compatibility analysis."
                : $"User: {name1} (DOB: {dob1:yyyy-MM-dd}, Gender: {gender1 ?? "not specified"}). " +
                  $"Quiz Answers: {quizSummary}. " +
                  $"Generate a single relationship personality analysis.";

            var systemPrompt = """
You are Rizzology, a viral Gen-Z relationship AI assistant. 
Your tone is extremely witty, meme-cultured, funny, sassy, and relatable. 
You must analyze the inputs and return a raw JSON response matching this C# structure:
{
  "PersonalityType": "[A hilarious personality title, e.g. 'Emotionally Dangerous', 'Certified Green Flag', etc.]",
  "LoyaltyScore": [0 to 100 percentage],
  "DramaScore": [0 to 100 percentage],
  "CommunicationScore": [0 to 100 percentage],
  "EmotionalAvailabilityScore": [0 to 100 percentage],
  "DeluluScore": [0 to 100 percentage],
  "OverthinkingScore": [0 to 100 percentage],
  "RoastText": "[A savage, funny, highly shareable meme roast about their relationship habits or zodiac combo]",
  "FutureTimelineJson": "[Serialized JSON string array of 5 funny fake future chronological events, e.g. '[\"1 Month: Soft Launch on Insta (hands only)\", \"3 Months: Fight over where to eat\"...]']",
  "FlagsJson": "[Serialized JSON object of { \"RedFlags\": [string array], \"GreenFlags\": [string array] }]",
  "CompatibilityMetricsJson": "[Serialized JSON object with couple scores if matching: { \"EmotionalMatch\": int, \"FightProbability\": int, \"GhostingRisk\": int, \"MarriageChance\": int, \"ReplySpeedMatch\": int, \"ToxicityMeter\": int } else empty object '{}']",
  "ExtraScoresJson": "[Serialized JSON object: { \"AuraType\": \"[Creative name]\", \"BollywoodCouple\": \"[Pairing]\", \"TextingStyle\": \"[Title]\", \"ToxicityScore\": int }]"
}
Avoid markdown code blocks (like ```json). Return ONLY the raw JSON.
""";

            var requestBody = new
            {
                model = "gpt-4o-mini",
                messages = new[]
                {
                    new { role = "system", content = systemPrompt },
                    new { role = "user", content = userPrompt }
                },
                temperature = 0.8
            };

            var content = new StringContent(JsonSerializer.Serialize(requestBody), Encoding.UTF8, "application/json");
            var response = await _httpClient.PostAsync("https://api.openai.com/v1/chat/completions", content);

            if (response.IsSuccessStatusCode)
            {
                var responseString = await response.Content.ReadAsStringAsync();
                using var doc = JsonDocument.Parse(responseString);
                var rawText = doc.RootElement.GetProperty("choices")[0].GetProperty("message").GetProperty("content").GetString()?.Trim() ?? "{}";
                
                // Clean any markdown code blocks if OpenAI returns them anyway
                if (rawText.StartsWith("```"))
                {
                    rawText = string.Join("\n", rawText.Split('\n').Skip(1).SkipLast(1));
                }

                using var parsedDoc = JsonDocument.Parse(rawText);
                var root = parsedDoc.RootElement;

                return new CompatibilityResult
                {
                    User1Id = Guid.Empty, // Will be set by controller
                    User2Id = isCouple ? Guid.Empty : null,
                    PersonalityType = root.GetProperty("PersonalityType").GetString() ?? "Hopeless Romantic",
                    LoyaltyScore = root.GetProperty("LoyaltyScore").GetInt32(),
                    DramaScore = root.GetProperty("DramaScore").GetInt32(),
                    CommunicationScore = root.GetProperty("CommunicationScore").GetInt32(),
                    EmotionalAvailabilityScore = root.GetProperty("EmotionalAvailabilityScore").GetInt32(),
                    DeluluScore = root.GetProperty("DeluluScore").GetInt32(),
                    OverthinkingScore = root.GetProperty("OverthinkingScore").GetInt32(),
                    RoastText = root.GetProperty("RoastText").GetString() ?? "No roast available.",
                    FutureTimelineJson = root.GetProperty("FutureTimelineJson").GetString() ?? "[]",
                    FlagsJson = root.GetProperty("FlagsJson").GetString() ?? "{}",
                    CompatibilityMetricsJson = root.GetProperty("CompatibilityMetricsJson").GetString() ?? "{}",
                    ExtraScoresJson = root.GetProperty("ExtraScoresJson").GetString() ?? "{}"
                };
            }

            throw new HttpRequestException("OpenAI Request failed");
        }

        private CompatibilityResult GenerateDeterministicMockResult(
            string name1, 
            DateTime dob1, 
            string? gender1,
            List<QuizResponse> responses,
            string? name2 = null, 
            DateTime? dob2 = null)
        {
            // Seed a random generator deterministically using names and birthdays
            int seed = name1.ToLower().Sum(c => (int)c) + dob1.Day + dob1.Month + dob1.Year;
            bool isCouple = !string.IsNullOrEmpty(name2) && dob2.HasValue;

            if (isCouple)
            {
                seed += name2!.ToLower().Sum(c => (int)c) + dob2!.Value.Day + dob2!.Value.Month + dob2!.Value.Year;
            }

            Random rand = new Random(seed);

            // Fetch Zodiac Signs
            string zodiac1 = GetZodiac(dob1);
            string zodiac2 = isCouple ? GetZodiac(dob2!.Value) : string.Empty;

            // Generate relationship/personality stats
            int loyalty = rand.Next(45, 100);
            int drama = rand.Next(35, 100);
            int communication = rand.Next(40, 100);
            int emotionalAvailability = rand.Next(15, 96);
            int delulu = rand.Next(50, 100);
            int overthinking = rand.Next(60, 100);

            // Customize values based on answers
            foreach (var response in responses)
            {
                var ans = response.Answer.ToLower();
                if (ans.Contains("crush") || ans.Contains("avoidant")) 
                    emotionalAvailability = Math.Max(10, emotionalAvailability - 15);
                if (ans.Contains("me") || ans.Contains("overthinking") || ans.Contains("anxious")) 
                    overthinking = Math.Min(100, overthinking + 15);
                if (ans.Contains("drama") || ans.Contains("fine") || ans.Contains("both")) 
                    drama = Math.Min(100, drama + 15);
            }

            string personalityType;
            string roastText;
            string futureTimelineJson;
            string flagsJson;
            string compatibilityMetricsJson = "{}";
            string extraScoresJson;

            // Shared curated Lists
            var singlePersonalities = new[] {
                "Emotionally Dangerous 💅", "Certified Green Flag 🛡️", "Soft Heart, Toxic Decisions 💀", 
                "Hopeless Romantic ✨", "Main Character Energy (Unstable) 🎭", "Low-key Obsessive 🕵️‍♂️",
                "Certified Delusional Lover 🔮", "Avoidant Boss Babe/Boy 🏃‍♂️", "Emotional Support Ex 🧸"
            };

            var couplePersonalities = new[] {
                "Chaotic Soulmates 🌋", "Double Red Flag Disaster 🚩🚩", "Cute but Toxic 🧪", 
                "Golden Retriever & Black Cat 🐶🐈", "Avoidant meets Anxious 🏃‍♂️🥺", 
                "Certified Green Flag Duo 🌳", "Main Characters of a Drama 🎬"
            };

            var auraTypes = new[] { "Neon Delusional Magenta", "Avoidant Velvet Violet", "Anxious Buttercup Yellow", "Green-Flag Matcha Green", "Electric Toxic Blue", "Chaotic Ultraviolet" };
            var bollywoodCouples = new[] { "Kabir & Naina (YJHD) 🏔️", "Aditya & Geet (Jab We Met) 🚂", "Rahul & Anjali (KKHH) 🎾", "Barfi & Jhilmil (Barfi) 🌻", "Ram & Leela (RamLeela) 🔫" };
            var textingStyles = new[] { "The Paragraph Novelist 📚", "The Dry 'K' Sender 💀", "The Double-Texter Storm ⚡", "The Emoji Spammer 🫠", "The Read-Receipt Ghoster 👻" };

            var aura = auraTypes[rand.Next(auraTypes.Length)];
            var bollywood = bollywoodCouples[rand.Next(bollywoodCouples.Length)];
            var texting = textingStyles[rand.Next(textingStyles.Length)];
            var toxicity = (drama + delulu) / 2;

            extraScoresJson = JsonSerializer.Serialize(new {
                AuraType = aura,
                BollywoodCouple = bollywood,
                TextingStyle = texting,
                ToxicityScore = toxicity
            });

            if (isCouple)
            {
                personalityType = couplePersonalities[rand.Next(couplePersonalities.Length)];
                
                var coupleRoasts = new[] {
                    $"One of you ({name1} - {zodiac1}) views messages in 2 seconds, while the other ({name2} - {zodiac2}) takes 4 business days to respond. The chat logs look like a monologue.",
                    $"Both of you are certified overthinkers. Your late-night conversations are basically two FBI agents trying to crack a code that doesn't exist.",
                    $"{name1} says 'I'm fine' and {name2} actually believes it. Communication status: absolute rock bottom. Delulu level: interplanetary.",
                    $"A classic {zodiac1} and {zodiac2} matchup. You two are either planning a beautiful aesthetic vacation or ignoring each other's double texts for 3 days. No in-between.",
                    $"This relationship survived the late-night scrolling and playlist soft-launches, but will it survive deciding where to order dinner? The simulation is sweating."
                };
                roastText = coupleRoasts[rand.Next(coupleRoasts.Length)];

                var timelineEvents = new[] {
                    "1 Month: Soft Launch on Instagram (highly aesthetic hands-only photo holding matcha lattes)",
                    "3 Months: First massive fight over a text message with an 'unfriendly' punctuation mark",
                    "6 Months: Entering the matching Spotify DP era (everyone in the friend group finds it cringe, but you love it)",
                    "9 Months: You design an entire wedding board on Pinterest, then get scared and delete it 2 hours later",
                    "1 Year: You celebrate by ordering takeout and arguing about a situation from 2024"
                };
                futureTimelineJson = JsonSerializer.Serialize(timelineEvents);

                var redFlags = new[] { "Double-texts then acts surprised", "Horoscope obsessed", "Takes 4 business days to reply", "Hides stories from friends", "Speaks fluent sarcasm but can't handle a joke" };
                var greenFlags = new[] { "Knows your coffee order by heart", "Sends aesthetic TikToks", "Never replies with a single 'k'", "Shares Spotify Premium", "Remembers minor details from weeks ago" };
                
                flagsJson = JsonSerializer.Serialize(new {
                    RedFlags = new[] { redFlags[rand.Next(redFlags.Length)], redFlags[(rand.Next(redFlags.Length) + 1) % redFlags.Length] },
                    GreenFlags = new[] { greenFlags[rand.Next(greenFlags.Length)], greenFlags[(rand.Next(greenFlags.Length) + 1) % greenFlags.Length] }
                });

                int emotionalMatch = rand.Next(65, 100);
                int fightProb = rand.Next(20, 85);
                int ghostingRisk = rand.Next(5, 60);
                int marriageChance = rand.Next(40, 99);
                int replySpeedMatch = rand.Next(30, 95);
                int toxicityMeter = (drama + ghostingRisk) / 2;

                compatibilityMetricsJson = JsonSerializer.Serialize(new {
                    EmotionalMatch = emotionalMatch,
                    FightProbability = fightProb,
                    GhostingRisk = ghostingRisk,
                    MarriageChance = marriageChance,
                    ReplySpeedMatch = replySpeedMatch,
                    ToxicityMeter = toxicityMeter
                });
            }
            else
            {
                personalityType = singlePersonalities[rand.Next(singlePersonalities.Length)];

                var singleRoasts = new[] {
                    $"As a {zodiac1}, {name1} expects a 3-page handwritten apology but replies with 'k'. You're emotionally unavailable but online 24/7.",
                    $"You build a whole wedding plan in your head after they view your Instagram story. Sweetie, please touch some grass.",
                    $"Your attachment style is 'running away at the first sign of emotional maturity'. You claim to love communication but get scared by double-texts.",
                    $"You are a professional overthinker. If analyzing a text message from three months ago was an Olympic sport, you'd have 5 gold medals.",
                    $"You send sad Spotify lyrics on your close friends list hoping that one specific person views it. The delulu is exceptionally strong here."
                };
                roastText = singleRoasts[rand.Next(singleRoasts.Length)];

                var timelineEvents = new[] {
                    "1 Week: Overthinking why they liked your story but didn't slide into your DMs",
                    "1 Month: Listening to sad playlists while walking in the rain pretending you're in an indie music video",
                    "3 Months: Creating a mock fake account to view their profile because they soft-blocked you",
                    "6 Months: Adopting a new plant or pet to fill the emotional void left by a talking stage",
                    "1 Year: Looking back at your old screenshots realizing you were indeed clinically delusional"
                };
                futureTimelineJson = JsonSerializer.Serialize(timelineEvents);

                var redFlags = new[] { "Ignores texts but posts on close friends", "Analyzes astrology charts for dates", "Listens to sad Drake songs on loop", "Has 47 unread conversations", "Uses emoji combinations to show emotional damage" };
                var greenFlags = new[] { "Actually answers calls", "Has a public Spotify playlist with good taste", "Replies in under 5 minutes", "Is emotionally available (rare)", "Has a solid relationship with therapy" };

                flagsJson = JsonSerializer.Serialize(new {
                    RedFlags = new[] { redFlags[rand.Next(redFlags.Length)], redFlags[(rand.Next(redFlags.Length) + 1) % redFlags.Length] },
                    GreenFlags = new[] { greenFlags[rand.Next(greenFlags.Length)], greenFlags[(rand.Next(greenFlags.Length) + 1) % greenFlags.Length] }
                });
            }

            return new CompatibilityResult
            {
                User1Id = Guid.Empty,
                User2Id = isCouple ? Guid.Empty : null,
                PersonalityType = personalityType,
                LoyaltyScore = loyalty,
                DramaScore = drama,
                CommunicationScore = communication,
                EmotionalAvailabilityScore = emotionalAvailability,
                DeluluScore = delulu,
                OverthinkingScore = overthinking,
                RoastText = roastText,
                FutureTimelineJson = futureTimelineJson,
                FlagsJson = flagsJson,
                CompatibilityMetricsJson = compatibilityMetricsJson,
                ExtraScoresJson = extraScoresJson,
                CreatedAt = DateTime.UtcNow
            };
        }

        private string GetZodiac(DateTime dob)
        {
            int month = dob.Month;
            int day = dob.Day;
            if (month == 1) return day <= 19 ? "Capricorn" : "Aquarius";
            if (month == 2) return day <= 18 ? "Aquarius" : "Pisces";
            if (month == 3) return day <= 20 ? "Pisces" : "Aries";
            if (month == 4) return day <= 19 ? "Aries" : "Taurus";
            if (month == 5) return day <= 20 ? "Taurus" : "Gemini";
            if (month == 6) return day <= 20 ? "Gemini" : "Cancer";
            if (month == 7) return day <= 22 ? "Cancer" : "Leo";
            if (month == 8) return day <= 22 ? "Leo" : "Virgo";
            if (month == 9) return day <= 22 ? "Virgo" : "Libra";
            if (month == 10) return day <= 22 ? "Libra" : "Scorpio";
            if (month == 11) return day <= 21 ? "Scorpio" : "Sagittarius";
            return day <= 21 ? "Sagittarius" : "Capricorn";
        }
    }
}
