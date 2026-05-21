using Microsoft.EntityFrameworkCore;
using RizzologyBackend.Models;

namespace RizzologyBackend.Data
{
    public class RizzologyDbContext : DbContext
    {
        public RizzologyDbContext(DbContextOptions<RizzologyDbContext> options) : base(options)
        {
        }

        public DbSet<User> Users { get; set; }
        public DbSet<QuizResponse> QuizResponses { get; set; }
        public DbSet<CompatibilityResult> CompatibilityResults { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);
            
            // Add indexes for efficient lookups
            modelBuilder.Entity<User>().HasIndex(u => u.AuthProviderId);
            modelBuilder.Entity<QuizResponse>().HasIndex(q => q.UserId);
            modelBuilder.Entity<CompatibilityResult>().HasIndex(c => c.User1Id);
            modelBuilder.Entity<CompatibilityResult>().HasIndex(c => c.User2Id);
        }
    }
}
