using System;

namespace RizzologyBackend.Models
{
    public class CompatibilityResult
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public Guid User1Id { get; set; }
        public Guid? User2Id { get; set; } // Nullable if it's a single person analysis
        
        public string PersonalityType { get; set; } = string.Empty;
        public int LoyaltyScore { get; set; }
        public int DramaScore { get; set; }
        public int CommunicationScore { get; set; }
        public int EmotionalAvailabilityScore { get; set; }
        public int DeluluScore { get; set; }
        public int OverthinkingScore { get; set; }
        
        public string RoastText { get; set; } = string.Empty;
        public string FutureTimelineJson { get; set; } = "[]"; // Serialized string array of future timeline events
        public string FlagsJson { get; set; } = "{}"; // Red flags & Green flags list
        public string CompatibilityMetricsJson { get; set; } = "{}"; // Couple compatibility subscores if crush DOB entered
        public string ExtraScoresJson { get; set; } = "{}"; // Mood aura details, texting style, bollywood couple, etc.
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
