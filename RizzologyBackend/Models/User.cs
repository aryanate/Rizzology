using System;

namespace RizzologyBackend.Models
{
    public class User
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public string Name { get; set; } = string.Empty;
        public DateTime DOB { get; set; }
        public string? Gender { get; set; }
        public string AuthProvider { get; set; } = "guest"; // "guest" or "google"
        public string? AuthProviderId { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
